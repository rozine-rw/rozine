<?php

declare(strict_types=1);

namespace App\Application\Operations\Contracts;

use DateTimeInterface;

/**
 * Every Flash Audit still unfinished past its 24-hour clock, for the Admin Exceptions (BRS AUD-R07:
 * an unfinished Flash Audit at 24 hours raises an alert). Reads only and never locks; the caller
 * checks the staff permission.
 *
 * An audit is unfinished while its assignment is offered, accepted or with Audit Operations and no
 * report for it is sealed. Each one names the business, the partner it sits with (null when none
 * has accepted it) and when its clock ran out.
 *
 * @phpstan-type Overdue array{
 *     id: string, business_id: string, business: string, partner: string|null, status: 'offered'|'accepted'|'operations', due_at: string
 * }
 */
interface OverdueAudits
{
    /**
     * The Flash Audits whose clock ran out before the given instant, longest overdue first.
     *
     * @return list<Overdue>
     */
    public function flashOverdue(DateTimeInterface $at): array;

    /**
     * The audits waiting on Audit Operations because dispatch found no partner, that are not yet
     * overdue, oldest first (Erastus, 3 Dec 2026: admin must see them at once). Their due_at is the
     * Flash deadline, or when they were requested for a monthly audit.
     *
     * @return list<Overdue>
     */
    public function waitingForPartner(DateTimeInterface $at): array;

    /** Whether this assignment is one of those Flash Audits at the given instant. */
    public function isFlashOverdue(string $assignmentId, DateTimeInterface $at): bool;

    /**
     * Records that this Flash Audit's overdue alert went out, the one write here. True only the
     * first time for an audit, so the alert is raised once even across deploys and restarts.
     */
    public function claimFlashOverdueAlert(string $assignmentId, DateTimeInterface $at): bool;
}
