<?php

declare(strict_types=1);

namespace App\Application\Auditor\Contracts;

/**
 * @phpstan-type AuditActivityEntry array{
 *     id: string, at: string, actor: string, subject: string|null, reason: string|null,
 *     command: 'audit.request'|'audit.accept'|'statement.figures_saved'|'visit.check_in'|'visit.fieldwork'|'visit.findings'|'visit.seal'|'visit.red_flag'
 * }
 */
interface BusinessAuditActivity
{
    /**
     * The Business's audit work as staff read it on its activity rail (#924): each audit requested and
     * accepted (with why it was requested), each set of statement figures saved, and each step of an on-site Flash visit, a failed or inaccessible one as a red flag.
     * Instants are UTC ISO 8601 so entries sort as text beside the Business's other history.
     *
     * @return list<AuditActivityEntry>
     */
    public function forBusiness(string $businessId): array;
}
