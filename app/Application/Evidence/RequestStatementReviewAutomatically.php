<?php

declare(strict_types=1);

namespace App\Application\Evidence;

use App\Application\Business\OnboardingWaitlist;
use App\Application\Evidence\Contracts\StatementStore;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * Asks an Audit Partner to verify a Business's statements as soon as its representative has saved the
 * figures, instead of waiting for staff to press "Request statement review" (Erastus, 5 Dec 2026). The
 * staff button stays as the fallback. A request that cannot be made now (an audit is still open, the
 * Business is not verified) is retried by the scheduled sweep, which also covers figures saved earlier.
 * It never fails the save that triggered it.
 */
final class RequestStatementReviewAutomatically
{
    public function __construct(private StatementStore $store, private OnboardingWaitlist $waitlist) {}

    /** Requests the review for one Business and returns the new assignment, or null when none was sent. */
    public function handle(string $businessId): ?string
    {
        try {
            // While onboarding is paused a new Business waits on the waitlist: no CPA visit is booked (BRS v4.1 UW-R07).
            if ($this->waitlist->holds($businessId)) {
                return null;
            }

            return $this->store->requestReviewAutomatically($businessId);
        } catch (Throwable $exception) {
            Log::warning('STATEMENT_REVIEW_AUTO_REQUEST_SKIPPED', ['business_id' => $businessId, 'exception_type' => $exception::class,
                'code' => $exception->getMessage()]);

            return null;
        }
    }

    /** Requests the reviews still owed to Businesses whose saved figures are waiting, and counts those sent. */
    public function sweep(int $limit = 100): int
    {
        $sent = 0;
        foreach ($this->store->awaitingReview($limit) as $businessId) {
            $sent += $this->handle($businessId) === null ? 0 : 1;
        }

        return $sent;
    }
}
