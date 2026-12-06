<?php

declare(strict_types=1);

use App\Application\Business\SignBusinessProspectus;
use App\Application\Perks\ManageInvestorPerks;
use App\Application\Perks\ReviewPerkClaims;
use App\Domain\Operations\CommandRejection;
use App\Models\BusinessSite;
use App\Models\InvestorPerk;
use App\Models\PerkClaim;
use App\Models\PerkCounterCode;
use App\Models\PerkPause;
use App\Models\PerkUse;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\QueryException;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use PragmaRX\Google2FA\Google2FA;
use Tests\Support\AuditSealingFixture;
use Tests\Support\PrimaryHoldingFixture;

use function Pest\Laravel\actingAs;

/*
 * Investor perk terms (BRS v4.1 PRK-R01 to PRK-R03, PRK-R08): a business that sells directly to
 * people at a verified site drafts a perk for its raise in the Listing Builder, live-checked for
 * affordability; its Audit Partner confirms it with their authenticator code; then it is fixed and
 * the prospectus cannot be signed while a draft awaits that confirmation.
 */

beforeEach(function (): void {
    $this->withoutVite();
    $this->freezeSecond();
});

/** @return array{fixture: array<string, mixed>, owner: User, partner: User, business: string, application: string} */
function perkJob(bool $direct = true): array
{
    $fixture = AuditSealingFixture::ready();
    AuditSealingFixture::seal($fixture);
    AuditSealingFixture::publish($fixture);
    $partner = $fixture['audit']['partners'][0]['user'];
    $partner->forceFill(['two_factor_secret' => encrypt('JBSWY3DPEHPK3PXP'), 'two_factor_confirmed_at' => now()->subMinute()])->save();
    (new BusinessSite)->forceFill(['business_id' => $fixture['audit']['business'], 'label' => 'Kimihurura bakery', 'latitude' => '-1.953600',
        'longitude' => '30.091100', 'accuracy_m' => 12, 'street' => 'KG 7 Ave 12', 'district' => 'Gasabo', 'sells_direct' => $direct,
        'assignment_id' => $fixture['assignment']->id, 'pinned_by_user_id' => $partner->id, 'pinned_at' => now(), 'request_id' => (string) Str::uuid()])->save();
    // Sealing spent the partner's current code; Fortify refuses a code twice, so forget it.
    Cache::flush();

    return ['fixture' => $fixture, 'owner' => $fixture['audit']['authority']['users'][0], 'partner' => $partner,
        'business' => $fixture['audit']['business'], 'application' => $fixture['application']->id];
}

/**
 * @param  array<string, mixed>  $overrides
 * @return array<string, mixed>
 */
function bakeryPerk(array $overrides = []): array
{
    return ['kind' => 'percent', 'percent' => 10, 'max_per_use' => '500', 'uses_per_month' => 1,
        'items' => [['name' => 'Bread', 'price' => '1500'], ['name' => 'Celebration cake', 'price' => '30000']], ...$overrides];
}

/**
 * @param  array{owner: User, business: string, application: string}  $job
 * @param  array<string, mixed>  $input
 * @return array<string, mixed>
 */
function draftPerk(array $job, array $input): array
{
    return app(ManageInvestorPerks::class)->draft($job['owner']->id, 1, $job['business'], $job['application'], $input, (string) Str::uuid());
}

function refusal(Closure $call): CommandRejection
{
    try {
        $call();
    } catch (CommandRejection $rejection) {
        return $rejection;
    }
    throw new RuntimeException('Expected a refusal.');
}

it('keeps the perk step closed until the CPA confirms the business sells directly to people', function (): void {
    $job = perkJob(direct: false);
    $listing = app(ManageInvestorPerks::class)->listing($job['owner']->id, 1, $job['business'], $job['application']);

    expect($listing)->toMatchArray(['eligible' => false, 'reason' => 'no_direct_site', 'perk' => null, 'locked' => false])
        ->and(refusal(fn () => draftPerk($job, bakeryPerk()))->reason)->toBe('PERK_NOT_ELIGIBLE')
        ->and(InvestorPerk::query()->count())->toBe(0);
});

