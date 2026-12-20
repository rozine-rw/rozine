<?php

declare(strict_types=1);

namespace App\Application\Auditor\Contracts;

use Closure;
use DateTimeImmutable;

/**
 * @phpstan-import-type State from \App\Domain\Auditor\AuditEngagementState
 * @phpstan-import-type Acceptance from \App\Domain\Auditor\AuditEngagementDocuments
 *
 * @phpstan-type Answers array{financial_interest: bool, role_tie: bool, family_or_business: bool, other: bool}
 * @phpstan-type Independence array{step: 'declare'|'confirm', answers: Answers|null, declared_at: string|null, changed?: bool}
 * @phpstan-type Declaration array{business_id: string, business: string, revision: int, current: bool, answers: Answers, conflict: bool, blocked: bool, flagged: bool, versions: list<array{revision: int, kind: string, source: string, answers: Answers, note: string, at: string, by: string}>, rulings: list<array{kind: string, reason: string, at: string, by: string}>}
 * @phpstan-type View array{id: string, business_id: string, revision: int, kind: string, status: string, offered_at: string|null, accept_by: string|null, complete_by: string|null, visit_by: string|null, allowed_actions: list<string>, period: string|null, purpose: string, independence?: Independence|null}
 * @phpstan-type ConflictReceipt array{conflict_id: string, kind: string, declared_at: string, note: string, blocking: true, status: 'reassignment_pending'|'reassigned'|'closed'}
 * @phpstan-type OwnConflict array{assignment_id: string, business_id: string, conflict: ConflictReceipt}
 * @phpstan-type ConflictPage array{data: list<OwnConflict>, next_cursor: string|null}
 * @phpstan-type Work array{assignment: View, business: array{name: string, industry: string, district: string}, report?: array{id: string, status: string, publication_status: string|null, due_at?: string|null, variance_pct?: string|null, proofs?: int}|null}
 * @phpstan-type WorkIdentifiers array{party_id: string, ids: list<string>, next_cursor: string|null}
 * @phpstan-type OperationsCase array{audit_reviews: list<array{report_id: string, status: string, due_at?: string|null, publication_available?: bool, unavailable_reason?: string|null}>, id: string, business_id: string, revision: int, kind: string, status: string, original_dispatch_at: string, complete_by: string|null, attempt: int, operations_reason: string|null, closed_at: string|null, allowed_actions: list<string>}
 * @phpstan-type OfferOutcome array{outcome: 'open'|'accepted'|'declined'|'expired'|'withdrawn', type: 'flash'|'routine'|'statement_review', held: bool}
 * @phpstan-type Assignment array{id: string, business_id: string, revision: int, state: State}
 * @phpstan-type AcceptedAssignment array{id: string, business_id: string, party_id: string, revision: int, kind: string, original_dispatch_at?: string, period?: string, business_revision: int, mandate_version: int, mandate_sha256: string, engagement: Acceptance, independence: array{id: string, revision: int, checked_at: string, evidence_reference: string, sha256: string}|null, accreditation: array{profile_revision: int, status: string, licence: string|null, expires_on: string|null, checked_at: string|null}}
 */
interface AuditAssignmentStore
{
    /** @return array<string, mixed> */
    public function request(int $actorId, string $businessId, string $kind, string $reason, string $requestId): array;

    /**
     * Staff request a factual statement review (#396): a routine engagement whose purpose is to produce a
     * current statement verification, with no report and no application. Under the Business lock it
     * resumes an open review, refuses while any other engagement is open, and runs $applicable inside a
     * new effect so the caller can compare the reviewed bindings and readiness.
     *
     * @param  array<string, mixed>  $binding  The reviewed inputs, fingerprinted with the reason.
     * @param  Closure(array{id: string, revision: int, mandate_version: int}): void  $applicable
     * @return array<string, mixed>
     */
    public function requestStatementReview(int $actorId, string $businessId, string $reason, string $requestId, array $binding, Closure $applicable): array;

    /**
     * Trusted callers only: requests the statement review on the Business's behalf once its representative
     * has saved statement figures that no Audit Partner has verified (Erastus, 5 Dec 2026), so staff need
     * not press the button. It returns the new assignment, or null when an engagement is still open, the
     * last one was closed, $applicable says no review is due (null), or a statement review was already
     * requested since the figures were saved at the time $applicable returns. $applicable runs under the
     * Business lock.
     *
     * @param  Closure(array{id: string, revision: int, mandate_version: int}): ?DateTimeImmutable  $applicable
     */
    public function requestStatementReviewAutomatically(string $businessId, Closure $applicable): ?string;

