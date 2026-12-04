<?php

declare(strict_types=1);

namespace App\Application\Operations\Contracts;

/**
 * Broadcasts from the Messaging page (#823; BRS SEC-R08, SBX-R02): Compliance or a Super-admin
 * (`messaging.broadcast`) sends a subject and message to every account or to one audience, with a
 * written reason recorded with their name. Each recipient Party gets it once as an in-app notice
 * and an email, delivered in batches after the broadcast is recorded.
 *
 * Refusals: REASON_REQUIRED (422), AUDIENCE_INVALID (422), SUBJECT_REQUIRED (422), BODY_REQUIRED (422).
 *
 * @phpstan-type BroadcastResult array{status: string, code: string, data: array<string, mixed>}
 * @phpstan-type SentBroadcast array{
 *     id: string, audience: 'everyone'|'investor'|'business'|'auditor', subject: string, body: string, reason: string, actor: string,
 *     sent_at: string, recipients: int, delivered: int
 * }
 */
interface Broadcasts
{
    /** @return BroadcastResult */
    public function send(int $staffUserId, string $audience, string $subject, string $body, string $reason, string $requestId): array;

    /**
     * The newest broadcasts, each with how many Parties it reaches and how many have it so far.
     *
     * @return list<SentBroadcast>
     */
    public function recent(int $limit): array;

    /** Delivers up to this many waiting notices across every broadcast, oldest first; returns how many went out. */
    public function deliver(int $limit): int;
}
