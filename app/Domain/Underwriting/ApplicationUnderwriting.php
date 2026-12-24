<?php

declare(strict_types=1);

namespace App\Domain\Underwriting;

use Brick\Math\BigRational;

/**
 * Composes only server-resolved facts. The persistence adapter must hold evidence, authority,
 * exposure and restrictions through publication; this record does not grant borrowing authority.
 *
 * @phpstan-import-type MonthInput from CashFlowEvidence
 * @phpstan-import-type ObligationInput from CashFlowEvidence
 * @phpstan-import-type RepeatEligibility from CashFlowEvidence
 *
 * @phpstan-type Conduct array{on_time: int, total: int}
 * @phpstan-type History array{has_rozine_history: bool, repeat_eligibility: RepeatEligibility|null, instalment_conduct: Conduct|null, report_conduct: Conduct|null, post_grace_arrears: bool, reporting_breach: bool, defaulted: bool, days_past_due: int}
 * @phpstan-type Inputs array{requested_principal: string, tenor_months: int, accepted_principal: string|null, months: list<MonthInput>, last_complete_month: string, first_repayment_month: string, recurring_owner_draw: string, obligations: list<ObligationInput>, history: History|null, restriction_active: bool, accepted_commitments?: list<array{id: string, principal: string}>, last_repaid_principal?: string}
 */
final class ApplicationUnderwriting
{
    public const VERSION = 'application-underwriting-4-brs-4.1-rate-table';

    /** Each label's place for `min_rating` (none, Distressed, Stable, Strong): a Weak business ranks with Distressed, as UW-R05 prices it. */
    public const array RATING_ORDER = ['Distressed' => 1, 'Weak' => 1, 'Stable' => 2, 'Strong' => 3];

    /**
     * @param  int  $minimumAnnualRevenue  UW-R01: the verified trailing twelve-month revenue, in RWF, an offer needs; 0 sets no floor
     * @param  int  $minimumRating  UW-R04: the lowest place in RATING_ORDER that may raise; 0 lets every label raise
     */
    public function __construct(
        private CashFlowEvidence $evidence,
        private EngineScorecard $scorecard,
        private FlatReturnPricing $pricing,
        private LoanCapacity $capacity,
        private int $minimumAnnualRevenue = 0,
        private int $minimumRating = 0,
    ) {}

    /**
     * The changeable policy values this calculator sizes under, as a quote keeps them.
     *
     * @return array{target_coverage: string, min_principal: int, max_principal: int, revenue_cap_percent: int, first_issue_months: int, repeat_issue_months: int,
     *     rate_strong_bps: int, rate_stable_bps: int, rate_distressed_bps: int, rate_month_step_bps: int, min_term_months: int, max_term_months: int, min_revenue: int, min_rating: int, unit_price: int}
     */
    public function policy(): array
    {
        return ['target_coverage' => $this->capacity->targetCoverage(), 'min_principal' => $this->capacity->minimumPrincipal(),
            'max_principal' => $this->capacity->maximumPrincipal(), 'revenue_cap_percent' => $this->evidence->revenueCapPercent(),
            'first_issue_months' => $this->evidence->firstIssueMonths(), 'repeat_issue_months' => $this->evidence->repeatIssueMonths(),
            ...$this->pricing->policy(), 'min_revenue' => $this->minimumAnnualRevenue, 'min_rating' => $this->minimumRating,
            'unit_price' => $this->capacity->unit()];
    }

    /**
     * The calculator a kept quote was sized under: its recorded policy values, and the BRS values for a
     * quote made before they were recorded (14 Dec 2026), when those were the only values.
     *
     * @param  array{target_coverage?: string, min_principal?: int, max_principal?: int, revenue_cap_percent?: int, first_issue_months?: int, repeat_issue_months?: int,
     *     rate_strong_bps?: int, rate_stable_bps?: int, rate_distressed_bps?: int, rate_month_step_bps?: int, min_term_months?: int, max_term_months?: int, min_revenue?: int, min_rating?: int, unit_price?: int}  $policy
     */
    public static function under(array $policy): self
    {
        $maximum = $policy['max_principal'] ?? LoanCapacity::MAXIMUM_PRINCIPAL;

        $evidence = new CashFlowEvidence(new AcceptedExposure, $policy['revenue_cap_percent'] ?? 35, $maximum,
            $policy['first_issue_months'] ?? UnderwritingObservationWindow::FIRST_ISSUE_MONTHS, $policy['repeat_issue_months'] ?? UnderwritingObservationWindow::REPEAT_ISSUE_MONTHS);

        return new self($evidence, new EngineScorecard, FlatReturnPricing::under($policy),
            new LoanCapacity($policy['target_coverage'] ?? LoanCapacity::TARGET_COVERAGE, $policy['min_principal'] ?? LoanCapacity::MINIMUM_PRINCIPAL, $maximum,
                $policy['unit_price'] ?? LoanCapacity::ISSUANCE_UNIT),
            $policy['min_revenue'] ?? 0, $policy['min_rating'] ?? 0);
    }

