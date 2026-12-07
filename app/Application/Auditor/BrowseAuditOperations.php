<?php

declare(strict_types=1);

namespace App\Application\Auditor;

use App\Application\Auditor\Contracts\AuditReportRegisterStore;
use App\Application\Identity\AuthorizeStaffPermission;

/**
 * The Admin console's Audit operations board (Erastus, 3 Dec 2026): every audit still in play in one
 * place, from the ones no partner has accepted yet to the reports a Business has still to co-sign,
 * so staff can see what needs them without opening Businesses one by one. It reads the same register
 * as Reports oversight (`audit.reports.view`) plus the audits waiting for a partner; every decision
 * stays on the Business's own page.
 *
 * @phpstan-import-type RegisterRow from AuditReportRegisterStore
 * @phpstan-import-type WaitingRow from AuditReportRegisterStore
 */
final class BrowseAuditOperations
{
    public function __construct(private AuditReportRegisterStore $store, private AuthorizeStaffPermission $staff) {}

    /** @return array{waiting: list<WaitingRow>, register: list<RegisterRow>} */
    public function handle(int $actorId): array
    {
        $this->staff->check($actorId, 'audit.reports.view');
        $now = now()->toDateTimeImmutable();

        return ['waiting' => $this->store->waiting($now), 'register' => $this->store->register($now)];
    }
}