it('drafts an affordable perk against the raise\'s own figures, refuses one that is not, and replaces or withdraws a draft', function (): void {
    $job = perkJob();
    $listing = draftPerk($job, bakeryPerk());

    expect($listing['eligible'])->toBeTrue()->and($listing['locked'])->toBeFalse()
        ->and($listing['basis'])->toBe(['target' => '10800000', 'median_commitment' => '20000', 'monthly_cash' => '3000000', 'instalment' => '1999800'])
        ->and($listing['perk'])->toMatchArray(['kind' => 'percent', 'percent' => 10, 'max_per_use' => '500', 'uses_per_month' => 1, 'status' => 'draft'])
        ->and($listing['perk']['affordability'])->toEqual(['value_of_one_use' => '500', 'expected_holders' => 540, 'worst_case' => '54000',
            'cash_after_instalment' => '1000200', 'limit' => '100020', 'passes' => true]);

    $costly = refusal(fn () => draftPerk($job, bakeryPerk(['kind' => 'fixed', 'percent' => null, 'max_per_use' => null, 'fixed_amount' => '30000', 'uses_per_month' => 4])));
    expect($costly->reason)->toBe('PERK_NOT_AFFORDABLE')->and($costly->fieldErrors['affordability'][0])->toContain('10% of the cash left after the instalment');

    $replaced = draftPerk($job, bakeryPerk(['uses_per_month' => 2, 'max_per_use' => '400']));
    expect($replaced['perk']['uses_per_month'])->toBe(2)
        ->and(InvestorPerk::query()->whereNull('withdrawn_at')->count())->toBe(1)
        ->and(InvestorPerk::query()->count())->toBe(2);

    $withdrawn = app(ManageInvestorPerks::class)->withdraw($job['owner']->id, 1, $job['business'], $job['application']);
    expect($withdrawn['perk'])->toBeNull()->and(InvestorPerk::query()->whereNull('withdrawn_at')->count())->toBe(0);
});

it('lets the partner confirm the draft with their authenticator code, after which nothing about it changes', function (): void {
    $job = perkJob();
    $draft = draftPerk($job, bakeryPerk())['perk'];
    $perks = app(ManageInvestorPerks::class);

    expect($perks->forAuditor($job['partner']->id, 1, $job['fixture']['assignment']->id))->toHaveCount(1)
        ->and(refusal(fn () => $perks->confirm($job['partner']->id, 1, $job['fixture']['assignment']->id, $draft['id'], '000000'))->reason)->not->toBe('');

    $confirmed = $perks->confirm($job['partner']->id, 1, $job['fixture']['assignment']->id, $draft['id'], (new Google2FA)->getCurrentOtp('JBSWY3DPEHPK3PXP'));
    expect($confirmed[0])->toMatchArray(['id' => $draft['id'], 'status' => 'confirmed'])
        ->and($perks->listing($job['owner']->id, 1, $job['business'], $job['application'])['locked'])->toBeTrue()
        ->and(refusal(fn () => draftPerk($job, bakeryPerk(['percent' => 5])))->reason)->toBe('PERK_LOCKED')
        ->and(refusal(fn () => $perks->withdraw($job['owner']->id, 1, $job['business'], $job['application']))->reason)->toBe('PERK_LOCKED');

    expect(fn () => DB::table('investor_perks')->where('id', $draft['id'])->update(['percent' => 5]))->toThrow(QueryException::class);
    expect(fn () => DB::table('investor_perks')->where('id', $draft['id'])->update(['withdrawn_at' => now()]))->toThrow(QueryException::class);
    expect(fn () => DB::table('investor_perks')->where('id', $draft['id'])->delete())->toThrow(QueryException::class);
});

it('refuses to sign the prospectus while a drafted perk awaits the partner', function (): void {
    $job = perkJob();
    draftPerk($job, bakeryPerk());

    $signed = app(SignBusinessProspectus::class)->handle($job['owner']->id, 1, $job['business'], $job['application'], 0, (string) Str::uuid());

    expect($signed)->toMatchArray(['status' => 'rejected', 'code' => 'PERK_NOT_CONFIRMED']);
});

