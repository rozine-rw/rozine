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
 * accepted by, and their deadlines. Alongside it, how many partners covering the Business's district
 * can take it now, why the rest can't (grouped by reason, so it reads the same with 10,000 partners),
 * and a short list matching a search or one reason; partners declare their own independence (BRS
 * v4.1 AUD-R01, Erastus 4 Dec 2026). It is
 * overdue exactly when Admin Exceptions lists it: a Flash audit past its 24-hour clock with no sealed report.
 * An overdue audit, or one waiting on Audit Operations, may be withdrawn (#489): that ends this audit
 * only, so unlike close the Business can be audited again.
 *
 * @phpstan-import-type Declaration from AuditAssignmentStore
 *
 * @phpstan-type Engagement array{id: string, revision: int, kind: string, purpose: string, status: string, complete_by: string|null, requested_at: string, offered_at: string|null, accept_by: string|null, accepted_at: string|null, partner: string|null, partner_id: string|null, tried: int, overdue: bool, attempt: int|null, operations_reason: string|null, allowed_actions: list<string>}
 * @phpstan-type NearbyPartner array{party_id: string, name: string, declared: bool, blockers: list<string>}
 * @phpstan-type PartnerSummary array{total: int, can_take: int, cannot_take: int, reasons: list<array{code: string, count: int}>, items: list<NearbyPartner>, matched: int, search: string, reason: string|null}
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

    /**
     * The declaration of the partner the audit is offered to or accepted by, with every version and
     * compliance's rulings, so staff see it on the audit (Erastus, 4 Dec 2026).
     *
     * @param  Engagement|null  $engagement
     * @return Declaration|null
     */
    public function declaration(?array $engagement, string $businessId): ?array
    {
        return ($engagement['partner_id'] ?? null) === null ? null : ($this->store->declarations($engagement['partner_id'], $businessId)[0] ?? null);
    }

    /** How many partners the summary lists at once. */
    public const int PARTNER_LIMIT = 20;

    /**
     * The district's partners as counts and grouped reasons, with up to twenty of them listed: those
     * matching the search or blocked for the chosen reason, or else those who can take it now.
     *
     * @return PartnerSummary
     */
    public function partners(int $actorId, string $businessId, string $search = '', ?string $reason = null): array
    {
        $partners = $this->store->nearbyPartners($actorId, $businessId);
        $counts = [];
        foreach ($partners as $partner) {
            foreach ($partner['blockers'] as $blocker) {
                $counts[$blocker] = ($counts[$blocker] ?? 0) + 1;
            }
        }
        // The most common reason first; ties read in a fixed order.
        uksort($counts, fn (string $left, string $right): int => $counts[$right] <=> $counts[$left] ?: strcmp($left, $right));
        $needle = mb_strtolower(trim($search));
        $matches = array_values(array_filter($partners, fn (array $partner): bool => $needle === '' && $reason === null
            ? $partner['blockers'] === []
            : ($needle === '' || str_contains(mb_strtolower($partner['name']), $needle)) && ($reason === null || in_array($reason, $partner['blockers'], true))));
        $available = count(array_filter($partners, fn (array $partner): bool => $partner['blockers'] === []));

        return ['total' => count($partners), 'can_take' => $available, 'cannot_take' => count($partners) - $available,
            'reasons' => array_map(fn (string $code, int $count): array => ['code' => $code, 'count' => $count], array_keys($counts), array_values($counts)),
            'items' => array_slice($matches, 0, self::PARTNER_LIMIT), 'matched' => count($matches), 'search' => trim($search), 'reason' => $needle === '' ? $reason : null];
    }
}
