<?php

declare(strict_types=1);

namespace App\Application\Identity\Contracts;

/**
 * Account recovery from the Users page (#822): a Super-admin (`accounts.recover`) resets a
 * locked-out person's two-factor sign-in, or changes their sign-in email to one they can reach,
 * each with a written reason recorded with the staff member's name as an identity audit event.
 * Only open accounts that hold no staff role can be recovered, and never the staff member's own.
 * Either recovery ends the account's sessions and API tokens and emails the person; a changed
 * email must be confirmed again with a code sent to it, and the old address is told too.
 *
 * Refusals: REASON_REQUIRED (422), EMAIL_INVALID (422), EMAIL_UNCHANGED (422), USER_NOT_FOUND
 * (404), ACCOUNT_CLOSED (409), ACCOUNT_IS_STAFF (409), OWN_ACCOUNT (409), TWO_FACTOR_NOT_SET (409)
 * and EMAIL_TAKEN (409).
 *
 * @phpstan-type RecoveryResult array{status: string, code: string, data: array<string, mixed>}
 */
interface AccountRecoveries
{
    /** @return RecoveryResult */
    public function resetTwoFactor(int $staffUserId, int $userId, string $reason, string $requestId): array;

    /** @return RecoveryResult */
    public function changeEmail(int $staffUserId, int $userId, string $email, string $reason, string $requestId): array;

    /** Whether the account can be recovered at all: open, holding no staff role, and not the staff member's own. */
    public function recoverable(int $staffUserId, int $userId): bool;
}
