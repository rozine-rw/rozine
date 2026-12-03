<?php

declare(strict_types=1);

namespace App\Application\Identity\Contracts;

/**
 * Tells staff who handle complaints (`complaints.answer`) when a complaint needs them (BRS v4.1
 * CMP-R03): it passed its 4-hour acknowledgement or 48-hour resolution clock, or someone escalated
 * it. A failed delivery to one person is reported and never stops the others.
 *
 * @phpstan-import-type Overdue from Complaints
 */
interface ComplaintAlerts
{
    /** @param  Overdue  $complaint */
    public function breached(array $complaint): void;

    /** @param  'compliance_officer'|'board'  $level */
    public function escalated(string $complaintId, string $reference, string $level, int $staffId): void;
}
