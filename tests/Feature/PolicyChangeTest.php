<?php

declare(strict_types=1);

use App\Application\Disbursement\Contracts\DisbursementClosingEvidence;
use App\Application\Identity\ConfigureStaffAccess;
use App\Application\Operations\ChangePlatformPolicies;
use App\Application\Operations\Contracts\CanonicalJson;
use App\Application\Operations\Contracts\PolicyChangeAlerts;
use App\Application\Operations\Contracts\PolicyChangeStore;
use App\Application\Operations\Contracts\PolicySettings;
use App\Application\Primary\GetInvestorCheckout;
use App\Domain\Auditor\AccreditationProfile;
use App\Domain\Disbursement\PlatformFee;
use App\Domain\Identity\InvestorVerificationCase;
use App\Domain\Operations\CommandRejection;
use App\Domain\Operations\PolicyChange;
use App\Domain\Underwriting\ApplicationUnderwriting;
use App\Domain\Underwriting\FlatReturnPricing;
use App\Domain\Underwriting\LoanCapacity;
use App\Models\AuditPartnerCredit;
use App\Models\BusinessApplicationQuote;
use App\Models\BusinessCampaign;
use App\Models\Disbursement;
use App\Models\DisbursementClosing;
use App\Models\Party;
use App\Models\StaffAccount;
use App\Models\User;
use App\Notifications\Staff\PolicyChangeDecided;
use App\Notifications\Staff\PolicyChangeWaiting;
use Illuminate\Mail\Events\MessageSending;
use Illuminate\Mail\Events\MessageSent;
use Illuminate\Notifications\Events\NotificationSending;
use Illuminate\Notifications\Events\NotificationSent;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Exceptions;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Illuminate\Testing\PendingCommand;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\AuditSealingFixture;
use Tests\Support\PrimaryIssuanceFixture;
use Tests\Support\StaffFixture;
use Tests\TestCase;

beforeEach(function (): void {
    $this->withoutVite();
    twoInvestorRaiseCap(10);
});

/** @param  list<string>  $roles */
function policyStaff(array $roles, string $name = 'Staff Member'): User
{
    $user = User::factory()->withTwoFactor()->create(['name' => $name]);
    StaffFixture::provision($user, $roles, 'Policy change assignment.');

    return $user;
}

/** @return array<string, string> */
function proposal(string $key, string $value, string $reason = 'Robert and Erastus agreed this on 26 Nov.'): array
{
    return ['request_id' => (string) Str::uuid(), 'key' => $key, 'value' => $value, 'reason' => $reason];
}

/** @return array<string, string> */
function decision(string $reason = 'Agreed.'): array
{
    return ['request_id' => (string) Str::uuid(), 'reason' => $reason];
}

test('the Policies page shows the changeable settings in force, and only founders and super-admins may propose', function (): void {
    $this->actingAs(policyStaff(['analyst']))->get('/admin/policies')->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/section')
            ->where('policy_changes.settings.0', fn (Collection $setting): bool => $setting->except('updated_at')->all() === ['key' => 'investor_cap_percent',
                'tab' => 'investor', 'unit' => 'percent', 'value' => 10, 'min' => 1, 'max' => 100, 'step' => 1,
                'options' => null, 'zero' => null, 'revision' => 1, 'impact' => null, 'pending' => null])
            ->where('policy_changes.settings.1.value', 25)->where('policy_changes.settings.2.value', 30000000)->where('policy_changes.settings.3.value', 25)
            ->where('policy_changes.propose', null)->where('policy_changes.can_approve', false)->where('policy_changes.approvals_needed', 2)
            ->where('policy_changes.history', []));
    $this->actingAs(policyStaff(['founder']))->get('/admin/policies')->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('policy_changes.propose', ['url' => '/admin/policies/changes', 'method' => 'post'])
            ->where('policy_changes.can_approve', true));
    $this->actingAs(policyStaff(['superadmin']))->get('/admin/policies')->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('policy_changes.propose', ['url' => '/admin/policies/changes', 'method' => 'post'])
            ->where('policy_changes.can_approve', false));

    $this->actingAs(policyStaff(['compliance']))->post('/admin/policies/changes', proposal('investor_cap_percent', '12'))->assertSessionHasErrors('form');
    expect(DB::table('policy_changes')->count())->toBe(0);
});

test('a change takes effect only once two different founders approve it, each separately', function (): void {
    $erastus = policyStaff(['superadmin', 'founder'], 'Erastus Kirui');
    $robert = policyStaff(['founder'], 'Robert Mugisha');
    $settings = app(PolicySettings::class);

    $this->actingAs($erastus)->post('/admin/policies/changes', proposal('investor_cap_percent', '12'))
        ->assertRedirect('/admin/policies')->assertSessionHasNoErrors();
    $change = DB::table('policy_changes')->sole();
    expect($change->status)->toBe('pending')->and((int) $change->from_value)->toBe(10)->and((int) $change->to_value)->toBe(12)
        ->and($settings->value('investor_cap_percent'))->toBe(10);

    // A founder's proposal is their approval (Erastus, 23 Dec 2026): it is recorded with the proposal, so they cannot approve again.
    expect(DB::table('policy_change_decisions')->sole())->toMatchObject(['user_id' => $erastus->id, 'decision' => 'approve',
        'reason' => 'Robert and Erastus agreed this on 26 Nov.']);
    $this->actingAs($erastus)->post("/admin/policies/changes/{$change->id}/approve", decision())
        ->assertSessionHasErrors(['form' => 'You already decided this change. The other founder decides next.']);
    $this->actingAs($erastus)->get('/admin/policies')->assertInertia(fn (Assert $page) => $page
        ->where('policy_changes.settings.0.pending.viewer_decided', true)->where('policy_changes.settings.0.pending.approve', null)
        ->where('policy_changes.settings.0.pending.decisions.0.by', 'Erastus Kirui'));
    $this->actingAs($robert)->get('/admin/policies')->assertInertia(fn (Assert $page) => $page
        ->where('policy_changes.settings.0.pending.approve', ['url' => "/admin/policies/changes/{$change->id}/approve", 'method' => 'post']));

    $this->actingAs($robert)->post("/admin/policies/changes/{$change->id}/approve", decision())->assertSessionHasNoErrors();
    expect($settings->value('investor_cap_percent'))->toBe(12)
        ->and(DB::table('policy_changes')->value('status'))->toBe('applied')
        ->and(DB::table('policy_settings')->where('key', 'investor_cap_percent')->value('revision'))->toBe(2);
    $this->actingAs($robert)->get('/admin/policies')->assertInertia(fn (Assert $page) => $page
        ->where('policy_changes.settings.0.value', 12)->where('policy_changes.settings.0.pending', null)
        ->where('policy_changes.history.0.status', 'applied')->has('policy_changes.history.0.decisions', 2)
        ->where('rules', fn (Collection $rules): bool => $rules->firstWhere('key', 'investor_cap_percent')['value'] === '12%'));

    expect(fn () => DB::table('policy_change_decisions')->delete())->toThrow(Exception::class, 'POLICY_DECISION_APPEND_ONLY');
});