    /**
     * Private replay record, including exact ratios and internal score components. Public quote
     * Resources must explicitly select their permitted facts rather than serialize this record.
     *
     * @param  Inputs  $inputs
     * @return array<string, mixed>
     */
    public function evaluate(array $inputs): array
    {
        $result = ['calculation_version' => self::VERSION, 'policy_version' => FlatReturnPricing::POLICY_VERSION,
            'inputs' => $inputs, 'eligible' => false, 'code' => 'POLICY_INPUT_REQUIRED',
            'cash_flow' => null, 'scorecard' => null, 'pricing' => null, 'maximum_capacity' => null, 'capacity' => null,
            // The Policies page's values this quote was sized under, kept with it so a later change never re-sizes it (Erastus, 14 Dec 2026).
            'policy' => $this->policy()];
        $this->pricing->validateTerm($inputs['tenor_months']);
        if (ExactFinancialValue::amount($inputs['requested_principal'])->isLessThan($this->capacity->minimumPrincipal())) {
            throw new UnderwritingViolation('INVALID_LOAN_TERMS');
        }
        if ($inputs['restriction_active']) {
            return [...$result, 'code' => 'RESTRICTION_ACTIVE'];
        }
        $history = $inputs['history'];
        if ($history === null) {
            return $result;
        }
        try {
            if ($history['repeat_eligibility'] !== null && ! $history['has_rozine_history']) {
                throw new UnderwritingViolation('REPEAT_TRACK_INELIGIBLE');
            }
            $facts = $this->evidence->analyze($inputs['months'], $inputs['last_complete_month'], $inputs['first_repayment_month'], $inputs['tenor_months'],
                $inputs['recurring_owner_draw'], $inputs['obligations'], $history['repeat_eligibility'], $inputs['accepted_commitments'] ?? []);
        } catch (UnderwritingViolation $failure) {
            return [...$result, 'code' => 'UNDERWRITING_EVIDENCE_REQUIRED', 'evidence_reason' => $failure->reasonCode];
        }
        $result['cash_flow'] = $this->replayValues($facts);
        $annualRevenue = $facts['ttm_revenue'];
        if ($this->minimumAnnualRevenue > 0 && $annualRevenue instanceof BigRational && $annualRevenue->isLessThan($this->minimumAnnualRevenue)) {
            return [...$result, 'code' => 'REVENUE_BELOW_MINIMUM'];
        }
        $score = $this->scorecard->evaluate($facts['coverage'], $facts['cfads_margin'], $facts['relative_mad'], $facts['positive_months'], $facts['verified_months'],
            $history['has_rozine_history'], $history['instalment_conduct'], $history['report_conduct'], $history['post_grace_arrears'],
            $history['reporting_breach'], $history['defaulted'], $history['days_past_due']);
        $result['scorecard'] = $score;
        if ($score['rating'] === null) {
            return [...$result, 'code' => 'UNDERWRITING_EVIDENCE_REQUIRED'];
        }
        if ((self::RATING_ORDER[(string) $score['band']] ?? 0) < $this->minimumRating) {
            return [...$result, 'code' => 'RATING_BELOW_MINIMUM'];
        }
        $pricing = $this->pricing->calculate($score['band'], $inputs['tenor_months']);
        $rate = BigRational::ofFraction($pricing['fraction']['numerator'], $pricing['fraction']['denominator']);
        $result['pricing'] = $pricing;
        $monthly = array_column($facts['repeat_projections'], 'cfads');
        $lastRepaid = $inputs['last_repaid_principal'] ?? null;
        $maximum = $this->capacity->evaluate($inputs['requested_principal'], $inputs['tenor_months'], $rate, $facts['cfads'], $facts['remaining_room'], $monthly,
            lastRepaidPrincipal: $lastRepaid);
        $result['maximum_capacity'] = $maximum;
        if (! $maximum['eligible']) {
            return [...$result, 'code' => $maximum['code'], 'capacity' => $maximum];
        }
        $selected = $inputs['accepted_principal'] === null ? $maximum : $this->capacity->evaluate($inputs['requested_principal'], $inputs['tenor_months'], $rate,
            $facts['cfads'], $facts['remaining_room'], $monthly, $inputs['accepted_principal'], $lastRepaid);

        return [...$result, 'eligible' => true, 'code' => $selected['code'], 'capacity' => $selected];
    }

    /**
     * @param  array<string, mixed>  $values
     * @return array<string, mixed>
     */
    private function replayValues(array $values): array
    {
        return array_map(function (mixed $value): mixed {
            if ($value instanceof BigRational) {
                return ExactFinancialValue::ratio($value);
            }

            return is_array($value) ? $this->replayValues($value) : $value;
        }, $values);
    }
}
