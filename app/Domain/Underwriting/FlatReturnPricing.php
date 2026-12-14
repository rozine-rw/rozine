<?php

declare(strict_types=1);

namespace App\Domain\Underwriting;

use Brick\Math\BigRational;

/**
 * The rate table (UW-R05, no spread since 14 Dec 2026). The label sets the rate for the term, the business
 * pays it and investors receive it, and it stays fixed for the life of the note. The engine's four
 * bands map onto the three BRS labels: Weak prices as Distressed until OD-04 publishes its formula.
 */
final class FlatReturnPricing
{
    public const POLICY_VERSION = V41RateTable::VERSION;

    /** The business rate table's lowest and highest rate, in percent. */
    public const string MINIMUM_RETURN_PERCENT = '11.0';

    public const string MAXIMUM_RETURN_PERCENT = '14.0';

    /** Rozine's spread on new notes: none. Investors receive the business rate (CMA sandbox, 14 Dec 2026). */
    public const int SPREAD_PERCENTAGE_POINTS = V41RateTable::SPREAD_BPS / 100;

    /**
     * The spread, in percentage points, that a pricing version carries: two under the v4.1 table,
     * none since 14 Dec 2026, null for a version this platform never priced.
     */
    public static function spreadPoints(?string $version): ?int
    {
        return V41RateTable::spreadPoints($version);
    }

    /** The terms a note may run, in months. */
    public const array TENORS = [3, 4, 5, 6];

    /** The engine band each BRS v4.1 label is priced from. */
    public const array LABELS = ['Strong' => 'Strong', 'Stable' => 'Stable', 'Weak' => 'Distressed', 'Distressed' => 'Distressed'];

    public static function validateTenor(int $tenor): void
    {
        if (! in_array($tenor, self::TENORS, true)) {
            throw new UnderwritingViolation('INVALID_TENOR');
        }
    }

    /**
     * @return array{policy_version: string, band: string, label: string, tenor_months: int, percent: string, fraction: array{numerator: string, denominator: string},
     *     investor_percent: string, investor_fraction: array{numerator: string, denominator: string}, spread_percent: string}
     */
    public function calculate(string $band, int $tenor): array
    {
        self::validateTenor($tenor);
        $label = self::LABELS[$band] ?? throw new UnderwritingViolation('VERIFIED_RATING_LABEL_REQUIRED');
        $rates = V41RateTable::forLabel($label, $tenor);

        return [
            'policy_version' => self::POLICY_VERSION,
            'band' => $band,
            'label' => $label,
            'tenor_months' => $tenor,
            'percent' => $rates['business_percent'],
            'fraction' => ExactFinancialValue::ratio(BigRational::ofFraction($rates['business_bps'], 10000)),
            'investor_percent' => $rates['investor_percent'],
            'investor_fraction' => ExactFinancialValue::ratio(BigRational::ofFraction($rates['investor_bps'], 10000)),
            'spread_percent' => (string) BigRational::ofFraction($rates['spread_bps'], 100)->toScale(1),
        ];
    }
}