test('one founder refusing closes the change, and the value in force stays', function (): void {
    $founder = policyStaff(['founder']);
    $this->actingAs($founder)->post('/admin/policies/changes', proposal('institution_cap_percent', '30'))->assertSessionHasNoErrors();
    $change = DB::table('policy_changes')->sole();

    $this->actingAs(policyStaff(['superadmin']))->post("/admin/policies/changes/{$change->id}/reject", decision('No.'))->assertSessionHasErrors('form');
    $this->actingAs(policyStaff(['founder']))->post("/admin/policies/changes/{$change->id}/reject", decision('Leave room for retail.'))->assertSessionHasNoErrors();

    expect(DB::table('policy_changes')->value('status'))->toBe('rejected')
        ->and(app(PolicySettings::class)->value('institution_cap_percent'))->toBe(25);
    $this->actingAs($founder)->post("/admin/policies/changes/{$change->id}/approve", decision())->assertSessionHasErrors('form');
});

test('a proposal is refused outside its range, at the value in force, without a reason, or while another waits', function (): void {
    $founder = policyStaff(['founder']);

    $this->actingAs($founder)->post('/admin/policies/changes', proposal('institution_reminder_day', '31'))->assertSessionHasErrors('value');
    $this->actingAs($founder)->post('/admin/policies/changes', proposal('investor_cap_percent', '10'))->assertSessionHasErrors('value');
    $this->actingAs($founder)->post('/admin/policies/changes', proposal('raise_open_percent', '0'))->assertSessionHasErrors('value');
    $this->actingAs($founder)->post('/admin/policies/changes', proposal('raise_open_percent', '101'))->assertSessionHasErrors('value');
    $this->actingAs($founder)->post('/admin/policies/changes', proposal('unknown_rule', '10'))->assertSessionHasErrors('key');
    $this->actingAs($founder)->post('/admin/policies/changes', proposal('investor_cap_percent', '15', ' '))->assertSessionHasErrors('reason');
    $this->actingAs($founder)->post('/admin/policies/changes', proposal('institution_min_commitment', '25,000,000'))->assertSessionHasNoErrors();
    $this->actingAs($founder)->post('/admin/policies/changes', proposal('institution_min_commitment', '40000000'))->assertSessionHasErrors('form');

    expect(DB::table('policy_changes')->sole()->to_value)->toBe(25000000);
});

test('an institution is held to the institution cap and an individual to the individual cap', function (): void {
    $settings = app(PolicySettings::class);
    $person = User::factory()->create(['party_id' => Party::factory()]);

    expect($settings->holdingCapPercent((string) $person->party_id))->toBe(10);
    DB::table('policy_settings')->where('key', 'investor_cap_percent')->update(['value' => 15]);
    expect($settings->holdingCapPercent((string) $person->party_id))->toBe(15)
        ->and(PolicyChange::capUnits('2160', 10))->toBe('216')
        ->and(PolicyChange::capUnits('2160', 25))->toBe('540');
});

test('checkout offers an individual 10% and an institution 25% of a raise, less what each already holds', function (): void {
    $deal = ['lifecycle' => 'live', 'units' => ['available' => '2000', 'total' => '2160'], 'unit_price' => ['currency' => 'RWF', 'amount' => '5000']];

    expect(GetInvestorCheckout::capacity($deal, '0', true, 10))->toMatchArray(['max_units' => '216', 'binding' => 'raise_cap'])
        ->and(GetInvestorCheckout::capacity($deal, '16', true, 10)['max_units'])->toBe('200')
        ->and(GetInvestorCheckout::capacity($deal, '0', true, 25)['max_units'])->toBe('540')
        ->and(GetInvestorCheckout::capacity($deal, '600', true, 25)['max_units'])->toBe('0');
});

test('a decision must approve or reject, give a reason, name a change that exists, and never reuse a request', function (): void {
    $founder = policyStaff(['founder'], 'First Founder');
    $other = policyStaff(['founder'], 'Second Founder');
    $this->actingAs($founder)->post('/admin/policies/changes', proposal('investor_cap_percent', '12'))->assertSessionHasNoErrors();
    $change = (string) DB::table('policy_changes')->value('id');
    $policies = app(ChangePlatformPolicies::class);

    expect($policies->decide($other->id, $change, 'maybe', 'Agreed.', (string) Str::uuid()))->toMatchArray(['status' => 'rejected', 'code' => 'POLICY_DECISION_INVALID'])
        ->and($policies->decide($other->id, $change, 'approve', '   ', (string) Str::uuid()))->toMatchArray(['status' => 'rejected', 'code' => 'CHANGE_REASON_REQUIRED'])
        ->and($policies->decide($other->id, (string) Str::ulid(), 'approve', 'Agreed.', (string) Str::uuid()))->toMatchArray(['status' => 'rejected', 'code' => 'POLICY_CHANGE_NOT_FOUND']);
    // A request id already used is never reused for a different decision.
    $requestId = (string) Str::uuid();
    expect($policies->decide($other->id, $change, 'reject', 'Too high.', $requestId))->toMatchArray(['status' => 'completed'])
        ->and($policies->decide($other->id, $change, 'reject', 'Far too high.', $requestId))->toMatchArray(['status' => 'rejected', 'code' => 'IDEMPOTENCY_CONFLICT', 'http_status' => 409])
        ->and(DB::table('policy_changes')->where('id', $change)->value('status'))->toBe('rejected');
});

