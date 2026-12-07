<?php

declare(strict_types=1);

use App\Application\Map\Contracts\NearbyAlertRecords;
use App\Application\Map\NearbyAlerts;
use App\Models\AuditAssignment;
use App\Models\BusinessCampaign;
use App\Models\BusinessSite;
use App\Models\InvestorPerk;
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
 * BRS v4.1 MAP-R04: nearby alerts are off by default; once switched on (consent kept with its
 * wording version) the phone holds only the Exact-pin locations of businesses the Investor holds,
 * tells Rozine only which business it is near, and gets at most 2 alerts a business in 7 days and
 * 1 a day in total. No position is ever sent or stored.
 */

/** @return array{user: User, campaign: BusinessCampaign} */
function nearbyHeld(): array
{
    Carbon::setTestNow(CarbonImmutable::parse('2026-10-10 10:00:00', 'Africa/Kigali'));
    PrimaryIssuanceFixture::close('2026-10-09T22:30:00+00:00', units: ['1000', '80', '1080'], buyers: ['solo', 'solo', 'other']);
    $first = PrimaryHolding::query()->where('units', 1000)->sole();

    return ['user' => User::query()->where('party_id', $first->party_id)->sole(), 'campaign' => BusinessCampaign::query()->sole()];
}

function nearbyPin(string $businessId, float $latitude, float $longitude): void
{
    $site = new BusinessSite;
    $site->forceFill(['business_id' => $businessId, 'label' => 'Kimihurura café', 'latitude' => $latitude, 'longitude' => $longitude, 'accuracy_m' => 10,
        'street' => 'KG 7 Ave', 'district' => 'Gasabo', 'sells_direct' => true, 'assignment_id' => AuditAssignment::query()->where('business_id', $businessId)->value('id'),
        'pinned_by_user_id' => User::query()->value('id'), 'pinned_at' => now('UTC'), 'request_id' => (string) Str::uuid()])->save();
}

function nearbyShown(string $businessId, string $visibility): void
{
    DB::table('business_profiles')->where('id', $businessId)->update(['map_visibility' => $visibility, 'map_visibility_set_at' => now('UTC')]);
}

/** @return array<string, mixed> */
function nearbyReport(User $user, string $businessId): array
{
    return actingAs($user)->postJson(route('investor.nearby.near'), ['request_id' => (string) Str::uuid(), 'businesses' => [$businessId]])
        ->assertOk()->json();
}

it('is off by default and records consent with its wording when switched on and off', function (): void {
    ['user' => $user, 'campaign' => $campaign] = nearbyHeld();
    nearbyShown($campaign->business_id, 'exact');
    nearbyPin($campaign->business_id, -1.9536, 30.0911);

    actingAs($user)->get(route('investor.profile', ['section' => 'alerts']))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('nearby.enabled', false)->where('nearby.given_at', null)
            ->where('nearby.save', ['url' => '/investor/nearby-alerts/settings', 'method' => 'put'])->where('links.alerts.url', '/investor/profile?section=alerts'));
    actingAs($user)->getJson(route('investor.nearby.locations'))->assertOk()->assertExactJson(['enabled' => false, 'businesses' => []]);
    expect(nearbyReport($user, $campaign->business_id))->toBe(['alert' => null]);

    actingAs($user)->put(route('investor.nearby.choose'), ['enabled' => true])->assertRedirect(route('investor.profile', ['section' => 'alerts']));
    actingAs($user)->put(route('investor.nearby.choose'), ['enabled' => true])->assertRedirect();
    expect(DB::table('nearby_alert_consents')->where('user_id', $user->id)->get(['wording_version', 'withdrawn_at'])->map(fn (object $row): array => (array) $row)->all())
        ->toBe([['wording_version' => NearbyAlerts::WORDING_VERSION, 'withdrawn_at' => null]]);
    actingAs($user)->get(route('investor.profile', ['section' => 'alerts']))
        ->assertInertia(fn (Assert $page): Assert => $page->where('nearby.enabled', true)->whereType('nearby.given_at', 'string'));

    actingAs($user)->put(route('investor.nearby.choose'), ['enabled' => false])->assertRedirect();
    expect(DB::table('nearby_alert_consents')->whereNull('withdrawn_at')->count())->toBe(0)
        ->and(DB::table('nearby_alert_consents')->count())->toBe(1);
    actingAs($user)->getJson(route('investor.nearby.locations'))->assertExactJson(['enabled' => false, 'businesses' => []]);
});

it('gives the phone only Exact-pin locations of held businesses, never District only or Hidden', function (): void {
    ['user' => $user, 'campaign' => $campaign] = nearbyHeld();
    nearbyShown($campaign->business_id, 'exact');
    nearbyPin($campaign->business_id, -1.9536, 30.0911);
    actingAs($user)->put(route('investor.nearby.choose'), ['enabled' => true]);

    $business = actingAs($user)->getJson(route('investor.nearby.locations'))->assertOk()->assertJsonPath('enabled', true)->json('businesses.0');
    expect($business['id'])->toBe($campaign->business_id)
        ->and($business['sites'])->toBe([['latitude' => -1.9536, 'longitude' => 30.0911]])
        ->and($business['perk'])->toBeNull()
        ->and($business['link']['url'])->toStartWith('/investor/holdings/');

    foreach (['district', 'hidden'] as $visibility) {
        nearbyShown($campaign->business_id, $visibility);
        actingAs($user)->getJson(route('investor.nearby.locations'))->assertJsonPath('businesses', []);
        expect(nearbyReport($user, $campaign->business_id))->toBe(['alert' => null]);
    }
    expect(DB::table('nearby_alerts')->count())->toBe(0);
});

