<?php

declare(strict_types=1);

use App\Models\AuditAssignment;
use App\Models\BusinessCampaign;
use App\Models\BusinessSite;
use App\Models\InvestorPerk;
use App\Models\PrimaryHolding;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\PrimaryIssuanceFixture;
use Tests\Support\StaffFixture;

use function Pest\Laravel\actingAs;

/*
 * BRS v4.1 ADM-R13: admin sees whether the map, nearby alerts and perks bring investors back.
 * Weekly map users, investments from the map, alerts sent and opened, perk uses after an alert,
 * businesses offering perks, monthly uses and claims, and each perk's cost against its limit.
 * Aggregates only: what was used is recorded, never where.
 */

/** @return array{holder: User, campaign: BusinessCampaign, perk: InvestorPerk, site: BusinessSite} */
function measuredShop(): array
{
    Carbon::setTestNow(CarbonImmutable::parse('2026-10-10 10:00:00', 'Africa/Kigali'));
    PrimaryIssuanceFixture::close('2026-10-09T22:30:00+00:00', units: ['1000', '80', '1080'], buyers: ['solo', 'solo', 'other']);
    $first = PrimaryHolding::query()->where('units', 1000)->sole();
    $campaign = BusinessCampaign::query()->sole();
    $assignment = AuditAssignment::query()->where('business_id', $campaign->business_id)->firstOrFail();
    $partner = User::query()->value('id');
    $site = new BusinessSite;
    $site->forceFill(['business_id' => $campaign->business_id, 'label' => 'Kimihurura bakery', 'latitude' => -1.9536, 'longitude' => 30.0911,
        'accuracy_m' => 10, 'street' => 'KG 7 Ave', 'district' => 'Gasabo', 'sells_direct' => true, 'assignment_id' => $assignment->id,
        'pinned_by_user_id' => $partner, 'pinned_at' => now('UTC'), 'request_id' => (string) Str::uuid()])->save();
    $perk = new InvestorPerk;
    $perk->forceFill(['business_id' => $campaign->business_id, 'business_application_id' => $campaign->business_application_id, 'kind' => 'percent',
        'percent' => 10, 'max_per_use' => '500', 'uses_per_month' => 2, 'items' => [['name' => 'Bread', 'price' => '1500']],
        'affordability' => ['value_of_one_use' => '150', 'expected_holders' => 540, 'worst_case' => '32400', 'cash_after_instalment' => '1000000',
            'limit' => '100000', 'passes' => true], 'drafted_by_user_id' => $campaign->actor_user_id, 'drafted_at' => now('UTC'),
        'request_id' => (string) Str::uuid(), 'confirmed_by_user_id' => $partner, 'confirmed_assignment_id' => $assignment->id, 'confirmed_at' => now('UTC')])->save();

    return ['holder' => User::query()->where('party_id', $first->party_id)->sole(), 'campaign' => $campaign, 'perk' => $perk->refresh(), 'site' => $site->refresh()];
}

/**
 * A perk use at the counter at the given Kigali time; returns its id.
 *
 * @param  array{holder: User, campaign: BusinessCampaign, perk: InvestorPerk, site: BusinessSite}  $shop
 */
function measuredUse(array $shop, string $at): string
{
    $codeId = DB::table('perk_counter_codes')->where('site_id', $shop['site']->id)->whereNull('replaced_at')->value('id');
    if ($codeId === null) {
        $codeId = strtolower((string) Str::ulid());
        DB::table('perk_counter_codes')->insert(['id' => $codeId, 'business_id' => $shop['campaign']->business_id, 'site_id' => $shop['site']->id,
            'token' => Str::random(32), 'issued_by_user_id' => $shop['campaign']->actor_user_id, 'issued_at' => now('UTC')]);
    }
    $id = strtolower((string) Str::ulid());
    $time = CarbonImmutable::parse($at, 'Africa/Kigali');
    DB::table('perk_uses')->insert(['id' => $id, 'perk_id' => $shop['perk']->id, 'user_id' => $shop['holder']->id, 'business_id' => $shop['campaign']->business_id,
        'site_id' => $shop['site']->id, 'code_id' => $codeId, 'month' => $time->format('Y-m'), 'scanned_at' => $time->utc(), 'distance_m' => 10,
        'accuracy_m' => 10, 'status' => 'open', 'request_id' => (string) Str::uuid()]);

    return $id;
}

it('counts a use of the map once a day per kind, and only what was used', function (): void {
    ['holder' => $holder, 'campaign' => $campaign] = measuredShop();

    actingAs($holder)->postJson(route('investor.map-usage'), ['kind' => 'opened'])->assertNoContent();
    actingAs($holder)->postJson(route('investor.map-usage'), ['kind' => 'opened', 'latitude' => -1.95])->assertNoContent();
    actingAs($holder)->postJson(route('investor.map-usage'), ['kind' => 'raising', 'campaign_id' => $campaign->id])->assertNoContent();
    actingAs($holder)->postJson(route('investor.map-usage'), ['kind' => 'deal', 'campaign_id' => strtoupper($campaign->id)])->assertNoContent();
    actingAs($holder)->postJson(route('investor.map-usage'), ['kind' => 'deal', 'campaign_id' => $campaign->id])->assertNoContent();
    actingAs($holder)->postJson(route('investor.map-usage'), ['kind' => 'deal'])->assertUnprocessable();
    actingAs($holder)->postJson(route('investor.map-usage'), ['kind' => 'nearby'])->assertUnprocessable();

    expect(DB::table('map_usage')->orderBy('kind')->get(['user_id', 'day', 'kind', 'campaign_id'])->map(fn (object $row): array => (array) $row)->all())->toBe([
        ['user_id' => $holder->id, 'day' => '2026-10-10', 'kind' => 'deal', 'campaign_id' => strtolower($campaign->id)],
        ['user_id' => $holder->id, 'day' => '2026-10-10', 'kind' => 'opened', 'campaign_id' => null],
        ['user_id' => $holder->id, 'day' => '2026-10-10', 'kind' => 'raising', 'campaign_id' => null],
    ])->and(array_keys((array) DB::table('map_usage')->first()))->toBe(['id', 'user_id', 'day', 'kind', 'campaign_id', 'created_at']);

    $this->post(route('logout'));
    $this->postJson(route('investor.map-usage'), ['kind' => 'opened'])->assertUnauthorized();
});