it('serves the perk step on the Listing Builder and the confirmation on the partner\'s job page over the web', function (): void {
    $job = perkJob();
    $route = ['business' => $job['business'], 'application' => $job['application']];

    actingAs($job['owner'])->get(route('business.applications.prospectus.show', $route))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->component('business/prospectus')
            ->where('perk.eligible', true)->where('perk.can_edit', true)->where('perk.perk', null)->where('perk.default_median', '20000')
            ->where('perk.save.url', route('business.applications.perk.update', $route, false))
            ->where('perk.remove', ['url' => route('business.applications.perk.destroy', $route, false), 'method' => 'delete']));

    actingAs($job['owner'])->put(route('business.applications.perk.update', $route), ['request_id' => (string) Str::uuid(), ...bakeryPerk(['percent' => 101])])
        ->assertSessionHasErrors(['percent' => 'Enter a percentage from 1 to 100.']);
    actingAs($job['owner'])->put(route('business.applications.perk.update', $route), ['request_id' => (string) Str::uuid(), ...bakeryPerk()])
        ->assertRedirect()->assertSessionHasNoErrors();
    $perk = InvestorPerk::query()->sole();

    actingAs($job['partner'])->get('/auditor/jobs/'.$job['fixture']['assignment']->id)->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('perks.0.id', $perk->id)->where('perks.0.status', 'draft')
            ->where('perks.0.confirm.url', route('auditor.jobs.perks.confirm', ['assignment' => $job['fixture']['assignment']->id, 'perk' => $perk->id], false)));
    actingAs($job['partner'])->postJson(route('auditor.jobs.perks.confirm', ['assignment' => $job['fixture']['assignment']->id, 'perk' => $perk->id]), ['code' => '12'])
        ->assertUnprocessable()->assertJsonValidationErrors(['code' => 'Enter the 6-digit code from your authenticator app.']);
    actingAs($job['partner'])->postJson(route('auditor.jobs.perks.confirm', ['assignment' => $job['fixture']['assignment']->id, 'perk' => $perk->id]),
        ['code' => (new Google2FA)->getCurrentOtp('JBSWY3DPEHPK3PXP')])->assertOk()->assertJsonPath('perks.0.status', 'confirmed')->assertJsonPath('perks.0.confirm', null);

    actingAs($job['owner'])->delete(route('business.applications.perk.destroy', $route))
        ->assertSessionHasErrors(['perk' => 'The perk is confirmed or the prospectus is signed, so it can no longer change.']);
});

