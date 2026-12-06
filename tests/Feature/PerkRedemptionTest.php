<?php

declare(strict_types=1);

use App\Application\Perks\Contracts\PerkRedemptions;
use App\Application\Perks\PerkChoiceRequired;
use App\Application\Perks\RedeemPerks;
use App\Application\Perks\ReviewPerkClaims;
use App\Application\Primary\Contracts\InvestorHoldings;
use App\Application\Secondary\Contracts\SecondaryNotes;
use App\Domain\Operations\CommandRejection;
use App\Models\AuditAssignment;
use App\Models\BusinessApplication;
use App\Models\BusinessApplicationQuote;
use App\Models\BusinessApplicationRelease;
use App\Models\BusinessApplicationSubmission;
use App\Models\BusinessCampaign;
use App\Models\BusinessExposureReservation;
use App\Models\BusinessSite;
use App\Models\InvestorPerk;
use App\Models\PerkClaim;
use App\Models\PerkCounterCode;
use App\Models\PerkPause;
use App\Models\PerkUse;
use App\Models\PrimaryHolding;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\QueryException;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\PrimaryIssuanceFixture;

use function Pest\Laravel\actingAs;

/*
 * Using a perk (BRS v4.1 PRK-R04, PRK-R05, PRK-R07): the owner prints and replaces each location's
 * counter code; a holder scans it at the till, within 150 m of the verified site, while a use is
 * left this month; the cashier's "Discount applied" closes the use.
 */

beforeEach(function (): void {
    $this->withoutVite();
});

/** Kimihurura, where the fixture's shop is pinned. */
const SHOP = ['latitude' => -1.9536, 'longitude' => 30.0911];

/** @return array{holder: User, other: User, third: User|null, owner: User, campaign: BusinessCampaign, site: BusinessSite, perk: InvestorPerk} */
function perkShop(int $uses = 2, bool $three = false): array
{
    Carbon::setTestNow(CarbonImmutable::parse('2026-10-10 10:00:00', 'Africa/Kigali'));
    PrimaryIssuanceFixture::close('2026-10-09T22:30:00+00:00', units: ['1000', '80', '1080'], buyers: ['solo', $three ? 'third' : 'solo', 'other']);
    $first = PrimaryHolding::query()->where('units', 1000)->sole();
    $campaign = BusinessCampaign::query()->sole();
    $other = PrimaryHolding::query()->where('units', 1080)->sole();
    $third = $three ? PrimaryHolding::query()->where('units', 80)->sole() : null;
    $assignment = AuditAssignment::query()->where('business_id', $campaign->business_id)->firstOrFail();
    $partner = User::query()->value('id');
    $site = new BusinessSite;
    $site->forceFill(['business_id' => $campaign->business_id, 'label' => 'Kimihurura bakery', 'latitude' => SHOP['latitude'], 'longitude' => SHOP['longitude'],
        'accuracy_m' => 10, 'street' => 'KG 7 Ave', 'district' => 'Gasabo', 'sells_direct' => true, 'assignment_id' => $assignment->id,
        'pinned_by_user_id' => $partner, 'pinned_at' => now('UTC'), 'request_id' => (string) Str::uuid()])->save();
    $perk = new InvestorPerk;
    $perk->forceFill(['business_id' => $campaign->business_id, 'business_application_id' => $campaign->business_application_id, 'kind' => 'percent',
        'percent' => 10, 'max_per_use' => '500', 'uses_per_month' => $uses, 'items' => [['name' => 'Bread', 'price' => '1500']],
        'affordability' => ['value_of_one_use' => '150', 'expected_holders' => 540, 'worst_case' => '32400', 'cash_after_instalment' => '1000000',
            'limit' => '100000', 'passes' => true], 'drafted_by_user_id' => $campaign->actor_user_id, 'drafted_at' => now('UTC'),
        'request_id' => (string) Str::uuid(), 'confirmed_by_user_id' => $partner, 'confirmed_assignment_id' => $assignment->id, 'confirmed_at' => now('UTC')])->save();

    return ['holder' => User::query()->where('party_id', $first->party_id)->sole(), 'other' => User::query()->where('party_id', $other->party_id)->sole(),
        'third' => $third === null ? null : User::query()->where('party_id', $third->party_id)->sole(),
        'owner' => User::query()->findOrFail($campaign->actor_user_id), 'campaign' => $campaign, 'site' => $site->refresh(), 'perk' => $perk->refresh()];
}

