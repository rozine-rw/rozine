<?php

declare(strict_types=1);

namespace App\Application\Operations;

use App\Application\Business\Contracts\BusinessWaitlist;
use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Operations\Contracts\PolicySettings;
use App\Application\Operations\Contracts\RaiseFlowRecords;
use App\Application\Primary\ReadyAutomaticMoney;
use App\Domain\Operations\RaiseFlow;
use Carbon\CarbonImmutable;

/**
 * Admin's raise flow (BRS v4.1 ADM-R11): how fast raises fill and pay out, and where they slow down,
 * over the raises listed in the last 12 weeks. Every figure is worked out from the raises listed on the
 * same page, so each can be traced back to its raise.
 *
 * Inferences (noted on the PR): the manual share is what automatic investing left of a raise; a refill
 * round is one standby place used to replace a withdrawal; standby is held from placing until it was
 * released or cancelled (or now, while it waits); cooling-off counts from the standby's placing when a
 * withdrawal was refilled from standby, as the withdraw rule does. The business waitlist (UW-R07) shows
 * how many wait now, the longest wait so far in days, and the next expected release dates.
 *
 * @phpstan-import-type RaiseFacts from RaiseFlowRecords
 * @phpstan-import-type CommitmentFacts from RaiseFlowRecords
 * @phpstan-import-type StandbyFacts from RaiseFlowRecords
 *
 * @phpstan-type RaiseRow array{id: string, business: string, principal: int, listed_at: string, scheduled: bool, delay_hours: ?float,
 *     hours_to_disbursement: ?float, automatic_pct: ?float, manual_pct: ?float, manual_taken_pct: ?float, standby_used: int,
 *     cancelled: int, commitments: int, past_day_limit: bool}
 * @phpstan-type Flow array{weeks: int, raises: int, disbursement: array{median_hours: ?float, p90_hours: ?float, target_hours: int,
 *     on_target: ?bool, measured: int}, opening: array{at_once_pct: ?float, scheduled_pct: ?float, average_delay_hours: ?float},
 *     fill: array{automatic_pct: ?float, manual_pct: ?float, manual_taken_pct: ?float},
 *     standby: array{raises: int, used_pct: ?float, refill_rounds: ?float, held_hours: ?float},
 *     cancellations: array{automatic_pct: ?float, manual_pct: ?float, automatic: int, manual: int},
 *     queue: array{oldest_days: ?float}, unfilled: array{count: int, target: int}, waitlist: array{waiting: int, longest_days: ?float, releases: list<string>},
 *     rows: list<RaiseRow>}
 */
