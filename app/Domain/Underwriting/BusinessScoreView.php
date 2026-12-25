<?php

declare(strict_types=1);

namespace App\Domain\Underwriting;

use Brick\Math\BigInteger;
use Brick\Math\BigRational;
use Brick\Math\RoundingMode;

/**
 * What a Business may see of its own underwriting, and nobody else: its score in four factors and
 * how its capacity was sized. Every figure comes from the retained quote its published rating was
 * underwritten on; capacity is the engine's own sizing rerun without the amount that application
 * asked for, so it reads as what the Business could raise on those facts, never a new decision.
 *
 * @phpstan-import-type Commitment from AcceptedExposure
 *
 * @phpstan-type Ratio array{numerator: string, denominator: string}
 * @phpstan-type Money array{currency: string, amount: string}
 */
final class BusinessScoreView
{
    /**
     * Each factor is the weighted mean of its engine components (EngineScorecard::WEIGHTS). The
     * engine measures no growth, so the fourth factor is the depth of the verified track record.
     */
    public const array FACTORS = ['financial_health' => ['coverage', 'cfads_margin'], 'repayment_history' => ['conduct'],
        'statement_consistency' => ['nocf_stability', 'positive_months'], 'track_record' => ['history_depth']];

    public function __construct(private LoanCapacity $capacity) {}

    /**
     * @param  array<string, Ratio>  $components
     * @return list<array{key: string, score: int}>
     */
    public static function factors(array $components): array
    {
        $factors = [];
        foreach (self::FACTORS as $key => $names) {
            $points = BigRational::zero();
            $weight = 0;
            foreach ($names as $name) {
                $points = $points->plus(self::rational($components[$name])->multipliedBy(EngineScorecard::WEIGHTS[$name]));
                $weight += EngineScorecard::WEIGHTS[$name];
            }
            $factors[] = ['key' => $key, 'score' => $points->dividedBy($weight)->toScale(0, RoundingMode::HalfUp)->toBigInteger()->toInt()];
        }

        return $factors;
    }