    /**
     * The acting staff member's retained statement review request receipt, bound to the Business it targeted.
     *
     * @return array<string, mixed>
     */
    public function findStatementReviewOperation(int $actorId, string $businessId, string $requestId): array;

    /**
     * Accept, decline or declare a conflict on an offer. Accepting carries the partner's independence
     * (Erastus, 4 Dec 2026): `answers` (and an optional `note`) the first time at the Business or after
     * its mandate changed, otherwise `confirmed: true` that nothing has changed.
     *
     * @param  array<string, mixed>|null  $independence
     * @return array<string, mixed>
     */
    public function respond(int $userId, int $contextRevision, string $assignmentId, int $expectedRevision, string $decision, ?string $conflictKind, string $reason, string $requestId, ?string $reasonCode = null, ?array $independence = null): array;

    /**
     * The partner changes their declaration at a Business they declared for, at any time. A conflict
     * on a job they hold there is refused here: they declare it on the job, which hands it on.
     *
     * @param  array<string, mixed>  $answers
     * @return array<string, mixed>
     */
    public function declareIndependence(int $userId, int $contextRevision, string $businessId, int $expectedRevision, array $answers, string $note, string $requestId): array;

    /**
     * Compliance blocks a partner at a Business, lifts the block, or flags their declaration there as
     * false, with a reason (`audit.partners.verify`).
     *
     * @return array<string, mixed>
     */
    public function rule(int $actorId, string $businessId, string $partyId, string $kind, string $reason, string $requestId): array;

    /**
     * A partner's declarations and compliance's rulings, newest first, with every version. Callers
     * authorize the reader.
     *
     * @return list<Declaration>
     */
    public function declarations(string $partyId, ?string $businessId = null, int $limit = 50): array;

    /** @return View */
    public function get(int $userId, int $contextRevision, string $assignmentId): array;

    /**
     * How each offer the user's Party was sent has turned out, for the notices that announced them
     * (#587): still open, accepted, declined (or stepped away from by a conflict), expired, or
     * withdrawn or given to someone else. It also gives the job's real type, a statement review
     * included, and whether the Party still holds the job, so a notice can open it. Assignments the
     * Party was never offered are left out.
     *
     * @param  list<string>  $assignmentIds
     * @return array<string, OfferOutcome>
     */
    public function offerOutcomes(int $userId, array $assignmentIds): array;

    /** @return OwnConflict */
    public function ownConflict(int $userId, int $contextRevision, string $assignmentId): array;

    /** @return ConflictPage */
    public function ownConflicts(int $userId, int $contextRevision, ?string $before, int $limit): array;

    /** @return WorkIdentifiers */
    public function workIdentifiers(int $userId, int $contextRevision, ?string $before, int $limit): array;

    /**
     * Holds current offered/accepted assignment authority through a minimal case-summary read.
     * Original evidence still requires withAccepted. `$completed` also admits the partner's own
     * completed engagement, for reading a report it sealed after the next audit opened.
     *
     * @template TResult
     *
     * @param  Closure(Work): TResult  $operation
     * @return TResult
     */
    public function withCurrent(int $userId, int $contextRevision, string $assignmentId, Closure $operation, bool $completed = false): mixed;

    /**
     * Hold current accepted-assignment authority through the protected operation.
     *
     * @template TResult
     *
     * @param  Closure(AcceptedAssignment): TResult  $operation
     * @return TResult
     */
    public function withAccepted(int $userId, int $contextRevision, string $assignmentId, Closure $operation): mixed;

    /**
     * Read-only authority over the partner's own accepted or completed assignment. A completed
     * assignment is held at the revision it was accepted under, so the reports bound to it still
     * resolve. Commands keep withAccepted.
     *
     * @template TResult
     *
     * @param  Closure(AcceptedAssignment): TResult  $operation
     * @return TResult
     */
    public function withAssigned(int $userId, int $contextRevision, string $assignmentId, Closure $operation): mixed;

    /**
     * Source validity only; does not grant access. The caller holds current Business authority.
     *
     * @param  AcceptedAssignment  $assignment
     */
    public function retainsVerification(array $assignment): bool;

    /**
     * Holds professional standing through the effect. The caller already holds the Business
     * and the globally ordered required/source-author Party locks; this grants no access alone.
     *
     * @template TResult
     *
     * @param  AcceptedAssignment  $assignment
     * @param  Closure(bool): TResult  $operation
     * @return TResult
     */
    public function withVerificationValidity(array $assignment, Closure $operation): mixed;

    /** @template TResult
     * @param  AcceptedAssignment  $assignment
     * @param  Closure(bool): TResult  $operation
     * @return TResult
     */
    public function withPublicationAuthority(array $assignment, Closure $operation): mixed;

