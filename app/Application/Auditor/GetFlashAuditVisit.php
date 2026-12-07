<?php

declare(strict_types=1);

namespace App\Application\Auditor;

use App\Application\Auditor\Contracts\FlashAuditVisitStore;

/**
 * @phpstan-import-type Visit from FlashAuditVisitStore
 * @phpstan-import-type SealedVisit from FlashAuditVisitStore
 * @phpstan-import-type EarlierVisit from FlashAuditVisitStore
 */
final class GetFlashAuditVisit
{
    public function __construct(private FlashAuditVisitStore $store) {}

    /** @return Visit|null */
    public function handle(int $userId, int $contextRevision, string $assignmentId): ?array
    {
        return $this->store->find($userId, $contextRevision, $assignmentId);
    }

    /** @return array{count: int, data: list<SealedVisit>} */
    public function sealedBy(int $userId, int $limit): array
    {
        return $this->store->sealedBy($userId, $limit);
    }

    /** @return list<EarlierVisit> */
    public function earlierAtBusiness(int $userId, int $contextRevision, string $assignmentId): array
    {
        return $this->store->earlierAtBusiness($userId, $contextRevision, $assignmentId);
    }

    public function redFlagged(int $actorId, string $businessId): bool
    {
        return $this->store->redFlagged($actorId, $businessId);
    }

    /** @return list<array{assignment_id: string, visit: Visit}> */
    public function forBusiness(int $actorId, string $businessId, int $limit): array
    {
        return $this->store->forBusiness($actorId, $businessId, $limit);
    }
}