    /**
     * The three limits on one note are what the cash flow carries at the target cover, the room
     * left under the exposure limit, and the policy maximum; the smallest binds. Capacity is the
     * engine's offer at that amount. The quote already counted the commitments accepted before it
     * in its committed exposure, so headroom deducts only those accepted since: its own raise and
     * any later one. They use up the cash flow and exposure room, not the per-note limits (1.5 times
     * the last repaid note, the policy maximum), and headroom below the minimum raise is none. A
     * quoted commitment released since, such as a note repaid in full, is no longer owed, so it
     * leaves the committed exposure and its room comes back, as a new quote would count it.
     *
     * @param  array{cfads: Ratio, exposure_limit: Ratio, committed_exposure: Ratio, remaining_room: Ratio, repeat_projections: list<array{cfads: Ratio}>}  $cashFlow
     * @param  array{percent: string, fraction: Ratio}  $pricing
     * @param  Ratio  $rawCapacity
     * @param  list<Commitment>  $quoted  the commitments the quote counted
     * @param  list<Commitment>  $current  the Business's commitments now
     * @param  string|null  $lastRepaidPrincipal  the last note the Business repaid in full: a repeat raise grows to at most 1.5 times it (REP-R05)
     * @return array<string, mixed>
     */
    public function sizing(array $cashFlow, array $pricing, array $rawCapacity, int $termMonths, array $quoted, array $current, ?string $lastRepaidPrincipal = null): array
    {
        $cfads = self::rational($cashFlow['cfads']);
        $currentIds = array_column($current, 'id');
        $released = BigInteger::sum(0, ...array_column(array_filter($quoted, fn (array $commitment): bool => ! in_array($commitment['id'], $currentIds, true)), 'principal'));
        $committed = BigRational::max(self::rational($cashFlow['committed_exposure'])->minus($released), 0);
        // What the Business owes beyond its Rozine notes: the other loans its verified evidence lists (#672).
        $otherDebts = BigRational::max(self::rational($cashFlow['committed_exposure'])->minus(BigInteger::sum(0, ...array_column($quoted, 'principal'))), 0);
        $room = self::rational($cashFlow['remaining_room'])->plus($released);
        $limits = ['cash_flow' => BigInteger::max(0, ExactFinancialValue::halfUp(self::rational($rawCapacity))), 'exposure' => BigInteger::max(0, ExactFinancialValue::floor($room)),
            ...($lastRepaidPrincipal === null ? [] : ['repeat_growth' => ExactFinancialValue::floor(ExactFinancialValue::amount($lastRepaidPrincipal)->toBigRational()->multipliedBy(LoanCapacity::REPEAT_GROWTH))]),
            'policy_max' => BigInteger::of($this->capacity->maximumPrincipal())];
        $ceiling = BigInteger::min(...array_values($limits));
        $binding = array_find_key($limits, fn (BigInteger $limit): bool => $limit->isEqualTo($ceiling));
        $approved = BigInteger::zero();
        if ($ceiling->isGreaterThanOrEqualTo($this->capacity->minimumPrincipal())) {
            $offer = $this->capacity->evaluate((string) $ceiling, $termMonths, self::rational($pricing['fraction']), $cfads, $room,
                array_map(fn (array $month): BigRational => self::rational($month['cfads']), $cashFlow['repeat_projections']), lastRepaidPrincipal: $lastRepaidPrincipal)['offer'];
            $approved = BigInteger::of($offer['principal']['amount'] ?? '0');
        }
        $counted = array_column($quoted, 'principal', 'id');
        $since = BigInteger::sum(0, ...array_column(array_filter($current, fn (array $commitment): bool => ! array_key_exists($commitment['id'], $counted)), 'principal'));
        // Commitments accepted since the quote use up its cash flow and exposure room, but not the per-note limits: 1.5 times
        // the last repaid note and the policy maximum cap each note, whatever else is outstanding (REP-R05, QA #1219).
        $flow = in_array($binding, ['repeat_growth', 'policy_max'], true) ? BigInteger::min($limits['cash_flow'], $limits['exposure']) : $approved;
        $headroom = BigInteger::min($approved, BigInteger::max(0, $flow->minus($since)))->quotient($this->capacity->unit())->multipliedBy($this->capacity->unit());
        // A raise below the minimum cannot be made, so no headroom is shown rather than an amount the raise form refuses.
        if ($headroom->isLessThan($this->capacity->minimumPrincipal())) {
            $headroom = BigInteger::zero();
        }

        return ['cash_per_month' => ExactFinancialValue::money(ExactFinancialValue::halfUp($cfads)),
            'target_cover' => (string) BigRational::of($this->capacity->targetCoverage())->toScale(2), 'term_months' => $termMonths, 'rate_percent' => $pricing['percent'],
            'limits' => [
                ['key' => 'cash_flow', 'value' => ExactFinancialValue::money($limits['cash_flow']), 'binding' => $binding === 'cash_flow'],
                ['key' => 'exposure', 'value' => ExactFinancialValue::money($limits['exposure']), 'binding' => $binding === 'exposure',
                    'limit' => ExactFinancialValue::money(ExactFinancialValue::floor(self::rational($cashFlow['exposure_limit']))),
                    'committed' => ExactFinancialValue::money(ExactFinancialValue::halfUp($committed)),
                    'other_debts' => ExactFinancialValue::money(ExactFinancialValue::halfUp($otherDebts))],
                ...($lastRepaidPrincipal === null ? [] : [['key' => 'repeat_growth', 'value' => ExactFinancialValue::money($limits['repeat_growth']),
                    'binding' => $binding === 'repeat_growth', 'last' => ExactFinancialValue::money(ExactFinancialValue::amount($lastRepaidPrincipal))]]),
                ['key' => 'policy_max', 'value' => ExactFinancialValue::money($limits['policy_max']), 'binding' => $binding === 'policy_max'],
            ],
            'approved' => ExactFinancialValue::money($approved), 'headroom' => ExactFinancialValue::money($headroom)];
    }

    /** @param Ratio $ratio */
    private static function rational(array $ratio): BigRational
    {
        return BigRational::of($ratio['numerator'].'/'.$ratio['denominator']);
    }
}