it('lets the partner mark claims and lift a pause at the visit, after confirming staff are briefed and the code is displayed', function (): void {
    $job = perkJob();
    $assignment = $job['fixture']['assignment']->id;
    $draft = app(ManageInvestorPerks::class)->draft($job['owner']->id, 1, $job['business'], $job['application'], bakeryPerk(), (string) Str::uuid());
    app(ManageInvestorPerks::class)->confirm($job['partner']->id, 1, $assignment, $draft['perk']['id'] ?? '', (new Google2FA)->getCurrentOtp('JBSWY3DPEHPK3PXP'));
    $site = BusinessSite::query()->sole();
    $code = (new PerkCounterCode)->forceFill(['business_id' => $job['business'], 'site_id' => $site->id, 'token' => Str::random(32),
        'issued_by_user_id' => $job['owner']->id, 'issued_at' => now()]);
    $code->save();
    $use = (new PerkUse)->forceFill(['perk_id' => $draft['perk']['id'] ?? '', 'user_id' => $job['owner']->id, 'business_id' => $job['business'],
        'site_id' => $site->id, 'code_id' => $code->id, 'month' => now('Africa/Kigali')->format('Y-m'), 'scanned_at' => now(), 'distance_m' => 4,
        'accuracy_m' => 9, 'status' => 'open', 'request_id' => (string) Str::uuid()]);
    $use->save();
    $claim = (new PerkClaim)->forceFill(['use_id' => $use->id, 'perk_id' => $use->perk_id, 'user_id' => $use->user_id, 'business_id' => $job['business'],
        'site_id' => $site->id, 'month' => $use->month, 'claimed_at' => now(), 'note' => 'Refused at the till', 'outcome' => 'restored']);
    $claim->save();
    $pause = (new PerkPause)->forceFill(['perk_id' => $use->perk_id, 'month' => $use->month, 'paused_at' => now()]);
    $pause->save();

    actingAs($job['partner'])->get('/auditor/jobs/'.$assignment)->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('perk_check.claims.0.note', 'Refused at the till')->where('perk_check.decided', 0)
            ->where('perk_check.pauses.0.resume.url', route('auditor.jobs.perk-pauses.resume', ['assignment' => $assignment, 'pause' => $pause->id], false)));
    actingAs($job['partner'])->postJson(route('auditor.jobs.perk-claims.decide', ['assignment' => $assignment, 'claim' => $claim->id]), ['decision' => 'maybe'])
        ->assertUnprocessable()->assertJsonValidationErrors(['decision' => 'Choose Upheld or Not upheld.']);
    actingAs($job['partner'])->postJson(route('auditor.jobs.perk-claims.decide', ['assignment' => $assignment, 'claim' => $claim->id]), ['decision' => 'upheld'])
        ->assertOk()->assertJsonPath('perk_check.claims', [])->assertJsonPath('perk_check.decided', 1);
    actingAs($job['partner'])->postJson(route('auditor.jobs.perk-claims.decide', ['assignment' => $assignment, 'claim' => $claim->id]), ['decision' => 'not_upheld'])
        ->assertConflict();
    actingAs($job['partner'])->postJson(route('auditor.jobs.perk-pauses.resume', ['assignment' => $assignment, 'pause' => $pause->id]), ['briefed' => true])
        ->assertUnprocessable()->assertJsonValidationErrors(['displayed' => 'Confirm the counter code is displayed.']);
    actingAs($job['partner'])->postJson(route('auditor.jobs.perk-pauses.resume', ['assignment' => $assignment, 'pause' => $pause->id]),
        ['briefed' => true, 'displayed' => true])->assertOk()->assertJsonPath('perk_check.pauses', []);

    expect($claim->refresh()->decision)->toBe('upheld')->and($claim->decided_by_user_id)->toBe($job['partner']->id)
        ->and($pause->refresh()->resumed_at)->not->toBeNull()
        ->and(fn () => DB::table('perk_pauses')->where('id', $pause->id)->update(['resumed_at' => null]))->toThrow(QueryException::class);
});

it('replays a repeated draft, confirms a perk once, and refuses one that is unknown or was withdrawn', function (): void {
    $job = perkJob();
    $perks = app(ManageInvestorPerks::class);
    $request = (string) Str::uuid();
    $draft = $perks->draft($job['owner']->id, 1, $job['business'], $job['application'], bakeryPerk(), $request)['perk'];
    $assignment = $job['fixture']['assignment']->id;

    expect($perks->draft($job['owner']->id, 1, $job['business'], $job['application'], bakeryPerk(['percent' => 5]), $request)['perk'])->toMatchArray(['id' => $draft['id'], 'percent' => 10])
        ->and(InvestorPerk::query()->count())->toBe(1)
        ->and(refusal(fn () => $perks->confirm($job['partner']->id, 1, $assignment, strtolower((string) Str::ulid()), '000000'))->reason)->toBe('PERK_NOT_FOUND');

    $perks->withdraw($job['owner']->id, 1, $job['business'], $job['application']);
    expect(refusal(fn () => $perks->confirm($job['partner']->id, 1, $assignment, $draft['id'], '000000'))->reason)->toBe('PERK_NOT_FOUND');

    $redrafted = draftPerk($job, bakeryPerk())['perk'];
    $confirmed = $perks->confirm($job['partner']->id, 1, $assignment, $redrafted['id'], (new Google2FA)->getCurrentOtp('JBSWY3DPEHPK3PXP'));
    // Confirming again changes nothing and asks for no code.
    expect($perks->confirm($job['partner']->id, 1, $assignment, $redrafted['id'], '000000'))->toBe($confirmed)
        ->and(InvestorPerk::query()->whereKey($redrafted['id'])->value('confirmed_by_user_id'))->toBe($job['partner']->id);
});

