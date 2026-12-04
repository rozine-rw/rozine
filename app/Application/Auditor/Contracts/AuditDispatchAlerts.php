<?php

declare(strict_types=1);

namespace App\Application\Auditor\Contracts;

/**
 * Tells the staff who manage audit assignments, by email, the moment an audit needs them (Erastus,
 * 3 Dec 2026: admin must be notified immediately): dispatch found no Audit Partner who can take it,
 * a Flash audit passed its 24-hour clock without a sealed report (BRS v4.1 AUD-R07), or a Flash
 * audit's on-site visit moved on a step. The overdue and blocked
 * audits are listed in Admin Exceptions. A failed delivery never stops the audit flow.
 */
interface AuditDispatchAlerts
{
    public function needsPartner(string $assignmentId, string $businessId, string $business, string $kind, ?string $dueAt): void;

    public function flashOverdue(string $assignmentId, string $businessId, string $business, ?string $partner, string $dueAt): void;

    /**
     * A step of a Flash audit's on-site visit (Erastus, 4 Dec 2026: admin is told at each step):
     * `checked_in`, `fieldwork`, `findings`, `sealed` or `no_access`. A fail, or a business the
     * partner could not get into, is worded as a red flag.
     */
    public function flashVisit(string $assignmentId, string $businessId, string $business, string $partner, string $event, ?string $outcome, string $detail): void;
}
