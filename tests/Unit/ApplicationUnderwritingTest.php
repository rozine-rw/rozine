<?php

declare(strict_types=1);

use App\Domain\Underwriting\ApplicationUnderwriting;
use App\Domain\Underwriting\CashFlowEvidence;
use App\Domain\Underwriting\EngineScorecard;
use App\Domain\Underwriting\FlatReturnPricing;
use App\Domain\Underwriting\LoanCapacity;
use App\Domain\Underwriting\UnderwritingViolation;
use Tests\Support\UnderwritingEvidenceFixture;

function applicationCalculator(): ApplicationUnderwriting
{
    return new ApplicationUnderwriting(new CashFlowEvidence, new EngineScorecard, new FlatReturnPricing, new LoanCapacity);
}

it('composes a deterministic exact-money replay record from the verified baseline', function (): void {
    $inputs = UnderwritingEvidenceFixture::application();
    $result = applicationCalculator()->evaluate($inputs);
    expect($result['eligible'])->toBeTrue()->and($result['code'])->toBe('UNDERWRITING_ELIGIBLE')
        ->and($result['calculation_version'])->toBe(ApplicationUnderwriting::VERSION)
        ->and($result['policy_version'])->toBe(FlatReturnPricing::POLICY_VERSION)
        ->and($result['inputs'])->toBe($inputs)
        ->and($result['cash_flow']['cfads'])->toBe(['numerator' => '3000000', 'denominator' => '1'])
        ->and($result['scorecard']['rating'])->toBe('4.6')
        ->and($result['pricing']['percent'])->toBe('12.5')->and($result['pricing']['investor_percent'])->toBe('12.5')->and($result['pricing']['label'])->toBe('Strong')
        ->and($result['capacity']['offer']['principal'])->toBe(['currency' => 'RWF', 'amount' => '10665000'])
        ->and($result['capacity']['offer']['contractual_return']['amount'])->toBe('1333125')
        ->and($result['capacity']['offer']['total']['amount'])->toBe('11998125')
        ->and($result['capacity']['offer']['units'])->toBe('2133')
        ->and($result['maximum_capacity'])->toBe($result['capacity'])
        ->and(applicationCalculator()->evaluate($result['inputs']))->toBe($result)
        ->and(json_decode(json_encode($result, JSON_THROW_ON_ERROR), true, flags: JSON_THROW_ON_ERROR))->toBe($result);
});

it('retains the maximum offer while recalculating a lower accepted principal', function (): void {
    $inputs = [...UnderwritingEvidenceFixture::application(), 'accepted_principal' => '5000000'];
    $result = applicationCalculator()->evaluate($inputs);
    expect($result['capacity']['offer']['principal']['amount'])->toBe('5000000')
        ->and($result['maximum_capacity']['offer']['principal']['amount'])->toBe('10665000')
        ->and($result['capacity']['offer']['contractual_return']['amount'])->toBe('625000')
        ->and($result['capacity']['offer']['instalments'])->toHaveCount(6)
        ->and($result['capacity']['offer']['instalments'][5]['amount'])->toBe('937500')
        ->and($result['inputs']['requested_principal'])->toBe('12000000');
});

it('counter-offers a request below 1.50 coverage and lets the business accept less (BRS v4.1 UW-R03)', function (): void {
    $result = applicationCalculator()->evaluate([...UnderwritingEvidenceFixture::application(), 'requested_principal' => '20000000', 'accepted_principal' => '3000000']);
    expect($result['eligible'])->toBeTrue()->and($result['code'])->toBe('UNDERWRITING_ELIGIBLE')
        ->and($result['capacity']['offer']['principal']['amount'])->toBe('3000000')
        ->and($result['maximum_capacity']['offer']['principal']['amount'])->toBe('10665000')
        ->and($result['maximum_capacity']['reason_codes'])->toContain('DSCR_SCALED');
});

it('uses the audited existing exposure when limiting the maximum offer', function (): void {
    $result = applicationCalculator()->evaluate([...UnderwritingEvidenceFixture::application(),
        'obligations' => [['id' => 'existing-obligation', 'principal' => '10000000', 'service_by_month' => UnderwritingEvidenceFixture::debt('0')]]]);
    expect($result['cash_flow']['committed_exposure'])->toBe(['numerator' => '10000000', 'denominator' => '1'])
        ->and($result['maximum_capacity']['offer']['principal']['amount'])->toBe('6800000')
        ->and($result['maximum_capacity']['reason_codes'])->toContain('EXPOSURE_CAPPED');
});

it('does not fabricate a history, a rating or an offer when required facts are unavailable', function (string $missing): void {
    $inputs = UnderwritingEvidenceFixture::application();
    if ($missing === 'history') {
        $inputs['history'] = null;
    } elseif ($missing === 'conduct') {
        $inputs['history']['has_rozine_history'] = true;
    } elseif ($missing === 'denominators') {
        $inputs['months'] = UnderwritingEvidenceFixture::months(36, '0', '0');
    } else {
        array_pop($inputs['months']);
    }
    $result = applicationCalculator()->evaluate($inputs);
    expect($result['eligible'])->toBeFalse()
        ->and($result['code'])->toBe($missing === 'history' ? 'POLICY_INPUT_REQUIRED' : 'UNDERWRITING_EVIDENCE_REQUIRED')
        ->and($result['pricing'])->toBeNull()->and($result['capacity'])->toBeNull();
})->with(['history', 'conduct', 'denominators', 'month']);

