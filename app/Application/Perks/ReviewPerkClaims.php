<?php

declare(strict_types=1);

namespace App\Application\Perks;

use App\Application\Perks\Contracts\PerkClaims;

/**
 * The owner's redemption log and claim answers, and the Audit Partner's claim decisions and pause
 * lifts (BRS v4.1 PRK-R06).
 *
 * @phpstan-import-type OwnerLog from PerkClaims
 * @phpstan-import-type PerkCheck from PerkClaims
 */
final readonly class ReviewPerkClaims
{
    public function __construct(private PerkClaims $claims) {}

    /** @return OwnerLog */
    public function ownerLog(int $userId, int $contextRevision, string $businessId, ?string $month): array
    {
        return $this->claims->ownerLog($userId, $contextRevision, $businessId, $month);
    }

    /** @return OwnerLog */
    public function answer(int $userId, int $contextRevision, string $businessId, string $claimId, string $answer): array
    {
        return $this->claims->answer($userId, $contextRevision, $businessId, $claimId, $answer);
    }

    /** @return PerkCheck */
    public function check(int $userId, int $contextRevision, string $assignmentId): array
    {
        return $this->claims->check($userId, $contextRevision, $assignmentId);
    }

    /**
     * @param  'upheld'|'not_upheld'  $decision
     * @return PerkCheck
     */
    public function decide(int $userId, int $contextRevision, string $assignmentId, string $claimId, string $decision): array
    {
        return $this->claims->decide($userId, $contextRevision, $assignmentId, $claimId, $decision);
    }

    /** @return PerkCheck */
    public function resume(int $userId, int $contextRevision, string $assignmentId, string $pauseId): array
    {
        return $this->claims->resume($userId, $contextRevision, $assignmentId, $pauseId);
    }
}