test('the sandbox limits are versioned settings the founders may lower but never raise past SBX-R01, and App Control reads the limit in force (ADM-R05)', function (): void {
    $erastus = policyStaff(['superadmin', 'founder'], 'Erastus Kirui');
    $robert = policyStaff(['founder'], 'Robert Mugisha');

    $this->actingAs($erastus)->get('/admin/policies')->assertInertia(fn (Assert $page) => $page
        ->where('policy_changes.settings.5', fn (Collection $setting): bool => $setting->only(['key', 'unit', 'value', 'min', 'max'])->all()
            === ['key' => 'sandbox_businesses', 'unit' => 'count', 'value' => 100, 'min' => 1, 'max' => 100])
        ->where('policy_changes.settings.6.value', 10000)->where('policy_changes.settings.7.value', 5000000000)
        ->where('rules', fn (Collection $rules): bool => $rules->firstWhere('key', 'sandbox_investors')['value'] === '10,000'));
    $this->actingAs($erastus)->post('/admin/policies/changes', proposal('sandbox_investors', '10001'))->assertSessionHasErrors('value');
    $this->actingAs($erastus)->post('/admin/policies/changes', proposal('sandbox_principal', '6000000000'))->assertSessionHasErrors('value');

    $this->actingAs($erastus)->post('/admin/policies/changes', proposal('sandbox_investors', '5,000', 'The CMA agreed a smaller first cohort.'))->assertSessionHasNoErrors();
    $change = DB::table('policy_changes')->sole();
    $this->actingAs($robert)->post("/admin/policies/changes/{$change->id}/approve", decision())->assertSessionHasNoErrors();

    expect(app(PolicySettings::class)->value('sandbox_investors'))->toBe(5000);
    $this->actingAs($robert)->get('/admin/policies')->assertInertia(fn (Assert $page) => $page
        ->where('rules', fn (Collection $rules): bool => $rules->firstWhere('key', 'sandbox_investors')['value'] === '5,000'));
    $this->actingAs($robert)->get('/admin/app-control')->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('sandbox.1.key', 'investors')->where('sandbox.1.cap', '5000')
            ->where('sandbox.0.cap', '100')->where('sandbox.2.cap', '5000000000'));
});

/** One founder proposes a change to one setting, which is their approval, and the other approves it, so its new value is in force. */
function applyPolicy(TestCase $test, string $key, string $value): void
{
    $first = policyStaff(['superadmin', 'founder']);
    $test->actingAs($first)->post('/admin/policies/changes', proposal($key, $value))->assertSessionHasNoErrors();
    $change = (string) DB::table('policy_changes')->where('setting_key', $key)->where('status', 'pending')->value('id');
    $test->actingAs(policyStaff(['founder']))->post("/admin/policies/changes/{$change}/approve", decision())->assertSessionHasNoErrors();
}

test('every number the engine enforces is a founder-approved setting, listed with its group and what a change leaves alone (Erastus, 14 Dec 2026)', function (): void {
    $this->actingAs(policyStaff(['founder']))->get('/admin/policies')->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('policy_changes.settings', fn (Collection $settings): bool => $settings->pluck('key')->all() === array_keys(PolicyChange::SETTINGS))
            ->where('policy_changes.settings', fn (Collection $settings): bool => $settings->firstWhere('key', 'target_dscr')['unit'] === 'ratio'
                && $settings->firstWhere('key', 'target_dscr')['value'] === 150 && $settings->firstWhere('key', 'min_principal')['step'] === 1000
                && $settings->firstWhere('key', 'complaint_resolve')['tab'] === 'penalties' && $settings->firstWhere('key', 'complaint_resolve')['impact'] === 0
                && $settings->firstWhere('key', 'cpa_weekly_limit')['impact'] === 0 && $settings->firstWhere('key', 'withdrawal_max')['impact'] === null)
            ->where('rules', fn (Collection $rules): bool => $rules->firstWhere('key', 'target_dscr')['value'] === '1.50×'
                && $rules->firstWhere('key', 'withdrawal_max')['value'] === 'RWF 2,000,000'));
});

test('once both founders approve, the engine runs on the new value, and the Policies page and Engines read it', function (): void {
    applyPolicy($this, 'target_dscr', '175');
    applyPolicy($this, 'min_principal', '5,000,000');
    applyPolicy($this, 'revenue_cap', '30');
    applyPolicy($this, 'minimum_age', '21');
    applyPolicy($this, 'complaint_resolve', '72');
    applyPolicy($this, 'withdrawal_max', '3,000,000');
    applyPolicy($this, 'cpa_weekly_limit', '6');

    $underwriting = app(ApplicationUnderwriting::class);
    expect($underwriting->policy())->toBe(['target_coverage' => '175/100', 'min_principal' => 5000000, 'max_principal' => 100000000, 'revenue_cap_percent' => 30,
        'first_issue_months' => 36, 'repeat_issue_months' => 12, 'rate_strong_bps' => 1100, 'rate_stable_bps' => 1150, 'rate_distressed_bps' => 1250,
        'rate_month_step_bps' => 50, 'min_term_months' => 3, 'max_term_months' => 6, 'min_revenue' => 30000000, 'min_rating' => 0, 'unit_price' => 5000])
        ->and(app(LoanCapacity::class)->minimumPrincipal())->toBe(5000000)
        ->and(app(AccreditationProfile::class)->empty()['max_jobs_per_week'])->toBe(6)
        ->and(app(InvestorVerificationCase::class)->save(app(InvestorVerificationCase::class)->empty(), 'draft', 'personal',
            ['date_of_birth' => now()->subYears(22)->format('d/m/Y')], now()->toDateTimeImmutable())['date_of_birth'])->not->toBe('');

    $refusal = null;
    try {
        app(InvestorVerificationCase::class)->save(app(InvestorVerificationCase::class)->empty(), 'draft', 'personal',
            ['date_of_birth' => now()->subYears(20)->format('d/m/Y')], now()->toDateTimeImmutable());
    } catch (CommandRejection $rejection) {
        $refusal = $rejection;
    }
    expect($refusal?->fieldErrors)->toBe(['date_of_birth' => ['You must be at least 21 to invest.']]);

    $this->actingAs(policyStaff(['founder']))->get('/admin/policies')->assertInertia(fn (Assert $page) => $page
        ->where('rules', fn (Collection $rules): bool => $rules->firstWhere('key', 'target_dscr')['value'] === '1.75×'
            && $rules->firstWhere('key', 'min_principal')['value'] === 'RWF 5,000,000' && $rules->firstWhere('key', 'revenue_cap')['value'] === '30%'
            && $rules->firstWhere('key', 'minimum_age')['value'] === '21' && $rules->firstWhere('key', 'complaint_resolve')['value'] === '72 h'
            && $rules->firstWhere('key', 'withdrawal_max')['value'] === 'RWF 3,000,000' && str_starts_with($rules->firstWhere('key', 'cpa_weekly_limit')['value'], '6 ')));
});

