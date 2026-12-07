<?php

declare(strict_types=1);

namespace App\Application\Business;

use App\Application\Business\Contracts\BusinessWaitlist;
use App\Application\Evidence\RequestStatementReviewAutomatically;
use App\Application\Operations\Contracts\MarketBalanceStore;
use App\Domain\Business\OnboardingPace;
use App\Domain\Identity\PartyNoticeKind;
use Carbon\CarbonImmutable;

/**
 * Daily at 06:10 Kigali, after the market balance (BRS v4.1 UW-R07): reads the queue wait, pauses or
 * resumes onboarding, and while it runs releases the waitlist in joining order, booking each released
 * Business's Audit Partner statement review. Everyone still waiting gets a fresh expected start date and
 * is told when it moves.
 */
final readonly class PaceBusinessOnboarding
{
    public function __construct(private BusinessWaitlist $waitlist, private MarketBalanceStore $balance, private OnboardingWaitlist $onboarding,
        private RequestStatementReviewAutomatically $reviews) {}

    /** @return array{queue_wait_days: int|null, paused: bool, released: int, waiting: int} */
    public function handle(?CarbonImmutable $now = null): array
    {
        $today = ($now ?? CarbonImmutable::now())->setTimezone('Africa/Kigali')->toDateString();
        $wait = $this->balance->queueWaitDays($today);
        $paused = OnboardingPace::paused($wait, $this->waitlist->paused());
        $waiting = $this->waitlist->waiting();
        $released = 0;
        if (! $paused) {
            foreach (array_slice($waiting, 0, OnboardingPace::RELEASED_PER_DAY) as $entry) {
                $this->waitlist->release($entry['id']);
                $this->onboarding->notify($entry['business_id'], PartyNoticeKind::BusinessWaitlistReleased, $today, 'released');
                $this->reviews->handle($entry['business_id']);
                $released++;
            }
            $waiting = array_slice($waiting, $released);
        }
        foreach ($waiting as $index => $entry) {
            $expected = OnboardingPace::expectedStart($today, $index + 1, $wait, $paused);
            if ($expected !== $entry['expected_start_on']) {
                $this->waitlist->reschedule($entry['id'], $expected);
                $this->onboarding->notify($entry['business_id'], PartyNoticeKind::BusinessWaitlistRescheduled, $expected, 'rescheduled');
            }
        }
        $this->waitlist->recordDay($today, $wait, $paused, $released);

        return ['queue_wait_days' => $wait, 'paused' => $paused, 'released' => $released, 'waiting' => count($waiting)];
    }
}
