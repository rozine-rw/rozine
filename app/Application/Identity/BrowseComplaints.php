<?php

declare(strict_types=1);

namespace App\Application\Identity;

use App\Application\Identity\Contracts\Complaints;
use App\Domain\Identity\Complaint;
use Carbon\CarbonImmutable;

/**
 * Every complaint with its conversation and escalations, for staff holding `complaints.answer`
 * (BRS v4.1 CMP-R03: the Compliance Officer, then the board): unresolved first, newest first. Each says which clock it is past, if
 * any: not acknowledged by its 4-hour mark, or not resolved by its 48-hour mark, and the levels it may
 * still be escalated to, in order.
 *
 * @phpstan-type Listed array{
 *     id: string, reference: string, status: 'awaiting'|'answered'|'resolved', opened_at: string, acknowledge_by: string, resolve_by: string,
 *     acknowledged_at: string|null, messages: list<array{id: string, author: 'customer'|'staff', body: string, resolves: bool, at: string}>,
 *     party_id: string, role: 'investor'|'business', customer: string,
 *     escalations: list<array{level: 'compliance_officer'|'board', reason: string, actor: string, at: string}>, late: 'acknowledge'|'resolve'|null,
 *     escalate_to: list<'compliance_officer'|'board'>
 * }
 */
final readonly class BrowseComplaints
{
    public function __construct(private Complaints $complaints, private AuthorizeStaffPermission $staff) {}

    /** @return list<Listed> */
    public function handle(int $actorId): array
    {
        $this->staff->check($actorId, 'complaints.answer');
        $now = CarbonImmutable::now('UTC');

        return array_map(fn (array $thread): array => [...$thread, 'late' => match (true) {
            $thread['acknowledged_at'] === null && $thread['status'] !== 'resolved' && CarbonImmutable::parse($thread['acknowledge_by'])->lessThanOrEqualTo($now) => 'acknowledge',
            $thread['status'] !== 'resolved' && CarbonImmutable::parse($thread['resolve_by'])->lessThanOrEqualTo($now) => 'resolve',
            default => null,
        }, 'escalate_to' => $thread['status'] === 'resolved' ? [] : array_slice(Complaint::ESCALATION_LEVELS,
            max([-1, ...array_map(fn (array $escalation): int => (int) array_search($escalation['level'], Complaint::ESCALATION_LEVELS, true), $thread['escalations'])]) + 1)],
            $this->complaints->all());
    }
}