function scanAt(User $user, string $token, float $latitude = SHOP['latitude'], float $longitude = SHOP['longitude'], ?string $perkId = null): string
{
    return app(RedeemPerks::class)->scan($user->id, $token, $latitude, $longitude, 12.0, $perkId, (string) Str::uuid());
}

/** @param  array{owner: User, campaign: BusinessCampaign, site: BusinessSite}  $shop */
function codeFor(array $shop): string
{
    app(RedeemPerks::class)->replaceCode($shop['owner']->id, 1, $shop['campaign']->business_id, $shop['site']->id);

    return PerkCounterCode::query()->where('site_id', $shop['site']->id)->whereNull('replaced_at')->sole()->token;
}

function refusedWith(Closure $call): string
{
    try {
        $call();
    } catch (CommandRejection $rejection) {
        return $rejection->reason;
    }

    return 'accepted';
}

it('lets a holder scan the counter code at the site, counts each scan as a use, and stops at the month\'s allowance', function (): void {
    $shop = perkShop(uses: 2);
    $token = codeFor($shop);
    $perks = app(RedeemPerks::class);

    expect($perks->held($shop['holder']->id))->toHaveCount(1)
        ->and($perks->held($shop['holder']->id)[0])->toMatchArray(['business_name' => $perks->counter($shop['owner']->id, 1, $shop['campaign']->business_id)['business_name'], 'uses_left' => 2]);

    $first = scanAt($shop['holder'], $token);
    expect($perks->use($shop['holder']->id, $first))->toMatchArray(['use_number' => 1, 'status' => 'open', 'site_label' => 'Kimihurura bakery']);
    $applied = $perks->apply($shop['holder']->id, $first);
    expect($applied['status'])->toBe('applied')->and($applied['applied_at'])->not->toBeNull();

    expect($perks->use($shop['holder']->id, scanAt($shop['holder'], $token))['use_number'])->toBe(2)
        ->and(refusedWith(fn () => scanAt($shop['holder'], $token)))->toBe('PERK_NO_USES_LEFT')
        ->and($perks->held($shop['holder']->id)[0]['uses_left'])->toBe(0);

    // The allowance resets on the 1st of the month, Kigali time.
    Carbon::setTestNow(CarbonImmutable::parse('2026-11-01 00:05:00', 'Africa/Kigali'));
    expect($perks->held($shop['holder']->id)[0]['uses_left'])->toBe(2);
});

it('refuses a scan away from the site, of a replaced code, by someone holding nothing, or of another investor\'s use', function (): void {
    $shop = perkShop();
    $old = codeFor($shop);
    $token = codeFor($shop);

    expect(refusedWith(fn () => scanAt($shop['holder'], $old)))->toBe('PERK_CODE_UNKNOWN')
        ->and(refusedWith(fn () => scanAt($shop['holder'], $token, -1.9536, 30.0950)))->toBe('PERK_TOO_FAR')
        ->and(refusedWith(fn () => scanAt($shop['holder'], $token, -1.9540, 30.0915)))->toBe('accepted');

    $stranger = User::factory()->create();
    expect(refusedWith(fn () => scanAt($stranger, $token)))->toBe('PERK_NOT_HELD');

    $use = PerkUse::query()->sole();
    expect(refusedWith(fn () => app(RedeemPerks::class)->use($shop['other']->id, $use->id)))->toBe('PERK_USE_NOT_FOUND')
        ->and(fn () => DB::table('perk_uses')->where('id', $use->id)->update(['distance_m' => 0]))->toThrow(QueryException::class)
        ->and(fn () => DB::table('perk_uses')->where('id', $use->id)->delete())->toThrow(QueryException::class)
        ->and(fn () => DB::table('perk_counter_codes')->where('token', $token)->update(['token' => Str::random(32)]))->toThrow(QueryException::class);
});