test('a change whose pair moved since it was proposed is refused at its last approval, and the value in force stays', function (): void {
    $erastus = policyStaff(['superadmin', 'founder']);
    $robert = policyStaff(['founder']);
    $this->actingAs($erastus)->post('/admin/policies/changes', proposal('withdrawal_max', '1,000,000'))->assertSessionHasNoErrors();
    $waiting = (string) DB::table('policy_changes')->value('id');
    applyPolicy($this, 'withdrawal_min', '1,500,000');

    $this->actingAs($robert)->post("/admin/policies/changes/{$waiting}/approve", decision())->assertSessionHasErrors('form');

    expect(app(PolicySettings::class)->value('withdrawal_max'))->toBe(2000000)
        ->and(DB::table('policy_changes')->where('id', $waiting)->value('status'))->toBe('pending');
});

test('a raise paid out after the founders set a listing and an application fee pays both to Rozine, and keeps them after a later change (FEE-R01)', function (): void {
    twoInvestorRaiseCap(50);
    applyPolicy($this, 'listing_fee', '100');
    applyPolicy($this, 'application_fee', '50,000');
    ['campaign' => $campaign] = PrimaryIssuanceFixture::close('2026-10-09T22:30:00+00:00');
    $disbursement = Disbursement::query()->where('business_campaign_id', $campaign->campaignId)->sole();
    $closing = DisbursementClosing::query()->where('disbursement_id', $disbursement->id)->sole();
    $platform = (int) round((int) $disbursement->amount * 0.02);
    $fees = $platform + (int) round((int) $disbursement->amount * 0.01) + 50000;

    expect($disbursement->fee_version)->toBe('policy-fee-200-4000-l100-a50000')
        ->and($disbursement->platform_fee)->toBe((string) $fees)
        ->and($disbursement->audit_partner_fee)->toBe((string) (int) round($platform * 0.4))
        ->and($disbursement->payload['platform_fee']['application_fee'])->toBe('50000')
        ->and(AuditPartnerCredit::query()->sole()->amount)->toBe((string) (int) round($platform * 0.4))
        ->and(DB::transaction(fn () => app(DisbursementClosingEvidence::class)->find($closing->id))->kind)->toBe('issued');

    applyPolicy($this, 'application_fee', '0');
    expect((string) PlatformFee::of($disbursement->amount, (string) $disbursement->fee_version)->fee)->toBe($disbursement->platform_fee)
        ->and(DB::table('disbursements')->where('id', $disbursement->id)->value('fee_version'))->toBe('policy-fee-200-4000-l100-a50000');

    $this->actingAs(policyStaff(['founder']))->get('/admin/policies')->assertInertia(fn (Assert $page) => $page
        ->where('rules', fn (Collection $rules): bool => $rules->firstWhere('key', 'listing_fee')['value'] === '1%'
            && $rules->firstWhere('key', 'application_fee')['term'] === 'none')
        ->where('policy_changes.settings', fn (Collection $settings): bool => $settings->firstWhere('key', 'listing_fee')['impact'] === 1
            && $settings->firstWhere('key', 'application_fee')['zero'] === 'none'));
    applyPolicy($this, 'application_fee', '25,000');
    $this->actingAs(policyStaff(['founder']))->get('/admin/policies')->assertInertia(fn (Assert $page) => $page
        ->where('rules', fn (Collection $rules): bool => $rules->firstWhere('key', 'application_fee')['value'] === 'RWF 25,000'));
});

test('a raise paid out after the founders change the fee keeps the rates it was paid out under, and a later change leaves it alone (FEE-R01, FEE-R02)', function (): void {
    // The fixture's two buyers each take half the raise; this file's beforeEach holds the cap at 10%.
    twoInvestorRaiseCap(50);
    applyPolicy($this, 'platform_fee', '250');
    applyPolicy($this, 'cpa_share', '5000');
    ['campaign' => $campaign] = PrimaryIssuanceFixture::close('2026-10-09T22:30:00+00:00');
    $disbursement = Disbursement::query()->where('business_campaign_id', $campaign->campaignId)->sole();
    $closing = DisbursementClosing::query()->where('disbursement_id', $disbursement->id)->sole();
    $fee = (int) round((int) $disbursement->amount * 0.025);

    expect($disbursement->fee_version)->toBe('policy-fee-250-5000')
        ->and($disbursement->platform_fee)->toBe((string) $fee)
        ->and($disbursement->audit_partner_fee)->toBe((string) (int) round($fee * 0.5))
        ->and(AuditPartnerCredit::query()->sole()->fee_version)->toBe('policy-fee-250-5000')
        ->and(DB::transaction(fn () => app(DisbursementClosingEvidence::class)->find($closing->id))->kind)->toBe('issued');

    applyPolicy($this, 'platform_fee', '300');
    $kept = PlatformFee::of($disbursement->amount, (string) $disbursement->fee_version);
    expect((string) $kept->fee)->toBe($disbursement->platform_fee)
        ->and(PlatformFee::version(300, 5000))->toBe('policy-fee-300-5000')
        ->and(DB::table('disbursements')->where('id', $disbursement->id)->value('fee_version'))->toBe('policy-fee-250-5000');

    $this->actingAs(policyStaff(['founder']))->get('/admin/policies')->assertInertia(fn (Assert $page) => $page
        ->where('rules', fn (Collection $rules): bool => $rules->firstWhere('key', 'platform_fee')['value'] === '3%'
            && $rules->firstWhere('key', 'cpa_share')['value'] === '50%' && $rules->firstWhere('key', 'cpa_share_upcountry')['value'] === '50%')
        ->where('policy_changes.settings', fn (Collection $settings): bool => $settings->firstWhere('key', 'platform_fee')['impact'] === 1
            && $settings->firstWhere('key', 'platform_fee')['unit'] === 'bps'));
});

