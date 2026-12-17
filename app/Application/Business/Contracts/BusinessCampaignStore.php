<?php

declare(strict_types=1);

namespace App\Application\Business\Contracts;

interface BusinessCampaignStore
{
    /** @return array<string, mixed> */
    public function release(int $userId, string $applicationId, int $expectedRevision, string $reason, string $requestId): array;

    /** @return array<string, mixed> */
    public function publish(int $userId, int $contextRevision, string $businessId, string $applicationId, int $expectedRevision, string $feeVersion, string $requestId): array;

    /** @return array<string, mixed> */
    public function staffPage(int $userId, string $applicationId): array;

    /** @return array<string, mixed> */
    public function publishPage(int $userId, int $contextRevision, string $businessId, string $applicationId): array;

    /** @return array<string, mixed> */
    public function campaign(int $userId, int $contextRevision, string $businessId, string $campaignId): array;

    /**
     * The Business's own raises for its Home: every listing newest first with retained progress,
     * the latest published rating, released applications not yet listed, and capital totals from
     * retained funding locks only.
     *
     * @return array<string, mixed>
     */
    public function home(int $userId, int $contextRevision, string $businessId): array;

    /** @return array<string, mixed> */
    public function findRelease(int $userId, string $requestId): array;

    /** @return array<string, mixed> */
    public function findPublication(int $userId, int $contextRevision, string $requestId): array;

    /** @return array<string, mixed> */
    public function cancel(int $userId, int $contextRevision, string $businessId, string $campaignId, int $expectedRevision, ?string $reason, string $requestId): array;

    /** @return array<string, mixed> */
    public function findCancellation(int $userId, int $contextRevision, string $requestId): array;

    public function expireDue(int $limit): int;

    /**
     * Live, unfunded, unclosed raises, oldest first: the raises a missed final instalment on
     * their Business's current note could cancel (BRS v4.1 REP-R03).
     *
     * @return list<array{campaign_id: string, business_id: string, live_at: string}>
     */
    public function openRepeatCandidates(): array;

    /**
     * Cancels the raise at once and refunds every investor in full because the Business missed its
     * current note's final instalment (BRS v4.1 REP-R03, REP-R06). False when it already closed or
     * funded, or when a live hold defers it to the next run.
     */
    public function cancelForMissedFinal(string $campaignId): bool;
}
