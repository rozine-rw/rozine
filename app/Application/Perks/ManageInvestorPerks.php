<?php

declare(strict_types=1);

namespace App\Application\Perks;

use App\Application\Perks\Contracts\InvestorPerks;

/**
 * Investor perks (BRS v4.1 PRK-R01 to PRK-R03): the Listing Builder's perk step and the Audit
 * Partner's confirmation.
 *
 * @phpstan-import-type Perk from InvestorPerks
 * @phpstan-import-type ListingPerk from InvestorPerks
 */
final readonly class ManageInvestorPerks
{
    public function __construct(private InvestorPerks $perks) {}

    /** @return ListingPerk */
    public function listing(int $userId, int $contextRevision, string $businessId, string $applicationId): array
    {
        return $this->perks->listing($userId, $contextRevision, $businessId, $applicationId);
    }

    /**
     * @param  array<string, mixed>  $input
     * @return ListingPerk
     */
    public function draft(int $userId, int $contextRevision, string $businessId, string $applicationId, array $input, string $requestId): array
    {
        return $this->perks->draft($userId, $contextRevision, $businessId, $applicationId, $input, $requestId);
    }

    /** @return ListingPerk */
    public function withdraw(int $userId, int $contextRevision, string $businessId, string $applicationId): array
    {
        return $this->perks->withdraw($userId, $contextRevision, $businessId, $applicationId);
    }

    /** @return list<Perk> */
    public function forAuditor(int $userId, int $contextRevision, string $assignmentId): array
    {
        return $this->perks->forAuditor($userId, $contextRevision, $assignmentId);
    }

    /** @return list<Perk> */
    public function confirm(int $userId, int $contextRevision, string $assignmentId, string $perkId, string $code): array
    {
        return $this->perks->confirm($userId, $contextRevision, $assignmentId, $perkId, $code);
    }

    /** @return Perk|null */
    public function forCampaign(string $campaignId): ?array
    {
        return $this->perks->forCampaign($campaignId);
    }
}