test('a raise opens for the raise length in force and keeps its deadline after a later change, and quotes read the statement window in force (NOTE-R03, UW-R01)', function (): void {
    applyPolicy($this, 'raise_days', '45');
    $fixture = AuditSealingFixture::ready();
    AuditSealingFixture::seal($fixture);
    AuditSealingFixture::publish($fixture);
    $parameters = ['business' => $fixture['audit']['business'], 'application' => $fixture['application']->id];
    $this->actingAs($fixture['audit']['staff'])->postJson(route('staff.applications.release', $parameters), ['application_id' => $fixture['application']->id,
        'request_id' => (string) Str::uuid(), 'expected_revision' => 0, 'reason' => 'Current review completed.'])->assertOk();
    $this->actingAs($fixture['audit']['authority']['users'][0])->postJson(route('business.applications.publish', $parameters), ['request_id' => (string) Str::uuid(),
        'identity_context_revision' => 1, 'application_id' => $fixture['application']->id,
        'expected_application_revision' => $fixture['application']->refresh()->revision, 'fee_disclosure_version' => 'listing-fee-waiver-1'])
        ->assertOk()->assertJsonPath('code', 'LISTING_PUBLISHED');
    $campaign = BusinessCampaign::query()->sole();
    expect($campaign->expires_at->toIso8601String())->toBe($campaign->live_at->addDays(45)->toIso8601String());

    applyPolicy($this, 'raise_days', '30');
    applyPolicy($this, 'first_issue_months', '24');
    expect($campaign->refresh()->expires_at->toIso8601String())->toBe($campaign->live_at->addDays(45)->toIso8601String())
        ->and(app(ApplicationUnderwriting::class)->policy())->toMatchArray(['first_issue_months' => 24, 'repeat_issue_months' => 12]);

    $this->actingAs(policyStaff(['founder']))->get('/admin/policies')->assertInertia(fn (Assert $page) => $page
        ->where('rules', fn (Collection $rules): bool => $rules->firstWhere('key', 'raise_days')['value'] === '30'
            && $rules->firstWhere('key', 'first_issue_months')['value'] === '24' && $rules->firstWhere('key', 'min_statement_years')['value'] === '2'));
});

test('new quotes price from the rate table in force, a quote keeps the table it was priced under, and Policies shows the range (UW-R05)', function (): void {
    $before = app(ApplicationUnderwriting::class)->policy();
    applyPolicy($this, 'rate_distressed', '1500');
    applyPolicy($this, 'rate_strong', '1120');
    applyPolicy($this, 'rate_month_step', '60');

    expect(app(FlatReturnPricing::class)->calculate('Strong', 3)['percent'])->toBe('11.2')
        ->and(app(FlatReturnPricing::class)->calculate('Distressed', 6)['investor_percent'])->toBe('16.8')
        ->and(app(ApplicationUnderwriting::class)->policy())->toMatchArray(['rate_strong_bps' => 1120, 'rate_stable_bps' => 1150,
            'rate_distressed_bps' => 1500, 'rate_month_step_bps' => 60])
        // A quote sized before the change is checked again under the table it kept.
        ->and(FlatReturnPricing::under($before)->calculate('Strong', 3)['percent'])->toBe('11.0');

    $this->actingAs(policyStaff(['founder']))->get('/admin/policies')->assertInertia(fn (Assert $page) => $page
        ->where('rules', fn (Collection $rules): bool => $rules->firstWhere('key', 'min_rate')['value'] === '11.2%'
            && $rules->firstWhere('key', 'max_rate')['value'] === '16.8%')
        ->where('policy_changes.settings', fn (Collection $settings): bool => $settings->firstWhere('key', 'rate_strong')['value'] === 1120
            && $settings->firstWhere('key', 'rate_month_step')['unit'] === 'bps'));
    $this->actingAs(policyStaff(['superadmin', 'founder']))->post('/admin/policies/changes', proposal('rate_stable', '1500'))
        ->assertSessionHasErrors('value');
});

test('the founders\' terms are what a new quote and the apply screen offer, and the Policies page lists them (UW-R05)', function (): void {
    applyPolicy($this, 'max_term', '9');
    applyPolicy($this, 'min_term', '2');

    expect(app(FlatReturnPricing::class)->terms())->toBe([2, 3, 4, 5, 6, 7, 8, 9])
        ->and(app(FlatReturnPricing::class)->calculate('Distressed', 9)['percent'])->toBe('15.5')
        ->and(app(ApplicationUnderwriting::class)->policy())->toMatchArray(['min_term_months' => 2, 'max_term_months' => 9]);
    $this->actingAs(policyStaff(['founder']))->get('/admin/policies')->assertInertia(fn (Assert $page) => $page
        ->where('rules', fn (Collection $rules): bool => $rules->firstWhere('key', 'min_term')['value'] === '2'
            && $rules->firstWhere('key', 'max_term')['value'] === '9' && $rules->firstWhere('key', 'min_rate')['value'] === '10.5%'
            && $rules->firstWhere('key', 'max_rate')['value'] === '15.5%'));
    $this->actingAs(policyStaff(['superadmin', 'founder']))->post('/admin/policies/changes', proposal('min_term', '9'))->assertSessionHasErrors('value');
});

test('a quote made before policy values were recorded is released under the values it was sized with (UW-R05)', function (): void {
    $event = 'eloquent.retrieved: '.BusinessApplicationQuote::class;
    Event::listen($event, function (BusinessApplicationQuote $quote): void {
        $payload = $quote->payload;
        unset($payload['result']['policy']);
        $quote->forceFill(['payload' => $payload, 'sha256' => hash('sha256', app(CanonicalJson::class)->encode($payload))]);
    });
    try {
        $fixture = AuditSealingFixture::ready();
        AuditSealingFixture::seal($fixture);
        AuditSealingFixture::publish($fixture);
        $parameters = ['business' => $fixture['audit']['business'], 'application' => $fixture['application']->id];
        $this->actingAs($fixture['audit']['staff'])->postJson(route('staff.applications.release', $parameters), ['application_id' => $fixture['application']->id,
            'request_id' => (string) Str::uuid(), 'expected_revision' => 0, 'reason' => 'Current review completed.'])->assertOk();
    } finally {
        Event::forget($event);
    }
});

