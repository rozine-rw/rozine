<?php

declare(strict_types=1);

use App\Domain\Disbursement\DisbursementViolation;
use App\Domain\Disbursement\PlatformFee;
use App\Domain\Disbursement\V41PlatformFee;
use App\Domain\Primary\PrimaryViolation;
use App\Domain\Primary\V41RepaymentAllocation;
use App\Domain\Underwriting\FlatReturnPricing;
use App\Domain\Underwriting\UnderwritingViolation;
use App\Domain\Underwriting\V41LoanCapacity;
use App\Domain\Underwriting\V41NoteSchedule;
use App\Domain\Underwriting\V41RateTable;
use App\Http\Resources\BusinessProspectusResource;
use App\Http\Resources\InvestorProspectusResource;
use Brick\Math\BigInteger;
use Brick\Math\BigRational;

/** @param list<array<string, mixed>> $rows */
function v41Sum(array $rows, string $key): BigInteger
{
    return array_reduce($rows, fn (BigInteger $sum, array $row): BigInteger => $sum->plus($row[$key]), BigInteger::zero());
}

it('prices new notes with no spread: the business pays what investors earn, 11.0 to 14.0% (CMA sandbox, 14 Dec 2026)', function (string $label, int $months, string $legacyBusiness, string $investor): void {
    $rate = V41RateTable::forLabel($label, $months);
    expect($rate)->toMatchArray(['version' => 'cma-2026-12-uw-no-spread', 'label' => $label, 'months' => $months,
        'business_percent' => $investor, 'investor_percent' => $investor, 'spread_bps' => 0])
        ->and($rate['business_bps'])->toBe($rate['investor_bps'])
        ->and(V41RateTable::spreadPoints(V41RateTable::VERSION))->toBe(0);
    $plan = V41NoteSchedule::build('12000000', $label, $months);
    expect($plan->toArray())->toMatchArray(['pricing_version' => V41RateTable::VERSION, 'business_rate' => $investor, 'investor_return_rate' => $investor, 'spread_total' => '0'])
        ->and((string) $plan->businessTotal)->toBe((string) $plan->holderTotal)
        ->and(array_unique(array_column($plan->instalments, 'spread')))->toBe(['0'])
        ->and(array_unique(array_column($plan->instalments, 'audit_partner_spread')))->toBe(['0']);
})->with([
    ['Strong', 3, '13.0', '11.0'], ['Strong', 4, '13.5', '11.5'], ['Strong', 5, '14.0', '12.0'], ['Strong', 6, '14.5', '12.5'],
    ['Stable', 3, '13.5', '11.5'], ['Stable', 4, '14.0', '12.0'], ['Stable', 5, '14.5', '12.5'], ['Stable', 6, '15.0', '13.0'],
    ['Distressed', 3, '14.5', '12.5'], ['Distressed', 4, '15.0', '13.0'], ['Distressed', 5, '15.5', '13.5'], ['Distressed', 6, '16.0', '14.0'],
]);

it('still reads a note priced under the v4.1 table with its 2-point spread, and no unknown version', function (): void {
    expect(V41RateTable::spreadPoints(V41RateTable::LEGACY_VERSION))->toBe(2)
        ->and(V41RateTable::spreadPoints(null))->toBeNull()
        ->and(V41RateTable::spreadPoints('brs-3.0-uw'))->toBeNull()
        ->and(fn () => V41RateTable::forLabel('Strong', 6, 'brs-3.0-uw'))->toThrow(UnderwritingViolation::class, 'UNKNOWN_PRICING_VERSION');
});

it('reads each business and investor whole-term rate from the pinned v4.1 table', function (string $label, int $months, string $business, string $investor): void {
    $rate = V41RateTable::forLabel($label, $months, V41RateTable::LEGACY_VERSION);
    expect($rate)->toMatchArray(['version' => 'brs-4.1-uw-r05', 'label' => $label, 'months' => $months,
        'business_percent' => $business, 'investor_percent' => $investor, 'spread_bps' => 200])
        ->and($rate['business_bps'] - $rate['investor_bps'])->toBe(200);
})->with([
    ['Strong', 3, '13.0', '11.0'], ['Strong', 4, '13.5', '11.5'], ['Strong', 5, '14.0', '12.0'], ['Strong', 6, '14.5', '12.5'],
    ['Stable', 3, '13.5', '11.5'], ['Stable', 4, '14.0', '12.0'], ['Stable', 5, '14.5', '12.5'], ['Stable', 6, '15.0', '13.0'],
    ['Distressed', 3, '14.5', '12.5'], ['Distressed', 4, '15.0', '13.0'], ['Distressed', 5, '15.5', '13.5'], ['Distressed', 6, '16.0', '14.0'],
]);

