<?php

declare(strict_types=1);

namespace App\Domain\Underwriting;

use Brick\Math\BigRational;

/**
 * BRS v4.1 UW-R05 as amended for the CMA sandbox (Erastus, 14 Dec 2026): there is no spread, so the
 * business pays the rate its investors earn, and that rate is the table v4.1 gave investors (11.0–14.0%).
 * Rozine earns only the platform fee. Notes priced under the v4.1 table (`LEGACY_VERSION`) keep their
 * 2-point spread for life. Takes an already-verified label; never infers OD-04 from a legacy score.
 */
final class V41RateTable
{
    public const string VERSION = 'cma-2026-12-uw-no-spread';

    /** The v4.1 table: business 13.0–16.0%, investors two points less. Kept only to read notes priced under it. */
    public const string LEGACY_VERSION = 'brs-4.1-uw-r05';

    public const int SPREAD_BPS = 0;

    /** The spread each pricing version carries, in percentage points. */
    private const array SPREAD_POINTS = [self::VERSION => 0, self::LEGACY_VERSION => 2];

    /** What investors earn, by label and term; under the v4.1 table the business paid the spread on top. */
    private const array INVESTOR_RATES = [
        'Strong' => [3 => 1100, 4 => 1150, 5 => 1200, 6 => 1250],
        'Stable' => [3 => 1150, 4 => 1200, 5 => 1250, 6 => 1300],
        'Distressed' => [3 => 1250, 4 => 1300, 5 => 1350, 6 => 1400],
    ];

    /** The spread a note priced under `$version` carries, in percentage points; null for a version priced before v4.1. */
    public static function spreadPoints(?string $version): ?int
    {
        return $version === null ? null : (self::SPREAD_POINTS[$version] ?? null);
    }

    /**
     * The rates for a label and term under `$version`: the current table unless a note priced under the v4.1 table is read.
     *
     * @return array{version: string, label: string, months: int, business_bps: int, investor_bps: int, spread_bps: int, business_percent: string, investor_percent: string}
     */
    public static function forLabel(string $label, int $months, string $version = self::VERSION): array
    {
        if (! isset(self::INVESTOR_RATES[$label])) {
            throw new UnderwritingViolation('VERIFIED_RATING_LABEL_REQUIRED');
        }
        $investor = self::INVESTOR_RATES[$label][$months] ?? throw new UnderwritingViolation('INVALID_TENOR');
        $spread = (self::spreadPoints($version) ?? throw new UnderwritingViolation('UNKNOWN_PRICING_VERSION')) * 100;
        $business = $investor + $spread;

        return ['version' => $version, 'label' => $label, 'months' => $months,
            'business_bps' => $business, 'investor_bps' => $investor, 'spread_bps' => $spread,
            'business_percent' => (string) BigRational::of($business)->dividedBy(100)->toScale(1),
            'investor_percent' => (string) BigRational::of($investor)->dividedBy(100)->toScale(1)];
    }
}