it('gives no perk once it has ended', function (): void {
    $shop = perkShop();
    $token = codeFor($shop);
    $shop['perk']->forceFill(['ended_at' => now('UTC'), 'end_reason' => 'closed'])->save();

    expect(app(RedeemPerks::class)->held($shop['holder']->id))->toBe([])
        ->and(refusedWith(fn () => scanAt($shop['holder'], $token)))->toBe('PERK_NOT_HELD');
});

it('serves the owner\'s counter page, the guide and the investor\'s scanner and green screen over the web', function (): void {
    $shop = perkShop();
    $business = $shop['campaign']->business_id;

    actingAs($shop['owner'])->get(route('business.perks', ['business' => $business]))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->component('business/perks')->where('locations.0.label', 'Kimihurura bakery')
            ->where('locations.0.code', null)->where('perks.0.percent', 10)
            ->where('locations.0.replace.url', route('business.perks.code', ['business' => $business, 'site' => $shop['site']->id], false)));
    actingAs($shop['owner'])->get(route('business.profile', ['business' => $business]))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('map.counter', ['url' => '/business/'.$business.'/perks', 'method' => 'get']));
    actingAs($shop['owner'])->post(route('business.perks.code', ['business' => $business, 'site' => $shop['site']->id]))->assertRedirect();
    actingAs($shop['owner'])->get(route('business.perks.guide', ['business' => $business]))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->component('business/perk-guide')->where('phone', null)
            ->where('locations.0.code.svg', fn (string $svg): bool => str_starts_with(ltrim(preg_replace('/^<\?xml[^>]*>/', '', $svg) ?? ''), '<svg')));
    $token = PerkCounterCode::query()->sole()->token;

    actingAs($shop['holder'])->get('/perk/'.$token)->assertRedirect(route('investor.perks.scan', ['code' => $token]));
    actingAs($shop['holder'])->get(route('investor.perks.scan', ['code' => $token]))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->component('investor/perk-scan')->where('code', $token)
            ->where('held.0.uses_left', 2)->where('held.0.perk.items', ['Bread']));
    actingAs($shop['holder'])->postJson(route('investor.perks.uses.store'), ['request_id' => (string) Str::uuid(), 'code' => $token,
        'latitude' => SHOP['latitude'], 'longitude' => 30.0950, 'accuracy' => 10])->assertUnprocessable()->assertJsonPath('code', 'PERK_TOO_FAR');
    $url = actingAs($shop['holder'])->postJson(route('investor.perks.uses.store'), ['request_id' => (string) Str::uuid(), 'code' => $token,
        ...SHOP, 'accuracy' => 10])->assertOk()->json('use.url');
    $use = PerkUse::query()->sole();
    expect($url)->toBe(route('investor.perks.uses.show', ['use' => $use->id], false));

    actingAs($shop['holder'])->get($url)->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->component('investor/perk-use')->where('use.use_number', 1)
            ->where('use.perk.uses_per_month', 2)->where('links.apply.url', route('investor.perks.uses.apply', ['use' => $use->id], false)));
    actingAs($shop['holder'])->post(route('investor.perks.uses.apply', ['use' => $use->id]))->assertRedirect();
    expect($use->refresh()->status)->toBe('applied');
});

