<?php

declare(strict_types=1);

namespace App\Application\Perks;

use App\Application\Perks\Contracts\PerkRedemptions;

/**
 * Counter codes and perk uses (BRS v4.1 PRK-R04, PRK-R05, PRK-R07).
 *
 * @phpstan-import-type Counter from PerkRedemptions
 * @phpstan-import-type HeldPerk from PerkRedemptions
 * @phpstan-import-type PerkUseView from PerkRedemptions
 */
final readonly class RedeemPerks
{
    public function __construct(private PerkRedemptions $redemptions) {}

    /** @return Counter */
    public function counter(int $userId, int $contextRevision, string $businessId): array
    {
        return $this->redemptions->counter($userId, $contextRevision, $businessId);
    }

    /** @return Counter */
    public function replaceCode(int $userId, int $contextRevision, string $businessId, string $siteId): array
    {
        return $this->redemptions->replaceCode($userId, $contextRevision, $businessId, $siteId);
    }

    /** @return list<HeldPerk> */
    public function held(int $userId): array
    {
        return $this->redemptions->held($userId);
    }

    public function scan(int $userId, string $token, float $latitude, float $longitude, float $accuracy, ?string $perkId, string $requestId): string
    {
        return $this->redemptions->scan($userId, $token, $latitude, $longitude, $accuracy, $perkId, $requestId);
    }

    /** @return PerkUseView */
    public function use(int $userId, string $useId): array
    {
        return $this->redemptions->use($userId, $useId);
    }

    /** @return PerkUseView */
    public function apply(int $userId, string $useId): array
    {
        return $this->redemptions->apply($userId, $useId);
    }

    /** @return list<PerkUseView> */
    public function log(int $userId): array
    {
        return $this->redemptions->log($userId);
    }

    /** @return PerkUseView */
    public function claim(int $userId, string $useId, ?string $note): array
    {
        return $this->redemptions->claim($userId, $useId, $note);
    }
}
