<?php

declare(strict_types=1);

use App\Application\Business\Contracts\InvestorDealCatalogue;
use App\Application\Map\Contracts\BusinessSites;
use App\Application\Map\GetPortfolioMap;
use App\Application\Primary\Contracts\HoldingPayouts;
use App\Application\Secondary\Contracts\NoteUnitHolders;
use App\Models\AuditAssignment;
use App\Models\BusinessCampaign;
use App\Models\BusinessSite;
use App\Models\PrimaryHolding;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Mockery\MockInterface;
use Tests\Support\InvestorWalletFixture;
use Tests\Support\PrimaryIssuanceFixture;
use Tests\Support\PrimaryReservationFixture;
use Tests\TestCase;

/*
 * BRS v4.1 MAP-R02 / MAP-R03: the Portfolio map shows the businesses the Investor holds and the
 * businesses raising now, as each business chose: Exact pins, a District circle, or nothing.
 */

/** @return array{user: User, campaign: BusinessCampaign, holdings: list<PrimaryHolding>} */
function mapHeld(): array
{
    Carbon::setTestNow(CarbonImmutable::parse('2026-10-10 10:00:00', 'Africa/Kigali'));
    PrimaryIssuanceFixture::close('2026-10-09T22:30:00+00:00', units: ['1000', '80', '1080'], buyers: ['solo', 'solo', 'other']);
    $first = PrimaryHolding::query()->where('units', 1000)->sole();
    $holdings = array_values(PrimaryHolding::query()->where('party_id', $first->party_id)->orderBy('principal', 'desc')->get()->all());

    return ['user' => User::query()->where('party_id', $first->party_id)->sole(), 'campaign' => BusinessCampaign::query()->sole(), 'holdings' => $holdings];
}

function mapPin(string $businessId, string $label, float $latitude, float $longitude): BusinessSite
{
    $assignment = AuditAssignment::query()->where('business_id', $businessId)->firstOrFail();
    $site = new BusinessSite;
    $site->forceFill(['business_id' => $businessId, 'label' => $label, 'latitude' => $latitude, 'longitude' => $longitude, 'accuracy_m' => 10,
        'street' => 'KG 7 Ave', 'district' => 'Gasabo', 'sells_direct' => true, 'assignment_id' => $assignment->id,
        'pinned_by_user_id' => User::query()->value('id'), 'pinned_at' => now('UTC'), 'request_id' => (string) Str::uuid()])->save();

    return $site;
}

function mapVisibility(string $businessId, ?string $visibility): void
{
    DB::table('business_profiles')->where('id', $businessId)->update(['map_visibility' => $visibility, 'map_visibility_set_at' => $visibility === null ? null : now('UTC')]);
}

/** @return array<string, mixed> */
function mapProps(TestCase $test, User $user): array
{
    $map = null;
    $test->actingAs($user)->get(route('investor.portfolio'))->assertOk()
        ->assertInertia(function (Assert $page) use (&$map): void {
            $page->component('investor/portfolio')->missing('map')->reloadOnly('map', function (Assert $reload) use (&$map): void {
                $map = $reload->toArray()['props']['map'];
            });
        });

    return $map;
}

it('reads the map only when it is opened, and shows a held business at each exact site', function (): void {
    ['user' => $user, 'campaign' => $campaign, 'holdings' => [$large, $small]] = mapHeld();
    mapVisibility($campaign->business_id, 'exact');
    $cafe = mapPin($campaign->business_id, 'Kimihurura café', -1.9536, 30.0911);
    mapPin($campaign->business_id, 'Remera', -1.9590, 30.1120)->forceFill(['ended_at' => now('UTC'), 'end_reason' => 'closed'])->save();

    $map = mapProps($this, $user);

    expect($map['centre'])->toBe(['latitude' => -1.9441, 'longitude' => 30.0619])
        ->and($map['businesses'])->toHaveCount(1);
    $business = $map['businesses'][0];
    expect($business)->toMatchArray(['id' => $campaign->business_id, 'visibility' => 'exact', 'district_centre' => null, 'raising' => null])
        ->and($business['sites'])->toBe([['id' => $cafe->id, 'label' => 'Kimihurura café', 'latitude' => -1.9536, 'longitude' => 30.0911,
            'directions' => 'https://www.google.com/maps/dir/?api=1&destination=-1.9536,30.0911']])
        ->and($business['held']['amount'])->toBe(['currency' => 'RWF', 'amount' => '5400000'])
        ->and($business['held']['holdings'])->toEqualCanonicalizing([$large->id, $small->id])
        ->and($business['held']['next_payout']['due_on'])->toStartWith('2026-11-10')
        ->and($business['held']['link']['url'])->toStartWith('/investor/holdings/')
        ->and(json_encode($map, JSON_THROW_ON_ERROR))->not->toContain('arrears');
});

