<?php

declare(strict_types=1);

namespace App\Application\Map\Contracts;

/**
 * Verified business locations (BRS v4.1 MAP-R01). Only the Audit Partner working an accepted
 * assignment at the business pins, moves or closes a site; the business only chooses how much of
 * it investors see.
 *
 * @phpstan-type Site array{id: string, label: string, street: string, district: string, latitude: string, longitude: string, accuracy_m: int, sells_direct: bool, pinned_at: string}
 * @phpstan-type AuditorSites array{business_id: string, district: string, districts: list<string>, sites: list<Site>}
 * @phpstan-type OwnerSite array{id: string, label: string, street: string, district: string, sells_direct: bool, pinned_at: string}
 */
interface BusinessSites
{
    /** @return AuditorSites */
    public function forAuditor(int $userId, int $contextRevision, string $assignmentId): array;

    /**
     * Pins a site, or, with `$replacesId`, records that the site moved here: the old pin ends and
     * this one takes its place.
     *
     * @param  array<string, mixed>  $input
     * @return AuditorSites
     */
    public function pin(int $userId, int $contextRevision, string $assignmentId, ?string $replacesId, array $input, string $requestId): array;

    /**
     * Ends a site the business has closed, as the partner confirms on site.
     *
     * @return AuditorSites
     */
    public function close(int $userId, int $contextRevision, string $assignmentId, string $siteId): array;

    /**
     * The business's current sites, as its own people see them, without coordinates.
     *
     * @return list<OwnerSite>
     */
    public function forOwner(string $businessId): array;

    /**
     * The business's current sites with their coordinates, for an Exact pin only.
     *
     * @return list<Site>
     */
    public function located(string $businessId): array;

    /**
     * The business behind each campaign.
     *
     * @param  list<string>  $campaignIds
     * @return array<string, string> Business id keyed by campaign id.
     */
    public function businessesOf(array $campaignIds): array;

    /** @return 'exact'|'district'|'hidden'|null */
    public function visibility(string $businessId): ?string;

    /**
     * Sets how much investors see. Needs `business.profile.update`.
     *
     * @return 'exact'|'district'|'hidden'
     */
    public function choose(int $userId, int $contextRevision, string $businessId, string $visibility): string;
}
