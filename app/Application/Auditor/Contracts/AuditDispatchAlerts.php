<?php

declare(strict_types=1);

namespace App\Application\Auditor\Contracts;

/**
 * Tells the staff who manage audit assignments, by email, the moment an audit needs them (Erastus,
 * 3 Dec 2026: admin must be notified immediately): dispatch found no Audit Partner who can take it,
 * or a Flash audit passed its 24-hour clock without a sealed report (BRS v4.1 AUD-R07). The same
 * audits are listed in Admin Exceptions. A failed delivery never stops the audit flow.
 */
interface AuditDispatchAlerts
{
    public function needsPartner(string $assignmentId, string $businessId, string $business, string $kind, ?string $dueAt): void;

    public function flashOverdue(string $assignmentId, string $businessId, string $business, ?string $partner, string $dueAt): void;
}