it('refuses to confirm a perk once the business no longer sells at a verified site', function (): void {
    $job = perkJob();
    $draft = draftPerk($job, bakeryPerk())['perk'];
    BusinessSite::query()->sole()->forceFill(['ended_at' => now(), 'end_reason' => 'closed'])->save();

    expect(refusal(fn () => app(ManageInvestorPerks::class)->confirm($job['partner']->id, 1, $job['fixture']['assignment']->id, $draft['id'], '000000'))->reason)
        ->toBe('PERK_NOT_ELIGIBLE');
});

it('withdraws a draft over the web', function (): void {
    $job = perkJob();
    draftPerk($job, bakeryPerk());

    actingAs($job['owner'])->delete(route('business.applications.perk.destroy', ['business' => $job['business'], 'application' => $job['application']]))
        ->assertRedirect()->assertSessionHasNoErrors();
    expect(InvestorPerk::query()->whereNull('withdrawn_at')->count())->toBe(0);
});

it('names each missing term when a perk is drafted', function (): void {
    $job = perkJob();
    $route = ['business' => $job['business'], 'application' => $job['application']];

    actingAs($job['owner'])->put(route('business.applications.perk.update', $route), ['request_id' => (string) Str::uuid(),
        ...bakeryPerk(['kind' => 'fixed', 'percent' => null, 'max_per_use' => null, 'fixed_amount' => '0', 'items' => [['name' => '  ', 'price' => '1500']]])])
        ->assertSessionHasErrors(['fixed_amount' => 'Enter the amount off, in RWF.', 'items.0.name' => 'Name the product or service.']);
});

it('has no affordability basis for a raise that is not accepted yet', function (): void {
    $fresh = AuditSealingFixture::ready();

    expect(app(ManageInvestorPerks::class)->listing($fresh['audit']['authority']['users'][0]->id, 1, $fresh['audit']['business'], $fresh['application']->id)['basis'])
        ->toBeNull();
});

it('uses the median commitment of the last 90 days once Rozine has 90 days of commitments', function (): void {
    Carbon::setTestNow(CarbonImmutable::parse('2026-06-01 10:00:00', 'Africa/Kigali'));
    PrimaryHoldingFixture::committed(units: ['1000'], fund: false);
    Carbon::setTestNow(CarbonImmutable::parse('2026-10-10 10:00:00', 'Africa/Kigali'));
    PrimaryHoldingFixture::committed(units: ['1000', '80', '600'], fund: false);
    // Each raise's audit spent the fixture's one synthetic authenticator code; forget it before the perk's own audit seals.
    Cache::flush();
    $job = perkJob();

    // Only the three recent commitments count: their median is the 600-unit one, RWF 3,000,000.
    expect(app(ManageInvestorPerks::class)->listing($job['owner']->id, 1, $job['business'], $job['application'])['basis']['median_commitment'])
        ->toBe('3000000');
});

it('refuses claim answers, decisions and pause lifts for claims and pauses that do not exist', function (): void {
    $job = perkJob();
    $assignment = $job['fixture']['assignment']->id;
    $missing = strtolower((string) Str::ulid());

    expect(refusal(fn () => app(ReviewPerkClaims::class)->answer($job['owner']->id, 1, $job['business'], $missing, 'Receipt 1'))->reason)->toBe('PERK_CLAIM_NOT_FOUND');
    actingAs($job['partner'])->postJson(route('auditor.jobs.perk-claims.decide', ['assignment' => $assignment, 'claim' => $missing]), ['decision' => 'upheld'])
        ->assertNotFound();
    actingAs($job['partner'])->postJson(route('auditor.jobs.perk-pauses.resume', ['assignment' => $assignment, 'pause' => $missing]), ['briefed' => true, 'displayed' => true])
        ->assertNotFound();
});
