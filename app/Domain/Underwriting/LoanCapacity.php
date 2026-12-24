<?php

declare(strict_types=1);

namespace App\Domain\Underwriting;

use Brick\Math\BigInteger;
use Brick\Math\BigRational;

/**
 * Arithmetic eligibility under BRS v4.1 UW-R03 and REP-R05; the application must still authorize and
 * lock current evidence/exposure. A request is rounded down to whole issuance units before any test.
 * Coverage of 1.50 or more is offered as requested; anything below is counter-offered at exactly 1.50.
 * There is no coverage rejection: only an offer below the minimum principal is refused.
 */
final class LoanCapacity
{
    public const CALCULATOR_VERSION = 'underwriting-brs-4.1-uw-r03';

    /** The coverage every offer is sized to (DSCR 1.50); a request below it is counter-offered, never rejected. */
    public const string TARGET_COVERAGE = '3/2';

    /** The smallest and largest principal one note may raise, in RWF. */
    public const int MINIMUM_PRINCIPAL = 3000000;

    public const int MAXIMUM_PRINCIPAL = 100000000;

    /** Every repeat month must cover its actual instalment at the same 1.50 (UW-R03 applies to the new note alone). */
    public const string REPEAT_MONTHLY_COVERAGE = self::TARGET_COVERAGE;

    /** Offers are whole issuance units of this many RWF (one unit of a note, INV-R01); the founders may change it. */
    public const int ISSUANCE_UNIT = 5000;

    /** A repeat raise grows to at most this multiple of the last note repaid in full (BRS v3 REP-R05). */
    public const string REPEAT_GROWTH = '3/2';

    /**
     * The constants above are UW-R03's values; the founders may change the coverage, the smallest and
     * largest principal and the unit price on the Policies page, and the values in force are passed in here.
     *
     * @param  string  $targetCoverage  the coverage offers are sized to, as an exact ratio ("3/2" is 1.50×)
     * @param  int  $unit  the unit price, in RWF: every offer is a whole number of these units
     */
    public function __construct(
        private string $targetCoverage = self::TARGET_COVERAGE,
        private int $minimumPrincipal = self::MINIMUM_PRINCIPAL,
        private int $maximumPrincipal = self::MAXIMUM_PRINCIPAL,
        private int $unit = self::ISSUANCE_UNIT,
    ) {}

    /** The policy settings' coverage, kept in hundredths (150 is 1.50×), as the exact ratio this calculator uses. */
    public static function coverage(int $hundredths): string
    {
        return $hundredths.'/100';
    }

    public function targetCoverage(): string
    {
        return $this->targetCoverage;
    }

    public function minimumPrincipal(): int
    {
        return $this->minimumPrincipal;
    }

    public function maximumPrincipal(): int
    {
        return $this->maximumPrincipal;
    }

    public function unit(): int
    {
        return $this->unit;
    }