it('sends at most one alert a day and two a business in any 7 days, and stores only which business and when', function (): void {
    ['user' => $user, 'campaign' => $campaign] = nearbyHeld();
    $businessId = $campaign->business_id;
    nearbyShown($businessId, 'exact');
    nearbyPin($businessId, -1.9536, 30.0911);
    actingAs($user)->put(route('investor.nearby.choose'), ['enabled' => true]);

    $requestId = (string) Str::uuid();
    $first = actingAs($user)->postJson(route('investor.nearby.near'), ['request_id' => $requestId, 'businesses' => [$businessId, strtolower((string) Str::ulid())]])
        ->assertOk()->json('alert');
    expect($first['business']['id'])->toBe($businessId)
        ->and($first['opened'])->toBe(['url' => '/investor/nearby-alerts/'.$first['id'].'/opened', 'method' => 'post']);
    // The same report again is the same alert, not a second one.
    actingAs($user)->postJson(route('investor.nearby.near'), ['request_id' => $requestId, 'businesses' => [$businessId]])->assertJsonPath('alert.id', $first['id']);
    // One a day in total, at any hour.
    Carbon::setTestNow(CarbonImmutable::parse('2026-10-10 23:50:00', 'Africa/Kigali'));
    expect(nearbyReport($user, $businessId))->toBe(['alert' => null]);
    Carbon::setTestNow(CarbonImmutable::parse('2026-10-11 00:10:00', 'Africa/Kigali'));
    expect(nearbyReport($user, $businessId)['alert'])->not->toBeNull();
    // A third alert for the same business within 7 days is never sent.
    Carbon::setTestNow(CarbonImmutable::parse('2026-10-12 12:00:00', 'Africa/Kigali'));
    expect(nearbyReport($user, $businessId))->toBe(['alert' => null]);
    Carbon::setTestNow(CarbonImmutable::parse('2026-10-17 10:01:00', 'Africa/Kigali'));
    expect(nearbyReport($user, $businessId)['alert'])->not->toBeNull();

    expect(array_keys((array) DB::table('nearby_alerts')->first()))->toBe(['id', 'user_id', 'business_id', 'sent_at', 'opened_at', 'request_id'])
        ->and(DB::table('nearby_alerts')->count())->toBe(3);

    actingAs($user)->post(route('investor.nearby.opened', ['alert' => $first['id']]))->assertNoContent();
    actingAs($user)->post(route('investor.nearby.opened', ['alert' => $first['id']]))->assertNoContent();
    expect(DB::table('nearby_alerts')->whereNotNull('opened_at')->count())->toBe(1);
    $other = User::factory()->create();
    actingAs($other)->post(route('investor.nearby.opened', ['alert' => $first['id']]))->assertForbidden();
    actingAs($user)->postJson(route('investor.nearby.near'), ['request_id' => 'x', 'businesses' => [], 'latitude' => 1])->assertUnprocessable();
});

it('keeps consent and alert rows to their one change', function (): void {
    ['user' => $user, 'campaign' => $campaign] = nearbyHeld();
    nearbyShown($campaign->business_id, 'exact');
    nearbyPin($campaign->business_id, -1.9536, 30.0911);
    actingAs($user)->put(route('investor.nearby.choose'), ['enabled' => true]);
    nearbyReport($user, $campaign->business_id);

    expect(fn () => DB::table('nearby_alerts')->update(['business_id' => $campaign->business_id, 'sent_at' => now('UTC')->addDay()]))
        ->toThrow(QueryException::class);
    expect(fn () => DB::table('nearby_alert_consents')->delete())->toThrow(QueryException::class);
});

it('carries the perk and its uses left with a held business, and renews consent when the wording changes', function (): void {
    ['user' => $user, 'campaign' => $campaign] = nearbyHeld();
    nearbyShown($campaign->business_id, 'exact');
    nearbyPin($campaign->business_id, -1.9536, 30.0911);
    $assignment = AuditAssignment::query()->where('business_id', $campaign->business_id)->value('id');
    $partner = User::query()->value('id');
    (new InvestorPerk)->forceFill(['business_id' => $campaign->business_id, 'business_application_id' => $campaign->business_application_id, 'kind' => 'percent',
        'percent' => 10, 'max_per_use' => '500', 'uses_per_month' => 2, 'items' => [['name' => 'Bread', 'price' => '1500']],
        'affordability' => ['value_of_one_use' => '150', 'expected_holders' => 540, 'worst_case' => '32400', 'cash_after_instalment' => '1000000',
            'limit' => '100000', 'passes' => true], 'drafted_by_user_id' => $campaign->actor_user_id, 'drafted_at' => now('UTC'),
        'request_id' => (string) Str::uuid(), 'confirmed_by_user_id' => $partner, 'confirmed_assignment_id' => $assignment, 'confirmed_at' => now('UTC')])->save();
    $records = app(NearbyAlertRecords::class);
    $records->give($user->id, 'nearby-alerts-earlier', CarbonImmutable::now('UTC')->subDay());
    actingAs($user)->put(route('investor.nearby.choose'), ['enabled' => true])->assertRedirect();

    expect(DB::table('nearby_alert_consents')->where('user_id', $user->id)->orderBy('given_at')->pluck('wording_version')->all())
        ->toBe(['nearby-alerts-earlier', NearbyAlerts::WORDING_VERSION])
        ->and(DB::table('nearby_alert_consents')->where('user_id', $user->id)->whereNull('withdrawn_at')->pluck('wording_version')->all())
        ->toBe([NearbyAlerts::WORDING_VERSION]);

    $business = actingAs($user)->getJson(route('investor.nearby.locations'))->assertOk()->json('businesses.0');
    expect($business['perk']['uses_left'])->toBe(2)
        ->and($records->opened($user->id, strtolower((string) Str::ulid()), CarbonImmutable::now('UTC')))->toBeFalse();
});
