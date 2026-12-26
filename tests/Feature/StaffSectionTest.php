<?php

declare(strict_types=1);

use App\Application\Operations\Contracts\LedgerJournal;
use App\Application\Operations\Contracts\PlatformFeatures;
use App\Application\Operations\EngineSettings;
use App\Application\Operations\PlatformPolicies;
use App\Domain\Operations\PlatformFeature;
use App\Http\Controllers\StaffSectionController;
use App\Models\BusinessCampaign;
use App\Models\BusinessProfile;
use App\Models\Party;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\PrimaryIssuanceFixture;
use Tests\Support\StaffFixture;

beforeEach(function (): void {
    $this->withoutVite();
});

/** @param  list<string>  $roles */
function sectionStaff(array $roles): User
{
    $user = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($user, $roles, 'Console section assignment.');

    return $user;
}

test('every design section opens the console frame with its empty state for any staff member', function (string $slug, string $section): void {
    $this->actingAs(sectionStaff(['analyst']))->get(route('staff.sections.show', ['section' => $slug]))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/section')->where('section', $section)->where('search', '')
            ->where('viewer.role', 'analyst')->where('badges', ['applications' => null, 'disbursements' => null])
            ->where("nav.{$section}.url", '/admin/'.$slug)->where('nav.investors', null)->where('nav.payments', null)
            ->where('nav.compliance.url', '/admin/compliance')
            ->where('nav.businesses.url', '/admin/businesses')->where('nav.auditors', null));
})->with(fn (): array => array_map(fn (string $slug): array => [$slug, StaffSectionController::SECTIONS[$slug]],
    array_combine(array_keys(StaffSectionController::SECTIONS), array_keys(StaffSectionController::SECTIONS))));

test('Policies lists the rules the domain enforces under the design tabs, and other sections list none', function (): void {
    $rules = PlatformPolicies::rules();
    $this->actingAs(sectionStaff(['analyst']))->get('/admin/policies')->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/section')->where('section', 'policies')->has('rules', count($rules))
            ->where('rules.0', ['tab' => 'fees', 'key' => 'platform_fee', 'value' => '2%', 'version' => 'brs-4.1-fee-r01-r02']));
    $values = array_column($rules, 'value', 'key');

    expect($values)->toMatchArray([
        'target_dscr' => '1.50×', 'min_rate' => '11.0%', 'max_rate' => '14.0%', 'unit_price' => 'RWF 5,000', 'min_principal' => 'RWF 3,000,000',
        'max_principal' => 'RWF 100,000,000', 'min_term' => '3', 'max_term' => '6', 'first_issue_months' => '36', 'repeat_issue_months' => '12',
        'minimum_age' => '18', 'complaint_resolve' => '48 h', 'withdrawal_max' => 'RWF 2,000,000', 'bank_signatories' => '1'])
        ->and($values)->not->toHaveKeys(['rate_band', 'tenors'])
        ->and(array_values(array_unique(array_column($rules, 'tab'))))->toBe(['fees', 'underwriting', 'business', 'investor', 'kyc', 'penalties', 'limits'])
        ->and(array_column($rules, 'value', 'key'))->toMatchArray(['earnings_fee' => '', 'resale_fee' => '2%',
            'min_revenue' => 'RWF 30,000,000', 'min_rating' => '', 'max_notes' => '1', 'investor_cap_percent' => '10%', 'institution_cap_percent' => '25%',
            'institution_min_commitment' => 'RWF 30,000,000', 'institution_reminder_day' => '25', 'raise_open_percent' => '0%', 'cooling_off_hours' => '12 h', 'resale_listing_days' => '7',
            'resale_reservation_minutes' => '5', 'cpa_weekly_limit' => '4 (from 1 to 20)', 'sandbox_principal' => 'RWF 5,000,000,000', 'min_investment' => 'RWF 5,000', 'risk_statements' => '6'])
        ->and(array_column(array_filter($rules, fn (array $rule): bool => isset($rule['term'])), 'term', 'key'))->toBe([
            'earnings_fee' => 'none', 'application_fee' => 'none', 'withdrawal_fee' => 'none', 'listing_audit' => 'every_deal', 'min_rating' => 'none', 'registration_countries' => 'rwanda',
            'rdb_certificate' => 'required', 'residency' => 'resident_rwanda', 'kyc_investor_id' => 'required',
            'kyc_investor_selfie' => 'required', 'kyc_investor_dob' => 'required', 'kyc_investor_address' => 'not_collected', 'kyc_business_rdb' => 'required', 'kyc_reverify' => 'not_set', 'late_charge' => 'late_schedule', 'miss_grace' => 'late_from_due',
            'default_at' => 'day_31', 'recovery_rate' => 'pro_rata', 'auto_freeze' => 'not_set', 'withdrawal_daily_cap' => 'none', 'cpa_dispatch' => 'district_match'])
        ->and(array_column($rules, 'version', 'key'))->toMatchArray(['min_revenue' => 'brs-4.2-uw-r01', 'max_notes' => 'brs-4.2-rep-r03', 'min_rating' => 'brs-4.2-uw-r04',
            'earnings_fee' => 'brs-4.1-fee-r01', 'withdrawal_max' => 'LED-R04/2026-10', 'minimum_age' => null,
            'bank_signatories' => 'brs-4.2-kyc-r03', 'recovery_rate' => 'brs-4.2-col-r06', 'withdrawal_daily_cap' => 'brs-4.2-led-r04'])
        ->and(array_filter(array_column($rules, 'version'), fn (?string $version): bool => str_starts_with((string) $version, 'brs-2.0')))->toBe([]);
    $this->actingAs(sectionStaff(['analyst']))->get('/admin/risk')->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('rules', []));
});

