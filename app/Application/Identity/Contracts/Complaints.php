<?php

declare(strict_types=1);

namespace App\Application\Identity\Contracts;

use DateTimeImmutable;

/**
 * Complaints (BRS v4.1 CMP-R03). An Investor, or a person acting for a Business, opens one in-app
 * and may add to it until it is resolved; staff holding `complaints.answer` acknowledge, answer,
 * escalate and resolve it. Every write is journaled and idempotent by its request id, and answers a
 * recorded operation result.
 *
 * @phpstan-type Message array{id: string, author: 'customer'|'staff', body: string, resolves: bool, at: string}
 * @phpstan-type Thread array{
 *     id: string, reference: string, status: 'awaiting'|'answered'|'resolved', opened_at: string, acknowledge_by: string, resolve_by: string,
 *     acknowledged_at: string|null, messages: list<Message>
 * }
 * @phpstan-type Escalation array{level: 'compliance_officer'|'board', reason: string, actor: string, at: string}
 * @phpstan-type StaffThread array{
 *     id: string, reference: string, status: 'awaiting'|'answered'|'resolved', opened_at: string, acknowledge_by: string, resolve_by: string,
 *     acknowledged_at: string|null, messages: list<Message>, party_id: string, role: 'investor'|'business', customer: string,
 *     escalations: list<Escalation>
 * }
 * @phpstan-type Overdue array{
 *     id: string, reference: string, party_id: string, role: 'investor'|'business', customer: string, stage: 'acknowledge'|'resolve', due_at: string
 * }
 */
interface Complaints
{
    /**
     * Opens a complaint for the Investor's own Party with its first message.
     *
     * @return array<string, mixed>
     */
    public function open(int $userId, string $requestId, string $body): array;

    /**
     * Adds the Investor's message to one of their own complaints that is not resolved.
     *
     * @return array<string, mixed>
     */
    public function reply(int $userId, string $requestId, string $complaintId, string $body): array;

    /**
     * The Investor's own complaints, newest first, each with its whole conversation.
     *
     * @return list<Thread>
     */
    public function forInvestor(int $userId): array;

    /**
     * Opens a complaint for a Business the person may view, with its first message. It belongs to
     * the Business's entity Party, so everyone who may view the Business shares it.
     *
     * @return array<string, mixed>
     */
    public function openForBusiness(int $userId, int $contextRevision, string $businessId, string $requestId, string $body): array;

    /**
     * Adds the person's message to one of the Business's complaints that is not resolved.
     *
     * @return array<string, mixed>
     */
    public function replyForBusiness(int $userId, int $contextRevision, string $businessId, string $requestId, string $complaintId, string $body): array;

    /**
     * The Business's complaints, newest first, for a person who may view it.
     *
     * @return list<Thread>
     */
    public function forBusiness(int $userId, int $contextRevision, string $businessId): array;

    /**
     * A staff message on a complaint that is not resolved; with `$resolves` it is the resolution.
     *
     * @return array<string, mixed>
     */
    public function answer(int $staffId, string $requestId, string $complaintId, string $body, bool $resolves): array;

    /**
     * Acknowledges a complaint that is neither acknowledged nor resolved; the customer is told.
     *
     * @return array<string, mixed>
     */
    public function acknowledge(int $staffId, string $requestId, string $complaintId): array;

    /**
     * Escalates a complaint that is not resolved to a level it has not reached yet, with the reason.
     *
     * @param  'compliance_officer'|'board'  $level
     * @return array<string, mixed>
     */
    public function escalate(int $staffId, string $requestId, string $complaintId, string $level, string $reason): array;

    /**
     * Records each clock a complaint is past at this instant that was not recorded before, and
     * answers only those, so staff are told of each breach once.
     *
     * @return list<Overdue>
     */
    public function recordBreaches(DateTimeImmutable $at): array;

    /**
     * Every complaint, unresolved first and then newest first, each with its whole conversation.
     *
     * @return list<StaffThread>
     */
    public function all(): array;

    /**
     * Each complaint past a clock at this instant: not acknowledged by its 4-hour mark, or not
     * resolved by its 48-hour mark.
     *
     * @return list<Overdue>
     */
    public function overdue(DateTimeImmutable $at): array;
}