    /**
     * @param  list<BigRational>  $repeatMonthlyCfads  The authorized corresponding-month projection, or [] for first-time.
     * @param  string|null  $lastRepaidPrincipal  The principal of the Business's last note repaid in full, or null when none is.
     * @return array<string, mixed>
     */
    public function evaluate(
        string $requestedPrincipal,
        int $tenor,
        BigRational $rate,
        BigRational $cfads,
        BigRational $remainingRoom,
        array $repeatMonthlyCfads = [],
        ?string $acceptedPrincipal = null,
        ?string $lastRepaidPrincipal = null,
    ): array {
        $requested = ExactFinancialValue::amount($requestedPrincipal)->quotient($this->unit)->multipliedBy($this->unit);
        $original = LoanSchedule::build((string) $requested, $tenor, $rate);
        if ($repeatMonthlyCfads !== [] && count($repeatMonthlyCfads) !== $tenor) {
            throw new UnderwritingViolation('UNDERWRITING_EVIDENCE_REQUIRED');
        }
        $initialDscr = $original->dscr($cfads);
        $result = [
            'policy_version' => FlatReturnPricing::POLICY_VERSION,
            'calculator_version' => self::CALCULATOR_VERSION,
            'code' => 'CAPACITY_BELOW_MINIMUM',
            'eligible' => false,
            'original_schedule' => $original->toArray(),
            'original_dscr' => ExactFinancialValue::ratio($initialDscr),
            'remaining_room' => ExactFinancialValue::ratio($remainingRoom),
            'raw_capacity' => null,
            'rounded_candidate' => null,
            'guarded_principal' => null,
            'rounding_guard' => null,
            'offer' => null,
            'final_dscr' => null,
            'repeat_monthly_dscr' => [],
            'reason_codes' => [],
        ];
        $rawCapacity = $cfads->dividedBy($this->targetCoverage)->multipliedBy($tenor)->dividedBy($rate->plus(1));
        $result['raw_capacity'] = ExactFinancialValue::ratio($rawCapacity);
        if (BigRational::min($rawCapacity, $remainingRoom, $requested)->isLessThan($this->minimumPrincipal)) {
            return $result;
        }

        $growthCap = $lastRepaidPrincipal === null ? null
            : ExactFinancialValue::floor(ExactFinancialValue::amount($lastRepaidPrincipal)->toBigRational()->multipliedBy(self::REPEAT_GROWTH));
        $candidate = BigInteger::min(
            ExactFinancialValue::halfUp($rawCapacity), $requested, $this->maximumPrincipal,
            ExactFinancialValue::floor($remainingRoom), ...($growthCap === null ? [] : [$growthCap]),
        );
        $result['rounded_candidate'] = ExactFinancialValue::money($candidate);
        $schedule = LoanSchedule::build((string) $candidate, $tenor, $rate);
        while ($schedule->dscr($cfads)->isLessThan($this->targetCoverage)) {
            $candidate = $candidate->minus(1);
            $schedule = LoanSchedule::build((string) $candidate, $tenor, $rate);
        }
        $result['guarded_principal'] = ExactFinancialValue::money($candidate);
        $guard = BigInteger::of($result['rounded_candidate']['amount'])->minus($candidate);
        $result['rounding_guard'] = ExactFinancialValue::money($guard);
        $reasons = [];
        if ($rawCapacity->isLessThan($requested)) {
            $reasons[] = 'DSCR_SCALED';
        }
        if ($remainingRoom->isLessThan(BigRational::min($rawCapacity, $requested, $this->maximumPrincipal))) {
            $reasons[] = 'EXPOSURE_CAPPED';
        }
        if ($original->principal->isGreaterThan($this->maximumPrincipal)) {
            $reasons[] = 'PRINCIPAL_MAX_CAPPED';
        }
        if ($growthCap !== null && $growthCap->toBigRational()->isLessThan(BigRational::min($rawCapacity, $requested, $this->maximumPrincipal, $remainingRoom))) {
            $reasons[] = 'REPEAT_GROWTH_CAPPED';
        }
        if (! $guard->isZero()) {
            $reasons[] = 'ROUNDING_GUARD';
        }
        $quantized = $candidate->quotient($this->unit)->multipliedBy($this->unit);
        if (! $quantized->isEqualTo($candidate)) {
            $reasons[] = 'ISSUANCE_UNIT_QUANTIZED';
        }
        if ($repeatMonthlyCfads !== []) {
            $repeatPrincipal = $this->repeatPrincipal($quantized, $tenor, $rate, $repeatMonthlyCfads);
            if ($repeatPrincipal->isLessThan($quantized)) {
                $reasons[] = 'REPEAT_MONTHLY_DSCR_SCALED';
            }
            $quantized = $repeatPrincipal;
        }
        $result['reason_codes'] = $reasons;
        if ($quantized->isLessThan($this->minimumPrincipal)) {
            $result['code'] = 'CAPACITY_BELOW_MINIMUM';

            return $result;
        }

        if ($acceptedPrincipal !== null) {
            $accepted = ExactFinancialValue::amount($acceptedPrincipal);
            if ($accepted->isLessThan($this->minimumPrincipal) || $accepted->isGreaterThan($quantized) || ! $accepted->remainder($this->unit)->isZero()) {
                throw new UnderwritingViolation('INVALID_ACCEPTED_PRINCIPAL');
            }
            $quantized = $accepted;
        }
        $final = LoanSchedule::build((string) $quantized, $tenor, $rate);
        $result['code'] = 'UNDERWRITING_ELIGIBLE';
        $result['eligible'] = true;
        $result['offer'] = [...$final->toArray(), 'units' => (string) $quantized->quotient($this->unit)];
        $result['final_dscr'] = ExactFinancialValue::ratio($final->dscr($cfads));
        $result['repeat_monthly_dscr'] = array_map(
            fn (BigRational $monthly, BigInteger $instalment): array => ExactFinancialValue::ratio($monthly->dividedBy($instalment)),
            $repeatMonthlyCfads, $repeatMonthlyCfads === [] ? [] : $final->instalments,
        );

        return $result;
    }

    /** @param list<BigRational> $monthlyCfads */
    private function repeatPrincipal(BigInteger $maximum, int $tenor, BigRational $rate, array $monthlyCfads): BigInteger
    {
        if (! $this->passesMonthly(LoanSchedule::build((string) $this->minimumPrincipal, $tenor, $rate), $monthlyCfads)) {
            return BigInteger::zero();
        }
        $low = intdiv($this->minimumPrincipal + $this->unit - 1, $this->unit);
        $high = $maximum->quotient($this->unit)->toInt();
        while ($low < $high) {
            $middle = intdiv($low + $high + 1, 2);
            $schedule = LoanSchedule::build((string) ($middle * $this->unit), $tenor, $rate);
            if ($this->passesMonthly($schedule, $monthlyCfads)) {
                $low = $middle;
            } else {
                $high = $middle - 1;
            }
        }

        return BigInteger::of($low)->multipliedBy($this->unit);
    }

    /** @param list<BigRational> $monthlyCfads */
    private function passesMonthly(LoanSchedule $schedule, array $monthlyCfads): bool
    {
        foreach ($monthlyCfads as $index => $monthly) {
            if ($monthly->dividedBy($schedule->instalments[$index])->isLessThan($this->targetCoverage)) {
                return false;
            }
        }

        return true;
    }
}
