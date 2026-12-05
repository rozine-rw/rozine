<?php

declare(strict_types=1);

namespace App\Domain\Map;

/**
 * BRS v4.1 MAP-R04: an alert fires within 500 m of a verified location, at most twice for one
 * business in any 7 days and at most once a day in total, at any hour. When several businesses
 * qualify at once the phone orders them (perk uses left first, then the nearest) and the first one
 * still inside the limits is the one alert sent.
 */
final class NearbyAlertLimits
{
    public const int RADIUS_M = 500;

    public const int PER_BUSINESS = 2;

    public const int WINDOW_DAYS = 7;

    public const int PER_DAY = 1;

    /**
     * @param  list<string>  $candidates  businesses the phone is near, in its order
     * @param  array<string, int>  $sentInWindow  alerts sent for each business in the last 7 days
     */
    public static function choose(array $candidates, array $sentInWindow, int $sentToday): ?string
    {
        if ($sentToday >= self::PER_DAY) {
            return null;
        }

        return array_find($candidates, fn (string $business): bool => ($sentInWindow[$business] ?? 0) < self::PER_BUSINESS);
    }
}
