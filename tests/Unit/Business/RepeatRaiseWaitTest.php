<?php

declare(strict_types=1);

use App\Domain\Business\RepeatRaiseWait;

/*
 * BRS v4.1 REP-R03 / REP-R06: one note running at a time, a final-month repeat raise for a business
 * that always paid on time, 30 days after a repayment with any late instalment, 60 days after a failed raise.
 */

const REPEAT_DUES = ['2027-01-10', '2027-02-10', '2027-03-10'];

/**
 * @param  array<int, string>  $paidOn
 * @param  list<string>  $dues
 * @return array{campaign_id: string, due_dates: list<string>, paid_on: array<int, string>}
 */
function repeatNote(array $paidOn, array $dues = REPEAT_DUES): array
{
    return ['campaign_id' => 'note', 'due_dates' => $dues, 'paid_on' => $paidOn];
}

it('blocks a new raise while a note is repaid on time, until its final month', function (): void {
    $note = repeatNote([1 => '2027-01-10', 2 => '2027-02-09']);

    expect(RepeatRaiseWait::judge([$note], [], '2027-02-09'))->toBe(['reason' => 'REPEAT_NOTE_OUTSTANDING', 'until' => '2027-02-10'])
        ->and(RepeatRaiseWait::judge([$note], [], '2027-02-10'))->toBeNull()
        ->and(RepeatRaiseWait::judge([repeatNote([])], [], '2026-12-20'))->toBe(['reason' => 'REPEAT_NOTE_OUTSTANDING', 'until' => '2027-02-10']);
});

it('keeps a late or overdue note closed to a repeat raise until it is repaid', function (): void {
    expect(RepeatRaiseWait::judge([repeatNote([1 => '2027-01-11', 2 => '2027-02-10'])], [], '2027-02-20'))
        ->toBe(['reason' => 'REPEAT_NOTE_OUTSTANDING', 'until' => null])
        ->and(RepeatRaiseWait::judge([repeatNote([1 => '2027-01-10'])], [], '2027-02-20'))
        ->toBe(['reason' => 'REPEAT_NOTE_OUTSTANDING', 'until' => null]);
});

it('waits 30 days after full repayment when the last repaid note had a late instalment', function (): void {
    $late = repeatNote([1 => '2027-01-12', 2 => '2027-02-10', 3 => '2027-03-08']);
    $onTimeEarlier = repeatNote([1 => '2026-01-10', 2 => '2026-02-10', 3 => '2026-03-10'], ['2026-01-10', '2026-02-10', '2026-03-10']);

    expect(RepeatRaiseWait::judge([$onTimeEarlier, $late], [], '2027-04-06'))->toBe(['reason' => 'REPEAT_WAIT_LATE_REPAYMENT', 'until' => '2027-04-07'])
        ->and(RepeatRaiseWait::judge([$late, $onTimeEarlier], [], '2027-04-07'))->toBeNull()
        // A later note repaid on time clears the wait.
        ->and(RepeatRaiseWait::judge([$late, repeatNote([1 => '2027-05-10', 2 => '2027-06-10', 3 => '2027-06-10'], ['2027-05-10', '2027-06-10', '2027-07-10'])], [], '2027-06-11'))
        ->toBeNull();
});

it('waits 60 days after the last failed raise, and ignores a note with no schedule', function (): void {
    $unscheduled = repeatNote([], []);

    expect(RepeatRaiseWait::judge([$unscheduled], ['2027-01-05', '2027-03-01'], '2027-04-29'))->toBe(['reason' => 'REPEAT_WAIT_FAILED_RAISE', 'until' => '2027-04-30'])
        ->and(RepeatRaiseWait::judge([$unscheduled], ['2027-03-01'], '2027-04-30'))->toBeNull()
        ->and(RepeatRaiseWait::judge([], [], '2027-04-30'))->toBeNull();
});

it('releases a filled raise\'s money only once every other note is repaid, and cancels it when a final instalment is missed', function (): void {
    $running = repeatNote([1 => '2027-01-10', 2 => '2027-02-10']);
    $repaid = repeatNote([1 => '2027-01-10', 2 => '2027-02-10', 3 => '2027-03-10']);
    $new = ['campaign_id' => 'new', 'due_dates' => ['2027-04-10'], 'paid_on' => []];

    expect(RepeatRaiseWait::release([$running, $new], 'new', '2027-02-20'))->toBe('hold')
        ->and(RepeatRaiseWait::release([$running, $new], 'new', '2027-03-10'))->toBe('hold')
        ->and(RepeatRaiseWait::release([$running, $new], 'new', '2027-03-11'))->toBe('cancel')
        ->and(RepeatRaiseWait::release([$repaid, $new], 'new', '2027-03-11'))->toBe('release')
        ->and(RepeatRaiseWait::release([$new], 'new', '2027-03-11'))->toBe('release')
        ->and(RepeatRaiseWait::release([['campaign_id' => 'unscheduled', 'due_dates' => [], 'paid_on' => []]], 'new', '2027-03-11'))->toBe('release');
});

it('blocks a new raise until the note is repaid in full while the final-month raise is switched off (CMA, 13 Dec 2026)', function (): void {
    $note = repeatNote([1 => '2027-01-10', 2 => '2027-02-09']);

    expect(RepeatRaiseWait::judge([$note], [], '2027-02-10', false))->toBe(['reason' => 'REPEAT_NOTE_OUTSTANDING', 'until' => null])
        ->and(RepeatRaiseWait::judge([$note], [], '2027-02-10', true))->toBeNull()
        ->and(RepeatRaiseWait::judge([repeatNote([1 => '2027-01-10', 2 => '2027-02-09', 3 => '2027-03-01'])], [], '2027-03-02', false))->toBeNull();
});

it('tells a late note still being repaid from one paid on time so far (QA #1164)', function (): void {
    expect(RepeatRaiseWait::outstandingLate([repeatNote([1 => '2026-12-13'])], '2026-12-17'))->toBeFalse()
        ->and(RepeatRaiseWait::outstandingLate([repeatNote([1 => '2027-01-11'])], '2027-01-20'))->toBeTrue()
        ->and(RepeatRaiseWait::outstandingLate([repeatNote([1 => '2027-01-10'])], '2027-02-11'))->toBeTrue()
        // A note repaid in full is history, not an outstanding late note.
        ->and(RepeatRaiseWait::outstandingLate([repeatNote([1 => '2027-01-12', 2 => '2027-02-10', 3 => '2027-03-10'])], '2027-03-20'))->toBeFalse();
});