it('shows admin the weekly map, alert and perk figures and each perk cost against its limit', function (): void {
    $this->withoutVite();
    $shop = measuredShop();
    ['holder' => $holder, 'campaign' => $campaign] = $shop;
    $confirmed = CarbonImmutable::parse((string) DB::table('primary_commitments')->join('primary_reservations', 'primary_reservations.id', '=', 'primary_commitments.primary_reservation_id')
        ->where('primary_reservations.party_id', $holder->party_id)->min('primary_commitments.confirmed_at'))->setTimezone('Africa/Kigali');
    $day = $confirmed->toDateString();
    foreach (['opened', 'raising'] as $kind) {
        DB::table('map_usage')->insert(['id' => strtolower((string) Str::ulid()), 'user_id' => $holder->id, 'day' => $day, 'kind' => $kind, 'created_at' => now('UTC')]);
    }
    DB::table('map_usage')->insert(['id' => strtolower((string) Str::ulid()), 'user_id' => $holder->id, 'day' => $day, 'kind' => 'deal',
        'campaign_id' => strtolower($campaign->id), 'created_at' => now('UTC')]);

    DB::table('nearby_alert_consents')->insert(['id' => strtolower((string) Str::ulid()), 'user_id' => $holder->id, 'wording_version' => 'nearby-alerts-2026-12-05', 'given_at' => now('UTC')]);
    DB::table('nearby_alerts')->insert(['id' => strtolower((string) Str::ulid()), 'user_id' => $holder->id, 'business_id' => $campaign->business_id,
        'sent_at' => CarbonImmutable::parse('2026-10-08 10:00', 'Africa/Kigali')->utc(), 'opened_at' => CarbonImmutable::parse('2026-10-08 10:05', 'Africa/Kigali')->utc(),
        'request_id' => (string) Str::uuid()]);
    measuredUse($shop, '2026-10-08 11:30');
    $late = measuredUse($shop, '2026-10-09 09:00');
    DB::table('perk_claims')->insert(['id' => strtolower((string) Str::ulid()), 'use_id' => $late, 'perk_id' => $shop['perk']->id, 'user_id' => $holder->id,
        'business_id' => $campaign->business_id, 'site_id' => $shop['site']->id, 'month' => '2026-10', 'claimed_at' => now('UTC'), 'outcome' => 'review',
        'decision' => 'upheld', 'decided_by_user_id' => $shop['campaign']->actor_user_id, 'decided_at' => now('UTC')]);

    $staff = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($staff, ['superadmin'], 'Map and perks figures.');
    $props = [];
    actingAs($staff)->get(route('staff.map-perks.index'))->assertOk()->assertInertia(function (Assert $page) use (&$props): void {
        $page->component('admin/map-perks');
        $props = $page->toArray()['props'];
    });

    expect($props['contract_version'])->toBe('staff-map-perks-v1')
        ->and(array_column($props['weeks'], 'week_start'))->toBe(['2026-08-17', '2026-08-24', '2026-08-31', '2026-09-07', '2026-09-14', '2026-09-21', '2026-09-28', '2026-10-05'])
        ->and($props['alerts'])->toBe(['on' => 1, 'investors' => 2])
        ->and($props['perks'])->toMatchArray(['offering' => 1, 'paused' => 0, 'ended' => 0])
        ->and(array_column($props['perks']['months'], 'month'))->toBe(['2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10'])
        ->and($props['perks']['months'][5])->toBe(['month' => '2026-10', 'uses' => 2, 'claims' => 1, 'decided' => 1, 'upheld' => 1])
        ->and($props['perks']['costs'])->toBe([['business_id' => $campaign->business_id, 'name' => $props['perks']['costs'][0]['name'], 'uses' => 2,
            'cost_at_most' => '300', 'limit' => '100000', 'over' => false]]);

    /** @var list<array<string, int|string>> $rows */
    $rows = $props['weeks'];
    $weeks = array_column($rows, null, 'week_start');
    $confirmedWeek = $confirmed->startOfWeek(CarbonImmutable::MONDAY)->toDateString();
    expect($weeks[$confirmedWeek])->toMatchArray(['map_users' => 1, 'raising_users' => 1, 'map_investments' => 2]) // both of the holder's commitments to the raise opened from the map
        ->and($weeks['2026-10-05'])->toMatchArray(['alerts_sent' => 1, 'alerts_opened' => 1, 'perk_uses_after_alert' => 1])
        ->and(array_sum(array_column($rows, 'alerts_sent')))->toBe(1);

    $investor = User::factory()->create();
    actingAs($investor)->get(route('staff.map-perks.index'))->assertForbidden();
});
