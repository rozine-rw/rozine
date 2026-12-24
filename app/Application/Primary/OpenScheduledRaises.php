<?php

declare(strict_types=1);

namespace App\Application\Primary;

use App\Application\Business\Contracts\ScheduledRaises;
use App\Application\Operations\Contracts\PlatformPauses;
use App\Application\Operations\Contracts\PolicySettings;
use App\Application\Primary\Contracts\AutomaticInvestingStore;
use App\Domain\Operations\PolicyChange;
use App\Domain\Primary\AutomaticAllocation;
use Carbon\CarbonImmutable;

/**
 * The raise opening check (BRS v4.1 NOTE-R03). For each raise waiting to open, in approval order, it
 * counts the automatic-investing money ready now that could buy it: for each investor, what they could
 * actually invest in this raise after their cap, most per business, investing style, 10-business rule
 * and exclusions, from main-wallet money and payouts already due. At the opening share of the target
 * or more the raise opens; below it, it keeps its place and the Business sees the expected date.
 *
 * What counts is money no raise is already in line for. First, the money the engine will put into
 * raises already open is set aside, in the engine's own order and limits (oldest listing first, 80%
 * of a target in its first 12 hours, everything left after). Then money counted for a raise that
 * cannot open yet is kept for it, so a later, smaller raise opens first only with money the first
 * raise does not need: its date never moves. Nothing is held in the ledger: the check is a forecast
 * made at the moment of opening. Once open, the raise is filled by the engine's next pass like any
 * other, and it is the newest listing, so it is filled after the raises the money was set aside for. A raise that has waited 14 days
 * asks its Business, once, for the latest month of statements.
 *
 * Expected date (inference, noted on the PR): the BRS gives no forecasting method, so a raise the
 * money covers now is expected today; one the investors' next monthly budgets would cover is expected
 * on the 1st of next month; otherwise the date stays unknown until the money is closer.
 *
 * @phpstan-import-type Investor from AutomaticInvestingStore
 * @phpstan-import-type WaitingRaise from ScheduledRaises
 */
final readonly class OpenScheduledRaises
{
    public const int REFRESH_AFTER_DAYS = 14;

    public function __construct(private ScheduledRaises $raises, private AutomaticInvestingStore $store, private ReadyAutomaticMoney $ready,
        private PolicySettings $policies, private PlatformPauses $pauses) {}

    /** @return array{waiting: int, opened: int, refresh_requested: int} */
    public function handle(?CarbonImmutable $now = null): array
    {
        $now ??= CarbonImmutable::now('Africa/Kigali');
        $result = ['waiting' => 0, 'opened' => 0, 'refresh_requested' => 0];
        $waiting = $this->raises->waiting();
        if ($waiting === []) {
            return $result;
        }
        $percent = $this->raises->openPercent();
        [$investors, $places, $wallets] = $percent === 0 ? [[], [], []] : $this->ready->queue();
        $exposure = array_map(fn (array $investor): array => $this->store->exposure($investor['party_id']), $investors);
        $bands = [];
        // Raises already open come first: the engine fills them from the same queue, so only money no
        // open raise is in line for counts toward opening a waiting one.
        if ($places !== []) {
            $this->ready->setAsideForOpenRaises($investors, $places, $wallets, $exposure, $bands);
        }
        $pools = [];
        foreach ($places as $place) {
            $pools[$place['owner']] = ($pools[$place['owner']] ?? 0) + $place['units'];
        }
        $position = 0;
        foreach ($waiting as $raise) {
            $needed = intdiv($raise['units'] * $percent + 99, 100);
            [$readyUnits, $soonUnits, $taken] = $this->matching($raise, $investors, $pools, $wallets, $exposure, $bands);
            $opens = $readyUnits >= $needed;
            $expected = $opens ? $now->toDateString() : ($soonUnits >= $needed ? $now->addMonthNoOverflow()->startOfMonth()->toDateString() : null);
            $this->raises->check($raise['id'], $readyUnits, $position + 1, $expected);
            foreach ($taken as $partyId => $units) {
                $pools[$partyId] -= $units * AutomaticAllocation::pieces(self::unitPrice($raise));
            }
            // OD-30: while staff pause new raises, or this business, the raise keeps its place and opens once resumed.
            if ($opens && $this->pauses->newRaiseRefusal($raise['business_id']) === null && $this->raises->open($raise['id']) !== null) {
                $result['opened']++;

                continue;
            }
            $position++;
            $result['waiting']++;
            $since = CarbonImmutable::parse($raise['scheduled_at']);
            if (! $raise['refresh_requested'] && $since->addDays(self::REFRESH_AFTER_DAYS)->lte($now) && $this->raises->requestRefresh($raise['id'])) {
                $result['refresh_requested']++;
            }
        }

        return $result;
    }

    /**
     * The units the ready money could buy in this raise now, what it could buy once each investor's
     * next monthly budget arrives, and each investor's share of the first.
     *
     * @param  WaitingRaise  $raise
     * @param  array<string, Investor>  $investors
     * @param  array<string, int>  $pools  queue pieces still uncounted, per investor
     * @param  array<string, int>  $wallets
     * @param  array<string, list<array{campaign_id: string, business_id: string, principal: int}>>  $exposure
     * @param  array<string, string>  $bands
     * @return array{0: int, 1: int, 2: array<string, int>}
     */
    private function matching(array $raise, array $investors, array $pools, array $wallets, array $exposure, array &$bands): array
    {
        $now = 0;
        $soon = 0;
        $taken = [];
        $unitPrice = self::unitPrice($raise);
        $pieces = AutomaticAllocation::pieces($unitPrice);
        foreach ($investors as $partyId => $investor) {
            $cap = (int) PolicyChange::capUnits((string) $raise['units'], $this->policies->holdingCapPercent($partyId));
            $limit = $this->ready->limit($investor, $cap, $raise['industry'], $raise['band'], $raise['business_id'], $wallets[$partyId] ?? 0, $exposure[$partyId] ?? [], $bands,
                $unitPrice);
            $pool = $pools[$partyId] ?? 0;
            $taken[$partyId] = min($limit, intdiv($pool, $pieces));
            $now += $taken[$partyId];
            $soon += min($limit, intdiv($pool + intdiv($investor['settings']['monthly_budget'], AutomaticAllocation::QUEUE_UNIT), $pieces));
        }

        return [$now, $soon, array_filter($taken)];
    }

    /**
     * The unit price the waiting raise will be sold at, in RWF: the one its quote was sized under.
     *
     * @param  WaitingRaise  $raise
     */
    private static function unitPrice(array $raise): int
    {
        return intdiv($raise['principal'], max(1, $raise['units']));
    }
}
