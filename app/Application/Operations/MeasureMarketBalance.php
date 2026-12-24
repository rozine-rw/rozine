<?php

declare(strict_types=1);

namespace App\Application\Operations;

use App\Application\Operations\Contracts\MarketBalanceAlerts;
use App\Application\Operations\Contracts\MarketBalanceStore;
use App\Application\Operations\Contracts\PolicySettings;
use App\Application\Primary\Contracts\AutomaticInvestingStore;
use App\Application\Primary\GetInvestorPortfolio;
use App\Application\Primary\ReadyAutomaticMoney;
use App\Domain\Operations\MarketBalance;
use App\Domain\Operations\PolicyChange;
use App\Domain\Primary\AutomaticAllocation;
use App\Domain\Primary\InvestingStyle;
use Carbon\CarbonImmutable;

/**
 * Calculates the day's market balance (BRS v4.1 ADM-R10) at 06:00 Kigali and keeps it; when a
 * figure turns red every console user is e-mailed (NTF-R01).
 *
 * Usable investor money: for each investor with automatic investing on, the money in their main
 * wallet the engine may spend (sale proceeds never; payouts only with "Reinvest balance" on), plus,
 * with Reinvest on, payouts due in the next 30 days, less what the engine will put into raises
 * already open. What they could actually invest is that money placed against the approved raises in
 * approval order, each limited by their cap of the raise, most per business, investing style,
 * 10-business rule and exclusions, exactly as the opening check limits it. Monthly budgets are never
 * counted. Each investor is placed on their own, so the total can exceed the raises and show money
 * waiting.
 *
 * Inferences (noted on the PR): idle money is the unit-weighted age of the money in the queue now;
 * Distressed room is the Distressed money investors could take under their style and the
 * 10-business rule, against the Distressed raises approved; by label, Weak counts as Distressed.
 *
 * @phpstan-import-type Investor from AutomaticInvestingStore
 * @phpstan-import-type ApprovedRaise from MarketBalanceStore
 */
