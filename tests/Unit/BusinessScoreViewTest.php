<?php

declare(strict_types=1);

use App\Domain\Underwriting\BusinessScoreView;
use App\Domain\Underwriting\LoanCapacity;

$ratio = fn (string $numerator, string $denominator = '1'): array => ['numerator' => $numerator, 'denominator' => $denominator];
$money = fn (string $amount): array => ['currency' => 'RWF', 'amount' => $amount];

it('groups the engine components into four weighted factors out of 100', function () use ($ratio): void {
    $factors = BusinessScoreView::factors(['coverage' => $ratio('80'), 'cfads_margin' => $ratio('55'), 'conduct' => $ratio('50'),
        'nocf_stability' => $ratio('181', '2'), 'positive_months' => $ratio('100'), 'history_depth' => $ratio('100', '3')]);

    // (80×30 + 55×20) ÷ 50 = 70; (90.5×20 + 100×10) ÷ 30 = 93.67; 33.33 rounds to 33.
    expect($factors)->toBe([['key' => 'financial_health', 'score' => 70], ['key' => 'repayment_history', 'score' => 50],
        ['key' => 'statement_consistency', 'score' => 94], ['key' => 'track_record', 'score' => 33]]);
});

it('sizes capacity on the engine offer at the lowest limit, less commitments accepted since the quote', function () use ($ratio, $money): void {
    $sizing = (new BusinessScoreView(new LoanCapacity))->sizing(['cfads' => $ratio('1000000'), 'exposure_limit' => $ratio('10000000'),
        'committed_exposure' => $ratio('2000000'), 'remaining_room' => $ratio('8000000'), 'repeat_projections' => []],
        ['percent' => '13.0', 'fraction' => $ratio('13', '100')], $ratio('400000000', '113'), 6, [], [['id' => 'own', 'principal' => '1000000']]);

    expect($sizing)->toBe(['cash_per_month' => $money('1000000'), 'target_cover' => '1.50', 'term_months' => 6, 'rate_percent' => '13.0',
        'limits' => [['key' => 'cash_flow', 'value' => $money('3539823'), 'binding' => true],
            ['key' => 'exposure', 'value' => $money('8000000'), 'binding' => false, 'limit' => $money('10000000'), 'committed' => $money('2000000'),
                'other_debts' => $money('2000000')],
            ['key' => 'policy_max', 'value' => $money('100000000'), 'binding' => false]],
        // RWF 2,535,000 is left, below the RWF 3M minimum raise, so no headroom is shown (QA #1219).
        'approved' => $money('3535000'), 'headroom' => $money('0')]);
});

it('offers nothing below the minimum principal, and never a negative limit', function () use ($ratio, $money): void {
    $scores = new BusinessScoreView(new LoanCapacity);
    $room = $scores->sizing(['cfads' => $ratio('1000000'), 'exposure_limit' => $ratio('5000000'), 'committed_exposure' => $ratio('2500000'),
        'remaining_room' => $ratio('2500000'), 'repeat_projections' => []], ['percent' => '13.0', 'fraction' => $ratio('13', '100')],
        $ratio('400000000', '113'), 6, [], []);
    $cash = $scores->sizing(['cfads' => $ratio('-1000'), 'exposure_limit' => $ratio('5000000'), 'committed_exposure' => $ratio('0'),
        'remaining_room' => $ratio('5000000'), 'repeat_projections' => []], ['percent' => '13.0', 'fraction' => $ratio('13', '100')],
        $ratio('-4000', '1'), 6, [], []);

    expect(array_column($room['limits'], 'binding'))->toBe([false, true, false])
        ->and($room['approved'])->toBe($money('0'))->and($room['headroom'])->toBe($money('0'))
        ->and($cash['limits'][0])->toBe(['key' => 'cash_flow', 'value' => $money('0'), 'binding' => true])
        ->and($cash['cash_per_month'])->toBe($money('-1000'))->and($cash['approved'])->toBe($money('0'));
});

/**
 * A RWF 20M exposure limit whose newer quote already counts RWF 6M of earlier funding: RWF 14M is offered.
 *
 * @param  list<array{id: string, principal: string}>  $current
 * @return array<string, mixed>
 */
function repeatRaiseSizing(array $current): array
{
    $ratio = fn (string $numerator): array => ['numerator' => $numerator, 'denominator' => '1'];

    return (new BusinessScoreView(new LoanCapacity))->sizing(['cfads' => $ratio('10000000'), 'exposure_limit' => $ratio('20000000'),
        'committed_exposure' => $ratio('6000000'), 'remaining_room' => $ratio('14000000'), 'repeat_projections' => []],
        ['percent' => '13.0', 'fraction' => ['numerator' => '13', 'denominator' => '100']], $ratio('50000000'), 6,
        [['id' => 'first', 'principal' => '6000000']], $current);
}

