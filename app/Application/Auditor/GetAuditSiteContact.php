<?php

declare(strict_types=1);

namespace App\Application\Auditor;

use App\Application\Business\Contracts\BusinessContacts;

/**
 * Where the business is and how to reach it, for the Audit Partner who accepted its audit: the
 * registered address (province, district, sector, cell and street) and the business's own phone and
 * e-mail. An offer shows none of it; the partner sees it only once the work is theirs.
 */
final class GetAuditSiteContact
{
    public function __construct(private WithAcceptedAuditAssignment $assignments, private BusinessContacts $contacts) {}

    /** @return array{province: string, district: string, sector: string, cell: string, street: string, phone: string, email: string}|null */
    public function handle(int $userId, int $contextRevision, string $assignmentId): ?array
    {
        $contact = $this->assignments->read($userId, $contextRevision, $assignmentId, fn (array $assignment): ?array => $this->contacts->current($assignment['business_id']));
        if ($contact === null) {
            return null;
        }
        $field = fn (string $key): string => is_string($contact[$key] ?? null) ? $contact[$key] : '';

        return ['province' => $field('province'), 'district' => $field('district'), 'sector' => $field('sector'), 'cell' => $field('cell'),
            'street' => $field('street'), 'phone' => $field('phone'), 'email' => $field('email')];
    }
}
