<?php

declare(strict_types=1);

use App\Domain\Underwriting\LoanCapacity;
use App\Domain\Underwriting\LoanSchedule;
use App\Domain\Underwriting\UnderwritingViolation;
use Brick\Math\BigRational;

it('preserves approved sizing vectors before applying the current unit grid', function (array $example): void {
    $input = $example['inputs'];
    $expected = $example['expected'];
    $result = (new LoanCapacity)->evaluate((string) $input['requested_rwf'], $input['tenor_months'], BigRational::ofFraction($input['rate_tenths_percent'], 1000), BigRational::of($input['cfads_rwf']), BigRational::of($input['remaining_room_rwf']));
    if ($expected['status'] === 'REJECT_ORIGINAL') {
        expect($result['code'])->toBeIn(['UNDERWRITING_ELIGIBLE', 'CAPACITY_BELOW_MINIMUM']);
        if ($result['eligible']) {
            expect($result['reason_codes'])->toContain('DSCR_SCALED')
                ->and(BigRational::ofFraction($result['final_dscr']['numerator'], $result['final_dscr']['denominator'])->isGreaterThanOrEqualTo('3/2'))->toBeTrue();
        }

        return;
    }
    if ($expected['principal_rwf'] === null) {
        expect($result['eligible'])->toBeFalse()->and($result['offer'])->toBeNull()->and($result['code'])->toBe('CAPACITY_BELOW_MINIMUM');

        return;
    }
    expect($result['eligible'])->toBeTrue()
        ->and($result['guarded_principal']['amount'])->toBe((string) $expected['principal_rwf'])
        ->and($result['rounding_guard']['amount'])->toBe((string) $expected['rounding_guard_rwf'])
        ->and($result['offer']['principal']['amount'])->toBe((string) (intdiv($expected['principal_rwf'], 5000) * 5000));
    expect(BigRational::ofFraction($result['final_dscr']['numerator'], $result['final_dscr']['denominator'])->isGreaterThanOrEqualTo('3/2'))->toBeTrue();
})->with(function (): array {
    $contents = file_get_contents(__DIR__.'/../../docs/phase-0/engineering-contract-fixtures-2026-09-20.json');
    if ($contents === false) {
        throw new UnexpectedValueException('Missing approved engineering fixtures.');
    }
    $pack = json_decode($contents, true, flags: JSON_THROW_ON_ERROR);

    return array_map(fn (array $example): array => [$example], array_values(array_filter($pack['numeric_cases'], fn (array $example): bool => $example['kind'] === 'sizing')));
});

it('builds the exact current EC-010 offer and discloses quantization', function (): void {
    $result = (new LoanCapacity)->evaluate('12000000', 6, BigRational::of('121/1000'), BigRational::of(3000000), BigRational::of(100000000));
    expect($result['offer']['principal']['amount'])->toBe('10700000')->and($result['offer']['units'])->toBe('2140')
        ->and($result['offer']['contractual_return']['amount'])->toBe('1294700')->and($result['offer']['total']['amount'])->toBe('11994700')
        ->and($result['reason_codes'])->toBe(['DSCR_SCALED', 'ISSUANCE_UNIT_QUANTIZED']);
});

it('counter-offers the BRS v4.1 UW-R03 example at exactly 1.50 instead of rejecting it', function (): void {
    $result = (new LoanCapacity)->evaluate('12000000', 6, BigRational::of('145/1000'), BigRational::of(3200000), BigRational::of(100000000));
    expect($result['code'])->toBe('UNDERWRITING_ELIGIBLE')->and($result['offer']['principal']['amount'])->toBe('11175000')
        ->and($result['reason_codes'])->toContain('DSCR_SCALED');
    $next = LoanSchedule::build('11180000', 6, BigRational::of('145/1000'));
    expect($next->dscr(BigRational::of(3200000))->isLessThan('3/2'))->toBeTrue();
});

it('lets a business accept less than a counter-offer made on a request below 1.50', function (): void {
    $result = (new LoanCapacity)->evaluate('10000000', 6, BigRational::of('121/1000'), BigRational::of(2000000), BigRational::of(100000000), acceptedPrincipal: '3000000');
    expect($result['code'])->toBe('UNDERWRITING_ELIGIBLE')->and($result['offer']['principal']['amount'])->toBe('3000000');
});

it('offers exactly 1.50 coverage as requested and counter-offers anything below it, however close', function (string $cfads, bool $asRequested): void {
    $result = (new LoanCapacity)->evaluate('12000000', 6, BigRational::of('145/1000'), BigRational::of($cfads), BigRational::of(100000000));
    expect($result['eligible'])->toBeTrue()->and($result['offer']['principal']['amount'] === '12000000')->toBe($asRequested)
        ->and(in_array('DSCR_SCALED', $result['reason_codes'], true))->toBe(! $asRequested);
})->with([['3434999', false], ['3435000', true], ['3435001', true]]);

it('refuses only when the counter-offer would fall below the minimum principal', function (string $cfads): void {
    $result = (new LoanCapacity)->evaluate('3000000', 3, BigRational::of('1/10'), BigRational::of($cfads), BigRational::of(100000000));
    expect($result['code'])->toBe('CAPACITY_BELOW_MINIMUM')->and($result['offer'])->toBeNull();
})->with(['1649999', '0', '-1']);

it('rounds the request down to whole RWF 5,000 units before any test', function (): void {
    $result = (new LoanCapacity)->evaluate('12558023', 6, BigRational::of('145/1000'), BigRational::of(10000000), BigRational::of(100000000));
    expect($result['original_schedule']['principal']['amount'])->toBe('12555000')->and($result['offer']['principal']['amount'])->toBe('12555000');
});