test('the review window is a founder-approved setting from 12 hours to a week, and each instant reads the window then in force (INV-R08)', function (): void {
    $this->freezeSecond();
    $before = now()->toImmutable();
    $this->travel(1)->minutes();
    applyPolicy($this, 'cooling_off_hours', '48');
    $this->travel(1)->minutes();

    $settings = app(PolicySettings::class);
    expect($settings->valueAt('cooling_off_hours', $before))->toBe(12)
        ->and($settings->valueAt('cooling_off_hours', now()))->toBe(48)
        ->and($settings->value('cooling_off_hours'))->toBe(48);
    $this->actingAs(policyStaff(['founder']))->get('/admin/policies')->assertInertia(fn (Assert $page) => $page
        ->where('rules', fn (Collection $rules): bool => $rules->firstWhere('key', 'cooling_off_hours')['value'] === '48 h')
        ->where('policy_changes.settings', fn (Collection $settings): bool => $settings->firstWhere('key', 'cooling_off_hours')['impact'] === 0
            && $settings->firstWhere('key', 'cooling_off_hours')['tab'] === 'investor'));
    $founder = policyStaff(['superadmin', 'founder']);
    $this->actingAs($founder)->post('/admin/policies/changes', proposal('cooling_off_hours', '11'))->assertSessionHasErrors('value');
    $this->actingAs($founder)->post('/admin/policies/changes', proposal('cooling_off_hours', '169'))->assertSessionHasErrors('value');
});

test('the rows the Policies page listed in words are founder-approved settings too, each read where the engine decides (Erastus, 16 Dec 2026)', function (): void {
    $this->actingAs(policyStaff(['founder']))->get('/admin/policies')->assertInertia(fn (Assert $page) => $page
        ->where('policy_changes.settings', fn (Collection $settings): bool => $settings->firstWhere('key', 'min_rating')['unit'] === 'choice'
            && $settings->firstWhere('key', 'min_rating')['options'] === ['none', 'distressed', 'stable', 'strong']
            && $settings->firstWhere('key', 'withdrawal_daily_cap')['zero'] === 'none' && $settings->firstWhere('key', 'withdrawal_daily_cap')['impact'] === 0
            && $settings->firstWhere('key', 'min_revenue')['value'] === 30000000 && $settings->firstWhere('key', 'max_notes')['impact'] === 0
            && $settings->firstWhere('key', 'min_rating')['impact'] === 0 && $settings->firstWhere('key', 'target_dscr')['options'] === null
            && $settings->firstWhere('key', 'withdrawal_fee')['zero'] === 'none' && $settings->firstWhere('key', 'withdrawal_fee')['impact'] === 0
            && $settings->firstWhere('key', 'withdrawal_fee')['tab'] === 'fees'
            && $settings->firstWhere('key', 'repayment_fee')['unit'] === 'bps' && $settings->firstWhere('key', 'repayment_fee')['impact'] === 0
            && $settings->firstWhere('key', 'repayment_fee')['tab'] === 'fees')
        ->where('rules', fn (Collection $rules): bool => $rules->firstWhere('key', 'min_revenue')['value'] === 'RWF 30,000,000'
            && $rules->firstWhere('key', 'min_rating')['term'] === 'none' && $rules->firstWhere('key', 'withdrawal_daily_cap')['term'] === 'none'
            && $rules->firstWhere('key', 'withdrawal_fee')['term'] === 'none' && $rules->firstWhere('key', 'loss_reserve') === null
            && $rules->firstWhere('key', 'repayment_fee')['value'] === '0%'));

    applyPolicy($this, 'min_rating', '2');
    applyPolicy($this, 'min_revenue', '0');
    applyPolicy($this, 'max_notes', '2');
    applyPolicy($this, 'withdrawal_daily_cap', '500,000');
    applyPolicy($this, 'withdrawal_fee', '500');
    applyPolicy($this, 'repayment_fee', '50');

    expect(app(ApplicationUnderwriting::class)->policy())->toMatchArray(['min_revenue' => 0, 'min_rating' => 2])
        ->and(app(PolicySettings::class)->value('max_notes'))->toBe(2);
    $this->actingAs(policyStaff(['founder']))->get('/admin/policies')->assertInertia(fn (Assert $page) => $page
        ->where('rules', fn (Collection $rules): bool => $rules->firstWhere('key', 'min_revenue')['term'] === 'none'
            && $rules->firstWhere('key', 'min_rating')['term'] === 'stable' && $rules->firstWhere('key', 'max_notes')['value'] === '2'
            && $rules->firstWhere('key', 'withdrawal_daily_cap')['value'] === 'RWF 500,000' && $rules->firstWhere('key', 'withdrawal_fee')['value'] === 'RWF 500'
            && $rules->firstWhere('key', 'repayment_fee')['value'] === '0.5%'));
    $this->actingAs(policyStaff(['superadmin', 'founder']))->post('/admin/policies/changes', proposal('min_rating', '4'))->assertSessionHasErrors('value');
});

test('each founder who still has to decide a waiting change is e-mailed once, the proposing founder is not, and Today shows what waits for them (Erastus, 23 Dec 2026)', function (): void {
    Notification::fake();
    $erastus = policyStaff(['superadmin', 'founder'], 'Erastus Kirui');
    $robert = policyStaff(['founder'], 'Robert Mugisha');
    $admin = policyStaff(['superadmin'], 'Super Admin');

    $this->actingAs($erastus)->post('/admin/policies/changes', proposal('investor_cap_percent', '12'))->assertSessionHasNoErrors();
    $notify = function (int $sent): void {
        $command = $this->artisan('policies:notify-decisions');
        expect($command)->toBeInstanceOf(PendingCommand::class);
        assert($command instanceof PendingCommand);
        $command->expectsOutput("Sent {$sent} policy change e-mails.")->assertSuccessful();
    };
    $notify(1);
    $notify(0);

    Notification::assertNothingSentTo($erastus);
    Notification::assertSentToTimes($robert, PolicyChangeWaiting::class, 1);
    Notification::assertSentTo($robert, PolicyChangeWaiting::class, function (PolicyChangeWaiting $mail) use ($robert): bool {
        $message = $mail->toMail($robert);

        return $message->subject === 'Your decision: Investor cap percent from 10% to 12%' && $mail->proposer === 'Erastus Kirui'
            && $mail->reason === 'Robert and Erastus agreed this on 26 Nov.' && str_ends_with($mail->url, '/admin/policies')
            && str_contains((string) $message->render(), 'A policy change is waiting for your decision');
    });

    // Someone who may propose but not decide leaves both founders to decide, and each hears about it.
    $this->actingAs($admin)->post('/admin/policies/changes', proposal('institution_cap_percent', '30'))->assertSessionHasNoErrors();
    expect(DB::table('policy_change_decisions')->count())->toBe(1);
    $notify(2);
    Notification::assertSentToTimes($erastus, PolicyChangeWaiting::class, 1);
    Notification::assertSentToTimes($robert, PolicyChangeWaiting::class, 2);
    Notification::assertNotSentTo($admin, PolicyChangeWaiting::class);

    $this->actingAs($robert)->get(route('staff.dashboard'))->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('attention.6', ['key' => 'policy_decisions', 'count' => 2, 'link' => ['url' => '/admin/policies', 'method' => 'get']]));
    $this->actingAs($erastus)->get(route('staff.dashboard'))->assertInertia(fn (Assert $page) => $page->where('attention.6.count', 1));
    $this->actingAs($admin)->get(route('staff.dashboard'))->assertInertia(fn (Assert $page) => $page->has('attention', 6));
});