test('Finance counts only the fees posted within a window of Kigali dates, and refuses a reversed window', function (): void {
    PrimaryIssuanceFixture::close('2026-10-09T22:30:00+00:00');
    $posted = CarbonImmutable::parse((string) DB::table('ledger_lines')->join('ledger_accounts', 'ledger_accounts.id', '=', 'ledger_lines.account_id')
        ->join('ledger_entries', 'ledger_entries.id', '=', 'ledger_lines.entry_id')->where('ledger_accounts.kind', 'platform_fee_revenue')
        ->max('ledger_entries.created_at'))->setTimezone('Africa/Kigali');
    $day = $posted->toDateString();
    $treasury = sectionStaff(['treasury']);
    $revenue = fn (array $window): mixed => $this->actingAs($treasury)->get('/admin/finance?'.http_build_query($window))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('period', ['from' => $window['from'] ?? null, 'to' => $window['to'] ?? null]));

    $revenue(['from' => $day, 'to' => $day])->assertInertia(fn (Assert $page) => $page->where('figures.revenue.amount', '129600')
        ->where('streams.1.collected.amount', '86400'));
    $revenue(['from' => $posted->addDay()->toDateString()])->assertInertia(fn (Assert $page) => $page->where('figures.revenue.amount', '0')
        ->where('figures.primary.amount', '0')->where('streams.1.collected.amount', '0'));
    $revenue(['to' => $posted->subDay()->toDateString()])->assertInertia(fn (Assert $page) => $page->where('figures.revenue.amount', '0'));
    $revenue([])->assertInertia(fn (Assert $page) => $page->where('figures.revenue.amount', '129600'));

    $this->actingAs($treasury)->from('/admin/finance')->get('/admin/finance?from='.$day.'&to='.$posted->subDay()->toDateString())
        ->assertRedirect('/admin/finance')->assertSessionHasErrors('to');
    $this->actingAs($treasury)->from('/admin/finance')->get('/admin/finance?from=10-10-2026')->assertSessionHasErrors('from');
});