it('draws a District only business as its district centre, and leaves Hidden or unchosen businesses off', function (): void {
    ['user' => $user, 'campaign' => $campaign] = mapHeld();
    mapPin($campaign->business_id, 'Kimihurura café', -1.9536, 30.0911);

    mapVisibility($campaign->business_id, 'district');
    $business = mapProps($this, $user)['businesses'][0];
    expect($business['visibility'])->toBe('district')->and($business['sites'])->toBe([])
        ->and($business['district_centre'])->toBe(['latitude' => -1.88, 'longitude' => 30.13])
        ->and(json_encode($business, JSON_THROW_ON_ERROR))->not->toContain('1.9536');

    mapVisibility($campaign->business_id, 'hidden');
    expect(mapProps($this, $user)['businesses'])->toBe([]);
    mapVisibility($campaign->business_id, null);
    expect(mapProps($this, $user)['businesses'])->toBe([]);
    // Exact pin with no site pinned yet has nothing to draw.
    BusinessSite::query()->update(['ended_at' => now('UTC'), 'end_reason' => 'closed']);
    mapVisibility($campaign->business_id, 'exact');
    expect(mapProps($this, $user)['businesses'])->toBe([]);
});

it('drops a business once every instalment of the note is paid', function (): void {
    ['user' => $user, 'campaign' => $campaign, 'holdings' => $holdings] = mapHeld();
    mapVisibility($campaign->business_id, 'district');
    $payouts = array_fill_keys(array_map(fn (PrimaryHolding $holding): string => $holding->id, $holdings),
        [['recorded_at' => '2027-04-10T10:00:00Z', 'instalments' => [1, 2, 3, 4, 5, 6], 'principal' => '0', 'return' => '0', 'net' => '0']]);
    app()->instance(HoldingPayouts::class, Mockery::mock(HoldingPayouts::class, function ($paid) use ($payouts): void {
        $paid->shouldReceive('forHoldings')->andReturn($payouts);
        $paid->shouldReceive('forLots')->andReturn([]);
    }));

    expect(mapProps($this, $user)['businesses'])->toBe([]);
});

it('keeps a business held only through units bought on the market until the note is repaid', function (): void {
    ['user' => $user, 'campaign' => $campaign, 'holdings' => $holdings] = mapHeld();
    mapVisibility($campaign->business_id, 'district');
    $own = array_map(fn (PrimaryHolding $holding): string => $holding->id, $holdings);
    $units = array_combine($own, array_map(fn (PrimaryHolding $holding): int => $holding->units, $holdings));
    // Every unit of the Investor's own Holdings is sold, so only the bought lot can keep the business on the map.
    app()->instance(NoteUnitHolders::class, Mockery::mock(NoteUnitHolders::class, function ($lots) use ($campaign, $units): void {
        $lots->shouldReceive('soldFrom')->andReturnUsing(fn (string $type, string $id): int => $units[$id] ?? 0);
        $lots->shouldReceive('boughtBy')->andReturn([['lot_id' => (string) Str::uuid(), 'note_id' => $campaign->id, 'units' => '100',
            'held_units' => '100', 'price' => '5000', 'settled_at' => '2026-10-09T23:00:00+00:00']]);
    }));
    $notePaid = fn (array $instalments): MockInterface => Mockery::mock(HoldingPayouts::class, function ($paid) use ($instalments): void {
        $paid->shouldReceive('forHoldings')->andReturnUsing(fn (array $ids): array => $instalments === [] ? [] : array_fill_keys($ids,
            [['recorded_at' => '2027-04-10T10:00:00Z', 'instalments' => $instalments, 'principal' => '0', 'return' => '0', 'net' => '0']]));
        $paid->shouldReceive('forLots')->andReturn([]);
    });

    app()->instance(HoldingPayouts::class, $notePaid([]));
    $business = mapProps($this, $user)['businesses'][0];
    expect($business['id'])->toBe($campaign->business_id)
        ->and($business['held']['amount'])->toBe(['currency' => 'RWF', 'amount' => '500000'])
        ->and($business['held']['holdings'])->toBe([])
        ->and($business['held']['next_payout']['due_on'])->toStartWith('2026-11-10');

    app()->instance(HoldingPayouts::class, $notePaid([1, 2, 3, 4, 5, 6]));
    expect(mapProps($this, $user)['businesses'])->toBe([]);
});