it('restores the month\'s first claim at once, logs later ones, refuses closed or late uses and reviews a frequent claimant', function (): void {
    $shop = perkShop(uses: 2);
    $token = codeFor($shop);
    $perks = app(RedeemPerks::class);
    $holder = $shop['holder']->id;

    $refused = scanAt($shop['holder'], $token);
    $claimed = $perks->claim($holder, $refused, 'The cashier said the offer ended.');
    expect($claimed)->toMatchArray(['status' => 'restored', 'claimable' => false])
        ->and($perks->held($holder)[0]['uses_left'])->toBe(2)
        ->and(refusedWith(fn () => $perks->claim($holder, $refused, null)))->toBe('PERK_CLAIM_EXISTS')
        ->and(refusedWith(fn () => $perks->apply($holder, $refused)))->toBe('PERK_USE_CLAIMED');

    $applied = scanAt($shop['holder'], $token);
    $perks->apply($holder, $applied);
    expect(refusedWith(fn () => $perks->claim($holder, $applied, null)))->toBe('PERK_CLAIM_CLOSED');

    $second = scanAt($shop['holder'], $token);
    expect($perks->claim($holder, $second, null)['status'])->toBe('claimed')
        ->and($perks->held($holder)[0]['uses_left'])->toBe(0);

    // A claim later than 2 hours after the scan is refused; the use reads "Not closed".
    Carbon::setTestNow(CarbonImmutable::parse('2026-11-02 10:00:00', 'Africa/Kigali'));
    $late = scanAt($shop['holder'], $token);
    Carbon::setTestNow(CarbonImmutable::parse('2026-11-02 12:00:01', 'Africa/Kigali'));
    expect(refusedWith(fn () => $perks->claim($holder, $late, null)))->toBe('PERK_CLAIM_LATE')
        ->and($perks->use($holder, $late)['status'])->toBe('not_closed');

    // Two claims in the last 3 months already: a new month's first claim waits for review instead.
    $next = scanAt($shop['holder'], $token);
    expect($perks->claim($holder, $next, null)['status'])->toBe('claimed')
        ->and(PerkClaim::query()->where('use_id', $next)->sole()->outcome)->toBe('review')
        ->and(array_column($perks->log($holder), 'status'))->toEqualCanonicalizing(['claimed', 'not_closed', 'claimed', 'applied', 'restored']);

    $claim = PerkClaim::query()->firstOrFail();
    expect(fn () => DB::table('perk_claims')->where('id', $claim->id)->update(['outcome' => 'logged']))->toThrow(QueryException::class)
        ->and(fn () => DB::table('perk_claims')->where('id', $claim->id)->delete())->toThrow(QueryException::class);
});

it('pauses the perk on claims from three investors in a month, resumes it the month after the partner lifts it, and ends it on a second pause', function (): void {
    $shop = perkShop(uses: 4, three: true);
    $token = codeFor($shop);
    $perks = app(RedeemPerks::class);
    $claimants = [$shop['holder'], $shop['other'], $shop['third'] ?? throw new LogicException('three holders')];

    foreach (array_slice($claimants, 0, 2) as $user) {
        $perks->claim($user->id, scanAt($user, $token), null);
    }
    expect(PerkPause::query()->count())->toBe(0);
    $perks->claim($claimants[2]->id, scanAt($claimants[2], $token), null);

    $pause = PerkPause::query()->sole();
    expect($pause->month)->toBe('2026-10')
        ->and($perks->held($shop['holder']->id)[0]['paused'])->toBeTrue()
        ->and(refusedWith(fn () => scanAt($shop['holder'], $token)))->toBe('PERK_PAUSED');

    $log = app(ReviewPerkClaims::class)->ownerLog($shop['owner']->id, 1, $shop['campaign']->business_id, null);
    expect($log)->toMatchArray(['month' => '2026-10', 'uses' => 3, 'applied' => 0, 'paused' => true])
        ->and($log['by_hour'])->toBe([['hour' => 10, 'uses' => 3]])
        ->and($log['claims'])->toHaveCount(3)
        ->and(array_keys($log['claims'][0]))->not->toContain('user_id', 'note', 'name');

    // The partner lifts the pause: uses resume from the next month, not at once.
    $pause->forceFill(['resumed_at' => now('UTC'), 'resumed_by_user_id' => $shop['owner']->id])->save();
    expect(refusedWith(fn () => scanAt($shop['holder'], $token)))->toBe('PERK_PAUSED');
    Carbon::setTestNow(CarbonImmutable::parse('2026-11-03 09:00:00', 'Africa/Kigali'));
    expect($perks->held($shop['holder']->id)[0]['paused'])->toBeFalse();

    foreach ($claimants as $user) {
        $perks->claim($user->id, scanAt($user, $token), null);
    }
    expect(PerkPause::query()->count())->toBe(2)
        ->and($shop['perk']->refresh()->end_reason)->toBe('claims')
        ->and($perks->held($shop['holder']->id))->toBe([]);
});