test('Finance shows the fee revenue the ledger holds to whoever may read the ledger, and nothing to anyone else', function (): void {
    PrimaryIssuanceFixture::close('2026-10-09T22:30:00+00:00');
    $money = fn (string $amount): array => ['currency' => 'RWF', 'amount' => $amount];

    $percent = fn (string $value, string $amount, string $chargedOn): array => ['unit' => 'percent', 'value' => $value, 'listing_fee' => null, 'application_fee' => null,
        'collected' => $money($amount), 'charged_on' => $money($chargedOn)];
    $stream = fn (string $key, ?array $rate, array $charged, string $paidBy, string $amount): array => ['key' => $key, 'rate' => $rate, 'charged' => $charged, 'unrated' => null,
        'off' => false, 'paid_by' => $paidBy, 'collected' => $money($amount)];

    $this->actingAs(sectionStaff(['treasury']))->get('/admin/finance')->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/section')->where('section', 'finance')->where('nav.finance.url', '/admin/finance')
            ->where('figures', ['revenue' => $money('129600'), 'primary' => $money('129600'), 'investor_fees' => $money('0'), 'secondary' => $money('0')])
            ->where('streams', [$stream('platform_fee', ['key' => 'platform_fee', 'value' => '2%'], [$percent('2%', '129600', '10800000')], 'business', '129600'),
                $stream('audit_partner_share', ['key' => 'cpa_share', 'value' => '40%'], [$percent('40%', '86400', '216000')], 'business', '86400'),
                $stream('spread', null, [], 'business', '0'),
                $stream('audit_partner_spread_share', null, [], 'business', '0'),
                $stream('deposit_fees', null, [], 'investor', '0'),
                $stream('earnings_fee', ['key' => 'earnings_fee', 'value' => '', 'term' => 'none'], [], 'investor', '0'),
                $stream('resale_fee', ['key' => 'resale_fee', 'value' => '2%'], [], 'seller', '0'),
                $stream('withdrawal_fee', ['key' => 'withdrawal_fee', 'value' => '', 'term' => 'none'], [], 'investor', '0'),
                $stream('repayment_fee', ['key' => 'repayment_fee', 'value' => '0%'], [], 'business', '0')]));
    $this->actingAs(sectionStaff(['analyst']))->get('/admin/finance')->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('section', 'finance')->missing('figures')->missing('streams')->missing('months')->missing('businesses'));
});

test('Finance shows how much was raised, at each fee and at none, within the chosen dates', function (): void {
    PrimaryIssuanceFixture::close('2026-10-09T22:30:00+00:00');
    $posted = CarbonImmutable::parse((string) DB::table('ledger_entries')->where('kind', 'disbursement_platform_fee')->value('created_at'))->setTimezone('Africa/Kigali');
    $money = fn (string $amount): array => ['currency' => 'RWF', 'amount' => $amount];
    $paid = ['rate' => ['unit' => 'percent', 'value' => '2%', 'listing_fee' => null, 'application_fee' => null], 'no_fee' => null, 'partner_rate' => '40%', 'count' => 1,
        'raised' => $money('10800000'), 'fee' => $money('216000'), 'rozine' => $money('129600'), 'partner' => $money('86400')];
    $treasury = sectionStaff(['treasury']);

    $this->actingAs($treasury)->get('/admin/finance')->assertInertia(fn (Assert $page) => $page->where('raises', [$paid])->etc());
    $day = $posted->toDateString();
    $this->get('/admin/finance?from='.$day.'&to='.$day)->assertInertia(fn (Assert $page) => $page->where('raises', [$paid])->etc());
    $this->get('/admin/finance?from='.$posted->addDay()->toDateString())->assertInertia(fn (Assert $page) => $page->where('raises', [])->etc());
    $this->get('/admin/finance?to='.$posted->subDay()->toDateString())->assertInertia(fn (Assert $page) => $page->where('raises', [])->etc());
    $this->actingAs(sectionStaff(['analyst']))->get('/admin/finance')->assertInertia(fn (Assert $page) => $page->missing('raises')->etc());
});

