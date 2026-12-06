<?php

declare(strict_types=1);

namespace App\Domain\Business;

use Carbon\CarbonImmutable;

/**
 * BRS v4.1 UW-R07: Rozine brings on new Businesses only as fast as investor money can fund them.
 * Onboarding pauses once the queue wait is above 5 days and resumes once it is below 2; in between
 * it stays as it was. An unknown queue wait (the newest approved raise has no expected date) counts
 * as long. While onboarding runs, the waitlist is released in joining order, a few Businesses a day
 * (inference from the BRS example: four a day).
 */
final class OnboardingPace
{
    public const int PAUSE_ABOVE_DAYS = 5;

    public const int RESUME_BELOW_DAYS = 2;

    public const int RELEASED_PER_DAY = 4;

    public static function paused(?int $queueWaitDays, bool $wasPaused): bool
    {
        if ($queueWaitDays === null || $queueWaitDays > self::PAUSE_ABOVE_DAYS) {
            return true;
        }

        return $queueWaitDays < self::RESUME_BELOW_DAYS ? false : $wasPaused;
    }

    /**
     * The day a Business at this place on the waitlist (1 = next) is expected to be released: today's
     * batch while onboarding runs, else once the queue wait has come down below 2 days.
     */
    public static function expectedStart(string $today, int $position, ?int $queueWaitDays, bool $paused): string
    {
        $resumesIn = $paused ? max(1, ($queueWaitDays ?? self::PAUSE_ABOVE_DAYS + 1) - self::RESUME_BELOW_DAYS + 1) : 0;

        return CarbonImmutable::parse($today)->addDays($resumesIn + intdiv($position - 1, self::RELEASED_PER_DAY))->toDateString();
    }
}