    /** @return array<string, mixed> */
    public function findOperation(int $userId, int $contextRevision, string $command, string $requestId): array;

    /** Trusted scheduler only; no participant identity or supplied eligibility facts. */
    public function advanceDue(int $limit): int;

    /**
     * Trusted scheduler only: dispatches the Business's routine audit once per Kigali month and returns
     * the new assignment, or null when an engagement is still open, closed or already dispatched this month.
     * A named `$period` (`YYYY-MM`) audits that month instead, beside this month's own dispatch; only the
     * staging demo names one.
     */
    public function requestMonthly(string $businessId, ?string $period = null): ?string;

    /**
     * Trusted scheduler only: dispatches an unannounced Flash audit to the Business and returns the new
     * assignment, or null when an engagement is still open or was closed.
     */
    public function requestFlash(string $businessId): ?string;

    /**
     * Trusted servicing only: dispatches the late visit for an instalment at day 7 of arrears (BRS v3
     * AUD-R08) and returns the new assignment, or null when an engagement is still open or was closed,
     * or this instalment already had its visit.
     */
    public function requestArrears(string $businessId, string $instalmentId): ?string;

    /** @return array<string, mixed> */
    public function advance(int $actorId, string $assignmentId, int $expectedRevision, string $requestId): array;

    /** @return OperationsCase */
    public function operationsCase(int $actorId, string $assignmentId): array;

    /**
     * The newest engagement on a Business that is still open, as raw metadata for readiness projections
     * and for staff following it: when it was requested, offered and accepted, the partner it is with
     * (offered or accepted), their acceptance deadline and how many partners it has been offered to.
     *
     * @return array{id: string, revision: int, kind: string, purpose: string, status: string, complete_by: string|null, requested_at: string, offered_at: string|null, accept_by: string|null, accepted_at: string|null, partner: string|null, partner_id: string|null, tried: int}|null
     */
    public function openEngagement(string $businessId): ?array;

    /** Why the engagement exists: 'monthly' for report engagements, 'statement_review' for a factual review. */
    public function purpose(string $assignmentId): string;

    /**
     * New verification work needs an accepted engagement; a completed one only replays its receipts.
     * The caller holds the assignment lock.
     */
    public function requireAccepted(string $assignmentId): void;

    /**
     * Completes a statement review in the same transaction as the verification that finished it,
     * reusing the locks the verifying command holds. Returns false for any other engagement, or when
     * the verification is not this partner's current one.
     *
     * @param  AcceptedAssignment  $assignment
     */
    public function completeStatementReview(array $assignment, string $verificationId, int $userId): bool;

    /**
     * Completes an accepted Flash engagement once its on-site visit is sealed, so the Business can be
     * audited again. Runs inside the visit's seal, under the locks it already holds.
     *
     * @param  AcceptedAssignment  $assignment
     */
    public function completeFlashVisit(array $assignment, string $visitId, int $userId): bool;

    /** Whether Audit Operations closed the Business's last audit, so no new one can be requested for it. */
    public function lastClosed(string $businessId): bool;

    /**
     * Whether the accepted engagement's work is done (its newest report sealed and published, no
     * amendment open). It is marked completed only when the next request reconciles it.
     */
    public function workPublished(string $assignmentId): bool;

    /**
     * Why audit dispatch would find no partner for the assignment now, for staff who manage
     * assignments: the Business has no registered district, no partner accepts audits in its
     * district, or the partners there cannot take it (availability, capacity, weekly limit,
     * engagement terms, a declared conflict or already tried). Null when a partner can take it.
     *
     * @return 'AUDIT_DISTRICT_MISSING'|'AUDIT_NO_PARTNER_IN_DISTRICT'|'AUDIT_NO_ELIGIBLE_PARTNER'|'AUDIT_ALL_ELIGIBLE_OFFERED'|null
     */
    public function dispatchBlocker(int $actorId, string $assignmentId): ?string;

    /**
     * The Audit Partners who accept audits in the Business's district, whether each has declared
     * their independence from it, and why dispatch would pass each over now (empty when they can).
     *
     * @return list<array{party_id: string, name: string, declared: bool, blockers: list<string>}>
     */
    public function nearbyPartners(int $actorId, string $businessId): array;

    /** @return array<string, mixed> */
    public function resolve(int $actorId, string $assignmentId, int $expectedRevision, string $decision, string $reason, string $requestId): array;

    /** @return array<string, mixed> */
    public function findResolutionOperation(int $actorId, string $command, string $requestId): array;
}
