<?php

declare(strict_types=1);

namespace App\Application\Auditor;

use App\Application\Auditor\Contracts\FlashAuditVisitStore;

/** @phpstan-import-type Visit from FlashAuditVisitStore */
final class RecordFlashAuditVisitStep
{
    public function __construct(private FlashAuditVisitStore $store) {}

    /**
     * @param  array<string, mixed>  $input
     * @return Visit
     */
    public function handle(int $userId, int $contextRevision, string $assignmentId, int $expectedRevision, string $action, array $input): array
    {
        return $this->store->act($userId, $contextRevision, $assignmentId, $expectedRevision, $action, $input);
    }
}
