<?php

declare(strict_types=1);

use App\Domain\Underwriting\ExactFinancialValue;
use App\Domain\Underwriting\FlatReturnPricing;
use App\Domain\Underwriting\LoanSchedule;
use App\Domain\Underwriting\UnderwritingViolation;
use Brick\Math\BigRational;

it('prices every label and term from the UW-R05 table with no spread: the business pays what investors earn (CMA sandbox)', function (string $band, string $label, array $rates): void {
    foreach ([3, 4, 5, 6] as $position => $tenor) {
        $result = (new FlatReturnPricing)->calculate($band, $tenor);
        expect($result['policy_version'])->toBe('cma-2026-12-uw-no-spread')
            ->and($result['label'])->toBe($label)->and($result['band'])->toBe($band)
            ->and($result['percent'])->toBe($rates[$position])
            ->and($result['investor_percent'])->toBe($rates[$position])
            ->and($result['spread_percent'])->toBe('0.0');
    }
    expect(FlatReturnPricing::MINIMUM_RETURN_PERCENT)->toBe('11.0')->and(FlatReturnPricing::MAXIMUM_RETURN_PERCENT)->toBe('14.0')
        ->and(FlatReturnPricing::SPREAD_PERCENTAGE_POINTS)->toBe(0);
})->with([
    ['Strong', 'Strong', ['11.0', '11.5', '12.0', '12.5']],
    ['Stable', 'Stable', ['11.5', '12.0', '12.5', '13.0']],
    ['Weak', 'Distressed', ['12.5', '13.0', '13.5', '14.0']],
    ['Distressed', 'Distressed', ['12.5', '13.0', '13.5', '14.0']],
]);

it('keeps the business and investor rates as exact fractions', function (): void {
    $result = (new FlatReturnPricing)->calculate('Strong', 6);
    expect($result['fraction'])->toBe(['numerator' => '1', 'denominator' => '8'])
        ->and($result['investor_fraction'])->toBe(['numerator' => '1', 'denominator' => '8']);
});

it('rejects unsupported tenors and anything but a verified band', function (): void {
    foreach ([0, 2, 7, 9, 12] as $tenor) {
        expect(fn () => (new FlatReturnPricing)->calculate('Strong', $tenor))->toThrow(UnderwritingViolation::class, 'INVALID_TENOR');
    }
    foreach (['Unrated', 'strong', '4.0', ''] as $band) {
        expect(fn () => (new FlatReturnPricing)->calculate($band, 3))->toThrow(UnderwritingViolation::class, 'VERIFIED_RATING_LABEL_REQUIRED');
    }
});

it('conserves whole francs with a final-instalment residual and exact DSCR', function (): void {
    $schedule = LoanSchedule::build('8000000', 6, BigRational::of('121/1000'));
    expect($schedule->toArray())->toBe([
        'principal' => ['currency' => 'RWF', 'amount' => '8000000'],
        'contractual_return' => ['currency' => 'RWF', 'amount' => '968000'],
        'total' => ['currency' => 'RWF', 'amount' => '8968000'],
        'instalments' => array_map(fn (string $amount): array => ['currency' => 'RWF', 'amount' => $amount], ['1494667', '1494667', '1494667', '1494667', '1494667', '1494665']),
    ])->and((string) $schedule->dscr(BigRational::of(3000000)))->toBe('2250/1121');
    expect((string) LoanSchedule::build('3000005', 3, BigRational::of('1/10'))->contractualReturn)->toBe('300001');
});

it('never loses money precision above native safe integer limits', function (): void {
    $schedule = LoanSchedule::build('9007199254740993', 3, BigRational::of('1/10'));
    expect((string) $schedule->total)->toBe('9907919180215092')
        ->and((string) $schedule->contractualReturn)->toBe('900719925474099');
});

it('rejects malformed money and out of policy schedule terms', function (): void {
    foreach (['-1', '01', '1.0', '1e6', '', '1,000', str_repeat('9', 65)] as $amount) {
        expect(fn () => ExactFinancialValue::amount($amount))->toThrow(UnderwritingViolation::class, 'INVALID_MONEY');
    }
    expect((string) ExactFinancialValue::amount('0'))->toBe('0')
        ->and((string) ExactFinancialValue::floor(BigRational::of('-7/2')))->toBe('-4');
    // The widest the founders' rate table and smallest note may go (14 Dec 2026): 5.0% to 30.0%, from RWF 1,000,000.
    foreach (['49/1000', '301/1000', '1001/10000'] as $rate) {
        expect(fn () => LoanSchedule::build('3000000', 3, BigRational::of($rate)))->toThrow(UnderwritingViolation::class, 'INVALID_LOAN_TERMS');
    }
    expect(fn () => LoanSchedule::build('999999', 3, BigRational::of('1/10')))->toThrow(UnderwritingViolation::class, 'INVALID_LOAN_TERMS')
        ->and((string) LoanSchedule::build('1000000', 3, BigRational::of('1/20'))->total)->toBe('1050000')
        ->and((string) LoanSchedule::build('1000000', 3, BigRational::of('3/10'))->total)->toBe('1300000');
});

