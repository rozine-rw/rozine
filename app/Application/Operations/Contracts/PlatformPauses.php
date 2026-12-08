<?php

declare(strict_types=1);

namespace App\Application\Operations\Contracts;

use App\Domain\Operations\PlatformSwitch;

/**
 * Staff's finer halts (BRS v4.2 OD-30 under ADM-R02): pause new raises, new sign-ups or withdrawals
 * across Rozine, or one business, each with a written reason, and resume it with another. Both are
 * journalled with the staff member's name and the pause row is kept for good. `platform.pause` is
 * held by Compliance and Super-admins.
 *
 * Commands read `paused` or `newRaiseRefusal` inside their own transaction and refuse new work with
 * the switch's code; nothing already under way is undone.
 *
 * @phpstan-type PauseResult array{status: string, code: string, data: array<string, mixed>}
 * @phpstan-type Pause array{pause_id: string, switch: string, business_id: string|null, business_name: string|null, reason: string,
 *     paused_by: string, paused_at: string, resume_reason: string|null, resumed_by: string|null, resumed_at: string|null}
 * @phpstan-type PauseBoard array{in_force: list<Pause>, history: list<Pause>, businesses: list<array{business_id: string, name: string}>}
 */
interface PlatformPauses
{
    /** @return PauseResult */
    public function pause(int $staffUserId, PlatformSwitch $switch, ?string $businessId, string $reason, string $requestId): array;

    /** @return PauseResult */
    public function resume(int $staffUserId, string $pauseId, string $reason, string $requestId): array;

    /** Whether this switch (or, for `Business`, this business) is paused now. */
    public function paused(PlatformSwitch $switch, ?string $businessId = null): bool;

    /** `RAISES_PAUSED` or `BUSINESS_PAUSED` while this business may not publish or open a new raise, else null. */
    public function newRaiseRefusal(string $businessId): ?string;

    /**
     * The businesses paused now, out of these.
     *
     * @param  list<string>  $businessIds
     * @return list<string>
     */
    public function pausedBusinesses(array $businessIds): array;

    /**
     * The pauses in force, the latest ended ones and the businesses staff may pause, for whoever holds `platform.pause`.
     *
     * @return PauseBoard
     */
    public function board(int $staffUserId): array;
}
