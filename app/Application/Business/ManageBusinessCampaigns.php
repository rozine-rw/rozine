<?php

declare(strict_types=1);

namespace App\Application\Business;

use App\Application\Business\Contracts\BusinessCampaignStore;
use App\Application\Business\Contracts\RepeatRaiseHistory;
use App\Application\Operations\Contracts\PolicySettings;
use App\Domain\Business\RepeatRaiseWait;
use Carbon\CarbonImmutable;

final class ManageBusinessCampaigns
{
    public function __construct(private BusinessCampaignStore $store, private RepeatRaiseHistory $history, private PolicySettings $policies) {}

    /** @return array<string, mixed> */
    public function release(int $userId, string $applicationId, int $revision, string $reason, string $requestId): array
    {
        return $this->store->release($userId, $applicationId, $revision, $reason, $requestId);
    }

    /** @return array<string, mixed> */
    public function publish(int $userId, int $contextRevision, string $businessId, string $applicationId, int $revision, string $feeVersion, string $requestId): array
    {
        return $this->store->publish($userId, $contextRevision, $businessId, $applicationId, $revision, $feeVersion, $requestId);
    }

    /** @return array<string, mixed> */
    public function staffPage(int $userId, string $applicationId): array
    {
        return $this->store->staffPage($userId, $applicationId);
    }

    /** @return array<string, mixed> */
    public function publishPage(int $userId, int $contextRevision, string $businessId, string $applicationId): array
    {
        return $this->store->publishPage($userId, $contextRevision, $businessId, $applicationId);
    }

    /** @return array<string, mixed> */
    public function campaign(int $userId, int $contextRevision, string $businessId, string $campaignId): array
    {
        return $this->store->campaign($userId, $contextRevision, $businessId, $campaignId);
    }

    /** @return array<string, mixed> */
    public function findRelease(int $userId, string $requestId): array
    {
        return $this->store->findRelease($userId, $requestId);
    }

    /** @return array<string, mixed> */
    public function cancel(int $userId, int $contextRevision, string $businessId, string $campaignId, int $revision, ?string $reason, string $requestId): array
    {
        return $this->store->cancel($userId, $contextRevision, $businessId, $campaignId, $revision, $reason, $requestId);
    }

    public function expireDue(int $limit): int
    {
        return $this->store->expireDue($limit);
    }

    /**
     * Cancels every open repeat raise whose Business missed its current note's final instalment,
     * refunding each investor in full (BRS v4.1 REP-R03, REP-R06). Returns how many it cancelled.
     */
    public function cancelMissedFinal(): int
    {
        $today = now('Africa/Kigali')->toDateString();
        $cancelled = 0;
        $notes = [];
        foreach ($this->store->openRepeatCandidates() as $candidate) {
            $notes[$candidate['business_id']] ??= $this->history->forBusiness($candidate['business_id'])['notes'];
            // Each raise keeps the number of notes allowed at once when it opened.
            $maxNotes = $this->policies->valueAt('max_notes', CarbonImmutable::parse($candidate['live_at']));
            if (RepeatRaiseWait::release($notes[$candidate['business_id']], $candidate['campaign_id'], $today, $maxNotes) === 'cancel'
                && $this->store->cancelForMissedFinal($candidate['campaign_id'])) {
                $cancelled++;
            }
        }

        return $cancelled;
    }
}
