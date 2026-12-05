<?php

declare(strict_types=1);

use App\Application\Perks\RedeemPerks;
use App\Domain\Operations\CommandRejection;
use App\Models\AuditAssignment;
use App\Models\BusinessCampaign;
use App\Models\BusinessSite;
use App\Models\InvestorPerk;
use App\Models\PerkCounterCode;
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

/** @return array{holder: User, other: User, owner: User, campaign: BusinessCampaign, site: BusinessSite, perk: InvestorPerk} */
function perkShop(int $uses = 2): array
{
    Carbon::setTestNow(CarbonImmutable::parse('2026-10-10 10:00:00', 'Africa/Kigali'));
    PrimaryIssuanceFixture::close('2026-10-09T22:30:00+00:00', units: ['1000', '80', '1080'], buyers: ['solo', 'solo', 'other']);
    $first = PrimaryHolding::query()->where('units', 1000)->sole();
    $campaign = BusinessCampaign::query()->sole();
    $other = PrimaryHolding::query()->where('party_id', '!=', $first->party_id)->firstOrFail();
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
        ->assertInertia(fn (Assert $page): Assert => $page->component('business/perk-guide')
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
