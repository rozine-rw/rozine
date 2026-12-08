<?php

declare(strict_types=1);

namespace App\Application\Identity\Contracts;

/**
 * Personal-data requests (BRS v4.2 OD-33, CMP-R02; Law N° 058/2021). A person asks, from their
 * settings, for a copy of their data or for its deletion, or Compliance logs the request for them.
 * Compliance (`personal_data.handle`) answers each from the queue within 30 days without
 * engineering help: a copy is prepared for the person to download, a deletion closes the account
 * and erases what the inventory marks erasable while the records the law requires are kept until
 * their retention ends, or the request is refused with a reason. Every request and its outcome
 * are kept, never changed.
 *
 * @phpstan-type Result array{status: 'completed'|'rejected', code: string, data: array<string, mixed>}
 * @phpstan-type Status 'received'|'ready'|'erased'|'refused'
 * @phpstan-type Blocker array{code: string, role: string, business_id: string|null}
 * @phpstan-type PersonRequest array{id: string, reference: string, kind: 'export'|'erasure', status: Status, received_at: string, due_at: string,
 *     answered_at: string|null, reason: string|null, copy_until: string|null, kept_until: string|null}
 * @phpstan-type QueueRequest array{id: string, reference: string, kind: 'export'|'erasure', channel: 'in_app'|'staff', status: Status,
 *     person: array{user_id: int, name: string, email: string, closed: bool}, note: string|null, logged_by: string|null, received_at: string,
 *     due_at: string, overdue: bool, answered_at: string|null, answered_by: string|null, reason: string|null, kept_until: string|null,
 *     erased: list<string>, kept: list<string>, blockers: list<Blocker>}
 */
interface PersonalDataRequests
{
    /**
     * The person's own requests, newest first.
     *
     * @return list<PersonRequest>
     */
    public function forPerson(int $userId): array;

    /**
     * The person asks for a copy (`export`) or for deletion (`erasure`). One open request of each kind at a time.
     *
     * @param  'export'|'erasure'  $kind
     * @return Result
     */
    public function open(int $userId, string $kind, string $requestId): array;

    /**
     * Compliance logs a request the person made by e-mail, phone or letter, naming their sign-in e-mail.
     *
     * @param  'export'|'erasure'  $kind
     * @return Result
     */
    public function log(int $staffId, string $email, string $kind, ?string $note, string $requestId): array;

    /**
     * Every request, open ones first and the oldest due first, for Compliance.
     *
     * @return list<QueueRequest>
     */
    public function queue(int $staffId): array;

    /**
     * The copy of everything the inventory holds about the request's person, for Compliance to check before it is released.
     *
     * @return array<string, mixed>
     */
    public function copyForStaff(int $staffId, string $id): array;

    /**
     * The person's own copy, while a copy Compliance released is still open for download; null otherwise.
     *
     * @return array<string, mixed>|null
     */
    public function copyForPerson(int $userId): ?array;

    /**
     * Completes a request: releases the copy, or deletes the data where retention allows.
     *
     * @return Result
     */
    public function complete(int $staffId, string $id, string $requestId): array;

    /**
     * Refuses a request with a written reason the person is sent.
     *
     * @return Result
     */
    public function refuse(int $staffId, string $id, string $reason, string $requestId): array;
}
