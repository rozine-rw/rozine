<?php

declare(strict_types=1);

namespace App\Domain\Operations;

/**
 * Raise flow arithmetic (BRS v4.1 ADM-R11): nearest-rank percentiles and shares, so every figure on
 * the admin page comes from the same rules as the raises listed beneath it.
 */
final class RaiseFlow
{
    /** Hours from listing to disbursement the BRS targets. */
    public const int TARGET_HOURS = 24;

    /** A raise that has not filled by this day is flagged (target: none). */
    public const int DAY_LIMIT = 30;

    /**
     * Nearest-rank percentile, to one decimal; null when there is nothing to measure.
     *
     * @param  list<float>  $values
     */
    public static function percentile(array $values, int $percent): ?float
    {
        if ($values === []) {
            return null;
        }
        sort($values);
        $rank = max(1, (int) ceil($percent / 100 * count($values)));

        return round($values[$rank - 1], 1);
    }

    /**
     * Average to one decimal; null when empty.
     *
     * @param  list<float>  $values
     */
    public static function average(array $values): ?float
    {
        return $values === [] ? null : round((float) array_sum($values) / count($values), 1);
    }

    /** Part of a whole as a percentage to one decimal; null when the whole is zero. */
    public static function share(int|float $part, int|float $whole): ?float
    {
        return $whole <= 0 ? null : round((float) $part / $whole * 100, 1);
    }
}