test('Finance still lists a raise paid out while the fee was switched off, as one that paid none', function (): void {
    config(['app.cma_held_features_on' => false]);
    PrimaryIssuanceFixture::close('2026-10-09T22:30:00+00:00');
    $money = fn (string $amount): array => ['currency' => 'RWF', 'amount' => $amount];
    $closing = DB::table('disbursement_closings')->sole();
    $booked = CarbonImmutable::parse((string) $closing->created_at)->setTimezone('Africa/Kigali')->toDateString();
    $treasury = sectionStaff(['treasury']);

    // It counts on the Kigali day it was booked, as every fee does, not on the earlier day the bank paid it.
    expect($closing->effective_date)->not->toBe($booked);
    $this->actingAs($treasury)->get('/admin/finance?from='.$booked.'&to='.$booked)->assertInertia(fn (Assert $page) => $page->has('raises', 1)->etc());
    $this->get('/admin/finance?from='.$closing->effective_date.'&to='.$closing->effective_date)->assertInertia(fn (Assert $page) => $page->where('raises', [])->etc());

    $this->get('/admin/finance')->assertInertia(fn (Assert $page) => $page
        ->where('raises', [['rate' => null, 'no_fee' => 'switched_off', 'partner_rate' => null, 'count' => 1, 'raised' => $money('10800000'), 'fee' => $money('0'),
            'rozine' => $money('0'), 'partner' => $money('0')]])->where('streams.0.charged', [])->where('figures.revenue.amount', '0')->etc());
});

test('a founders\' later rate changes what Finance says is charged now, never what past transactions were charged', function (): void {
    PrimaryIssuanceFixture::close('2026-10-09T22:30:00+00:00');
    DB::table('policy_settings')->insert([['key' => 'platform_fee', 'value' => 400, 'updated_at' => now()], ['key' => 'resale_fee', 'value' => 100, 'updated_at' => now()]]);
    $compliance = sectionStaff(['compliance']);
    app(PlatformFeatures::class)->set($compliance->id, PlatformFeature::PlatformFee, false, 'Held back for the CMA sandbox.', (string) Str::uuid());

    $this->actingAs(sectionStaff(['treasury']))->get('/admin/finance')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('streams.0.rate.value', '4%')->where('streams.0.off', true)->where('streams.0.charged.0.value', '2%')->has('streams.0.charged', 1)
        ->where('streams.0.charged.0.collected.amount', '129600')->where('streams.0.collected.amount', '129600')->where('streams.1.off', true)
        ->where('streams.6.key', 'resale_fee')->where('streams.6.rate.value', '1%')->where('streams.6.off', false)
        ->where('streams.7.off', true)->where('streams.8.off', true)->etc());
});

test('Finance lists every charge: who paid it, on what amount, at which recorded rate and how it was split, a page at a time', function (): void {
    PrimaryIssuanceFixture::close('2026-10-09T22:30:00+00:00');
    DB::table('policy_settings')->insert([['key' => 'platform_fee', 'value' => 400, 'updated_at' => now()]]);
    $entry = DB::table('ledger_entries')->where('kind', 'disbursement_platform_fee')->sole();
    $business = BusinessProfile::query()->sole()->profile['name'];
    $money = fn (string $amount): array => ['currency' => 'RWF', 'amount' => $amount];
    $treasury = sectionStaff(['treasury']);

    $this->actingAs($treasury)->get('/admin/finance')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('charges', ['rows' => [['id' => $entry->id, 'at' => CarbonImmutable::parse($entry->created_at)->utc()->toIso8601String(), 'stream' => 'platform_fee',
            'payer' => $business, 'business' => $business, 'charged_on' => $money('10800000'),
            'rate' => ['unit' => 'percent', 'value' => '2%', 'listing_fee' => null, 'application_fee' => null], 'partner_rate' => '40%',
            'fee' => $money('216000'), 'rozine' => $money('129600'), 'partner' => $money('86400'), 'url' => '/admin/ledger?entry='.$entry->id]],
            'total' => 1, 'next' => null, 'before' => null])->etc());

    $this->get('/admin/finance?before='.$entry->id)->assertInertia(fn (Assert $page) => $page->where('charges.rows', [])->where('charges.total', 1)
        ->where('charges.before', $entry->id)->etc());
    $this->get('/admin/finance?before=nonsense')->assertSessionHasErrors('before');
    $this->actingAs(sectionStaff(['analyst']))->get('/admin/finance')->assertInertia(fn (Assert $page) => $page->missing('charges')->etc());

    $kinds = ['platform_fee_revenue', 'audit_partner_fee_payable'];
    expect(app(LedgerJournal::class)->charges($kinds, 1))->toMatchArray(['total' => 1, 'next' => null]);
});