it('preserves fractional and negative exposure without rounding into eligibility', function (string $room): void {
    $result = (new LoanCapacity)->evaluate('12000000', 6, BigRational::of('121/1000'), BigRational::of(3000000), BigRational::of($room));
    expect($result['code'])->toBe('CAPACITY_BELOW_MINIMUM')->and($result['offer'])->toBeNull()
        ->and($result['remaining_room']['numerator'])->toBe((string) BigRational::of($room)->getNumerator());
})->with(['2999999.65', '-500000', '0']);

it('floors fractional exposure and caps high capacity at the principal maximum', function (): void {
    $limited = (new LoanCapacity)->evaluate('12000000', 6, BigRational::of('121/1000'), BigRational::of(3000000), BigRational::of('9000000.75'));
    expect($limited['rounded_candidate']['amount'])->toBe('9000000')->and($limited['reason_codes'])->toContain('EXPOSURE_CAPPED');
    $capped = (new LoanCapacity)->evaluate('150000000', 6, BigRational::of('1/10'), BigRational::of(100000000), BigRational::of(1000000000));
    expect($capped['offer']['principal']['amount'])->toBe('100000000')->and($capped['reason_codes'])->toContain('PRINCIPAL_MAX_CAPPED');
});

it('rebuilds a lower accepted schedule without bypassing caps', function (): void {
    $result = (new LoanCapacity)->evaluate('12000000', 6, BigRational::of('121/1000'), BigRational::of(3000000), BigRational::of(100000000), acceptedPrincipal: '8000000');
    expect($result['offer']['principal']['amount'])->toBe('8000000')->and($result['offer']['total']['amount'])->toBe('8968000')
        ->and($result['offer']['instalments'][5]['amount'])->toBe('1494665');
    foreach (['2995000', '8000001', '10705000'] as $accepted) {
        expect(fn () => (new LoanCapacity)->evaluate('12000000', 6, BigRational::of('121/1000'), BigRational::of(3000000), BigRational::of(100000000), acceptedPrincipal: $accepted))->toThrow(UnderwritingViolation::class, 'INVALID_ACCEPTED_PRINCIPAL');
    }
});

it('finds the largest whole-unit repeat offer satisfying every actual instalment', function (): void {
    $monthly = array_map(BigRational::of(...), [2000000, 2100000, 2000000, 2200000, 2000000, 2000000]);
    $result = (new LoanCapacity)->evaluate('12000000', 6, BigRational::of('121/1000'), BigRational::of(3000000), BigRational::of(100000000), $monthly);
    expect($result['eligible'])->toBeTrue()->and($result['reason_codes'])->toContain('REPEAT_MONTHLY_DSCR_SCALED');
    foreach ($result['repeat_monthly_dscr'] as $ratio) {
        expect(BigRational::ofFraction($ratio['numerator'], $ratio['denominator'])->isGreaterThanOrEqualTo('3/2'))->toBeTrue();
    }
    $next = LoanSchedule::build((string) ((int) $result['offer']['principal']['amount'] + 5000), 6, BigRational::of('121/1000'));
    expect($monthly[0]->dividedBy($next->instalments[0])->isLessThan('3/2'))->toBeTrue();
});

it('denies repeat offers with a weak or missing month and preserves a strong-month offer', function (): void {
    $positive = array_fill(0, 6, BigRational::of(3000000));
    expect((new LoanCapacity)->evaluate('12000000', 6, BigRational::of('121/1000'), BigRational::of(3000000), BigRational::of(100000000), $positive)['offer']['principal']['amount'])->toBe('10700000');
    $positive[5] = BigRational::of(-1);
    expect((new LoanCapacity)->evaluate('12000000', 6, BigRational::of('121/1000'), BigRational::of(3000000), BigRational::of(100000000), $positive)['code'])->toBe('CAPACITY_BELOW_MINIMUM');
    expect(fn () => (new LoanCapacity)->evaluate('12000000', 6, BigRational::of('121/1000'), BigRational::of(3000000), BigRational::of(100000000), [BigRational::of(3000000)]))->toThrow(UnderwritingViolation::class, 'UNDERWRITING_EVIDENCE_REQUIRED');
});

it('caps a repeat offer at 1.5 times the last note repaid in full, and says so only when that cap is the tightest', function (): void {
    $capped = (new LoanCapacity)->evaluate('12000000', 6, BigRational::of('121/1000'), BigRational::of(3000000), BigRational::of(100000000), lastRepaidPrincipal: '5003333');
    expect($capped['rounded_candidate']['amount'])->toBe('7504999')->and($capped['offer']['principal']['amount'])->toBe('7500000')
        ->and($capped['reason_codes'])->toBe(['DSCR_SCALED', 'REPEAT_GROWTH_CAPPED', 'ISSUANCE_UNIT_QUANTIZED']);
    $roomy = (new LoanCapacity)->evaluate('12000000', 6, BigRational::of('121/1000'), BigRational::of(3000000), BigRational::of(100000000), lastRepaidPrincipal: '20000000');
    expect($roomy['offer']['principal']['amount'])->toBe('10700000')->and($roomy['reason_codes'])->not->toContain('REPEAT_GROWTH_CAPPED');
    expect(fn () => (new LoanCapacity)->evaluate('12000000', 6, BigRational::of('121/1000'), BigRational::of(3000000), BigRational::of(100000000), acceptedPrincipal: '7505000', lastRepaidPrincipal: '5003333'))
        ->toThrow(UnderwritingViolation::class, 'INVALID_ACCEPTED_PRINCIPAL');
});
