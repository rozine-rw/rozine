<?php

declare(strict_types=1);

namespace App\Application\Business;

use App\Application\Business\Contracts\BusinessApplicationStore;
use App\Domain\Operations\CommandRejection;

/** @phpstan-import-type AuditApplication from BusinessApplicationStore */
final class GetAuditApplication
{
    public function __construct(private BusinessApplicationStore $store) {}

    /** @return AuditApplication */
    public function handle(int $userId, int $contextRevision, string $assignmentId, ?string $applicationId = null, bool $completed = false): array
    {
        return $this->store->audit($userId, $contextRevision, $assignmentId, $applicationId, $completed);
    }

    /**
     * The job's file, or the completed job's file once it is closed, so a sealed on-site visit stays the partner's to open.
     *
     * @return AuditApplication
     */
    public function openOrCompleted(int $userId, int $contextRevision, string $assignmentId): array
    {
        try {
            return $this->handle($userId, $contextRevision, $assignmentId);
        } catch (CommandRejection $rejection) {
            if ($rejection->reason !== 'ASSIGNMENT_NOT_FOUND') {
                throw $rejection;
            }

            return $this->handle($userId, $contextRevision, $assignmentId, completed: true);
        }
    }
}
