<?php

declare(strict_types=1);

namespace App\Domain\Primary;

/**
 * How much of an investor's outstanding principal automatic investing may place in Distressed notes
 * (BRS v4.1 INV-R09), measured after the purchase. Strong and Stable are open to every style.
 */
enum InvestingStyle: string
{
    case Steady = 'steady';
    case Balanced = 'balanced';
    case Ambitious = 'ambitious';

    /** No Distressed note is bought until the investor holds this many businesses, of any label. */
    public const int DISTRESSED_AFTER_BUSINESSES = 10;

    /** The most of outstanding principal, in percent, this style allows in Distressed notes. */
    public function distressedPercent(): int
    {
        return match ($this) {
            self::Steady => 10,
            self::Balanced => 25,
            self::Ambitious => 40,
        };
    }

    /**
     * Whether a published rating band counts towards the Distressed share. BRS v4.1 has three labels
     * (Strong, Stable, Distressed); the engine's fourth band, Weak, sits below Stable, so it is held to
     * the Distressed limit too rather than bought freely. Published evidence keeps the band in lower
     * case (`strong`), the engine's scorecard capitalised (`Strong`); both read the same.
     */
    public static function limits(string $band): bool
    {
        return ! in_array(strtolower($band), ['strong', 'stable'], true);
    }
}
