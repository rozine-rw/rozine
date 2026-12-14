<?php

declare(strict_types=1);

namespace App\Domain\Underwriting;

use Brick\Math\BigRational;

/**
 * The rate table (UW-R05, no spread since 14 Dec 2026). The label sets the rate for the term, the business
 * pays it and investors receive it, and it stays fixed for the life of the note. The engine's four
 * bands map onto the three BRS labels: Weak prices as Distressed until OD-04 publishes its formula.
 *
 * Both founders may change the table (Erastus, 14 Dec 2026): each label's rate on the shortest note and
 * what each month longer adds, in basis points. The defaults are the BRS table, which this formula
 * gives exactly: 11.0%, 11.5% and 12.5% on three months, half a point more for each month after.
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

    /** The BRS table: each label's rate on the shortest term, and what each month longer adds, in basis points. */
    public const array SHORTEST_TERM_BPS = ['Strong' => 1100, 'Stable' => 1150, 'Distressed' => 1250];

    public const int MONTH_STEP_BPS = 50;

    /** The lowest and highest rate any table may give, in basis points. */
    public const int LOWEST_BPS = 500;

    public const int HIGHEST_BPS = 3000;

    /** @var array{Strong: int, Stable: int, Distressed: int} */
    private array $shortestTerm;

    public function __construct(int $strongBps = self::SHORTEST_TERM_BPS['Strong'], int $stableBps = self::SHORTEST_TERM_BPS['Stable'],
        int $distressedBps = self::SHORTEST_TERM_BPS['Distressed'], private int $monthStepBps = self::MONTH_STEP_BPS)
    {
        $highest = $distressedBps + (max(self::TENORS) - min(self::TENORS)) * $monthStepBps;
        if ($strongBps < self::LOWEST_BPS || $strongBps >= $stableBps || $stableBps >= $distressedBps || $monthStepBps < 0 || $highest > self::HIGHEST_BPS
            || $strongBps % 10 !== 0 || $stableBps % 10 !== 0 || $distressedBps % 10 !== 0 || $monthStepBps % 10 !== 0) {
            throw new UnderwritingViolation('INVALID_RATE_TABLE');
        }
        $this->shortestTerm = ['Strong' => $strongBps, 'Stable' => $stableBps, 'Distressed' => $distressedBps];
    }

    /**
     * The table a kept quote was priced under: its recorded rates, and the BRS table for a quote made
     * before they were recorded (14 Dec 2026), when that was the only table.
     *
     * @param  array<string, mixed>  $policy  a kept quote's policy values; any other value it records is ignored
     */
    public static function under(array $policy): self
    {
        $rate = function (string $key, int $default) use ($policy): int {
            $value = $policy[$key] ?? null;

            return is_int($value) ? $value : $default;
        };

        return new self($rate('rate_strong_bps', self::SHORTEST_TERM_BPS['Strong']), $rate('rate_stable_bps', self::SHORTEST_TERM_BPS['Stable']),
            $rate('rate_distressed_bps', self::SHORTEST_TERM_BPS['Distressed']), $rate('rate_month_step_bps', self::MONTH_STEP_BPS));
    }

    /**
     * The table, as a quote keeps it.
     *
     * @return array{rate_strong_bps: int, rate_stable_bps: int, rate_distressed_bps: int, rate_month_step_bps: int}
     */
    public function policy(): array
    {
        return ['rate_strong_bps' => $this->shortestTerm['Strong'], 'rate_stable_bps' => $this->shortestTerm['Stable'],
            'rate_distressed_bps' => $this->shortestTerm['Distressed'], 'rate_month_step_bps' => $this->monthStepBps];
    }

    /** What a label pays on a term, in basis points. */
    public function rateBps(string $label, int $tenor): int
    {
        self::validateTenor($tenor);

        return ($this->shortestTerm[$label] ?? throw new UnderwritingViolation('VERIFIED_RATING_LABEL_REQUIRED'))
            + ($tenor - min(self::TENORS)) * $this->monthStepBps;
    }

    /** The table's lowest rate (Strong, shortest term), in percent. */
    public function minimumPercent(): string
    {
        return self::percent($this->rateBps('Strong', min(self::TENORS)));
    }

    /** The table's highest rate (Distressed, longest term), in percent. */
    public function maximumPercent(): string
    {
        return self::percent($this->rateBps('Distressed', max(self::TENORS)));
    }

    private static function percent(int $basisPoints): string
    {
        return (string) BigRational::ofFraction($basisPoints, 100)->toScale(1);
    }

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
        // No spread: the business pays what its investors earn (V41RateTable::SPREAD_BPS is 0).
        $investor = $this->rateBps($label, $tenor);
        $business = $investor + V41RateTable::SPREAD_BPS;

        return [
            'policy_version' => self::POLICY_VERSION,
            'band' => $band,
            'label' => $label,
            'tenor_months' => $tenor,
            'percent' => self::percent($business),
            'fraction' => ExactFinancialValue::ratio(BigRational::ofFraction($business, 10000)),
            'investor_percent' => self::percent($investor),
            'investor_fraction' => ExactFinancialValue::ratio(BigRational::ofFraction($investor, 10000)),
            'spread_percent' => self::percent(V41RateTable::SPREAD_BPS),
        ];
    }
}