it('refuses to invent the unresolved legacy score to three-label mapping', function (string $label): void {
    expect(fn () => V41RateTable::forLabel($label, 6))->toThrow(UnderwritingViolation::class, 'VERIFIED_RATING_LABEL_REQUIRED');
})->with(['Weak', 'Unrated', '4.0', 'strong', '']);

it('matches the published 12M split and CPA whole-term earnings exactly', function (): void {
    $plan = V41NoteSchedule::build('12000000', 'Strong', 6, V41RateTable::LEGACY_VERSION);
    $fee = V41PlatformFee::of('12000000');
    expect($plan->toArray())->toMatchArray(['business_rate' => '14.5', 'investor_return_rate' => '12.5',
        'business_total' => '13740000', 'holder_total' => '13500000', 'spread_total' => '240000'])
        ->and($fee)->toMatchArray(['fee' => '240000', 'audit_partner_share' => '96000', 'rozine_share' => '144000', 'payout' => '11760000']);
    foreach ($plan->instalments as $row) {
        expect($row)->toMatchArray(['business' => '2290000', 'holders' => '2250000', 'spread' => '40000',
            'audit_partner_spread' => '10000', 'rozine_spread' => '30000']);
    }
    expect((string) v41Sum($plan->instalments, 'audit_partner_spread')->plus($fee['audit_partner_share']))->toBe('156000')
        ->and((string) v41Sum($plan->instalments, 'rozine_spread')->plus($fee['rozine_share']))->toBe('324000');
});

it('matches the separate 24M worked example without annualisation or earnings deductions', function (): void {
    $plan = V41NoteSchedule::build('24000000', 'Strong', 6, V41RateTable::LEGACY_VERSION);
    expect($plan->toArray())->toMatchArray(['business_return' => '3480000', 'investor_return' => '3000000', 'business_total' => '27480000',
        'holder_total' => '27000000', 'spread_total' => '480000'])
        ->and($plan->instalments[0])->toMatchArray(['business' => '4580000', 'holders' => '4500000', 'spread' => '80000']);
});

it('conserves principal, both returns and every spread franc across labels, terms and odd totals', function (): void {
    foreach (['Strong', 'Stable', 'Distressed'] as $label) {
        foreach ([3, 4, 5, 6] as $months) {
            foreach (['3000000', '3005000', '11175000', '100000000', '9007199254745000'] as $principal) {
                $plan = V41NoteSchedule::build($principal, $label, $months, V41RateTable::LEGACY_VERSION);
                expect((string) v41Sum($plan->instalments, 'principal'))->toBe($principal)
                    ->and((string) v41Sum($plan->instalments, 'investor_return'))->toBe((string) $plan->investorReturn)
                    ->and((string) v41Sum($plan->instalments, 'holders'))->toBe((string) $plan->holderTotal)
                    ->and((string) v41Sum($plan->instalments, 'business'))->toBe((string) $plan->businessTotal)
                    ->and((string) v41Sum($plan->instalments, 'spread'))->toBe((string) $plan->spreadTotal)
                    ->and((string) v41Sum($plan->instalments, 'audit_partner_spread')->multipliedBy(4))->toBe((string) $plan->spreadTotal);
                foreach ($plan->instalments as $row) {
                    expect((string) BigInteger::of($row['holders'])->plus($row['spread']))->toBe($row['business'])
                        ->and((string) BigInteger::of($row['principal'])->plus($row['investor_return']))->toBe($row['holders'])
                        ->and((string) BigInteger::of($row['audit_partner_spread'])->plus($row['rozine_spread']))->toBe($row['spread']);
                }
            }
        }
    }
});

it('carries fractional regular payments and CPA shares to the final payment without losing money', function (): void {
    $plan = V41NoteSchedule::build('3005000', 'Strong', 4, V41RateTable::LEGACY_VERSION);
    expect(array_column($plan->instalments, 'business'))->toBe(['852668', '852668', '852668', '852671'])
        ->and(array_column($plan->instalments, 'holders'))->toBe(['837643', '837643', '837643', '837646'])
        ->and(array_column($plan->instalments, 'audit_partner_spread'))->toBe(['3756', '3756', '3756', '3757']);
});

