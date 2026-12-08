<?php

declare(strict_types=1);

namespace App\Application\Map;

use App\Application\Business\Contracts\InvestorDealCatalogue;
use App\Application\Map\Contracts\BusinessSites;
use App\Application\Primary\Contracts\HoldingPayouts;
use App\Application\Primary\Contracts\InvestorHoldings;
use App\Application\Primary\GetInvestorPortfolio;
use App\Application\Primary\GetInvestorViewer;
use App\Application\Primary\HoldingFigures;
use App\Application\Secondary\Contracts\NoteUnitHolders;
use Brick\Math\BigInteger;
use Carbon\CarbonImmutable;

/**
 * The Portfolio map (BRS v4.1 MAP-R02, MAP-R03) for the authenticated Investor: every business in
 * which they hold a unit of a note not yet repaid, and every business raising now, each with how it
 * may be drawn. A business shown Hidden, or that has not chosen, never appears; one shown District
 * only carries its district's centre and never a site; Exact pins carry each verified site.
 * Arrears are never part of the map.
 *
 * @phpstan-type Money array{currency: string, amount: string}
 * @phpstan-type Pin array{id: string, label: string, latitude: float, longitude: float}
 * @phpstan-type Held array{amount: Money, holdings: list<string>, next_payout: array{due_on: string, amount: Money}|null}
 * @phpstan-type Raising array{campaign_id: string, funded_pct: string, rate_pct: string, term_months: int, unit_price: Money, units_available: string, lifecycle: string, restriction: mixed, starts_at: string, expires_at: string}
 * @phpstan-type MapBusiness array{id: string, name: string, industry: string, district: string, rating: string, accent: string,
 *     visibility: 'exact'|'district', sites: list<Pin>, district_centre: array{latitude: float, longitude: float}|null,
 *     held: Held|null, raising: Raising|null, campaign_id: string}
 */
