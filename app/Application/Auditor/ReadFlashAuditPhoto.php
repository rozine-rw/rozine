<?php

declare(strict_types=1);

namespace App\Application\Auditor;

use App\Application\Auditor\Contracts\FlashAuditVisitStore;

/** @phpstan-import-type Original from FlashAuditVisitStore */
final class ReadFlashAuditPhoto
{
    public function __construct(private FlashAuditVisitStore $store) {}

    /** @return Original */
    public function handle(int $userId, int $contextRevision, string $assignmentId, string $photoId): array
    {
        return $this->store->photo($userId, $contextRevision, $assignmentId, $photoId);
    }

    /** @return Original */
    public function forStaff(int $actorId, string $assignmentId, string $photoId): array
    {
        return $this->store->staffPhoto($actorId, $assignmentId, $photoId);
    }
}
