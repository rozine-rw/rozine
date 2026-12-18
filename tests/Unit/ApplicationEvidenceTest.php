<?php

declare(strict_types=1);

use App\Domain\Business\ApplicationEvidence;
use App\Domain\Underwriting\CashFlowEvidence;
use Tests\Support\UnderwritingEvidenceFixture as Fixture;

/**
 * @param  array<string, mixed>  $overrides
 * @return array<string, mixed>
 */
function applicationEvidenceProjection(array $overrides = [], bool $current = true, bool $fresh = true, bool $reviewPending = false): array
{
    $input = [...Fixture::application(), ...$overrides];

    return (new ApplicationEvidence(new CashFlowEvidence))->project($current, $input['months'], $input['obligations'], $input['history'],
        $input['restriction_active'], $input['last_complete_month'], $input['first_repayment_month'], $input['tenor_months'], $input['recurring_owner_draw'], $fresh, $reviewPending);
}

it('reports the actual rolling period and partial calendar years using exact integer totals', function (): void {
    $result = applicationEvidenceProjection(['months' => array_reverse(Fixture::months())]);
    expect($result['period'])->toBe(['from_month' => '2023-09', 'through_month' => '2026-08', 'months' => 36])
        ->and(array_column($result['years'], 'months'))->toBe([4, 12, 12, 8])
        ->and($result['totals'])->toBe(['revenue' => ['currency' => 'RWF', 'amount' => '144000000'],
            'costs' => ['currency' => 'RWF', 'amount' => '36000000'], 'net_profit' => ['currency' => 'RWF', 'amount' => '108000000']])
        ->and($result['years'][0]['net_profit']['amount'])->toBe('12000000')
        ->and($result['eligibility'])->toBe(['status' => 'eligible'])->and($result['debt_verified'])->toBeFalse();
    $large = applicationEvidenceProjection(['months' => Fixture::months(36, '999999999999999999999999', '1000000000000000000000000')]);
    expect($large['totals']['revenue']['amount'])->toBe('35999999999999999999999964')
        ->and($large['totals']['net_profit']['amount'])->toBe('-36');
});

it('keeps absent or withdrawn evidence unknown instead of fabricating zero balances', function (bool $current, bool $empty): void {
    $result = applicationEvidenceProjection(['months' => $empty ? [] : Fixture::months()], $current);
    expect($result['period'])->toBeNull()->and($result['totals']['revenue'])->toBeNull()->and($result['years'])->toBe([])
        ->and($result['existing_debt'])->toBeNull()->and($result['eligibility']['code'])->toBe('UNDERWRITING_EVIDENCE_REQUIRED');
})->with([[false, false], [true, true]]);

it('retains factual totals while refusing missing history restrictions or invalid repeat eligibility', function (string $case): void {
    $inputs = Fixture::application();
    if ($case === 'history') {
        $inputs['history'] = null;
    } elseif ($case === 'restriction') {
        $inputs['restriction_active'] = true;
    } else {
        $inputs['history']['repeat_eligibility'] = Fixture::repeat();
        $inputs['months'] = Fixture::months(12);
    }
    $result = applicationEvidenceProjection($inputs);
    expect($result['totals']['revenue'])->not->toBeNull()->and($result['eligibility']['status'])->toBe('ineligible')
        ->and($result['eligibility']['code'])->toBe(match ($case) {
            'history' => 'POLICY_INPUT_REQUIRED', 'restriction' => 'RESTRICTION_ACTIVE', default => 'REPEAT_TRACK_INELIGIBLE',
        });
})->with(['history', 'restriction', 'unearned_repeat']);

