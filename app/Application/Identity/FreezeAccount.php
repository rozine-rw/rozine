<?php

declare(strict_types=1);

namespace App\Application\Identity;

use App\Application\Identity\Contracts\AccountFreezes;

/**
 * Freeze or release an account from its 360 (#812), each with a written reason. Every refusal is
 * recorded and answers as a rejected result.
 *
 * @phpstan-import-type FreezeResult from AccountFreezes
 */
final class FreezeAccount
{
    public function __construct(private AccountFreezes $freezes) {}

    /** @return FreezeResult */
    public function freeze(int $staffUserId, string $partyId, string $reason, string $requestId): array
    {
        return $this->freezes->freeze($staffUserId, $partyId, $reason, $requestId);
    }

    /** @return FreezeResult */
    public function release(int $staffUserId, string $partyId, string $reason, string $requestId): array
    {
        return $this->freezes->release($staffUserId, $partyId, $reason, $requestId);
    }
}
