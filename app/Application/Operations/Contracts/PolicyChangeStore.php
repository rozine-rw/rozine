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
 * @phpstan-type Waiting array{user_id: int, change_id: string, key: string, from_value: int, to_value: int, reason: string, proposed_by: string}
 */
interface PolicyChangeStore
{
    /** @return Board */
    public function board(int $actorId): array;

    /** @return array<string, mixed> */
    public function propose(int $actorId, string $key, string $value, string $reason, string $requestId): array;

    /** @return array<string, mixed> */
    public function decide(int $actorId, string $changeId, string $decision, string $reason, string $requestId): array;

    /** How many waiting changes the staff member has still to decide, or null when they may not decide. */
    public function awaiting(int $actorId): ?int;

    /**
     * Records a notice for each approver who has not decided a waiting change and was not told about
     * it yet, and returns those notices; an approver is told about each change once.
     *
     * @param  list<int>  $approverIds
     * @return list<Waiting>
     */
    public function recordNotices(array $approverIds): array;
}