it('counteroffers the 3.2M CFADS example at the greatest safe 5000-franc unit', function (): void {
    $result = (new V41LoanCapacity)->evaluate('12000000', 'Strong', 6, BigRational::of('3200000'), BigRational::of('160000000'), pricingVersion: V41RateTable::LEGACY_VERSION);
    expect($result['code'])->toBe('COUNTEROFFER')->and($result['display_coverage'])->toBe('1.40')
        ->and($result['offer']['principal'])->toBe('11175000');
    foreach ($result['monthly_coverage'] as $coverage) {
        expect(BigRational::ofFraction($coverage['numerator'], $coverage['denominator'])->isGreaterThanOrEqualTo('3/2'))->toBeTrue();
    }
    $next = V41NoteSchedule::build('11180000', 'Strong', 6, V41RateTable::LEGACY_VERSION);
    expect(BigRational::of('3200000')->dividedBy($next->instalments[0]['business'])->isLessThan('3/2'))->toBeTrue();
});

it('uses one exact 1.50 rule even when a failing request displays as 1.50', function (): void {
    $capacity = new V41LoanCapacity;
    $equal = $capacity->evaluate('12000000', 'Strong', 6, BigRational::of('3435000'), BigRational::of('160000000'), pricingVersion: V41RateTable::LEGACY_VERSION);
    $below = $capacity->evaluate('12000000', 'Strong', 6, BigRational::of('3434771'), BigRational::of('160000000'), pricingVersion: V41RateTable::LEGACY_VERSION);
    expect($equal['code'])->toBe('OFFER_AS_REQUESTED')->and($below['display_coverage'])->toBe('1.50')
        ->and($below['code'])->toBe('COUNTEROFFER')->and($below['offer']['principal'])->toBe('11995000');
});

it('checks each actual repeat instalment at 1.50 when aggregate coverage passes', function (): void {
    $monthly = array_map(BigRational::of(...), ['3000000', '3000000', '2400000', '3000000', '3000000', '3000000']);
    $result = (new V41LoanCapacity)->evaluate('9000000', 'Strong', 6, BigRational::of('3000000'), BigRational::of('160000000'), $monthly, '24000000', pricingVersion: V41RateTable::LEGACY_VERSION);
    expect(BigRational::ofFraction($result['original_coverage']['numerator'], $result['original_coverage']['denominator'])->isGreaterThanOrEqualTo('3/2'))->toBeTrue();
    expect($result['code'])->toBe('COUNTEROFFER')->and($result['offer']['principal'])->toBe('8380000');
    foreach ($result['monthly_coverage'] as $coverage) {
        expect(BigRational::ofFraction($coverage['numerator'], $coverage['denominator'])->isGreaterThanOrEqualTo('3/2'))->toBeTrue();
    }
    expect($monthly[2]->dividedBy(V41NoteSchedule::build('8385000', 'Strong', 6, V41RateTable::LEGACY_VERSION)->instalments[2]['business'])->isLessThan('3/2'))->toBeTrue();
});

it('matches the repeat example and caps against the supplied current note rather than guessing a repaid source', function (): void {
    $capacity = new V41LoanCapacity;
    $example = $capacity->evaluate('30000000', 'Strong', 6, BigRational::of('7000000'), BigRational::of('160000000'), currentNotePrincipal: '24000000', pricingVersion: V41RateTable::LEGACY_VERSION);
    $capped = $capacity->evaluate('30000000', 'Strong', 6, BigRational::of('10000000'), BigRational::of('160000000'), currentNotePrincipal: '5003333', pricingVersion: V41RateTable::LEGACY_VERSION);
    expect($example['offer']['principal'])->toBe('24450000')->and($capped['offer']['principal'])->toBe('7500000');
});

it('normalizes the request before testing and respects the exact revenue and absolute caps', function (): void {
    $capacity = new V41LoanCapacity;
    $normal = $capacity->evaluate('12558023', 'Strong', 6, BigRational::of('10000000'), BigRational::of('1000000000'), pricingVersion: V41RateTable::LEGACY_VERSION);
    expect($normal['normalized_request'])->toBe('12555000')->and($normal['offer']['principal'])->toBe('12555000');
    $limited = $capacity->evaluate('12000000', 'Strong', 6, BigRational::of('10000000'), BigRational::of('30000000'), pricingVersion: V41RateTable::LEGACY_VERSION);
    expect($limited['offer']['principal'])->toBe('10500000');
    $absolute = $capacity->evaluate('9007199254740993', 'Strong', 6, BigRational::of('1000000000'), BigRational::of('1000000000'), pricingVersion: V41RateTable::LEGACY_VERSION);
    expect($absolute['offer']['principal'])->toBe('100000000');
    foreach (['2999999', '0'] as $small) {
        expect($capacity->evaluate($small, 'Strong', 6, BigRational::of('10000000'), BigRational::of('30000000'), pricingVersion: V41RateTable::LEGACY_VERSION)['eligible'])->toBeFalse();
    }
});

