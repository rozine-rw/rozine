<?php

declare(strict_types=1);

namespace App\Application\Auditor;

use App\Application\Auditor\Contracts\AuditAssignmentStore;
use App\Application\Identity\AuthorizeActiveRole;
use App\Application\Identity\AuthorizeStaffPermission;

/**
 * Independence declarations, every version with compliance's rulings: a partner reads their own
 * from their profile, and staff who verify partners read one partner's on their 360.
 *
 * @phpstan-import-type Declaration from AuditAssignmentStore
 */
final class ListAuditorDeclarations
{
    public function __construct(private AuditAssignmentStore $store, private AuthorizeActiveRole $roles, private AuthorizeStaffPermission $staff) {}

    /** @return list<Declaration> */
    public function own(int $userId, int $contextRevision): array
    {
        /** @var array{id: string} $party */
        $party = $this->roles->context($userId, 'auditor', $contextRevision)['party'];

        return $this->store->declarations($party['id']);
    }

    /** @return list<Declaration> */
    public function partner(int $actorId, string $partyId): array
    {
        $this->staff->check($actorId, 'audit.partners.verify');

        return $this->store->declarations($partyId);
    }
}