it('applies the additional repeat window and monthly affordability rules to recorded history', function (): void {
    $inputs = UnderwritingEvidenceFixture::application();
    $inputs['months'] = UnderwritingEvidenceFixture::months(12);
    $inputs['history']['has_rozine_history'] = true;
    $inputs['history']['repeat_eligibility'] = UnderwritingEvidenceFixture::repeat();
    $inputs['history']['instalment_conduct'] = ['on_time' => 6, 'total' => 6];
    $inputs['history']['report_conduct'] = ['on_time' => 6, 'total' => 6];
    $result = applicationCalculator()->evaluate($inputs);
    expect($result['eligible'])->toBeTrue()->and($result['cash_flow']['verified_months'])->toBe(12)
        ->and($result['cash_flow']['repeat_projections'])->toHaveCount(6)
        ->and($result['cash_flow']['repeat_projections'][0]['cfads'])->toBe(['numerator' => '3000000', 'denominator' => '1'])
        ->and($result['capacity']['repeat_monthly_dscr'])->toHaveCount(6);
    $inputs['history']['repeat_eligibility']['late_payments'] = 1;
    $refused = applicationCalculator()->evaluate($inputs);
    expect($refused['eligible'])->toBeFalse()->and($refused['evidence_reason'])->toBe('REPEAT_TRACK_INELIGIBLE')
        ->and($refused['capacity'])->toBeNull();
});

it('does not grant the shorter repeat window without actual platform history', function (): void {
    $inputs = UnderwritingEvidenceFixture::application();
    $inputs['months'] = UnderwritingEvidenceFixture::months(12);
    $inputs['history']['repeat_eligibility'] = UnderwritingEvidenceFixture::repeat();
    $result = applicationCalculator()->evaluate($inputs);
    expect($result['eligible'])->toBeFalse()->and($result['evidence_reason'])->toBe('REPEAT_TRACK_INELIGIBLE');
});

it('records a restriction refusal without publishing arithmetic offer facts', function (): void {
    $result = applicationCalculator()->evaluate([...UnderwritingEvidenceFixture::application(), 'restriction_active' => true]);
    expect($result['eligible'])->toBeFalse()->and($result['code'])->toBe('RESTRICTION_ACTIVE')
        ->and($result['capacity'])->toBeNull()->and($result['cash_flow'])->toBeNull();
});

it('rejects invalid original or accepted monetary terms', function (string $field, string $amount, string $code): void {
    $inputs = $field === 'requested_principal' ? [...UnderwritingEvidenceFixture::application(), 'requested_principal' => $amount]
        : [...UnderwritingEvidenceFixture::application(), 'accepted_principal' => $amount];
    expect(fn () => applicationCalculator()->evaluate($inputs))->toThrow(UnderwritingViolation::class, $code);
})->with([
    ['requested_principal', '2999999', 'INVALID_LOAN_TERMS'],
    ['accepted_principal', '5000001', 'INVALID_ACCEPTED_PRINCIPAL'],
    ['accepted_principal', '12000000', 'INVALID_ACCEPTED_PRINCIPAL'],
]);

it('keeps the policy values a quote was sized under, and sizes again under them after the founders change them (Erastus, 14 Dec 2026)', function (): void {
    $inputs = UnderwritingEvidenceFixture::application();
    $result = applicationCalculator()->evaluate($inputs);
    $stricter = ApplicationUnderwriting::under(['target_coverage' => '200/100', 'min_principal' => 3000000, 'max_principal' => 100000000, 'revenue_cap_percent' => 35]);

    expect($result['policy'])->toBe(['target_coverage' => LoanCapacity::TARGET_COVERAGE, 'min_principal' => LoanCapacity::MINIMUM_PRINCIPAL,
        'max_principal' => LoanCapacity::MAXIMUM_PRINCIPAL, 'revenue_cap_percent' => 35, 'first_issue_months' => 36, 'repeat_issue_months' => 12,
        'rate_strong_bps' => 1100, 'rate_stable_bps' => 1150, 'rate_distressed_bps' => 1250, 'rate_month_step_bps' => 50,
        'min_term_months' => 3, 'max_term_months' => 6, 'min_revenue' => 0, 'min_rating' => 0, 'unit_price' => LoanCapacity::ISSUANCE_UNIT])
        // A quote made before the values were kept was sized under the BRS values, which `under([])` restores.
        ->and(ApplicationUnderwriting::under([])->evaluate($inputs))->toBe($result)
        ->and(ApplicationUnderwriting::under($result['policy'])->evaluate($inputs))->toBe($result)
        ->and($stricter->evaluate($inputs)['policy']['target_coverage'])->toBe('200/100')
        ->and((int) $stricter->evaluate($inputs)['maximum_capacity']['offer']['principal']['amount'])->toBeLessThan(10480000)
        ->and(ApplicationUnderwriting::under(['min_principal' => 11000000])->evaluate($inputs)['code'])->toBe('CAPACITY_BELOW_MINIMUM')
        ->and(fn () => ApplicationUnderwriting::under(['min_principal' => 13000000])->evaluate($inputs))->toThrow(UnderwritingViolation::class, 'INVALID_LOAN_TERMS')
        // A first issue sized under a 24-month window needs exactly 24 verified months, so 36 no longer fit.
        ->and(ApplicationUnderwriting::under(['first_issue_months' => 24])->evaluate($inputs)['code'])->toBe('UNDERWRITING_EVIDENCE_REQUIRED')
        ->and(ApplicationUnderwriting::under(['first_issue_months' => 24])->evaluate([...$inputs, 'months' => array_slice($inputs['months'], -24)])['code'])
        ->not->toBe('UNDERWRITING_EVIDENCE_REQUIRED');
});