final readonly class ReadRaiseFlow
{
    private const int WEEKS = 12;

    public function __construct(private RaiseFlowRecords $records, private ReadyAutomaticMoney $money, private AuthorizeStaffPermission $staff,
        private BusinessWaitlist $waitlist, private PolicySettings $policies) {}

    /** @return Flow */
    public function handle(int $actorId): array
    {
        $this->staff->check($actorId, 'primary.view');
        $now = CarbonImmutable::now('UTC');
        $raises = $this->records->raises($now->subWeeks(self::WEEKS)->toIso8601String());
        $ids = array_column($raises, 'id');
        $commitments = $this->records->commitments($ids);
        $standby = $this->records->standby($ids);

        $rows = [];
        foreach ($raises as $raise) {
            $rows[] = $this->row($raise, array_values(array_filter($commitments, fn (array $c): bool => $c['campaign_id'] === $raise['id'])),
                array_values(array_filter($standby, fn (array $s): bool => $s['campaign_id'] === $raise['id'])), $now);
        }

        return ['weeks' => self::WEEKS, 'raises' => count($rows), 'disbursement' => $this->disbursement($rows),
            'opening' => $this->opening($rows), 'fill' => $this->fill($rows), 'standby' => $this->standby($standby, $now),
            'cancellations' => $this->cancellations($commitments), 'queue' => ['oldest_days' => $this->oldestQueueMoney($now)],
            'unfilled' => ['count' => count(array_filter($rows, fn (array $row): bool => $row['past_day_limit'])), 'target' => 0],
            'waitlist' => $this->waitlist($now), 'rows' => array_reverse($rows)];
    }

    /** @return array{waiting: int, longest_days: ?float, releases: list<string>} */
    private function waitlist(CarbonImmutable $now): array
    {
        $waiting = $this->waitlist->waiting();
        $releases = array_values(array_unique(array_column($waiting, 'expected_start_on')));

        return ['waiting' => count($waiting), 'longest_days' => $waiting === [] ? null
            : round(CarbonImmutable::parse($waiting[0]['joined_at'])->diffInSeconds($now) / 86400, 1), 'releases' => array_slice($releases, 0, 3)];
    }

    /**
     * @param  RaiseFacts  $raise
     * @param  list<CommitmentFacts>  $commitments
     * @param  list<StandbyFacts>  $standby
     * @return RaiseRow
     */
    private function row(array $raise, array $commitments, array $standby, CarbonImmutable $now): array
    {
        $listed = CarbonImmutable::parse($raise['live_at']);
        $automatic = 0;
        $manual = 0;
        $cancelled = 0;
        foreach ($commitments as $commitment) {
            if ($commitment['withdrawn_at'] !== null) {
                $cancelled += $this->withinCoolingOff($commitment) ? 1 : 0;

                continue;
            }
            if ($commitment['share'] === null) {
                $manual += $commitment['units'];
            } else {
                $automatic += $commitment['units'];
            }
        }
        $dayLimit = $listed->addDays(RaiseFlow::DAY_LIMIT);
        $funded = $raise['funded_at'] === null ? null : CarbonImmutable::parse($raise['funded_at']);

        return ['id' => $raise['id'], 'business' => $raise['business'], 'principal' => $raise['principal'], 'listed_at' => $raise['live_at'],
            'scheduled' => $raise['approved_at'] !== null,
            'delay_hours' => $raise['approved_at'] === null ? null : $this->hours(CarbonImmutable::parse($raise['approved_at']), $listed),
            'hours_to_disbursement' => $raise['disbursed_at'] === null ? null : $this->hours($listed, CarbonImmutable::parse($raise['disbursed_at'])),
            'automatic_pct' => RaiseFlow::share($automatic, $raise['units']), 'manual_pct' => RaiseFlow::share($manual, $raise['units']),
            'manual_taken_pct' => RaiseFlow::share($manual, $raise['units'] - $automatic),
            'standby_used' => array_sum(array_column($standby, 'used')), 'cancelled' => $cancelled, 'commitments' => count($commitments),
            'past_day_limit' => $funded === null ? $now->greaterThanOrEqualTo($dayLimit) : $funded->greaterThan($dayLimit)];
    }

    /**
     * @param  list<RaiseRow>  $rows
     * @return array{median_hours: ?float, p90_hours: ?float, target_hours: int, on_target: ?bool, measured: int}
     */
    private function disbursement(array $rows): array
    {
        $hours = array_values(array_filter(array_column($rows, 'hours_to_disbursement'), fn (?float $value): bool => $value !== null));
        $median = RaiseFlow::percentile($hours, 50);

        return ['median_hours' => $median, 'p90_hours' => RaiseFlow::percentile($hours, 90), 'target_hours' => RaiseFlow::TARGET_HOURS,
            'on_target' => $median === null ? null : $median <= RaiseFlow::TARGET_HOURS, 'measured' => count($hours)];
    }

    /**
     * @param  list<RaiseRow>  $rows
     * @return array{at_once_pct: ?float, scheduled_pct: ?float, average_delay_hours: ?float}
     */
    private function opening(array $rows): array
    {
        $scheduled = array_values(array_filter($rows, fn (array $row): bool => $row['scheduled']));
        $delays = array_values(array_filter(array_column($scheduled, 'delay_hours'), fn (?float $value): bool => $value !== null));

        return ['at_once_pct' => RaiseFlow::share(count($rows) - count($scheduled), count($rows)),
            'scheduled_pct' => RaiseFlow::share(count($scheduled), count($rows)), 'average_delay_hours' => RaiseFlow::average($delays)];
    }

    /**
     * @param  list<RaiseRow>  $rows
     * @return array{automatic_pct: ?float, manual_pct: ?float, manual_taken_pct: ?float}
     */
    private function fill(array $rows): array
    {
        $taken = array_values(array_filter($rows, fn (array $row): bool => $row['commitments'] > 0));

        return ['automatic_pct' => RaiseFlow::average($this->present(array_column($taken, 'automatic_pct'))),
            'manual_pct' => RaiseFlow::average($this->present(array_column($taken, 'manual_pct'))),
            'manual_taken_pct' => RaiseFlow::average($this->present(array_column($taken, 'manual_taken_pct')))];
    }

    /**
     * @param  list<StandbyFacts>  $standby
     * @return array{raises: int, used_pct: ?float, refill_rounds: ?float, held_hours: ?float}
     */
    private function standby(array $standby, CarbonImmutable $now): array
    {
        $byRaise = [];
        $held = [];
        foreach ($standby as $place) {
            $byRaise[$place['campaign_id']] = ($byRaise[$place['campaign_id']] ?? 0) + $place['used'];
            $held[] = $this->hours(CarbonImmutable::parse($place['placed_at']), $place['ended_at'] === null ? $now : CarbonImmutable::parse($place['ended_at']));
        }
        $used = array_values(array_filter($byRaise, fn (int $rounds): bool => $rounds > 0));

        return ['raises' => count($byRaise), 'used_pct' => RaiseFlow::share(count($used), count($byRaise)),
            'refill_rounds' => RaiseFlow::average(array_map(floatval(...), $used)), 'held_hours' => RaiseFlow::average($held)];
    }

    /**
     * @param  list<CommitmentFacts>  $commitments
     * @return array{automatic_pct: ?float, manual_pct: ?float, automatic: int, manual: int}
     */
    private function cancellations(array $commitments): array
    {
        $counts = ['automatic' => [0, 0], 'manual' => [0, 0]];
        foreach ($commitments as $commitment) {
            $kind = $commitment['share'] === null ? 'manual' : 'automatic';
            $counts[$kind][0]++;
            if ($commitment['withdrawn_at'] !== null && $this->withinCoolingOff($commitment)) {
                $counts[$kind][1]++;
            }
        }

        return ['automatic_pct' => RaiseFlow::share($counts['automatic'][1], $counts['automatic'][0]),
            'manual_pct' => RaiseFlow::share($counts['manual'][1], $counts['manual'][0]),
            'automatic' => $counts['automatic'][1], 'manual' => $counts['manual'][1]];
    }

    private function oldestQueueMoney(CarbonImmutable $now): ?float
    {
        $arrivals = array_column($this->money->queue()[1], 'arrived_at');
        if ($arrivals === []) {
            return null;
        }
        sort($arrivals);

        return round(max(0, $this->hours(CarbonImmutable::parse($arrivals[0]), $now)) / 24, 1);
    }

    /** @param  CommitmentFacts  $commitment */
    private function withinCoolingOff(array $commitment): bool
    {
        $from = CarbonImmutable::parse($commitment['standby_at'] ?? $commitment['confirmed_at']);

        return $commitment['withdrawn_at'] !== null
            && CarbonImmutable::parse($commitment['withdrawn_at'])->lessThanOrEqualTo($from->addHours($this->policies->valueAt('cooling_off_hours', $from)));
    }

    private function hours(CarbonImmutable $from, CarbonImmutable $to): float
    {
        return round(($to->getTimestamp() - $from->getTimestamp()) / 3600, 1);
    }

    /**
     * @param  list<?float>  $values
     * @return list<float>
     */
    private function present(array $values): array
    {
        return array_values(array_filter($values, fn (?float $value): bool => $value !== null));
    }
}
