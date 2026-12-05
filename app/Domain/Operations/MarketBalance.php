<?php

declare(strict_types=1);

namespace App\Domain\Operations;

use Brick\Math\BigDecimal;
use Brick\Math\RoundingMode;

/**
 * The market balance and its status colours (BRS v4.1 ADM-R10). Balance = usable investor money for
 * the next 30 days ÷ approved raises due to open in the next 30 days, to two decimals: below 0.80
 * red, 0.80–0.99 amber, 1.00–1.25 green (the target zone), 1.26–1.50 amber, above 1.50 red.
 *
 * The figures shown beside it take their colours from the rules the BRS gives for them: the queue
 * wait pauses onboarding above 5 days and resumes it below 2 (UW-R07); idle money targets an average
 * of 7 days or less (inference: amber up to twice the target, red beyond); Distressed room is red when
 * the Distressed raises scheduled exceed it (inference: amber from 80% of it).
 */
final class MarketBalance
{
    public const string QUEUE_PAUSE_DAYS = '5';

    public const string QUEUE_RESUME_DAYS = '2';

    public const string IDLE_TARGET_DAYS = '7';

    /** Usable ÷ approved, to two decimals; null when no raise is due. */
    public static function balance(int $usable, int $approved): ?string
    {
        return $approved <= 0 ? null : (string) BigDecimal::of($usable)->dividedBy($approved, 2, RoundingMode::Down);
    }

    /**
     * What the balance means: its colour and the band it is in. With no raise due, money that is
     * ready waits for nothing (`too_much`); with neither, there is nothing to balance.
     *
     * @return array{status: 'red'|'amber'|'green'|'none', means: 'not_enough'|'tight'|'healthy'|'waiting'|'too_much'|'nothing'}
     */
    public static function status(?string $balance, int $usable): array
    {
        if ($balance === null) {
            return $usable > 0 ? ['status' => 'red', 'means' => 'too_much'] : ['status' => 'none', 'means' => 'nothing'];
        }
        $value = BigDecimal::of($balance);

        return match (true) {
            $value->isLessThan('0.80') => ['status' => 'red', 'means' => 'not_enough'],
            $value->isLessThan('1.00') => ['status' => 'amber', 'means' => 'tight'],
            $value->isLessThanOrEqualTo('1.25') => ['status' => 'green', 'means' => 'healthy'],
            $value->isLessThanOrEqualTo('1.50') => ['status' => 'amber', 'means' => 'waiting'],
            default => ['status' => 'red', 'means' => 'too_much'],
        };
    }

    /** @return 'red'|'amber'|'green'|'none' */
    public static function queueStatus(?string $days): string
    {
        if ($days === null) {
            return 'none';
        }
        $value = BigDecimal::of($days);

        return $value->isGreaterThan(self::QUEUE_PAUSE_DAYS) ? 'red' : ($value->isLessThan(self::QUEUE_RESUME_DAYS) ? 'green' : 'amber');
    }

    /** @return 'red'|'amber'|'green'|'none' */
    public static function idleStatus(?string $averageDays): string
    {
        if ($averageDays === null) {
            return 'none';
        }
        $value = BigDecimal::of($averageDays);

        return $value->isLessThanOrEqualTo(self::IDLE_TARGET_DAYS) ? 'green'
            : ($value->isLessThanOrEqualTo(BigDecimal::of(self::IDLE_TARGET_DAYS)->multipliedBy(2)) ? 'amber' : 'red');
    }

    /** @return 'red'|'amber'|'green'|'none' */
    public static function distressedStatus(int $room, int $scheduled): string
    {
        if ($scheduled === 0) {
            return $room > 0 ? 'green' : 'none';
        }

        return $scheduled > $room ? 'red' : ($scheduled * 5 >= $room * 4 ? 'amber' : 'green');
    }

    /**
     * The unit-weighted average and 90th-percentile age, in days to one decimal, of money waiting.
     *
     * @param  list<array{days: float, units: int}>  $waiting
     * @return array{average: string|null, p90: string|null}
     */
    public static function idle(array $waiting): array
    {
        $waiting = array_values(array_filter($waiting, fn (array $slice): bool => $slice['units'] > 0));
        $units = array_sum(array_column($waiting, 'units'));
        if ($units === 0) {
            return ['average' => null, 'p90' => null];
        }
        usort($waiting, fn (array $a, array $b): int => $a['days'] <=> $b['days']);
        $weighted = array_sum(array_map(fn (array $slice): float => $slice['days'] * $slice['units'], $waiting));
        $reach = $units * 0.9;
        $seen = 0;
        $p90 = $waiting[count($waiting) - 1]['days'];
        foreach ($waiting as $slice) {
            $seen += $slice['units'];
            if ($seen >= $reach) {
                $p90 = $slice['days'];
                break;
            }
        }

        return ['average' => number_format($weighted / $units, 1, '.', ''), 'p90' => number_format($p90, 1, '.', '')];
    }
}
