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

    /** The BRS terms a note may run, in months: the founders' default. */
    public const array TENORS = [3, 4, 5, 6];

    /** The term each label's rate is set on, in months; each month longer or shorter moves it by the month step. */
    public const int RATE_TERM_MONTHS = 3;

    /** The shortest and longest term any note may run, in months, whatever the founders set. */
    public const int SHORTEST_TERM_MONTHS = 1;

    public const int LONGEST_TERM_MONTHS = 12;

    /** The BRS table: each label's rate on a three-month note, and what each month longer adds, in basis points. */
    public const array SHORTEST_TERM_BPS = ['Strong' => 1100, 'Stable' => 1150, 'Distressed' => 1250];

    public const int MONTH_STEP_BPS = 50;

    /** The lowest and highest rate any table may give, in basis points. */
    public const int LOWEST_BPS = 500;

    public const int HIGHEST_BPS = 3000;

    /** @var array{Strong: int, Stable: int, Distressed: int} */
    private array $rateTermBps;

    public function __construct(int $strongBps = self::SHORTEST_TERM_BPS['Strong'], int $stableBps = self::SHORTEST_TERM_BPS['Stable'],
        int $distressedBps = self::SHORTEST_TERM_BPS['Distressed'], private int $monthStepBps = self::MONTH_STEP_BPS,
        private int $shortestTermMonths = 3, private int $longestTermMonths = 6)
    {
        if ($shortestTermMonths < self::SHORTEST_TERM_MONTHS || $longestTermMonths > self::LONGEST_TERM_MONTHS || $shortestTermMonths >= $longestTermMonths
            || $strongBps >= $stableBps || $stableBps >= $distressedBps || $monthStepBps < 0
            || $strongBps + ($shortestTermMonths - self::RATE_TERM_MONTHS) * $monthStepBps < self::LOWEST_BPS
            || $distressedBps + ($longestTermMonths - self::RATE_TERM_MONTHS) * $monthStepBps > self::HIGHEST_BPS
            || $strongBps % 10 !== 0 || $stableBps % 10 !== 0 || $distressedBps % 10 !== 0 || $monthStepBps % 10 !== 0) {
            throw new UnderwritingViolation('INVALID_RATE_TABLE');
        }
        $this->rateTermBps = ['Strong' => $strongBps, 'Stable' => $stableBps, 'Distressed' => $distressedBps];
    }

    /**
     * The table a kept quote was priced under: its recorded rates and terms, and the BRS table for a
     * quote made before they were recorded (14 Dec 2026), when that was the only table.
     *
     * @param  array<string, mixed>  $policy  a kept quote's policy values; any other value it records is ignored
     */
    public static function under(array $policy): self
    {
        $kept = function (string $key, int $default) use ($policy): int {
            $value = $policy[$key] ?? null;

            return is_int($value) ? $value : $default;
        };

        return new self($kept('rate_strong_bps', self::SHORTEST_TERM_BPS['Strong']), $kept('rate_stable_bps', self::SHORTEST_TERM_BPS['Stable']),
            $kept('rate_distressed_bps', self::SHORTEST_TERM_BPS['Distressed']), $kept('rate_month_step_bps', self::MONTH_STEP_BPS),
            $kept('min_term_months', min(self::TENORS)), $kept('max_term_months', max(self::TENORS)));
    }

    /**
     * The table, as a quote keeps it.
     *
     * @return array{rate_strong_bps: int, rate_stable_bps: int, rate_distressed_bps: int, rate_month_step_bps: int, min_term_months: int, max_term_months: int}
     */
    public function policy(): array
    {
        return ['rate_strong_bps' => $this->rateTermBps['Strong'], 'rate_stable_bps' => $this->rateTermBps['Stable'],
            'rate_distressed_bps' => $this->rateTermBps['Distressed'], 'rate_month_step_bps' => $this->monthStepBps,
            'min_term_months' => $this->shortestTermMonths, 'max_term_months' => $this->longestTermMonths];
    }

    /**
     * The terms a new note may run under this table, in months.
     *
     * @return non-empty-list<int>
     */
    public function terms(): array
    {
        return range($this->shortestTermMonths, $this->longestTermMonths);
    }

    /** Refuses a term this table does not offer. */
    public function validateTerm(int $tenor): void
    {
        if ($tenor < $this->shortestTermMonths || $tenor > $this->longestTermMonths) {
            throw new UnderwritingViolation('INVALID_TENOR');
        }
    }

    /** What a label pays on a term, in basis points. */
    public function rateBps(string $label, int $tenor): int
    {
        $this->validateTerm($tenor);

        return ($this->rateTermBps[$label] ?? throw new UnderwritingViolation('VERIFIED_RATING_LABEL_REQUIRED'))
            + ($tenor - self::RATE_TERM_MONTHS) * $this->monthStepBps;
    }

    /** The table's lowest rate (Strong, shortest term), in percent. */
    public function minimumPercent(): string
    {
        return self::percent($this->rateBps('Strong', $this->shortestTermMonths));
    }

    /** The table's highest rate (Distressed, longest term), in percent. */
    public function maximumPercent(): string
    {
        return self::percent($this->rateBps('Distressed', $this->longestTermMonths));
    }

    private static function percent(int $basisPoints): string
    {
        return (string) BigRational::ofFraction($basisPoints, 100)->toScale(1);
    }

    /** The engine band each BRS v4.1 label is priced from. */
    public const array LABELS = ['Strong' => 'Strong', 'Stable' => 'Stable', 'Weak' => 'Distressed', 'Distressed' => 'Distressed'];

    /**
     * Refuses a term no note may ever run. A note keeps the term it was issued for after the founders
     * change the terms new notes may run, so a schedule is checked against this range, and a new quote
     * against the table in force (`validateTerm`).
     */
    public static function validateTenor(int $tenor): void
    {
        if ($tenor < self::SHORTEST_TERM_MONTHS || $tenor > self::LONGEST_TERM_MONTHS) {
            throw new UnderwritingViolation('INVALID_TENOR');
        }
    }

    /**
     * @return array{policy_version: string, band: string, label: string, tenor_months: int, percent: string, fraction: array{numerator: string, denominator: string},
     *     investor_percent: string, investor_fraction: array{numerator: string, denominator: string}, spread_percent: string}
     */
    public function calculate(string $band, int $tenor): array
    {
        $this->validateTerm($tenor);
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