it('bars an investor with three claims not upheld in six months for three months', function (): void {
    $shop = perkShop(uses: 4);
    $token = codeFor($shop);
    $perks = app(RedeemPerks::class);

    foreach (['2026-10-10', '2026-11-10', '2026-12-10'] as $day) {
        Carbon::setTestNow(CarbonImmutable::parse($day.' 10:00:00', 'Africa/Kigali'));
        $perks->claim($shop['holder']->id, scanAt($shop['holder'], $token), null);
    }
    PerkClaim::query()->get()->each(fn (PerkClaim $claim) => $claim->forceFill(['decision' => 'not_upheld',
        'decided_by_user_id' => $shop['owner']->id, 'decided_at' => now('UTC')])->save());

    expect(refusedWith(fn () => scanAt($shop['holder'], $token)))->toBe('PERK_BARRED');
    Carbon::setTestNow(CarbonImmutable::parse('2027-03-11 10:00:00', 'Africa/Kigali'));
    expect(refusedWith(fn () => scanAt($shop['holder'], $token)))->toBe('accepted');
});

it('serves claims to the investor and the owner over the web, without the investor\'s name', function (): void {
    $shop = perkShop();
    $business = $shop['campaign']->business_id;
    $token = codeFor($shop);
    $use = scanAt($shop['holder'], $token);

    actingAs($shop['holder'])->get(route('investor.perks.uses.show', ['use' => $use]))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('use.claim.url', route('investor.perks.uses.claim', ['use' => $use], false)));
    actingAs($shop['holder'])->post(route('investor.perks.uses.claim', ['use' => $use]), ['note' => str_repeat('x', 501)])->assertSessionHasErrors('note');
    actingAs($shop['holder'])->post(route('investor.perks.uses.claim', ['use' => $use]), ['note' => 'Refused at the till'])->assertRedirect()->assertSessionHasNoErrors();
    actingAs($shop['holder'])->post(route('investor.perks.uses.claim', ['use' => $use]))->assertSessionHasErrors(['claim' => 'This use is already claimed.']);
    actingAs($shop['holder'])->get(route('investor.perks.scan'))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('log.0.status', 'restored')->where('log.0.claim', null)->where('held.0.paused', false));

    $claim = PerkClaim::query()->sole();
    actingAs($shop['owner'])->get(route('business.perks', ['business' => $business]))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('log.uses', 1)->where('log.claims.0.site_label', 'Kimihurura bakery')
            ->missing('log.claims.0.note')->where('log.claims.0.answer_link.url', route('business.perks.claims.answer', ['business' => $business, 'claim' => $claim->id], false)));
    actingAs($shop['owner'])->post(route('business.perks.claims.answer', ['business' => $business, 'claim' => $claim->id]), ['answer' => 'Receipt 4471'])
        ->assertRedirect()->assertSessionHasNoErrors();
    actingAs($shop['owner'])->post(route('business.perks.claims.answer', ['business' => $business, 'claim' => $claim->id]), ['answer' => 'Again'])
        ->assertSessionHasErrors(['answer' => 'A claim can be answered once, within 7 days.']);
    expect($claim->refresh()->owner_answer)->toBe('Receipt 4471');
});

it('replays a repeated scan only for its own investor, and refuses a closed site, a perk not held there or a use that does not exist', function (): void {
    $shop = perkShop();
    $token = codeFor($shop);
    $perks = app(RedeemPerks::class);
    $request = (string) Str::uuid();
    $use = $perks->scan($shop['holder']->id, $token, SHOP['latitude'], SHOP['longitude'], 12.0, null, $request);

    expect($perks->scan($shop['holder']->id, $token, SHOP['latitude'], SHOP['longitude'], 12.0, null, $request))->toBe($use)
        ->and(refusedWith(fn () => $perks->scan($shop['other']->id, $token, SHOP['latitude'], SHOP['longitude'], 12.0, null, $request)))->toBe('PERK_USE_NOT_FOUND')
        ->and(refusedWith(fn () => scanAt($shop['other'], $token, perkId: strtolower((string) Str::ulid()))))->toBe('PERK_NOT_HELD')
        ->and(refusedWith(fn () => $perks->apply($shop['holder']->id, strtolower((string) Str::ulid()))))->toBe('PERK_USE_NOT_FOUND');

    $shop['site']->forceFill(['ended_at' => now(), 'end_reason' => 'closed'])->save();
    expect(refusedWith(fn () => scanAt($shop['other'], $token)))->toBe('PERK_CODE_UNKNOWN');
});

