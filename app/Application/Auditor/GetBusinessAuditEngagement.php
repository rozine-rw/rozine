<?php

declare(strict_types=1);

namespace App\Application\Auditor;

use App\Application\Auditor\Contracts\AuditAssignmentStore;
use App\Application\Operations\Contracts\OverdueAudits;

/**
 * The audit still open on a Business as staff who manage assignments see it in its 360. An accepted
 * audit whose report is published counts as done, since the next request completes it. While one
 * waits on Audit Operations it carries the dispatch attempts used, whether a partner can take it now
 * or why not (no district, no partner accepting the district, or none of them able to) and the
 * Operations actions still allowed; once it can no longer be redispatched (attempts used up or the
 * Flash deadline passed) it says so. It also says when it was requested, who it is offered to or
 * accepted by, and their deadlines. Alongside it, the partners covering the Business's district and
 * why dispatch would pass each over now; a staff independence review is optional (BRS v4.1 AUD-R01:
 * the partner declares their conflicts). It is
 * overdue exactly when Admin Exceptions lists it: a Flash audit past its 24-hour clock with no sealed report.
 * An overdue audit, or one waiting on Audit Operations, may be withdrawn (#489): that ends this audit
 * only, so unlike close the Business can be audited again.
 *
 * @phpstan-type Engagement array{id: string, revision: int, kind: string, purpose: string, status: string, complete_by: string|null, requested_at: string, offered_at: string|null, accept_by: string|null, accepted_at: string|null, partner: string|null, tried: int, overdue: bool, attempt: int|null, operations_reason: string|null, allowed_actions: list<string>}
 * @phpstan-type NearbyPartner array{party_id: string, name: string, revision: int, reviewed: bool, blockers: list<string>}
 */
final class GetBusinessAuditEngagement
{
    public function __construct(private AuditAssignmentStore $store, private OverdueAudits $overdue) {}

    /** @return Engagement|null */
    public function handle(int $actorId, string $businessId): ?array
    {
        $open = $this->store->openEngagement($businessId);
        if ($open === null || ($open['status'] === 'accepted' && $this->store->workPublished($open['id']))) {
            return null;
        }
        $open = [...$open, 'overdue' => $this->overdue->isFlashOverdue($open['id'], now())];
        if ($open['status'] !== 'operations') {
            return [...$open, 'attempt' => null, 'operations_reason' => null, 'allowed_actions' => $open['overdue'] ? ['audit.assignment.withdraw'] : []];
        }
        $case = $this->store->operationsCase($actorId, $open['id']);

        $exhausted = ! in_array('audit.assignment.redispatch', $case['allowed_actions'], true);

        return [...$open, 'revision' => $case['revision'], 'attempt' => $case['attempt'],
            'operations_reason' => $exhausted ? 'AUDIT_DISPATCH_EXHAUSTED' : $this->store->dispatchBlocker($actorId, $open['id']) ?? 'AUDIT_PARTNER_AVAILABLE',
            'allowed_actions' => [...$case['allowed_actions'], 'audit.assignment.withdraw']];
    }

    /** Whether Audit Operations closed the Business's last audit, so a Flash audit can't be requested for it. */
    public function closed(string $businessId): bool
    {
        return $this->store->lastClosed($businessId);
    }

    /** @return list<NearbyPartner> */
    public function partners(int $actorId, string $businessId): array
    {
        return $this->store->nearbyPartners($actorId, $businessId);
    }
}