/** Runs the scheduled policy e-mails and returns how many went out. */
function sendPolicyNotices(TestCase $test): int
{
    $command = $test->artisan('policies:notify-decisions');
    expect($command)->toBeInstanceOf(PendingCommand::class);
    assert($command instanceof PendingCommand);
    $command->assertSuccessful()->run();

    return (int) DB::table('policy_change_notices')->whereNotNull('sent_at')->count();
}

test('when a founder approves or refuses, the proposer and the other founder hear who decided and whether it is in force (Erastus, 23 Dec 2026)', function (): void {
    Notification::fake();
    $erastus = policyStaff(['superadmin', 'founder'], 'Erastus Kirui');
    $robert = policyStaff(['founder'], 'Robert Mugisha');
    $admin = policyStaff(['superadmin'], 'Super Admin');
    $subjects = function (User $to) {
        $sent = [];
        Notification::assertSentTo($to, PolicyChangeDecided::class, function (PolicyChangeDecided $mail) use ($to, &$sent): bool {
            $message = $mail->toMail($to);
            $sent[] = $message->subject.' | '.strip_tags((string) $message->render());

            return true;
        });

        return implode("\n", $sent);
    };

    // Approved by the second founder: in force. The approver is not told about their own decision.
    $this->actingAs($erastus)->post('/admin/policies/changes', proposal('investor_cap_percent', '12'))->assertSessionHasNoErrors();
    $change = (string) DB::table('policy_changes')->value('id');
    $this->actingAs($robert)->post("/admin/policies/changes/{$change}/approve", decision('Fine by me.'))->assertSessionHasNoErrors();
    expect(DB::table('policy_change_notices')->where('event', 'like', 'decision:%')->pluck('user_id')->all())->toBe([$erastus->id]);
    sendPolicyNotices($this);
    Notification::assertNotSentTo($robert, PolicyChangeDecided::class);
    expect($subjects($erastus))->toContain('Investor cap percent 10% → 12%: approved by Robert Mugisha, now in force')
        ->toContain('so 12% is in force from now on')->toContain('Fine by me.');

    // Proposed by someone who cannot decide: the first approval leaves it waiting, then a refusal closes it.
    Notification::fake();
    $this->actingAs($admin)->post('/admin/policies/changes', proposal('institution_cap_percent', '30'))->assertSessionHasNoErrors();
    $waiting = (string) DB::table('policy_changes')->where('status', 'pending')->value('id');
    $this->actingAs($erastus)->post("/admin/policies/changes/{$waiting}/approve", decision())->assertSessionHasNoErrors();
    sendPolicyNotices($this);
    expect($subjects($admin))->toContain('Institution cap percent 25% → 30%: approved by Erastus Kirui')
        ->toContain('It takes effect once the other founder approves it too.')
        ->and($subjects($robert))->toContain('approved by Erastus Kirui');
    $this->actingAs($robert)->post("/admin/policies/changes/{$waiting}/reject", decision('Leave room for retail.'))->assertSessionHasNoErrors();
    sendPolicyNotices($this);
    expect($subjects($erastus))->toContain('Institution cap percent 25% → 30%: refused by Robert Mugisha')
        ->toContain('The change is closed and 25% stays in force.');

    // A repeated request decides nothing, so it owes nothing more, and a sent e-mail is never sent again.
    Notification::fake();
    $requestId = (string) Str::uuid();
    $this->actingAs($erastus)->post('/admin/policies/changes', proposal('investor_cap_percent', '15'))->assertSessionHasNoErrors();
    $again = (string) DB::table('policy_changes')->where('status', 'pending')->value('id');
    $this->actingAs($robert)->post("/admin/policies/changes/{$again}/approve", ['request_id' => $requestId, 'reason' => 'Agreed.']);
    $this->actingAs($robert)->post("/admin/policies/changes/{$again}/approve", ['request_id' => $requestId, 'reason' => 'Agreed.']);
    sendPolicyNotices($this);
    sendPolicyNotices($this);
    Notification::assertSentToTimes($erastus, PolicyChangeDecided::class, 1);
    Notification::assertNotSentTo($robert, PolicyChangeWaiting::class);
});

test('a policy e-mail shows each value as the Policies page does, and names it in words', function (): void {
    Notification::fake();
    $founder = policyStaff(['founder']);
    $alerts = app(PolicyChangeAlerts::class);
    foreach ([['platform_fee', 200, 250], ['application_fee', 0, 50000], ['target_dscr', 150, 175], ['institution_reminder_day', 25, 20],
        ['sandbox_businesses', 100, 1000], ['complaint_resolve', 48, 72], ['min_rating', 0, 2]] as [$key, $from, $to]) {
        expect($alerts->deliver(['id' => 1, 'user_id' => $founder->id, 'kind' => 'waiting', 'key' => $key, 'from_value' => $from, 'to_value' => $to,
            'by' => 'Someone', 'decision' => 'approve', 'outcome' => 'pending', 'reason' => 'Why.']))->toBeTrue();
    }
    $subjects = [];
    Notification::assertSentTo($founder, PolicyChangeWaiting::class, function (PolicyChangeWaiting $mail) use ($founder, &$subjects): bool {
        $subjects[] = $mail->toMail($founder)->subject;

        return true;
    });
    expect($subjects)->toBe(['Your decision: Platform fee from 2% to 2.5%', 'Your decision: Application fee from None to RWF 50,000',
        'Your decision: Target dscr from 1.50× to 1.75×', 'Your decision: Institution reminder day from Day 25 to Day 20',
        'Your decision: Sandbox businesses from 100 to 1,000', 'Your decision: Complaint resolve from 48 hours to 72 hours',
        'Your decision: Min rating from None to Stable']);
});