it('deducts a repeat raise\'s earlier funding once, since the newer quote already counted it', function () use ($money): void {
    $listed = repeatRaiseSizing([['id' => 'first', 'principal' => '6000000']]);
    $funded = repeatRaiseSizing([['id' => 'first', 'principal' => '6000000'], ['id' => 'second', 'principal' => '3000000']]);
    // A quoted commitment released since, such as a note repaid in full, is no longer owed (QA #672).
    $released = repeatRaiseSizing([['id' => 'second', 'principal' => '3000000']]);

    expect($listed['limits'][1]['binding'])->toBeTrue()->and($listed['approved'])->toBe($money('14000000'))
        ->and($listed['headroom'])->toBe($money('14000000'))
        ->and($funded['headroom'])->toBe($money('11000000'))
        ->and($released['limits'][1])->toBe(['key' => 'exposure', 'value' => $money('20000000'), 'binding' => true, 'limit' => $money('20000000'), 'committed' => $money('0'), 'other_debts' => $money('0')])
        ->and($released['approved'])->toBe($money('20000000'))->and($released['headroom'])->toBe($money('17000000'));
});

it('names 1.5 times the last repaid note as a limit, and sizes to it when it is the lowest (REP-R05)', function () use ($ratio, $money): void {
    $sizing = (new BusinessScoreView(new LoanCapacity))->sizing(['cfads' => $ratio('10000000'), 'exposure_limit' => $ratio('20000000'),
        'committed_exposure' => $ratio('0'), 'remaining_room' => $ratio('20000000'), 'repeat_projections' => []],
        ['percent' => '13.0', 'fraction' => $ratio('13', '100')], $ratio('50000000'), 6, [], [], '6000000');

    expect($sizing['limits'][2])->toBe(['key' => 'repeat_growth', 'value' => $money('9000000'), 'binding' => true, 'last' => $money('6000000')])
        ->and(array_column($sizing['limits'], 'binding'))->toBe([false, false, true, false])
        ->and($sizing['approved'])->toBe($money('9000000'))->and($sizing['headroom'])->toBe($money('9000000'));
});

it('caps headroom at 1.5 times the last repaid note without deducting the notes outstanding, which use up only the room (QA #1219)', function () use ($ratio, $money): void {
    $sizing = fn (string $room): array => (new BusinessScoreView(new LoanCapacity))->sizing(['cfads' => $ratio('10000000'), 'exposure_limit' => $ratio($room),
        'committed_exposure' => $ratio('0'), 'remaining_room' => $ratio($room), 'repeat_projections' => []],
        ['percent' => '13.0', 'fraction' => $ratio('13', '100')], $ratio('50000000'), 6, [], [['id' => 'repaying', 'principal' => '3000000']], '3000000');
    $roomy = $sizing('20000000');
    $tight = $sizing('6000000');

    // A RWF 3M note is repaying: the next note may still be RWF 4.5M, as a new quote would offer.
    expect($roomy['limits'][2])->toMatchArray(['key' => 'repeat_growth', 'value' => $money('4500000'), 'binding' => true])
        ->and($roomy['approved'])->toBe($money('4500000'))->and($roomy['headroom'])->toBe($money('4500000'))
        // Only RWF 3M of the RWF 6M exposure room is left once that note is counted.
        ->and($tight['approved'])->toBe($money('4500000'))->and($tight['headroom'])->toBe($money('3000000'));
});

it('tells other loans on the verified evidence apart from a repaid note, which is no longer owed (QA #672)', function () use ($ratio, $money): void {
    // The quote counted a RWF 6M note and RWF 3M of other loans; the note has since been repaid in full.
    $sizing = (new BusinessScoreView(new LoanCapacity))->sizing(['cfads' => $ratio('10000000'), 'exposure_limit' => $ratio('30275000'),
        'committed_exposure' => $ratio('9000000'), 'remaining_room' => $ratio('21275000'), 'repeat_projections' => []],
        ['percent' => '13.0', 'fraction' => $ratio('13', '100')], $ratio('50000000'), 6, [['id' => 'repaid', 'principal' => '6000000']], []);

    expect($sizing['limits'][1])->toMatchArray(['committed' => $money('3000000'), 'other_debts' => $money('3000000'), 'value' => $money('27275000')]);
});
