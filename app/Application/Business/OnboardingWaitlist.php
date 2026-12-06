<?php

declare(strict_types=1);

namespace App\Application\Business;

use App\Application\Business\Contracts\BusinessNoticeAudience;
use App\Application\Business\Contracts\BusinessWaitlist;
use App\Application\Identity\Contracts\PartyNotices;
use App\Domain\Business\OnboardingPace;
use App\Domain\Identity\PartyNoticeKind;

/**
 * Decides whether a Business's Audit Partner statement review (its CPA visit) may be booked now
 * (BRS v4.1 UW-R07). A Business already on the waitlist waits; a new applicant whose statements are
 * ready while onboarding is paused joins the end of the waitlist, is told its expected start date and
 * waits. Anyone else goes ahead.
 */
final readonly class OnboardingWaitlist
{
    public function __construct(private BusinessWaitlist $waitlist, private PartyNotices $notices, private BusinessNoticeAudience $audience) {}

    public function holds(string $businessId): bool
    {
        if ($this->waitlist->find($businessId) !== null) {
            return true;
        }
        if (! $this->waitlist->paused() || ! $this->waitlist->isNewApplicant($businessId)) {
            return false;
        }
        $today = now('Africa/Kigali')->toDateString();
        $expected = OnboardingPace::expectedStart($today, count($this->waitlist->waiting()) + 1, null, true);
        if ($this->waitlist->join($businessId, $expected)) {
            $this->notify($businessId, PartyNoticeKind::BusinessWaitlistJoined, $expected, 'joined');
        }

        return true;
    }

    public function notify(string $businessId, PartyNoticeKind $kind, string $expectedStartOn, string $event): void
    {
        $this->notices->record($this->audience->entityParty($businessId), $kind, ['business_id' => $businessId, 'expected_start_on' => $expectedStartOn],
            'business-waitlist-'.$event.':'.$businessId.':'.$expectedStartOn, $this->audience->recipients($businessId));
    }
}