test('a policy e-mail that fails is reported, stays owed and goes out on the next run, then never again; one no longer owed is not sent', function (): void {
    Exceptions::fake();
    $erastus = policyStaff(['superadmin', 'founder'], 'Erastus Kirui');
    $robert = policyStaff(['founder'], 'Robert Mugisha');
    $mailbox = new class
    {
        public bool $down = true;
    };
    $sent = [];
    Event::listen(NotificationSending::class, function (NotificationSending $sending) use ($mailbox): void {
        if ($mailbox->down) {
            throw new RuntimeException('Mailbox unavailable.');
        }
    });
    Event::listen(NotificationSent::class, function (NotificationSent $done) use (&$sent): void {
        $sent[] = [$done->notifiable->getKey(), $done->notification::class];
    });

    $this->actingAs($erastus)->post('/admin/policies/changes', proposal('investor_cap_percent', '12'))->assertSessionHasNoErrors();
    expect(sendPolicyNotices($this))->toBe(0)
        ->and(DB::table('policy_change_notices')->whereNull('sent_at')->count())->toBe(1)
        ->and($sent)->toBe([]);
    Exceptions::assertReported(RuntimeException::class);

    $mailbox->down = false;
    expect(sendPolicyNotices($this))->toBe(1)
        ->and($sent)->toBe([[$robert->id, PolicyChangeWaiting::class]]);
    expect(sendPolicyNotices($this))->toBe(1)
        ->and($sent)->toHaveCount(1);

    // A founder who decides before their waiting e-mail went out is not sent it.
    $mailbox->down = true;
    $this->actingAs($erastus)->post('/admin/policies/changes', proposal('institution_cap_percent', '30'))->assertSessionHasNoErrors();
    sendPolicyNotices($this);
    $mailbox->down = false;
    // The first change still waits on Robert too, so the late one is picked by its setting.
    $late = (string) DB::table('policy_changes')->where('status', 'pending')->where('setting_key', 'institution_cap_percent')->sole()->id;
    $this->actingAs($robert)->post("/admin/policies/changes/{$late}/approve", decision())->assertSessionHasNoErrors();
    sendPolicyNotices($this);
    expect($sent)->toBe([[$robert->id, PolicyChangeWaiting::class], [$erastus->id, PolicyChangeDecided::class]])
        ->and(DB::table('policy_change_notices')->whereNull('sent_at')->where('event', 'waiting')->count())->toBe(1);
});

test('a policy e-mail still owed is not sent to a founder who lost the role, nor to a proposer whose account was disabled since', function (): void {
    Exceptions::fake();
    $erastus = policyStaff(['superadmin', 'founder'], 'Erastus Kirui');
    $robert = policyStaff(['founder'], 'Robert Mugisha');
    $aline = policyStaff(['founder'], 'Aline Uwase');
    $mailbox = new class
    {
        public bool $down = true;
    };
    $sent = [];
    Event::listen(NotificationSending::class, function (NotificationSending $sending) use ($mailbox): void {
        if ($mailbox->down) {
            throw new RuntimeException('Mailbox unavailable.');
        }
    });
    Event::listen(NotificationSent::class, function (NotificationSent $done) use (&$sent): void {
        $sent[] = [$done->notifiable->getKey(), $done->notification::class];
    });

    $this->actingAs($erastus)->post('/admin/policies/changes', proposal('investor_cap_percent', '12'))->assertSessionHasNoErrors();
    sendPolicyNotices($this);
    expect(DB::table('policy_change_notices')->whereNull('sent_at')->count())->toBe(2);

    app(ConfigureStaffAccess::class)->handle($robert->id, true, 'Founder role ended.', (string) Str::uuid(), ['compliance']);
    $mailbox->down = false;
    sendPolicyNotices($this);
    expect($sent)->toBe([[$aline->id, PolicyChangeWaiting::class]])
        ->and(app(PolicyChangeStore::class)->awaiting($robert->id))->toBeNull()
        ->and(DB::table('policy_change_notices')->whereNull('sent_at')->count())->toBe(0);

    $mailbox->down = true;
    $change = (string) DB::table('policy_changes')->where('status', 'pending')->value('id');
    $this->actingAs($aline)->post("/admin/policies/changes/{$change}/approve", decision())->assertSessionHasNoErrors();
    sendPolicyNotices($this);
    expect(DB::table('policy_change_notices')->whereNull('sent_at')->pluck('user_id')->all())->toBe([$erastus->id]);

    StaffAccount::query()->where('user_id', $erastus->id)->update(['enabled' => false]);
    $mailbox->down = false;
    sendPolicyNotices($this);
    expect($sent)->toBe([[$aline->id, PolicyChangeWaiting::class]])
        ->and(DB::table('policy_change_notices')->whereNull('sent_at')->count())->toBe(0);
});

test('a policy e-mail the mailer withholds, such as to a staging address not yet approved, stays owed and goes out once it may', function (): void {
    $erastus = policyStaff(['superadmin', 'founder'], 'Erastus Kirui');
    $robert = policyStaff(['founder'], 'Robert Mugisha');
    $mailbox = new class
    {
        public bool $withholds = true;
    };
    $sent = [];
    Event::listen(MessageSending::class, fn (): ?bool => $mailbox->withholds ? false : null);
    Event::listen(MessageSent::class, function (MessageSent $done) use (&$sent): void {
        $sent[] = $done->message->getSubject();
    });

    $this->actingAs($erastus)->post('/admin/policies/changes', proposal('investor_cap_percent', '12'))->assertSessionHasNoErrors();
    sendPolicyNotices($this);
    expect($sent)->toBe([])
        ->and(DB::table('policy_change_notices')->where('user_id', $robert->id)->whereNull('sent_at')->count())->toBe(1);

    $mailbox->withholds = false;
    sendPolicyNotices($this);
    sendPolicyNotices($this);
    expect($sent)->toBe(['Your decision: Investor cap percent from 10% to 12%'])
        ->and(DB::table('policy_change_notices')->whereNull('sent_at')->count())->toBe(0);
});
