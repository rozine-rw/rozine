<?php

declare(strict_types=1);

namespace App\Application\Operations;

use App\Application\Operations\Contracts\PlatformPauses;
use App\Domain\Operations\PlatformSwitch;

/**
 * Pause or resume one of the finer switches from App Control (BRS v4.2 OD-30 under ADM-R02), each
 * with a written reason. Every refusal is recorded and answers as a rejected result.
 *
 * @phpstan-import-type PauseResult from PlatformPauses
 * @phpstan-import-type PauseBoard from PlatformPauses
 */
final readonly class PausePlatform
{
    public function __construct(private PlatformPauses $pauses) {}

    /**
     * The switch comes as its validated key (new_raises, sign_ups, withdrawals, business); a business
     * id only counts for the one-business switch.
     *
     * @return PauseResult
     */
    public function pause(int $staffUserId, string $switchKey, ?string $businessId, string $reason, string $requestId): array
    {
        $switch = PlatformSwitch::from($switchKey);

        return $this->pauses->pause($staffUserId, $switch, $switch === PlatformSwitch::Business ? $businessId : null, $reason, $requestId);
    }

    /** @return PauseResult */
    public function resume(int $staffUserId, string $pauseId, string $reason, string $requestId): array
    {
        return $this->pauses->resume($staffUserId, $pauseId, $reason, $requestId);
    }

    /** @return PauseBoard */
    public function board(int $staffUserId): array
    {
        return $this->pauses->board($staffUserId);
    }
}