test('Finance shows what Rozine earned each month, quiet months at zero, and from each Business, within the chosen dates', function (): void {
    PrimaryIssuanceFixture::close('2026-10-09T22:30:00+00:00');
    $posted = CarbonImmutable::parse((string) DB::table('ledger_entries')->where('kind', 'disbursement_platform_fee')->value('created_at'))->setTimezone('Africa/Kigali');
    $business = BusinessProfile::query()->sole();
    $row = fn (string $amount): array => array_map(fn (string $value): array => ['currency' => 'RWF', 'amount' => $value],
        ['platform_fee' => $amount, 'spread' => '0', 'earnings_fee' => '0', 'resale_fee' => '0', 'other' => '0', 'total' => $amount]);
    $treasury = sectionStaff(['treasury']);
    $this->travelTo($posted->addMonthsNoOverflow(2));

    $this->actingAs($treasury)->get('/admin/finance')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('months', [['month' => $posted->format('Y-m'), ...$row('129600')], ['month' => $posted->startOfMonth()->addMonth()->format('Y-m'), ...$row('0')],
            ['month' => $posted->startOfMonth()->addMonths(2)->format('Y-m'), ...$row('0')]])
        ->where('businesses', [['business_id' => $business->id, 'name' => $business->profile['name'], ...$row('129600')]])->etc());

    $day = $posted->toDateString();
    $this->get('/admin/finance?from='.$day.'&to='.$day)->assertInertia(fn (Assert $page) => $page->has('months', 1)->has('businesses', 1)->etc());
    $this->get('/admin/finance?from='.$posted->addDay()->toDateString())->assertInertia(fn (Assert $page) => $page->where('months', [])->where('businesses', [])->etc());

    // A year on, only the latest twelve months show, and the month it was earned in has passed out of them.
    $this->travelTo($posted->addMonthsNoOverflow(12));
    $this->get('/admin/finance')->assertInertia(fn (Assert $page) => $page->has('months', 12)
        ->where('months.0.month', $posted->startOfMonth()->addMonth()->format('Y-m'))->where('figures.revenue.amount', '129600')->etc());
});

test('Engines and Ratings show underwriters the engine settings and the scorecard, and nothing to anyone else', function (): void {
    $approver = sectionStaff(['approver']);
    $this->actingAs($approver)->get('/admin/engines')->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('section', 'engines')->where('engine', EngineSettings::engines()));
    $this->actingAs($approver)->get('/admin/ratings')->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('section', 'ratings')->where('engine', EngineSettings::scorecard()));
    $this->actingAs($approver)->get('/admin/risk')->assertOk()->assertInertia(fn (Assert $page) => $page->where('engine', []));
    $this->actingAs(sectionStaff(['analyst']))->get('/admin/engines')->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('section', 'engines')->where('engine', []));

    $engines = array_column(EngineSettings::engines(), 'value', 'key');
    $scorecard = array_column(EngineSettings::scorecard(), 'value', 'key');
    expect($engines)->toBe(['target_dscr' => '1.50×', 'repeat_monthly_dscr' => '1.50×',
        'min_principal' => 'RWF 3,000,000', 'max_principal' => 'RWF 100,000,000', 'issuance_unit' => 'RWF 5,000',
        'first_issue_months' => '36', 'repeat_issue_months' => '12', 'tenors' => '3–6', 'rate_band' => '11.0–14.0%',
        'platform_fee' => '2%', 'cpa_share' => '40%'])
        ->and($scorecard)->toBe(['coverage' => '30% · 1.00×–1.50×', 'cfads_margin' => '20% · 5%–25%', 'nocf_stability' => '20% · 10%–60%',
            'positive_months' => '10% · 50%–100%', 'history_depth' => '5% · 6–18', 'conduct' => '15%', 'new_issuer_conduct' => '50', 'instalment_conduct' => '70%', 'report_conduct' => '30%', 'adverse_conduct_cap' => '2.9',
            'default_cap' => '1.9', 'strong' => '≥ 4.0', 'stable' => '≥ 3.0', 'weak' => '≥ 2.0', 'distressed' => '< 2.0'])
        ->and(array_values(array_unique(array_column(EngineSettings::scorecard(), 'tab'))))->toBe(['weights', 'movers', 'bands']);
});

