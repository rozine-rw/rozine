<?php

declare(strict_types=1);

namespace App\Application\Business;

use App\Application\Business\Contracts\BusinessApplicationStore;
use App\Domain\Operations\CommandRejection;

/** A Business discards an open draft it cannot or will not continue (QA #1152). */
final class DiscardBusinessApplication
{
    public function __construct(private BusinessApplicationStore $store) {}

    /**
     * @return array<string, mixed>
     *
     * @throws CommandRejection when the store refuses the discard
     */
    public function handle(int $userId, int $contextRevision, string $businessId, string $applicationId, int $expectedRevision, string $requestId): array
    {
        $result = $this->store->discard($userId, $contextRevision, $businessId, $applicationId, $expectedRevision, $requestId);
        if ($result['status'] !== 'completed') {
            throw new CommandRejection((string) $result['code'], (int) $result['http_status']);
        }

        return $result;
    }
}