it('keeps a short receipt entirely with holders and then takes the fixed spread before late charges', function (): void {
    $plan = V41NoteSchedule::build('12000000', 'Strong', 6, V41RateTable::LEGACY_VERSION);
    $first = V41RepaymentAllocation::allocate('1500000', $plan, [1], lateCharges: [1 => '39500']);
    expect($first['allocations'][1])->toMatchArray(['holders' => '1500000', 'spread' => '0', 'late_charges' => '0', 'audit_partner_spread' => '0', 'rozine_spread' => '0']);
    $next = V41RepaymentAllocation::allocate('829500', $plan, [1], $first['paid'], [1 => '39500']);
    expect($next['allocations'][1])->toMatchArray(['holders' => '750000', 'spread' => '40000', 'late_charges' => '39500', 'audit_partner_spread' => '10000', 'rozine_spread' => '30000'])
        ->and($next['unapplied'])->toBe('0');
});

it('conserves split receipts down to one franc at the holder-spread boundary', function (): void {
    $plan = V41NoteSchedule::build('12000000', 'Strong', 6, V41RateTable::LEGACY_VERSION);
    $first = V41RepaymentAllocation::allocate('2250001', $plan, [1]);
    $second = V41RepaymentAllocation::allocate('39999', $plan, [1], $first['paid']);
    expect($first['allocations'][1])->toMatchArray(['holders' => '2250000', 'spread' => '1', 'audit_partner_spread' => '0', 'rozine_spread' => '1'])
        ->and($second['allocations'][1])->toMatchArray(['holders' => '0', 'spread' => '39999', 'audit_partner_spread' => '10000', 'rozine_spread' => '29999']);
});

it('pays all remaining holder shares before any remaining spread on full early repayment', function (): void {
    $plan = V41NoteSchedule::build('12000000', 'Strong', 6, V41RateTable::LEGACY_VERSION);
    $paid = V41RepaymentAllocation::allocate('1500000', $plan, [1])['paid'];
    $holders = V41RepaymentAllocation::allocate('12000000', $plan, range(1, 6), $paid, early: true);
    foreach ($holders['allocations'] as $row) {
        expect($row['spread'])->toBe('0');
    }
    $spread = V41RepaymentAllocation::allocate('240000', $plan, range(1, 6), $holders['paid'], early: true);
    expect((string) v41Sum(array_values($holders['allocations']), 'holders'))->toBe('12000000')
        ->and((string) v41Sum(array_values($spread['allocations']), 'spread'))->toBe('240000')
        ->and((string) v41Sum(array_values($spread['allocations']), 'audit_partner_spread'))->toBe('60000')
        ->and($spread['unapplied'])->toBe('0');
});

it('calculates a partial CPA share before rounding the scheduled full-payment share', function (): void {
    $plan = V41NoteSchedule::build('3005000', 'Strong', 4, V41RateTable::LEGACY_VERSION);
    $partial = V41RepaymentAllocation::allocate('852667', $plan, [1]);
    expect($partial['allocations'][1])->toMatchArray(['holders' => '837643', 'spread' => '15024',
        'audit_partner_spread' => '3756', 'rozine_spread' => '11268']);
    $last = V41RepaymentAllocation::allocate('1', $plan, [1], $partial['paid']);
    expect($last['allocations'][1])->toMatchArray(['spread' => '1', 'audit_partner_spread' => '0', 'rozine_spread' => '1']);
});

it('carries a counteroffer schedule into allocation without changing any promised term', function (): void {
    $quote = (new V41LoanCapacity)->evaluate('12000000', 'Strong', 6, BigRational::of('3200000'), BigRational::of('160000000'), pricingVersion: V41RateTable::LEGACY_VERSION);
    $plan = V41NoteSchedule::build($quote['offer']['principal'], 'Strong', 6, V41RateTable::LEGACY_VERSION);
    expect($plan->toArray())->toBe($quote['offer']);
    $received = $plan->businessTotal->plus(1);
    $settled = V41RepaymentAllocation::allocate((string) $received, $plan, range(1, 6), early: true);
    expect($settled['applied'])->toBe((string) $plan->businessTotal)->and($settled['unapplied'])->toBe('1')
        ->and((string) v41Sum(array_values($settled['allocations']), 'holders'))->toBe((string) $plan->holderTotal)
        ->and((string) v41Sum(array_values($settled['allocations']), 'spread'))->toBe((string) $plan->spreadTotal);
});