test('Ratings lists every rated Business and counts them for whoever may view Businesses', function (): void {
    $rated = BusinessCampaign::factory()->create(['payload' => ['title' => 'Seed stock', 'public_evidence' => ['rating' => ['band' => 'stable', 'score' => '3.1']]]]);
    BusinessCampaign::factory()->create(['payload' => ['title' => 'Unrated']]);
    $profile = BusinessProfile::query()->whereKey($rated->business_id)->sole();
    $profile->forceFill(['profile' => [...$profile->profile, 'name' => 'Isoko Farms', 'industry' => 'Agriculture']])->save();

    $this->actingAs(sectionStaff(['analyst']))->get('/admin/ratings')->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('section', 'ratings')->where('counts', ['rated' => 1])
            ->where('book', [['key' => $rated->business_id, 'business' => 'Isoko Farms', 'sector' => 'Agriculture',
                'rating' => ['band' => 'stable', 'score' => '3.1']]])->where('engine', []));
    $this->actingAs(sectionStaff(['treasury']))->get('/admin/risk')->assertOk()
        ->assertInertia(fn (Assert $page) => $page->missing('book')->missing('counts'));
});

test('App Control shows how much of the sandbox limits the platform uses, and no other section does', function (): void {
    PrimaryIssuanceFixture::close('2026-10-09T22:30:00+00:00');
    $principal = (string) DB::table('primary_holdings')->sum('principal');
    $business = BusinessProfile::query()->sole();

    $this->actingAs(sectionStaff(['analyst']))->get('/admin/app-control')->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('section', 'app_control')->where('sandbox', [
            ['key' => 'businesses', 'used' => '1', 'cap' => '100', 'used_pct' => 1],
            ['key' => 'investors', 'used' => '2', 'cap' => '10000', 'used_pct' => 0],
            ['key' => 'principal', 'used' => $principal, 'cap' => '5000000000', 'used_pct' => intdiv((int) $principal * 100, 5000000000)]])
            ->where('apps.0', ['key' => 'investor', 'features' => [['key' => 'sign_ups', 'state' => 'live'],
                ['key' => 'secondary_market', 'state' => 'not_built'], ['key' => 'academy', 'state' => 'not_built']]])
            ->where('apps.2.key', 'auditor')->has('content', 1)->where('content.0.key', $business->id)->where('content.0.type', 'business')
            ->where('content.0.name', $business->profile['name'])->where('content.0.sector', $business->profile['industry']));
    $this->actingAs(sectionStaff(['analyst']))->get('/admin/engines')->assertOk()
        ->assertInertia(fn (Assert $page) => $page->missing('sandbox')->missing('apps')->missing('content'));
});

test('the frame names the most privileged role, and Payments and Compliance open their live queues for whoever may see them', function (): void {
    $this->actingAs(sectionStaff(['approver']))->get(route('staff.sections.show', ['section' => 'secondary-market']))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('nav.payments.url', '/admin/disbursements'));
    $this->actingAs(sectionStaff(['approver', 'superadmin']))->get(route('staff.sections.show', ['section' => 'secondary-market']))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('viewer.role', 'superadmin')
            ->where('nav.payments.url', '/admin/payments')->where('nav.compliance.url', '/admin/users?kyc=in_review')
            ->where('nav.investors.url', '/admin/investors')
            ->where('nav.businesses.url', '/admin/businesses')->where('nav.auditors.url', '/admin/auditors'));
});

