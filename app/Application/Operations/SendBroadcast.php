<?php

declare(strict_types=1);

namespace App\Application\Operations;

use App\Application\Operations\Contracts\Broadcasts;

/**
 * Send a message from Rozine to every account, one audience or one account (#823). Every refusal answers as a
 * rejected result.
 *
 * @phpstan-import-type BroadcastResult from Broadcasts
 * @phpstan-import-type SentBroadcast from Broadcasts
 */
final readonly class SendBroadcast
{
    public function __construct(private Broadcasts $broadcasts) {}

    /** @return BroadcastResult */
    public function handle(int $staffUserId, string $audience, string $subject, string $body, string $reason, string $requestId, ?string $recipient = null): array
    {
        return $this->broadcasts->send($staffUserId, $audience, $subject, $body, $reason, $requestId, $recipient);
    }

    /** @return array{everyone: int, investor: int, business: int, auditor: int} */
    public function audienceSizes(): array
    {
        return $this->broadcasts->audienceSizes();
    }

    /** @return list<SentBroadcast> */
    public function recent(int $limit): array
    {
        return $this->broadcasts->recent($limit);
    }
}
