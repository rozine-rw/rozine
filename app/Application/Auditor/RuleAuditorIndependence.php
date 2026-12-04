<?php

declare(strict_types=1);

namespace App\Application\Auditor;

use App\Application\Auditor\Contracts\AuditAssignmentStore;

/**
 * Compliance's veto over a partner's own declaration (Erastus, 4 Dec 2026): block them from a
 * Business's audits, lift the block, or flag their declaration there as false, with a reason.
 */
final class RuleAuditorIndependence
{
    public function __construct(private AuditAssignmentStore $store) {}

    /** @return array<string, mixed> */
    public function handle(int $actorId, string $businessId, string $partyId, string $kind, string $reason, string $requestId): array
    {
        return $this->store->rule($actorId, $businessId, $partyId, $kind, $reason, $requestId);
    }
}
