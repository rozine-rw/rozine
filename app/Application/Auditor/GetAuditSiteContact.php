<?php

declare(strict_types=1);

namespace App\Application\Auditor;

use App\Application\Business\Contracts\BusinessContacts;

/**
 * Where the business is and how to reach it, for the Audit Partner who accepted its audit: the
 * registered address (province, district, sector, cell and street) and the business's own phone and
 * e-mail, or for a business registered before contacts were captured its district and representative's
 * e-mail. An offer shows none of it; the partner sees it only once the work is theirs.
 */
final class GetAuditSiteContact
{
    public function __construct(private WithAcceptedAuditAssignment $assignments, private BusinessContacts $contacts) {}

    /** @return array{province: string, district: string, sector: string, cell: string, street: string, phone: string, email: string, complete: bool}|null */
    public function handle(int $userId, int $contextRevision, string $assignmentId): ?array
    {
        return $this->assignments->read($userId, $contextRevision, $assignmentId, fn (array $assignment): ?array => $this->contacts->onFile($assignment['business_id']));
    }
}