final readonly class MeasureMarketBalance
{
    public const int HORIZON_DAYS = 30;

    /** The figures that carry a status colour, in the order the screen shows them. */
    public const array FIGURES = ['balance', 'queue_wait', 'idle', 'distressed'];

    public function __construct(private MarketBalanceStore $store, private ReadyAutomaticMoney $ready, private AutomaticInvestingStore $automatic,
        private PolicySettings $policies, private GetInvestorPortfolio $portfolio, private MarketBalanceAlerts $alerts) {}

    /** @return array<string, mixed> the day's figures */
    public function handle(?CarbonImmutable $now = null): array
    {
        $now ??= CarbonImmutable::now('Africa/Kigali');
        $today = $now->setTimezone('Africa/Kigali')->toDateString();
        [$investors, $places, $wallets] = $this->ready->queue();
        $exposure = array_map(fn (array $investor): array => $this->automatic->exposure($investor['party_id']), $investors);
        $bands = [];
        $idle = MarketBalance::idle(array_map(fn (array $place): array => ['units' => $place['units'],
            'days' => max(0, CarbonImmutable::parse($place['arrived_at'], 'UTC')->diffInSeconds($now, false) / 86400)], $places));
        if ($places !== []) {
            $this->ready->setAsideForOpenRaises($investors, $places, $wallets, $exposure, $bands);
        }
        $until = $now->setTimezone('Africa/Kigali')->addDays(self::HORIZON_DAYS)->toDateString();
        $pools = [];
        foreach ($places as $place) {
            $pools[$place['owner']] = ($pools[$place['owner']] ?? 0) + $place['units'];
        }
        foreach ($investors as $partyId => $investor) {
            if ($investor['settings']['reinvest']) {
                $pools[$partyId] = ($pools[$partyId] ?? 0) + intdiv($this->portfolio->payoutsDueBy($investor['user_id'], $until), AutomaticAllocation::QUEUE_UNIT);
            }
        }
        $raises = $this->store->approvedRaises();
        foreach (['strong', 'stable', 'distressed'] as $label) {
            $bands['approved:'.$label] = $label;
        }
        $all = $this->measure($raises, array_sum($pools), $investors, $pools, $wallets, $exposure, $bands);
        $room = 0;
        foreach ($investors as $partyId => $investor) {
            $pool = $pools[$partyId] ?? 0;
            // Their style's Distressed headroom across raises: the per-business limit is for one raise, so
            // it is lifted here by counting all their money as the wallet it is a share of.
            $room += $pool === 0 ? 0 : $this->ready->limit($investor, $pool, '', 'distressed', '', $pool * AutomaticAllocation::QUEUE_UNIT * 100, $exposure[$partyId] ?? [], $bands,
                AutomaticAllocation::QUEUE_UNIT);
        }
        $distressedUnits = array_sum(array_map(fn (array $raise): int => InvestingStyle::limits($raise['band']) ? self::pieces($raise) : 0, $raises));
        $queueWait = $this->store->queueWaitDays($today);
        $byLabel = [];
        foreach (['strong', 'stable', 'distressed'] as $label) {
            $byLabel[$label] = $this->measure(array_values(array_filter($raises, fn (array $raise): bool => self::label($raise['band']) === $label)), 0, $investors, $pools, $wallets, $exposure, $bands);
        }
        $byTerm = [];
        foreach ([3, 4, 5, 6] as $term) {
            $byTerm[(string) $term] = $this->measure(array_values(array_filter($raises, fn (array $raise): bool => $raise['term_months'] === $term)), 0, $investors, $pools, $wallets, $exposure, $bands);
        }
        $figures = ['day' => $today, 'calculated_at' => $now->utc()->toIso8601String(),
            'balance' => $all, 'ready' => array_sum($pools) * AutomaticAllocation::QUEUE_UNIT, 'investors' => count($investors), 'switched_on' => $this->ready->switchedOn(),
            'raises' => ['released' => count(array_filter($raises, fn (array $raise): bool => $raise['kind'] === 'released')),
                'scheduled' => count(array_filter($raises, fn (array $raise): bool => $raise['kind'] === 'scheduled'))],
            'queue_wait' => ['days' => $queueWait, 'status' => MarketBalance::queueStatus($queueWait === null ? null : (string) $queueWait)],
            'idle' => [...$idle, 'status' => MarketBalance::idleStatus($idle['average'])],
            'distressed' => ['room' => $room * AutomaticAllocation::QUEUE_UNIT, 'scheduled' => $distressedUnits * AutomaticAllocation::QUEUE_UNIT,
                'status' => MarketBalance::distressedStatus($room, $distressedUnits)],
            'by_label' => $byLabel, 'by_term' => $byTerm];
        // The newest figures kept, today's included, so a second calculation the same day alerts nothing new.
        $previous = $this->store->before($now->setTimezone('Africa/Kigali')->addDay()->toDateString());
        $this->store->save($today, $figures);
        $turned = array_values(array_filter(self::FIGURES, fn (string $figure): bool => $figures[$figure]['status'] === 'red'
            && data_get($previous, 'figures.'.$figure.'.status') !== 'red'));
        if ($turned !== []) {
            $this->alerts->send($turned, $figures);
        }

        return $figures;
    }

    /**
     * Usable money against these raises, in whole RWF, and the balance's colour. With no raise due,
     * the money ready waits for nothing; a label or term with no raise is simply empty.
     *
     * @param  list<ApprovedRaise>  $subset
     * @param  array<string, Investor>  $investors
     * @param  array<string, int>  $pools
     * @param  array<string, int>  $wallets
     * @param  array<string, list<array{campaign_id: string, business_id: string, principal: int}>>  $exposure
     * @param  array<string, string>  $bands
     * @return array{usable: int, approved: int, balance: string|null, status: string, means: string}
     */
    private function measure(array $subset, int $readyWhenNone, array $investors, array $pools, array $wallets, array $exposure, array $bands): array
    {
        $usable = 0;
        foreach ($investors as $partyId => $investor) {
            $usable += $this->placeable($investor, $subset, $pools[$partyId] ?? 0, $wallets[$partyId] ?? 0, $exposure[$partyId] ?? [], $bands);
        }
        $approved = array_sum(array_map(self::pieces(...), $subset));
        $balance = MarketBalance::balance($usable, $approved);

        return ['usable' => $usable * AutomaticAllocation::QUEUE_UNIT, 'approved' => $approved * AutomaticAllocation::QUEUE_UNIT, 'balance' => $balance,
            ...MarketBalance::status($balance, $approved === 0 ? $readyWhenNone : $usable)];
    }

    /**
     * What one investor could actually put into these raises, in queue pieces: their money placed against
     * each raise in turn, under the opening check's limits, with what they would then hold.
     *
     * @param  Investor  $investor
     * @param  list<ApprovedRaise>  $raises
     * @param  list<array{campaign_id: string, business_id: string, principal: int}>  $exposure
     * @param  array<string, string>  $bands
     */
    private function placeable(array $investor, array $raises, int $pool, int $wallet, array $exposure, array &$bands): int
    {
        $placed = 0;
        foreach ($raises as $raise) {
            if ($pool === 0) {
                break;
            }
            $cap = (int) PolicyChange::capUnits((string) $raise['units'], $this->policies->holdingCapPercent($investor['party_id']));
            $pieces = AutomaticAllocation::pieces($raise['unit_price']);
            $take = min(intdiv($pool, $pieces), $this->ready->limit($investor, $cap, $raise['industry'], $raise['band'], $raise['business_id'], $wallet, $exposure, $bands,
                $raise['unit_price']));
            if ($take <= 0) {
                continue;
            }
            $pool -= $take * $pieces;
            $placed += $take * $pieces;
            $exposure[] = ['campaign_id' => 'approved:'.self::label($raise['band']), 'business_id' => $raise['business_id'], 'principal' => $take * $raise['unit_price']];
        }

        return $placed;
    }

    /**
     * The raise's size in queue pieces (RWF 1,000 each), so raises at different unit prices add up.
     *
     * @param  ApprovedRaise  $raise
     */
    private static function pieces(array $raise): int
    {
        return $raise['units'] * AutomaticAllocation::pieces($raise['unit_price']);
    }

    /** @return 'strong'|'stable'|'distressed' */
    public static function label(string $band): string
    {
        return match (strtolower($band)) {
            'strong' => 'strong',
            'stable' => 'stable',
            default => 'distressed',
        };
    }
}