it('never pays the final CPA rounding carry out of money not received', function (): void {
    $plan = V41NoteSchedule::build('3005000', 'Stable', 6, V41RateTable::LEGACY_VERSION);
    $before = V41RepaymentAllocation::allocate((string) $plan->businessTotal->minus(1), $plan, range(1, 6));
    $last = V41RepaymentAllocation::allocate('1', $plan, range(1, 6), $before['paid']);
    expect($plan->instalments[5])->toMatchArray(['spread' => '10015', 'audit_partner_spread' => '2505'])
        ->and($last['allocations'][6])->toMatchArray(['spread' => '1', 'audit_partner_spread' => '1', 'rozine_spread' => '0'])
        ->and(v41Sum(array_values($before['allocations']), 'audit_partner_spread')->plus(v41Sum(array_values($last['allocations']), 'audit_partner_spread'))->multipliedBy(4)->isEqualTo($plan->spreadTotal))->toBeTrue();
});

it('conserves nonnegative CPA and Rozine shares through every last-franc rounding boundary', function (): void {
    foreach (['Strong', 'Stable', 'Distressed'] as $label) {
        foreach ([3, 4, 5, 6] as $months) {
            foreach (['3005000', '11175000'] as $principal) {
                $plan = V41NoteSchedule::build($principal, $label, $months, V41RateTable::LEGACY_VERSION);
                $state = [];
                $audit = BigInteger::zero();
                $rozine = BigInteger::zero();
                foreach ($plan->instalments as $row) {
                    foreach ([BigInteger::of($row['business'])->minus(8), ...array_fill(0, 8, BigInteger::one())] as $part) {
                        $result = V41RepaymentAllocation::allocate((string) $part, $plan, range(1, $row['index']), $state);
                        $state = $result['paid'];
                        $applied = $result['allocations'][$row['index']];
                        expect(BigInteger::of($applied['audit_partner_spread'])->isNegative())->toBeFalse()
                            ->and(BigInteger::of($applied['rozine_spread'])->isNegative())->toBeFalse()
                            ->and((string) BigInteger::of($applied['audit_partner_spread'])->plus($applied['rozine_spread']))->toBe($applied['spread'])
                            ->and($result['unapplied'])->toBe('0');
                        $audit = $audit->plus($applied['audit_partner_spread']);
                        $rozine = $rozine->plus($applied['rozine_spread']);
                    }
                }
                expect($audit->multipliedBy(4)->isEqualTo($plan->spreadTotal))->toBeTrue()
                    ->and($audit->plus($rozine)->isEqualTo($plan->spreadTotal))->toBeTrue();
            }
        }
    }
});

it('conserves split receipts and preserves the same cumulative aggregate entitlement', function (): void {
    $plan = V41NoteSchedule::build('3005000', 'Strong', 4, V41RateTable::LEGACY_VERSION);
    $parts = ['1', '999999', '500001', '777', '2330000'];
    $state = [];
    $received = BigInteger::zero();
    $unapplied = BigInteger::zero();
    $holderPaid = BigInteger::zero();
    $spreadPaid = BigInteger::zero();
    $auditPaid = BigInteger::zero();
    $rozinePaid = BigInteger::zero();
    foreach ($parts as $part) {
        $result = V41RepaymentAllocation::allocate($part, $plan, range(1, 4), $state);
        $state = $result['paid'];
        $rows = array_values($result['allocations']);
        $received = $received->plus($part);
        $unapplied = $unapplied->plus($result['unapplied']);
        $holderPaid = $holderPaid->plus(v41Sum($rows, 'holders'));
        $spreadPaid = $spreadPaid->plus(v41Sum($rows, 'spread'));
        $auditPaid = $auditPaid->plus(v41Sum($rows, 'audit_partner_spread'));
        $rozinePaid = $rozinePaid->plus(v41Sum($rows, 'rozine_spread'));
        expect((string) $holderPaid->plus($spreadPaid)->plus($unapplied))->toBe((string) $received)
            ->and((string) $auditPaid->plus($rozinePaid))->toBe((string) $spreadPaid);
    }
    $combined = V41RepaymentAllocation::allocate((string) $received, $plan, range(1, 4));
    expect($state)->toBe($combined['paid'])->and((string) $unapplied)->toBe($combined['unapplied'])
        ->and((string) $auditPaid)->toBe((string) v41Sum(array_values($combined['allocations']), 'audit_partner_spread'));
});