it('offers no perk while its note cannot be read as running', function (): void {
    $shop = perkShop();
    app()->instance(SecondaryNotes::class, new class implements SecondaryNotes
    {
        public function find(string $noteId): ?array
        {
            return null;
        }
    });

    expect(app(RedeemPerks::class)->held($shop['holder']->id))->toBe([]);
});

it('asks the investor to choose when two notes of the business carry perks', function (): void {
    $shop = perkShop();
    $token = codeFor($shop);
    $held = app(RedeemPerks::class)->held($shop['holder']->id)[0]['perk'];
    app()->instance(PerkRedemptions::class, Mockery::mock(PerkRedemptions::class, function ($mock) use ($held): void {
        $mock->shouldReceive('scan')->once()->andThrow(new PerkChoiceRequired([$held, [...$held, 'id' => 'second-perk']]));
    }));

    actingAs($shop['holder'])->postJson(route('investor.perks.uses.store'), ['request_id' => (string) Str::uuid(), 'code' => $token, ...SHOP, 'accuracy' => 10])
        ->assertConflict()->assertJsonPath('code', 'PERK_CHOOSE')->assertJsonPath('perks.0.id', $held['id'])->assertJsonPath('perks.1.id', 'second-perk')
        ->assertJsonPath('perks.0.items', ['Bread']);
});

it('asks a holder of two notes with perks at the business which perk a scan is for, then counts the one they choose', function (): void {
    $shop = perkShop();
    $token = codeFor($shop);
    // A second note at the same business, with its own confirmed perk, that the holder also holds.
    $application = BusinessApplication::factory()->create(['business_id' => $shop['campaign']->business_id]);
    $quote = BusinessApplicationQuote::factory()->create(['business_application_id' => $application->id]);
    $submission = BusinessApplicationSubmission::factory()->create(['business_application_quote_id' => $quote->id]);
    $reservation = BusinessExposureReservation::factory()->create(['business_application_submission_id' => $submission->id]);
    $release = BusinessApplicationRelease::factory()->create(['exposure_reservation_id' => $reservation->id]);
    $second = BusinessCampaign::factory()->create(['business_application_release_id' => $release->id]);
    $perk = $shop['perk']->replicate(['id', 'business_application_id', 'request_id']);
    $perk->forceFill(['business_application_id' => $application->id, 'request_id' => (string) Str::uuid(), 'uses_per_month' => 1])->save();
    $holdings = app(InvestorHoldings::class);
    $notes = app(SecondaryNotes::class);
    app()->instance(InvestorHoldings::class, Mockery::mock(InvestorHoldings::class, function ($mock) use ($holdings, $second): void {
        $mock->shouldReceive('forInvestor')->andReturnUsing(fn (int $userId): array => [...$holdings->forInvestor($userId), ['campaign_id' => $second->id]]);
    }));
    app()->instance(SecondaryNotes::class, Mockery::mock(SecondaryNotes::class, function ($mock) use ($notes, $shop): void {
        $mock->shouldReceive('find')->andReturnUsing(fn (string $noteId): ?array => $notes->find($shop['campaign']->id));
    }));

    $choice = null;
    try {
        scanAt($shop['holder'], $token);
    } catch (PerkChoiceRequired $required) {
        $choice = $required;
    }
    expect($choice)->not->toBeNull()
        ->and(array_column($choice->perks, 'id'))->toEqualCanonicalizing([$shop['perk']->id, $perk->id])
        ->and(PerkUse::query()->count())->toBe(0);
    scanAt($shop['holder'], $token, perkId: $perk->id);
    expect(PerkUse::query()->sole()->perk_id)->toBe($perk->id);
});
