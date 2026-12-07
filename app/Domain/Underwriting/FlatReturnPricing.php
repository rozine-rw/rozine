<?php

declare(strict_types=1);

namespace App\Domain\Underwriting;

use Brick\Math\BigRational;

/**
 * The BRS v4.1 rate table (UW-R05). The label sets the business rate for the term, investors receive
 * that rate less the 2-point spread, and both stay fixed for the life of the note. The engine's four
 * bands map onto the three BRS labels: Weak prices as Distressed until OD-04 publishes its formula.
 */
final class FlatReturnPricing
{
    public const POLICY_VERSION = V41RateTable::VERSION;

    /** The business rate table's lowest and highest rate, in percent. */
    public const string MINIMUM_RETURN_PERCENT = '13.0';

    public const string MAXIMUM_RETURN_PERCENT = '16.0';

    /** Rozine's spread: investors receive the business rate less these points (UW-R05, FEE-R01). */
    public const int SPREAD_PERCENTAGE_POINTS = V41RateTable::SPREAD_BPS / 100;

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