it('refuses inconsistent paid evidence and incomplete early-repayment scope', function (): void {
    $plan = V41NoteSchedule::build('12000000', 'Strong', 6, V41RateTable::LEGACY_VERSION);
    expect(fn () => V41RepaymentAllocation::allocate('1', $plan, [1], [1 => ['holders' => '0', 'spread' => '1', 'late_charges' => '0']]))
        ->toThrow(PrimaryViolation::class, 'INVALID_V41_REPAYMENT_STATE');
    expect(fn () => V41RepaymentAllocation::allocate('1', $plan, [1], early: true))->toThrow(PrimaryViolation::class, 'INVALID_V41_REPAYMENT_STATE');
    expect(fn () => V41RepaymentAllocation::allocate('-1', $plan, [1]))->toThrow(PrimaryViolation::class, 'INVALID_MONEY');
    expect(fn () => V41RepaymentAllocation::allocate('1', $plan, [1, 1]))->toThrow(PrimaryViolation::class, 'INVALID_V41_REPAYMENT_STATE');
});

it('keeps the legacy fee receipt replay and prices new quotes from the current table', function (): void {
    expect(PlatformFee::of('12000000', PlatformFee::LEGACY_VERSION)->toArray())->toBe(['principal' => '12000000', 'fee' => '360000', 'audit_partner_share' => '144000',
        'rozine_share' => '216000', 'payout' => '11640000', 'version' => 'brs-2.0-fee-r01'])
        ->and((new FlatReturnPricing)->calculate('Strong', 6)['percent'])->toBe(V41RateTable::forLabel('Strong', 6)['business_percent'])
        ->and(V41PlatformFee::of('12000000')['fee'])->toBe('240000')
        ->and((string) PlatformFee::of('12000000')->fee)->toBe(V41PlatformFee::of('12000000')['fee'])
        ->and(BusinessProspectusResource::PLATFORM_FEE_BPS)->toBe(PlatformFee::FEE_BPS)
        ->and(InvestorProspectusResource::PLATFORM_FEE_BPS)->toBe(PlatformFee::FEE_BPS);
});

it('refuses malformed v4.1 fee, schedule, capacity and allocation inputs', function (): void {
    expect(fn () => V41PlatformFee::of('0'))->toThrow(DisbursementViolation::class, 'PLATFORM_FEE_PRINCIPAL_INVALID');
    expect(fn () => V41PlatformFee::of('12001'))->toThrow(DisbursementViolation::class, 'PLATFORM_FEE_PRINCIPAL_INVALID');
    expect(fn () => V41NoteSchedule::build('4999', 'Strong', 6, V41RateTable::LEGACY_VERSION))->toThrow(UnderwritingViolation::class, 'INVALID_LOAN_TERMS');
    expect(fn () => (new V41LoanCapacity)->evaluate('12000000', 'Strong', 6, BigRational::of('3200000'), BigRational::of('160000000'), [BigRational::of('1')], pricingVersion: V41RateTable::LEGACY_VERSION))
        ->toThrow(UnderwritingViolation::class, 'UNDERWRITING_EVIDENCE_REQUIRED');
    $plan = V41NoteSchedule::build('12000000', 'Strong', 6, V41RateTable::LEGACY_VERSION);
    expect(fn () => V41RepaymentAllocation::allocate('1', $plan, [7]))->toThrow(PrimaryViolation::class, 'INVALID_V41_REPAYMENT_STATE');
    expect(fn () => V41RepaymentAllocation::allocate('1', $plan, [1], [1 => ['holders' => '999999999', 'spread' => '0', 'late_charges' => '0']]))
        ->toThrow(PrimaryViolation::class, 'INVALID_V41_REPAYMENT_STATE');
});

it('offers nothing when even the smallest raise fails coverage', function (): void {
    $result = (new V41LoanCapacity)->evaluate('12000000', 'Strong', 6, BigRational::of('1'), BigRational::of('160000000'), pricingVersion: V41RateTable::LEGACY_VERSION);
    expect($result['eligible'])->toBeFalse()->and($result['code'])->toBe('CAPACITY_BELOW_MINIMUM')->and($result['offer'])->toBeNull();
});