it('prices from the table the founders keep in force, and a kept quote reads back the table it was priced under (Erastus, 14 Dec 2026)', function (): void {
    $founders = new FlatReturnPricing(1200, 1300, 1500, 100);
    expect($founders->calculate('Strong', 3)['percent'])->toBe('12.0')
        ->and($founders->calculate('Stable', 5)['percent'])->toBe('15.0')
        ->and($founders->calculate('Weak', 6)['investor_percent'])->toBe('18.0')
        ->and($founders->calculate('Distressed', 6)['fraction'])->toBe(['numerator' => '9', 'denominator' => '50'])
        ->and($founders->calculate('Strong', 4)['spread_percent'])->toBe('0.0')
        ->and([$founders->minimumPercent(), $founders->maximumPercent()])->toBe(['12.0', '18.0'])
        ->and($founders->policy())->toBe(['rate_strong_bps' => 1200, 'rate_stable_bps' => 1300, 'rate_distressed_bps' => 1500, 'rate_month_step_bps' => 100,
            'min_term_months' => 3, 'max_term_months' => 6])
        ->and(FlatReturnPricing::under($founders->policy())->calculate('Stable', 4))->toBe($founders->calculate('Stable', 4))
        // A quote made before the table was kept was priced under the BRS table.
        ->and(FlatReturnPricing::under([])->calculate('Stable', 4))->toBe((new FlatReturnPricing)->calculate('Stable', 4))
        ->and([(new FlatReturnPricing)->minimumPercent(), (new FlatReturnPricing)->maximumPercent()])
        ->toBe([FlatReturnPricing::MINIMUM_RETURN_PERCENT, FlatReturnPricing::MAXIMUM_RETURN_PERCENT]);
    foreach ([[1150, 1150, 1250, 50], [1100, 1250, 1250, 50], [400, 1150, 1250, 50], [1100, 1150, 2900, 50], [1105, 1150, 1250, 50], [1100, 1150, 1250, -10]] as $table) {
        expect(fn () => new FlatReturnPricing(...$table))->toThrow(UnderwritingViolation::class, 'INVALID_RATE_TABLE');
    }
});

it('offers the terms the founders keep in force, prices each from the three-month rate, and keeps a note\'s term valid after they change (UW-R05)', function (): void {
    $longer = new FlatReturnPricing(1100, 1150, 1250, 50, 2, 9);
    expect($longer->terms())->toBe([2, 3, 4, 5, 6, 7, 8, 9])
        ->and($longer->calculate('Strong', 2)['percent'])->toBe('10.5')
        ->and($longer->calculate('Distressed', 9)['percent'])->toBe('15.5')
        ->and([$longer->minimumPercent(), $longer->maximumPercent()])->toBe(['10.5', '15.5'])
        ->and(FlatReturnPricing::under($longer->policy())->terms())->toBe($longer->terms())
        ->and((new FlatReturnPricing)->terms())->toBe(FlatReturnPricing::TENORS)
        ->and((string) LoanSchedule::build('3000000', 12, BigRational::of('1/10'))->total)->toBe('3300000');
    expect(fn () => (new FlatReturnPricing)->calculate('Strong', 9))->toThrow(UnderwritingViolation::class, 'INVALID_TENOR')
        ->and(fn () => LoanSchedule::build('3000000', 13, BigRational::of('1/10')))->toThrow(UnderwritingViolation::class, 'INVALID_TENOR');
    // Every rate on every term stays from 5% to 30%.
    foreach ([[500, 1150, 1250, 100, 1, 6], [1100, 1150, 2500, 100, 3, 12], [1100, 1150, 1250, 50, 6, 6], [1100, 1150, 1250, 50, 0, 6], [1100, 1150, 1250, 50, 3, 13]] as $table) {
        expect(fn () => new FlatReturnPricing(...$table))->toThrow(UnderwritingViolation::class, 'INVALID_RATE_TABLE');
    }
});
