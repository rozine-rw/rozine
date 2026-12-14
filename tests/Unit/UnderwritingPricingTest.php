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
    foreach (['9/100', '161/1000', '1001/10000'] as $rate) {
        expect(fn () => LoanSchedule::build('3000000', 3, BigRational::of($rate)))->toThrow(UnderwritingViolation::class, 'INVALID_LOAN_TERMS');
    }
    expect(fn () => LoanSchedule::build('2999999', 3, BigRational::of('1/10')))->toThrow(UnderwritingViolation::class, 'INVALID_LOAN_TERMS');
});
