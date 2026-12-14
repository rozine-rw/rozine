<?php

declare(strict_types=1);

namespace App\Domain\Underwriting;

use Brick\Math\BigInteger;
use Brick\Math\BigRational;
use Brick\Math\RoundingMode;

/** UW-R03/REP-R05 arithmetic on server-resolved inputs. Grants no eligibility or publication authority. */
final class V41LoanCapacity
{
    public const string VERSION = 'brs-4.1-uw-r03-rep-r05';

    public const string COVERAGE = '3/2';

    public const int UNIT = 5000;

    /**
     * Monthly inputs are corresponding-month verified projections, never a substitute for missing data.
     * The reference is the CURRENT note's original principal; no new repayment-history source is inferred.
     *
     * @param  list<BigRational>  $monthlyCfads
     * @return array<string, mixed>
     */
    public function evaluate(string $request, string $label, int $months, BigRational $cfads, BigRational $annualRevenue,
        array $monthlyCfads = [], ?string $currentNotePrincipal = null, string $pricingVersion = V41RateTable::VERSION): array
    {
        V41RateTable::forLabel($label, $months, $pricingVersion);
        $requested = ExactFinancialValue::amount($request)->quotient(self::UNIT)->multipliedBy(self::UNIT);
        if ($monthlyCfads !== [] && count($monthlyCfads) !== $months) {
            throw new UnderwritingViolation('UNDERWRITING_EVIDENCE_REQUIRED');
        }
        $result = ['version' => self::VERSION, 'normalized_request' => (string) $requested, 'eligible' => false,
            'code' => 'CAPACITY_BELOW_MINIMUM', 'original_coverage' => null, 'display_coverage' => null, 'offer' => null, 'monthly_coverage' => []];
        if ($requested->isLessThan(3000000) || $cfads->isLessThanOrEqualTo(0) || $annualRevenue->isLessThanOrEqualTo(0)) {
            return $result;
        }
        $original = V41NoteSchedule::build((string) $requested, $label, $months, $pricingVersion);
        $coverage = $cfads->multipliedBy($months)->dividedBy($original->businessTotal);
        $result['original_coverage'] = ExactFinancialValue::ratio($coverage);
        $result['display_coverage'] = (string) $coverage->toScale(2, RoundingMode::HalfUp);
        $caps = [$requested, BigInteger::of(100000000), ExactFinancialValue::floor($annualRevenue->multipliedBy('35/100'))];
        if ($currentNotePrincipal !== null) {
            $caps[] = ExactFinancialValue::floor(ExactFinancialValue::amount($currentNotePrincipal)->toBigRational()->multipliedBy('3/2'));
        }
        $maximum = BigInteger::min(...$caps)->quotient(self::UNIT)->toInt();
        if ($maximum < 600 || ! $this->passes(V41NoteSchedule::build('3000000', $label, $months, $pricingVersion), $cfads, $monthlyCfads)) {
            return $result;
        }
        $low = 600;
        $high = $maximum;
        while ($low < $high) {
            $middle = intdiv($low + $high + 1, 2);
            if ($this->passes(V41NoteSchedule::build((string) ($middle * self::UNIT), $label, $months, $pricingVersion), $cfads, $monthlyCfads)) {
                $low = $middle;
            } else {
                $high = $middle - 1;
            }
        }
        $offered = V41NoteSchedule::build((string) ($low * self::UNIT), $label, $months, $pricingVersion);
        $result['monthly_coverage'] = array_map(fn (array $row): array => ExactFinancialValue::ratio(
            ($monthlyCfads === [] ? $cfads : $monthlyCfads[$row['index'] - 1])->dividedBy($row['business'])), $offered->instalments);

        return [...$result, 'eligible' => true, 'code' => $offered->principal->isEqualTo($requested) ? 'OFFER_AS_REQUESTED' : 'COUNTEROFFER',
            'offer' => $offered->toArray()];
    }

    /** @param list<BigRational> $monthlyCfads */
    private function passes(V41NoteSchedule $schedule, BigRational $cfads, array $monthlyCfads): bool
    {
        if ($cfads->multipliedBy($schedule->rates['months'])->dividedBy($schedule->businessTotal)->isLessThan(self::COVERAGE)) {
            return false;
        }
        foreach ($schedule->instalments as $row) {
            $cash = $monthlyCfads === [] ? $cfads : $monthlyCfads[$row['index'] - 1];
            if ($cash->dividedBy($row['business'])->isLessThan(self::COVERAGE)) {
                return false;
            }
        }

        return true;
    }
}
