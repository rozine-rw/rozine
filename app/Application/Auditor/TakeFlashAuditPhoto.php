<?php

declare(strict_types=1);

namespace App\Application\Auditor;

use App\Application\Auditor\Contracts\FlashAuditVisitStore;
use App\Domain\Auditor\FlashFieldVisit;

/** @phpstan-import-type Visit from FlashAuditVisitStore */
final class TakeFlashAuditPhoto
{
    public function __construct(private FlashAuditVisitStore $store) {}

    /** @return Visit */
    public function handle(int $userId, int $contextRevision, string $assignmentId, string $label, string $bytes, string $mediaType, mixed $latitude, mixed $longitude, mixed $accuracy, string $capturedAt): array
    {
        return $this->store->addPhoto($userId, $contextRevision, $assignmentId, $label, $bytes, $mediaType,
            FlashFieldVisit::position($latitude, $longitude, $accuracy), $capturedAt);
    }
}
