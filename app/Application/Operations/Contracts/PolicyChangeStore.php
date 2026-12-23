<?php

declare(strict_types=1);

namespace App\Application\Operations\Contracts;

/**
 * Proposed policy changes and the founders' decisions on them. Proposing needs `policies.change`;
 * deciding needs `policies.approve`, once per founder per change. Both are journalled commands with a
 * written reason, and a refusal comes back as a rejected result. A proposal from someone who may also
 * decide counts as their approval.
 *
 * @phpstan-type Decision array{by: string, decision: 'approve'|'reject', reason: string, at: string}
 * @phpstan-type Change array{id: string, key: string, from_value: int, to_value: int, status: string, reason: string,
 *     proposed_by: string, proposed_at: string, decided_at: string|null, decisions: list<Decision>, viewer_decided: bool}
 * @phpstan-type Setting array{key: string, tab: string, unit: string, value: int, min: int, max: int, step: int, options: list<string>|null, zero: string|null, revision: int, updated_at: string, impact: int|null, pending: Change|null}
 * @phpstan-type Board array{settings: list<Setting>, history: list<Change>, approvals_needed: int, can_propose: bool, can_approve: bool}
 * @phpstan-type Notice array{id: int, user_id: int, kind: 'waiting'|'decided', key: string, from_value: int, to_value: int, by: string,
 *     decision: 'approve'|'reject', outcome: string, reason: string}
 */
interface PolicyChangeStore
{
    /** @return Board */
    public function board(int $actorId): array;

    /**
     * The founders who already decided this change, by user id.
     *
     * @return list<int>
     */
    public function decided(string $changeId): array;

    /** @return array<string, mixed> */
    public function propose(int $actorId, string $key, string $value, string $reason, string $requestId): array;

    /** @return array<string, mixed> */
    public function decide(int $actorId, string $changeId, string $decision, string $reason, string $requestId): array;

    /** How many waiting changes the staff member has still to decide, or null when they may not decide. */
    public function awaiting(int $actorId): ?int;

    /**
     * Records that each approver who has not decided a waiting change is owed one e-mail about it.
     * A decision records, as it is made, the e-mails it owes the proposer and the other founders.
     *
     * @param  list<int>  $approverIds
     */
    public function recordNotices(array $approverIds): void;

    /**
     * Every e-mail owed and not yet sent, oldest first: a waiting notice only while its founder still
     * has to decide. `by` names the proposer of a waiting change, or the founder who decided.
     *
     * @return list<Notice>
     */
    public function unsentNotices(): array;

    /** Marks an owed e-mail sent, once the mail has gone out, so it is never sent again. */
    public function markNoticeSent(int $noticeId): void;
}