final readonly class GetPortfolioMap
{
    /** Kigali, where the map opens when the Investor has not shared their position. */
    /** A raise still open against its clock, as the Deals page counts it (fully reserved or briefly unavailable included). */
    private const array OPEN = ['live', 'fully_reserved', 'inventory_unavailable'];

    public const array KIGALI = ['latitude' => -1.9441, 'longitude' => 30.0619];

    public function __construct(private GetInvestorViewer $viewer, private InvestorHoldings $holdings, private HoldingPayouts $payouts,
        private NoteUnitHolders $lots, private InvestorDealCatalogue $catalogue, private BusinessSites $sites,
        private GetInvestorPortfolio $portfolio) {}

    /** @return array{centre: array{latitude: float, longitude: float}, businesses: list<MapBusiness>} */
    public function handle(int $userId, ?int $contextRevision): array
    {
        $viewer = $this->viewer->handle($userId, $contextRevision);
        $held = $viewer['wallet'] === null ? [] : $this->held($userId);
        $raising = [];
        foreach ($this->catalogue->deals() as $deal) {
            if (in_array($deal['lifecycle'] ?? null, self::OPEN, true)) {
                $raising[(string) $deal['campaign_id']] = $deal;
            }
        }
        $businessOf = $this->sites->businessesOf([...array_keys($held), ...array_keys($raising)]);

        /** @var array<string, MapBusiness> $businesses */
        $businesses = [];
        foreach ([...array_keys($held), ...array_keys($raising)] as $campaignId) {
            $businessId = $businessOf[$campaignId] ?? null;
            if ($businessId === null) {
                continue;
            }
            $entry = $businesses[$businessId] ?? $this->business($businessId, $campaignId);
            if ($entry === null) {
                continue;
            }
            if (isset($held[$campaignId])) {
                $entry['held'] = self::merge($entry['held'], $held[$campaignId]);
            }
            if (isset($raising[$campaignId])) {
                $deal = $raising[$campaignId];
                $entry['raising'] = ['campaign_id' => $campaignId, 'funded_pct' => (string) $deal['funded_pct'], 'rate_pct' => (string) $deal['rate_pct'],
                    'term_months' => (int) $deal['term_months'], 'unit_price' => $deal['unit_price'], 'units_available' => (string) $deal['units']['available'],
                    'lifecycle' => (string) $deal['lifecycle'], 'restriction' => $deal['restriction'],
                    'starts_at' => (string) $deal['clock']['starts_at'], 'expires_at' => (string) $deal['clock']['expires_at']];
                $entry['campaign_id'] = $campaignId;
            }
            $businesses[$businessId] = $entry;
        }

        return ['centre' => self::KIGALI, 'businesses' => array_values($businesses)];
    }

    /** @return MapBusiness|null */
    private function business(string $businessId, string $campaignId): ?array
    {
        $visibility = $this->sites->visibility($businessId);
        if ($visibility === null || $visibility === 'hidden') {
            return null;
        }
        $card = $this->catalogue->card($campaignId);
        if ($card === null) {
            return null;
        }
        $district = (string) $card['district'];
        $centres = DistrictCentres::CENTRES;
        $sites = $visibility === 'exact' ? array_map(fn (array $site): array => ['id' => $site['id'], 'label' => $site['label'],
            'latitude' => (float) $site['latitude'], 'longitude' => (float) $site['longitude']], $this->sites->located($businessId)) : [];
        if ($visibility === 'exact' && $sites === []) {
            return null;
        }
        $centre = $visibility === 'district' && isset($centres[$district]) ? ['latitude' => $centres[$district][0], 'longitude' => $centres[$district][1]] : null;
        if ($visibility === 'district' && $centre === null) {
            return null;
        }

        return ['id' => $businessId, 'name' => (string) $card['name'], 'industry' => (string) $card['industry'], 'district' => $district,
            'rating' => (string) $card['rating']['band'], 'accent' => (string) $card['accent'], 'visibility' => $visibility, 'sites' => $sites,
            'district_centre' => $centre, 'held' => null, 'raising' => null, 'campaign_id' => $campaignId];
    }

    /**
     * What the Investor holds of each note not yet repaid, by campaign: the principal of their own
     * Holdings and of the units they bought on the market, and the next instalment still unpaid.
     * A Holding or a bought lot whose every instalment is paid drops off.
     *
     * @return array<string, Held>
     */
    private function held(int $userId): array
    {
        $records = $this->holdings->forInvestor($userId);
        $paid = $this->payouts->forHoldings(array_map(fn (array $holding): string => $holding['id'], $records));
        $held = [];
        foreach ($records as $record) {
            $resold = $this->lots->soldFrom('primary_holding', $record['id']);
            if ($resold >= (int) $record['units']) {
                continue;
            }
            $holding = HoldingFigures::held($record, $resold);
            $made = [];
            foreach ($paid[$record['id']] ?? [] as $payout) {
                array_push($made, ...$payout['instalments']);
            }
            $next = array_find($holding['schedule'], fn (array $instalment): bool => ! in_array($instalment['index'], $made, true));
            if ($next === null) {
                continue;
            }
            $held[$record['campaign_id']] = self::merge($held[$record['campaign_id']] ?? null, ['amount' => $holding['principal'], 'holdings' => [$record['id']],
                'next_payout' => ['due_on' => $next['due_on'], 'amount' => HoldingFigures::money(BigInteger::of($next['principal']['amount'])->plus($next['return']['amount']))]]);
        }
        $lots = $this->lots->boughtBy($userId);
        $lotPaid = $this->payouts->forLots('secondary_transfer', array_map(fn (array $lot): string => $lot['lot_id'], $lots));
        foreach ($lots as $lot) {
            $position = $this->portfolio->boughtPosition(['note_id' => $lot['note_id'], 'units' => $lot['held_units'], 'name' => '', 'accent' => '']);
            $made = [];
            foreach ([...$position['paid'], ...($lotPaid[$lot['lot_id']] ?? [])] as $payout) {
                array_push($made, ...$payout['instalments']);
            }
            $next = array_find($position['holding']['schedule'], fn (array $instalment): bool => ! in_array($instalment['index'], $made, true));
            if ($next === null) {
                continue;
            }
            $held[$lot['note_id']] = self::merge($held[$lot['note_id']] ?? null, ['amount' => HoldingFigures::money(BigInteger::of($lot['price'])->multipliedBy($lot['held_units'])),
                'holdings' => [], 'next_payout' => ['due_on' => $next['due_on'], 'amount' => HoldingFigures::money(BigInteger::of($next['principal']['amount'])->plus($next['return']['amount']))]]);
        }

        return $held;
    }

    /**
     * @param  Held|null  $into
     * @param  Held  $add
     * @return Held
     */
    private static function merge(?array $into, array $add): array
    {
        if ($into === null) {
            return $add;
        }
        $next = $into['next_payout'];
        $other = $add['next_payout'];
        if ($other !== null && $next !== null && $other['due_on'] === $next['due_on']) {
            $next = ['due_on' => $next['due_on'], 'amount' => HoldingFigures::money(BigInteger::of($next['amount']['amount'])->plus($other['amount']['amount']))];
        } elseif ($other !== null && ($next === null || CarbonImmutable::parse($other['due_on'])->lt(CarbonImmutable::parse($next['due_on'])))) {
            $next = $other;
        }

        return ['amount' => HoldingFigures::money(BigInteger::of($into['amount']['amount'])->plus($add['amount']['amount'])),
            'holdings' => [...$into['holdings'], ...$add['holdings']], 'next_payout' => $next];
    }
}
