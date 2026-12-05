<?php

declare(strict_types=1);

namespace App\Application\Map;

use App\Application\Map\Contracts\BusinessSites;

/**
 * Verified business locations and the business's map choice (BRS v4.1 MAP-R01).
 *
 * @phpstan-import-type AuditorSites from BusinessSites
 * @phpstan-import-type OwnerSite from BusinessSites
 */
final readonly class ManageBusinessSites
{
    public function __construct(private BusinessSites $sites) {}

    /** @return AuditorSites */
    public function forAuditor(int $userId, int $contextRevision, string $assignmentId): array
    {
        return $this->sites->forAuditor($userId, $contextRevision, $assignmentId);
    }

    /**
     * @param  array<string, mixed>  $input
     * @return AuditorSites
     */
    public function pin(int $userId, int $contextRevision, string $assignmentId, ?string $replacesId, array $input, string $requestId): array
    {
        return $this->sites->pin($userId, $contextRevision, $assignmentId, $replacesId, $input, $requestId);
    }

    /** @return AuditorSites */
    public function close(int $userId, int $contextRevision, string $assignmentId, string $siteId): array
    {
        return $this->sites->close($userId, $contextRevision, $assignmentId, $siteId);
    }

    /** @return array{visibility: 'exact'|'district'|'hidden'|null, sites: list<OwnerSite>} */
    public function forOwner(string $businessId): array
    {
        return ['visibility' => $this->sites->visibility($businessId), 'sites' => $this->sites->forOwner($businessId)];
    }

    /** @return 'exact'|'district'|'hidden' */
    public function choose(int $userId, int $contextRevision, string $businessId, string $visibility): string
    {
        return $this->sites->choose($userId, $contextRevision, $businessId, $visibility);
    }
}
