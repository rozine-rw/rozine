<?php

declare(strict_types=1);

namespace App\Application\Auditor;

use App\Application\Auditor\Contracts\FlashAuditVisitStore;

/**
 * @phpstan-import-type Visit from FlashAuditVisitStore
 * @phpstan-import-type SealedVisit from FlashAuditVisitStore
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

    /** @return array{assignment_id: string, visit: Visit}|null */
    public function latestForBusiness(int $actorId, string $businessId): ?array
    {
        return $this->store->latestForBusiness($actorId, $businessId);
    }
}