test('Compliance opens the investor identity review queue for compliance officers, and the design page otherwise', function (): void {
    $this->actingAs(sectionStaff(['compliance']))->get(route('staff.sections.show', ['section' => 'secondary-market']))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('nav.compliance.url', '/admin/users?kyc=in_review'));
    $this->actingAs(sectionStaff(['compliance']))->getJson(route('api.v1.staff.investor-verifications.index'))->assertOk()
        ->assertJsonPath('data.nav.compliance.url', '/api/v1/staff/investor-verifications');
    $this->actingAs(sectionStaff(['approver']))->get(route('staff.sections.show', ['section' => 'secondary-market']))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('nav.compliance.url', '/admin/compliance'));
    $this->actingAs(sectionStaff(['compliance']))->get(route('staff.sections.show', ['section' => 'compliance']))
        ->assertRedirect(route('staff.users.index', ['kyc' => 'in_review']));
});

test('Messaging opens Messaging & Automations for whoever may read message history, and the design page otherwise', function (): void {
    $this->actingAs(sectionStaff(['compliance']))->get(route('staff.sections.show', ['section' => 'messaging']))
        ->assertRedirect(route('staff.messaging.index'));
    $this->actingAs(sectionStaff(['approver']))->get(route('staff.sections.show', ['section' => 'messaging']))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/section')->where('section', 'messaging'));
});

test('the frame shows the same two-letter initials as every other console page', function (): void {
    $user = sectionStaff(['analyst']);
    $user->forceFill(['name' => 'Erastus Nkurunziza'])->save();
    $this->actingAs($user)->get(route('staff.sections.show', ['section' => 'secondary-market']))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('viewer.initials', 'EN'));
});

test('the Business directory, Audit Partner network, Primary Market and Payment Center are live screens, not pending sections', function (): void {
    expect(StaffSectionController::SECTIONS)->not->toHaveKeys(['businesses', 'auditors', 'primary-market', 'payments']);
    $this->actingAs(sectionStaff(['analyst']))->get('/admin/businesses')->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/parties')->where('kind', 'business'));
    $this->actingAs(sectionStaff(['analyst']))->get('/admin/auditors')->assertForbidden();
});

test('participants and guests cannot open a console section, and unknown sections do not exist', function (): void {
    $this->actingAs(User::factory()->create(['party_id' => Party::factory()]))->get(route('staff.sections.show', ['section' => 'secondary-market']))
        ->assertForbidden()->assertInertia(fn (Assert $page) => $page->component('identity/access-denied')->where('code', 'STAFF_ACCESS_REQUIRED'));
    $this->actingAs(sectionStaff(['analyst']))->get('/admin/everything')->assertNotFound();
    auth()->logout();
    $this->get(route('staff.sections.show', ['section' => 'secondary-market']))->assertRedirect(route('login'));
});

test('Oversight lists the design\'s Reports, which opens the audit report register from the sidebar and the Audit desk command', function (): void {
    expect(StaffSectionController::SECTIONS)->not->toHaveKey('reports')->and(array_slice(array_keys(StaffSectionController::SECTIONS), 1, 2))
        ->toBe(['risk', 'compliance']);
    $this->actingAs(sectionStaff(['analyst']))->get('/admin/reports')->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/audit-reports')
            ->where('nav.reports', ['url' => '/admin/reports', 'method' => 'get'])
            ->where('nav.policies', ['url' => '/admin/policies', 'method' => 'get']));
    $this->actingAs(sectionStaff(['analyst']))->get(route('staff.dashboard'))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/today')
            ->where('nav.reports', ['url' => '/admin/reports', 'method' => 'get'])
            ->where('nav.policies', ['url' => '/admin/policies', 'method' => 'get']));
});
