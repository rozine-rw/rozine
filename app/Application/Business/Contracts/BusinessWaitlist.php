<?php

declare(strict_types=1);

namespace App\Application\Business\Contracts;

/**
 * The Business waitlist and each day's onboarding pace (BRS v4.1 UW-R07).
 *
 * @phpstan-type Waiting array{id: string, business_id: string, joined_at: string, expected_start_on: string}
 */
interface BusinessWaitlist
{
    /** Whether the newest recorded day paused onboarding; false before the first day. */
    public function paused(): bool;

    public function recordDay(string $day, ?int $queueWaitDays, bool $paused, int $released): void;

    /** A Business that has never raised and was never on the waitlist before: a new applicant. */
    public function isNewApplicant(string $businessId): bool;

    /** @return list<Waiting> everyone still waiting, in joining order */
    public function waiting(): array;

    /** @return array{entry: Waiting, position: int}|null the Business's place while it waits */
    public function find(string $businessId): ?array;

    /** Adds the Business at the end; false when it is already waiting. */
    public function join(string $businessId, string $expectedStartOn): bool;

    public function reschedule(string $entryId, string $expectedStartOn): void;

    public function release(string $entryId): void;

    /** Takes the Business off the waitlist; false when it was not waiting. */
    public function leave(string $businessId): bool;
}
