<?php

declare(strict_types=1);

namespace App\Application\Identity;

use App\Application\Identity\Contracts\AccountRecoveries;

/**
 * Reset a locked-out person's two-factor sign-in, or change their sign-in email, from the Users
 * page (#822). Every refusal answers as a rejected result.
 *
 * @phpstan-import-type RecoveryResult from AccountRecoveries
 */
final readonly class RecoverAccount
{
    public function __construct(private AccountRecoveries $recoveries) {}

    /** @return RecoveryResult */
    public function resetTwoFactor(int $staffUserId, int $userId, string $reason, string $requestId): array
    {
        return $this->recoveries->resetTwoFactor($staffUserId, $userId, $reason, $requestId);
    }

    /** @return RecoveryResult */
    public function changeEmail(int $staffUserId, int $userId, string $email, string $reason, string $requestId): array
    {
        return $this->recoveries->changeEmail($staffUserId, $userId, $email, $reason, $requestId);
    }

    /** Whether the account can be recovered at all, for the drawer to offer recovery. */
    public function recoverable(int $staffUserId, int $userId): bool
    {
        return $this->recoveries->recoverable($staffUserId, $userId);
    }
}
