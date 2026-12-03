<?php

declare(strict_types=1);

namespace App\Application\Identity\Contracts;

/**
 * Staff freeze and release of an account (#812; BRS KYC-R04, CMP-R01, plan L10). Compliance and
 * Super-admins (`accounts.freeze`) freeze a Party with a written reason and release it with another;
 * both are recorded and neither is ever changed. While frozen the Party cannot deposit, invest,
 * trade, withdraw or launch a new raise; collections and payouts on issued notes keep running.
 * Staff accounts hold no Party, so only customer accounts can be frozen here.
 *
 * @phpstan-type FreezeResult array{status: string, code: string, data: array<string, mixed>}
 * @phpstan-type Freeze array{actor: string, at: string, reason: string}
 * @phpstan-type FreezeEntry array{id: string, at: string, actor: string, kind: 'freeze'|'release', reason: string}
 */
interface AccountFreezes
{
    /** @return FreezeResult */
    public function freeze(int $staffUserId, string $partyId, string $reason, string $requestId): array;

    /** @return FreezeResult */
    public function release(int $staffUserId, string $partyId, string $reason, string $requestId): array;

    /**
     * The freeze in force on this Party, or null while it is open. Reads only.
     *
     * @return Freeze|null
     */
    public function current(string $partyId): ?array;

    /**
     * Every freeze and release on this Party, newest first. Reads only.
     *
     * @return list<FreezeEntry>
     */
    public function trail(string $partyId): array;

    /**
     * Which of these Parties are frozen now. Reads only.
     *
     * @param  list<string>  $partyIds
     * @return list<string>
     */
    public function frozen(array $partyIds): array;

    /** Whether this Party is frozen now; commands call it inside their own transaction. */
    public function isFrozen(string $partyId): bool;
}