it('accepts only the qualified repeat period and deduplicates evidenced obligations without claiming CRB proof', function (): void {
    $history = [...Fixture::application()['history'], 'has_rozine_history' => true, 'repeat_eligibility' => Fixture::repeat()];
    $obligation = ['id' => 'loan-1', 'principal' => '9000000', 'service_by_month' => Fixture::debt('100000')];
    $result = applicationEvidenceProjection(['history' => $history, 'months' => Fixture::months(12), 'obligations' => [$obligation, $obligation]]);
    expect($result['period']['months'])->toBe(12)->and($result['years'][0]['months'])->toBe(4)
        ->and($result['existing_debt'])->toBe(['currency' => 'RWF', 'amount' => '9000000'])
        ->and($result['debt_verified'])->toBeFalse()->and($result['eligibility']['status'])->toBe('eligible');
});

it('does not label malformed or incomplete observations eligible', function (string $case): void {
    $months = Fixture::months();
    if ($case === 'unverified') {
        $months[0]['verified'] = false;
    } elseif ($case === 'invalid') {
        $months[0]['month'] = '2023-13';
    } elseif ($case === 'duplicate') {
        $months[0]['month'] = $months[1]['month'];
    } elseif ($case === 'missing') {
        array_pop($months);
    } else {
        $months[0]['operating_inflow'] = '1e6';
    }
    $result = applicationEvidenceProjection(['months' => $months]);
    expect($result['eligibility']['status'])->toBe('ineligible')->and($result['existing_debt'])->toBeNull();
    if ($case !== 'missing') {
        expect($result['period'])->toBeNull()->and($result['years'])->toBe([]);
    }
})->with(['unverified', 'invalid', 'duplicate', 'missing', 'money']);

it('names what a verified window still lacks instead of asking for more months it already has (QA #1152)', function (string $case, string $code): void {
    $months = Fixture::months();
    $obligations = [];
    $fresh = true;
    if ($case === 'gap') {
        unset($months[10]);
        $months = array_values($months);
    } elseif ($case === 'short') {
        $months = Fixture::months(20);
    } elseif ($case === 'stale') {
        $fresh = false;
    } elseif ($case === 'stale_and_short') {
        [$months, $fresh] = [Fixture::months(20), false];
    } else {
        $obligations = [['id' => 'loan-1', 'principal' => '9000000', 'service_by_month' => []]];
    }
    $result = applicationEvidenceProjection(['months' => $months, 'obligations' => $obligations], fresh: $fresh);
    expect($result['eligibility']['status'])->toBe('ineligible')->and($result['eligibility']['code'])->toBe($code)
        ->and($result['eligibility']['message'])->not->toBe('Complete verified statements and current obligation evidence are required for the applicable 36- or 12-month window.')
        ->and($result['period'])->not->toBeNull();
})->with([
    'a month missing inside the window' => ['gap', 'VERIFIED_HISTORY_INSUFFICIENT'],
    'too few months' => ['short', 'VERIFIED_HISTORY_INSUFFICIENT'],
    'every month, but the newest is over 45 days old' => ['stale', 'STATEMENTS_OUT_OF_DATE'],
    'too few months and stale' => ['stale_and_short', 'VERIFIED_HISTORY_INSUFFICIENT'],
    'every month, but a loan has no schedule for the term' => ['obligation', 'OBLIGATION_EVIDENCE_REQUIRED'],
]);

it('holds an otherwise eligible window while newer statements wait for review (QA #1157)', function (): void {
    $result = applicationEvidenceProjection(reviewPending: true);
    expect($result['period']['months'])->toBe(36)
        ->and($result['eligibility'])->toBe(['status' => 'ineligible', 'code' => 'STATEMENT_REVIEW_PENDING',
            'message' => 'Your newest statements are waiting for an Audit Partner’s review before you can apply.']);
});

it('asks for complete evidence, not more months, when repayment would start inside the window', function (): void {
    $input = Fixture::application();
    $result = applicationEvidenceProjection(['first_repayment_month' => $input['last_complete_month']]);
    expect($result['period'])->not->toBeNull()->and($result['eligibility']['code'])->toBe('UNDERWRITING_EVIDENCE_REQUIRED');
});
