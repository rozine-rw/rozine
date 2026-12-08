<?php

declare(strict_types=1);

namespace App\Application\Operations;

use App\Application\Operations\Contracts\PlatformPauses;
use App\Domain\Operations\CommandRejection;
use App\Domain\Operations\PlatformSwitch;

/**
 * Pause or resume one of the finer switches from App Control (BRS v4.2 OD-30 under ADM-R02), each
 * with a written reason. A refusal raised before anything is recorded answers as a rejected result
 * like any other.
 *
 * @phpstan-import-type PauseResult from PlatformPauses
 * @phpstan-import-type PauseBoard from PlatformPauses
 */
final readonly class PausePlatform
{
    public function __construct(private PlatformPauses $pauses) {}

    /** @return PauseResult */
    public function pause(int $staffUserId, PlatformSwitch $switch, ?string $businessId, string $reason, string $requestId): array
    {
        return self::answer(fn (): array => $this->pauses->pause($staffUserId, $switch, $businessId, $reason, $requestId));
    }

    /** @return PauseResult */
    public function resume(int $staffUserId, string $pauseId, string $reason, string $requestId): array
    {
        return self::answer(fn (): array => $this->pauses->resume($staffUserId, $pauseId, $reason, $requestId));
    }

    /** @return PauseBoard */
    public function board(int $staffUserId): array
    {
        return $this->pauses->board($staffUserId);
    }

    /**
     * @param  callable(): PauseResult  $command
     * @return PauseResult
     */
    private static function answer(callable $command): array
    {
        try {
            return $command();
        } catch (CommandRejection $rejection) {
            return ['status' => 'rejected', 'code' => $rejection->reason, 'data' => []];
        }
    }
}
