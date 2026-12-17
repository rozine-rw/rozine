<?php

declare(strict_types=1);

namespace App\Domain\Business;

use Carbon\CarbonImmutable;

/**
 * When a Business may start its next raise (BRS v4.1 REP-R03, REP-R06). Dates are Kigali calendar
 * days (`Y-m-d`).
 *
 * - A note still being repaid blocks a new raise, except in its final month (from one month before
 *   the final instalment's due date) when every instalment so far was paid on or before its due date.
 *   So a Business never has two notes running at once. While staff keep that final-month raise
 *   switched off for the CMA sandbox (13 Dec 2026), a note blocks a new raise until it is repaid in full.
 * - When the last note repaid in full had any late instalment, the next raise waits 30 days after
 *   full repayment.
 * - When a raise failed (did not reach 100% in time), the next one waits 60 days after it closed.
 *
 * @phpstan-type Note array{campaign_id: string, due_dates: list<string>, paid_on: array<int, string>}
 * @phpstan-type Wait array{reason: 'REPEAT_NOTE_OUTSTANDING'|'REPEAT_WAIT_LATE_REPAYMENT'|'REPEAT_WAIT_FAILED_RAISE', until: string|null}
 */
final class RepeatRaiseWait
{
    public const int LATE_REPAYMENT_DAYS = 30;

    public const int FAILED_RAISE_DAYS = 60;

    /**
     * @param  list<Note>  $notes  every issued note, `paid_on` keyed by instalment index (1-based)
     * @param  list<string>  $failedRaises  the Kigali day each failed raise closed
     * @param  bool  $finalMonthRaise  whether a note repaid on time lets a new raise start in its final month
     * @param  int  $maxNotes  how many notes may run at once (the founders' `max_notes`, 1 under REP-R03)
     * @return Wait|null null when a new raise may start today
     */
    public static function judge(array $notes, array $failedRaises, string $today, bool $finalMonthRaise = true, int $maxNotes = 1): ?array
    {
        /** @var list<Wait> $blocking */
        $blocking = [];
        $lastRepaidOn = null;
        $lastRepaidLate = false;
        foreach ($notes as $note) {
            $dueDates = $note['due_dates'];
            if ($dueDates === []) {
                continue;
            }
            $repaid = true;
            $late = false;
            $repaidOn = '';
            foreach ($dueDates as $offset => $due) {
                $paid = $note['paid_on'][$offset + 1] ?? null;
                $repaid = $repaid && $paid !== null;
                $late = $late || ($paid !== null && $paid > $due) || ($paid === null && $due < $today);
                $repaidOn = max($repaidOn, $paid ?? '');
            }
            if (! $repaid) {
                if (! $finalMonthRaise) {
                    $blocking[] = ['reason' => 'REPEAT_NOTE_OUTSTANDING', 'until' => null];

                    continue;
                }
                $final = $dueDates[count($dueDates) - 1];
                $finalMonthFrom = CarbonImmutable::parse($final)->subMonthNoOverflow()->toDateString();
                if ($late || $today < $finalMonthFrom) {
                    $blocking[] = ['reason' => 'REPEAT_NOTE_OUTSTANDING', 'until' => $late ? null : $finalMonthFrom];
                }

                continue;
            }
            if ($lastRepaidOn === null || $repaidOn > $lastRepaidOn) {
                $lastRepaidOn = $repaidOn;
                $lastRepaidLate = $late;
            }
        }
        // Notes still running take up the places a Business has; a new raise waits while they fill all of them.
        if (count($blocking) >= $maxNotes) {
            return $blocking[0];
        }
        if ($lastRepaidOn !== null && $lastRepaidLate) {
            $until = CarbonImmutable::parse($lastRepaidOn)->addDays(self::LATE_REPAYMENT_DAYS)->toDateString();
            if ($today < $until) {
                return ['reason' => 'REPEAT_WAIT_LATE_REPAYMENT', 'until' => $until];
            }
        }
        $lastFailed = $failedRaises === [] ? null : max($failedRaises);
        if ($lastFailed !== null) {
            $until = CarbonImmutable::parse($lastFailed)->addDays(self::FAILED_RAISE_DAYS)->toDateString();
            if ($today < $until) {
                return ['reason' => 'REPEAT_WAIT_FAILED_RAISE', 'until' => $until];
            }
        }

        return null;
    }

    /**
     * Whether any note still being repaid has an instalment paid late, or past due unpaid, on `$today` (QA #1164):
     * a wait with no date is then for lateness, not only because the final-month raise is off.
     *
     * @param  list<Note>  $notes
     */
    public static function outstandingLate(array $notes, string $today): bool
    {
        foreach ($notes as $note) {
            $repaid = true;
            $late = false;
            foreach ($note['due_dates'] as $offset => $due) {
                $paid = $note['paid_on'][$offset + 1] ?? null;
                $repaid = $repaid && $paid !== null;
                $late = $late || ($paid !== null && $paid > $due) || ($paid === null && $due < $today);
            }
            if ($note['due_dates'] !== [] && ! $repaid && $late) {
                return true;
            }
        }

        return false;
    }

    /**
     * Whether a filled raise's money may reach the Business (BRS v4.1 REP-R03): only once every other
     * note it has is repaid in full. While another note still runs the money is held; once that note's
     * final instalment is past its due date unpaid, the raise is to be cancelled and refunded (REP-R06).
     *
     * With more than one note allowed at once (`max_notes`, the value in force when this raise opened),
     * the money reaches the Business while the other notes running leave it a place.
     *
     * @param  list<Note>  $notes  every issued note of the Business
     * @return 'release'|'hold'|'cancel'
     */
    public static function release(array $notes, string $campaignId, string $today, int $maxNotes = 1): string
    {
        $running = array_values(array_filter($notes, fn (array $note): bool => $note['campaign_id'] !== $campaignId && $note['due_dates'] !== []
            && count($note['paid_on']) < count($note['due_dates'])));
        if (count($running) < $maxNotes) {
            return 'release';
        }
        $decision = 'release';
        foreach ($running as $note) {
            $dueDates = $note['due_dates'];
            if ($dueDates[count($dueDates) - 1] < $today) {
                return 'cancel';
            }
            $decision = 'hold';
        }

        return $decision;
    }
}
