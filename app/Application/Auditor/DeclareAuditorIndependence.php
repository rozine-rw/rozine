<?php

declare(strict_types=1);

namespace App\Application\Auditor;

use App\Application\Auditor\Contracts\AuditAssignmentStore;
use App\Domain\Operations\CommandRejection;

/**
 * An Audit Partner changes their independence declaration at a Business at any time, for example
 * when a relative starts working there (Erastus, 4 Dec 2026). Every version is kept.
 */
final class DeclareAuditorIndependence
{
    public function __construct(private AuditAssignmentStore $store) {}

    /**
     * A refusal comes back as a rejected result, so the screen can word it.
     *
     * @param  array<string, mixed>  $answers
     * @return array<string, mixed>
     */
    public function handle(int $userId, int $contextRevision, string $businessId, int $expectedRevision, array $answers, string $note, string $requestId): array
    {
        try {
            return $this->store->declareIndependence($userId, $contextRevision, $businessId, $expectedRevision, $answers, $note, $requestId);
        } catch (CommandRejection $rejection) {
            return ['status' => 'rejected', 'code' => $rejection->reason];
        }
    }
}
