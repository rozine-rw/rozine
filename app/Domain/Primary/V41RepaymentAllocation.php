<?php

declare(strict_types=1);

namespace App\Domain\Primary;

use App\Domain\Underwriting\V41NoteSchedule;
use Brick\Math\BigInteger;
use Brick\Math\RoundingMode;

/**
 * NOTE-R05/COL-R01/OD-11 arithmetic, not a collection or wallet-posting capability.
 * The caller must authenticate the receipt, eligible dates and cumulative paid state under locks,
 * and enforce note-state authority. This is not a default/recovery or acceleration implementation.
 * Holder amounts are aggregate budgets, not proof of individual pro-rata wallet payouts.
 * Late-charge allocations are holder-only budgets and never part of the CPA/Rozine spread.
 *
 * @phpstan-type Paid array{holders: string, spread: string, late_charges: string}
 * @phpstan-type Applied array{holders: string, spread: string, late_charges: string, audit_partner_spread: string, rozine_spread: string}
 */
final class V41RepaymentAllocation
{
    public const string VERSION = 'brs-4.1-note-r05-col-r01-od11';

    /**
     * Normal mode: oldest eligible instalment, holders then spread then its late charges.
     * Full early repayment: ALL remaining holder shares before ANY remaining spread or charges.
     * The fixed whole-franc CPA schedule carries rounding to its final payment (OD-12).
     *
     * @param  list<int>  $eligibleInstalments
     * @param  array<int, Paid>  $paid
     * @param  array<int, string>  $lateCharges
     * @return array{version: string, received: string, applied: string, unapplied: string, allocations: array<int, Applied>, paid: array<int, Paid>}
     */
    public static function allocate(string $receipt, V41NoteSchedule $schedule, array $eligibleInstalments, array $paid = [],
        array $lateCharges = [], bool $early = false): array
    {
        $received = self::amount($receipt);
        $remaining = $received;
        $count = count($schedule->instalments);
        if (count(array_unique($eligibleInstalments)) !== count($eligibleInstalments)) {
            throw new PrimaryViolation('INVALID_V41_REPAYMENT_STATE');
        }
        foreach ([...$eligibleInstalments, ...array_keys($paid), ...array_keys($lateCharges)] as $index) {
            if ($index < 1 || $index > $count) {
                throw new PrimaryViolation('INVALID_V41_REPAYMENT_STATE');
            }
        }
        sort($eligibleInstalments);
        if ($early && $eligibleInstalments !== range(1, $count)) {
            throw new PrimaryViolation('INVALID_V41_REPAYMENT_STATE');
        }
        $state = [];
        $limits = [];
        $applied = [];
        foreach ($schedule->instalments as $row) {
            $i = $row['index'];
            $limits[$i] = ['holders' => self::amount($row['holders']), 'spread' => self::amount($row['spread']),
                'late_charges' => self::amount($lateCharges[$i] ?? '0')];
            foreach ($limits[$i] as $component => $limit) {
                $state[$i][$component] = self::amount($paid[$i][$component] ?? '0');
                if ($state[$i][$component]->isGreaterThan($limit)) {
                    throw new PrimaryViolation('INVALID_V41_REPAYMENT_STATE');
                }
            }
            if (($state[$i]['spread']->isPositive() && $state[$i]['holders']->isLessThan($limits[$i]['holders']))
                || ($state[$i]['late_charges']->isPositive() && ($state[$i]['holders']->isLessThan($limits[$i]['holders'])
                    || $state[$i]['spread']->isLessThan($limits[$i]['spread'])))) {
                throw new PrimaryViolation('INVALID_V41_REPAYMENT_STATE');
            }
            $applied[$i] = array_fill_keys(['holders', 'spread', 'late_charges', 'audit_partner_spread', 'rozine_spread'], BigInteger::zero());
        }
        $take = function (int $index, string $component) use (&$state, &$applied, &$remaining, $limits, $schedule): void {
            $amount = BigInteger::min($remaining, $limits[$index][$component]->minus($state[$index][$component]));
            if ($component === 'spread' && ! $amount->isZero()) {
                $audit = BigInteger::of($schedule->instalments[$index - 1]['audit_partner_spread']);
                $total = $limits[$index]['spread'];
                $before = self::cumulativeAuditShare($state[$index]['spread'], $total, $audit);
                $afterSpread = $state[$index]['spread']->plus($amount);
                $after = self::cumulativeAuditShare($afterSpread, $total, $audit);
                $applied[$index]['audit_partner_spread'] = $applied[$index]['audit_partner_spread']->plus($after->minus($before));
                $applied[$index]['rozine_spread'] = $applied[$index]['rozine_spread']->plus($amount->minus($after->minus($before)));
            }
            $state[$index][$component] = $state[$index][$component]->plus($amount);
            $applied[$index][$component] = $applied[$index][$component]->plus($amount);
            $remaining = $remaining->minus($amount);
        };
        if ($early) {
            foreach (['holders', 'spread', 'late_charges'] as $component) {
                foreach ($eligibleInstalments as $index) {
                    $take($index, $component);
                }
            }
        } else {
            foreach ($eligibleInstalments as $index) {
                foreach (['holders', 'spread', 'late_charges'] as $component) {
                    $take($index, $component);
                }
            }
        }
        $allocations = array_map(fn (array $row): array => ['holders' => (string) $row['holders'], 'spread' => (string) $row['spread'],
            'late_charges' => (string) $row['late_charges'], 'audit_partner_spread' => (string) $row['audit_partner_spread'],
            'rozine_spread' => (string) $row['rozine_spread']], $applied);
        $paidState = array_map(fn (array $row): array => ['holders' => (string) $row['holders'], 'spread' => (string) $row['spread'],
            'late_charges' => (string) $row['late_charges']], $state);

        return ['version' => self::VERSION, 'received' => (string) $received, 'applied' => (string) $received->minus($remaining),
            'unapplied' => (string) $remaining, 'allocations' => $allocations, 'paid' => $paidState];
    }

    /**
     * Round the 25% partial share while retaining the fixed final-instalment carry, without
     * funding a multi-franc rounding catch-up from a one-franc receipt. The carry consumes
     * the final available spread francs; neither beneficiary can receive a negative amount.
     */
    private static function cumulativeAuditShare(BigInteger $paid, BigInteger $total, BigInteger $audit): BigInteger
    {
        return BigInteger::min($audit, BigInteger::max(
            $paid->multipliedBy(V41NoteSchedule::CPA_SPREAD_BPS)->dividedBy(10000, RoundingMode::Down),
            $paid->minus($total->minus($audit)),
        ));
    }

    private static function amount(mixed $value): BigInteger
    {
        if (! is_string($value) || preg_match('/^(0|[1-9][0-9]{0,63})$/D', $value) !== 1) {
            throw new PrimaryViolation('INVALID_MONEY');
        }

        return BigInteger::of($value);
    }
}
