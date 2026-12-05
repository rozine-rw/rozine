<?php

declare(strict_types=1);

namespace App\Domain\Perks;

use Brick\Math\BigInteger;
use Brick\Math\RoundingMode;

/**
 * The perk affordability test (BRS v4.1 PRK-R02). Expected holders are the raise target divided by
 * the median commitment on Rozine over the last 90 days (RWF 20,000 until 90 days of data exist).
 * The worst case a month is 20% of expected holders, times uses a month, times the value of one use;
 * it must not exceed 10% of the verified monthly cash left after the instalment.
 *
 * @phpstan-import-type Terms from PerkTerms
 *
 * @phpstan-type Basis array{target: string, median_commitment: string, monthly_cash: string, instalment: string}
 * @phpstan-type Judgement array{value_of_one_use: string, expected_holders: int, worst_case: string, cash_after_instalment: string, limit: string, passes: bool}
 */
final class PerkAffordability
{
    /** The median commitment used until Rozine has 90 days of commitments. */
    public const string DEFAULT_MEDIAN = '20000';

    /**
     * @param  Terms  $terms
     * @param  Basis  $basis
     * @return Judgement
     */
    public static function judge(array $terms, array $basis): array
    {
        $median = BigInteger::of($basis['median_commitment']);
        $median = $median->isPositive() ? $median : BigInteger::of(self::DEFAULT_MEDIAN);
        $holders = BigInteger::of($basis['target'])->dividedBy($median, RoundingMode::Down);
        $value = PerkTerms::valueOfOneUse($terms);
        // The worst case stays exact (in hundredths) until the final comparison: worst / 100 <= left / 10.
        $worstHundredths = $holders->multipliedBy(20)->multipliedBy($terms['uses_per_month'])->multipliedBy($value);
        $left = BigInteger::of($basis['monthly_cash'])->minus($basis['instalment']);
        $cash = $left->isPositive() ? $left : BigInteger::zero();
        $limit = $cash->dividedBy(10, RoundingMode::Down);

        return ['value_of_one_use' => (string) $value, 'expected_holders' => $holders->toInt(),
            'worst_case' => (string) $worstHundredths->dividedBy(100, RoundingMode::Up), 'cash_after_instalment' => (string) $left,
            'limit' => (string) $limit, 'passes' => $worstHundredths->isLessThanOrEqualTo($cash->multipliedBy(10))];
    }
}