it('shows a business raising now with its deal facts, to an Investor who holds nothing', function (): void {
    $campaign = PrimaryReservationFixture::campaign();
    $investor = InvestorWalletFixture::ready();

    $map = mapProps($this, $investor['user']);
    expect($map['businesses'])->toHaveCount(1);
    $business = $map['businesses'][0];
    expect($business)->toMatchArray(['id' => $campaign->business_id, 'visibility' => 'district', 'held' => null, 'campaign_id' => $campaign->id])
        ->and($business['raising'])->toMatchArray(['campaign_id' => $campaign->id, 'term_months' => 6,
            'link' => ['url' => '/investor/deals/'.$campaign->id, 'method' => 'get'],
            'prospectus' => ['url' => '/investor/deals/'.$campaign->id.'/prospectus', 'method' => 'get'],
            'checkout' => ['url' => '/investor/deals/'.$campaign->id.'/checkout', 'method' => 'get'], 'lifecycle' => 'live', 'restriction' => null])
        ->and($business['raising']['starts_at'])->toBeString()
        ->and($business['raising']['funded_pct'])->toBeString()
        ->and($business['raising']['units_available'])->toBeString();
});

it('shows the earliest payout still due across holdings in one business', function (): void {
    ['user' => $user, 'campaign' => $campaign, 'holdings' => [$large, $small]] = mapHeld();
    mapVisibility($campaign->business_id, 'exact');
    mapPin($campaign->business_id, 'Kimihurura café', -1.9536, 30.0911);
    $firstPaidFor = fn (PrimaryHolding $holding): MockInterface => Mockery::mock(HoldingPayouts::class, function ($paid) use ($holding): void {
        $paid->shouldReceive('forHoldings')->andReturn([$holding->id => [['recorded_at' => '2026-11-10T10:00:00Z', 'instalments' => [1], 'principal' => '0',
            'return' => '0', 'net' => '0']]]);
        $paid->shouldReceive('forLots')->andReturn([]);
    });

    // Whichever holding is read first, the other's November instalment is still the next payout.
    foreach ([$large, $small] as $holding) {
        app()->instance(HoldingPayouts::class, $firstPaidFor($holding));
        expect(mapProps($this, $user)['businesses'][0]['held']['next_payout']['due_on'])->toStartWith('2026-11-10');
    }
});

it('leaves off a business it cannot place: no business for the note, no card, or a district with no known centre', function (): void {
    ['user' => $user, 'campaign' => $campaign] = mapHeld();
    mapVisibility($campaign->business_id, 'district');
    $real = app(InvestorDealCatalogue::class);
    $map = fn (): array => app(GetPortfolioMap::class)->handle($user->id, null)['businesses'];
    expect($map())->toHaveCount(1);

    app()->instance(InvestorDealCatalogue::class, Mockery::mock(InvestorDealCatalogue::class, function ($mock) use ($real): void {
        $mock->shouldReceive('deals')->andReturn([]);
        $mock->shouldReceive('card')->andReturnUsing(fn (string $id): array => [...(array) $real->card($id), 'district' => 'Nowhere'], fn (): ?array => null);
    }));
    expect($map())->toBe([])->and($map())->toBe([]);

    $sites = app(BusinessSites::class);
    app()->instance(InvestorDealCatalogue::class, $real);
    app()->instance(BusinessSites::class, Mockery::mock(BusinessSites::class, function ($mock) use ($sites): void {
        $mock->shouldReceive('businessesOf')->andReturn([]);
        $mock->shouldReceive('visibility')->andReturnUsing(fn (string $id): ?string => $sites->visibility($id));
    }));
    expect($map())->toBe([]);
});
