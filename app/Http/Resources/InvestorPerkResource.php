<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Application\Perks\Contracts\InvestorPerks;
use App\Domain\Perks\PerkAffordability;

/**
 * Investor perks as each app shows them (BRS v4.1 PRK-R02, PRK-R08): the Listing Builder's perk
 * step with its save and remove routes and the facts the live affordability check runs on, and the
 * Audit Partner's list with each perk's confirm route.
 *
 * @phpstan-import-type Perk from InvestorPerks
 * @phpstan-import-type ListingPerk from InvestorPerks
 */
final class InvestorPerkResource
{
    /** The line every perk reads with, wherever investors see it (PRK-R08). */
    public const string NOTICE = 'A perk is a customer discount from the business. It is not part of your return and does not make the investment safer.';

    /**
     * @param  ListingPerk  $listing
     * @return array<string, mixed>
     */
    public static function listing(string $businessId, array $listing): array
    {
        $route = ['business' => $businessId, 'application' => $listing['application_id']];

        return [...$listing, 'default_median' => PerkAffordability::DEFAULT_MEDIAN,
            'can_edit' => $listing['eligible'] && ! $listing['locked'],
            'save' => ['url' => route('business.applications.perk.update', $route, false), 'method' => 'put'],
            'remove' => ['url' => route('business.applications.perk.destroy', $route, false), 'method' => 'delete']];
    }

    /**
     * @param  list<Perk>  $perks
     * @return list<array<string, mixed>>
     */
    public static function forAuditor(string $assignmentId, array $perks): array
    {
        return array_map(fn (array $perk): array => [...$perk, 'confirm' => $perk['status'] !== 'draft' ? null
            : ['url' => route('auditor.jobs.perks.confirm', ['assignment' => $assignmentId, 'perk' => $perk['id']], false), 'method' => 'post']], $perks);
    }

    /**
     * What investors see of a raise's perk: its terms and the PRK-R08 line, never its affordability.
     *
     * @param  Perk|null  $perk
     * @return array<string, mixed>|null
     */
    public static function forInvestor(?array $perk): ?array
    {
        return $perk === null ? null : ['kind' => $perk['kind'], 'percent' => $perk['percent'], 'max_per_use' => $perk['max_per_use'],
            'fixed_amount' => $perk['fixed_amount'], 'uses_per_month' => $perk['uses_per_month'],
            'items' => array_map(fn (array $item): string => $item['name'], $perk['items']), 'ended' => $perk['status'] === 'ended'];
    }
}
