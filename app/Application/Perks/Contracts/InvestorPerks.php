<?php

declare(strict_types=1);

namespace App\Application\Perks\Contracts;

/**
 * Investor perks (BRS v4.1 PRK-R01 to PRK-R03, PRK-R08). A business that sells directly to people
 * at a verified site drafts a perk for one raise in the Listing Builder; the Audit Partner confirms
 * it with their authenticator code; from then on it never changes and is printed in the prospectus.
 *
 * @phpstan-import-type Terms from \App\Domain\Perks\PerkTerms
 * @phpstan-import-type Basis from \App\Domain\Perks\PerkAffordability
 * @phpstan-import-type Judgement from \App\Domain\Perks\PerkAffordability
 *
 * @phpstan-type Perk array{id: string, kind: 'percent'|'fixed', percent: int|null, max_per_use: string|null, fixed_amount: string|null,
 *     uses_per_month: int, items: list<array{name: string, price: string}>, affordability: Judgement,
 *     status: 'draft'|'confirmed'|'ended', drafted_at: string, confirmed_at: string|null, ended_at: string|null, end_reason: string|null}
 * @phpstan-type ListingPerk array{application_id: string, eligible: bool, reason: 'no_direct_site'|'barred'|null, perk: Perk|null,
 *     basis: Basis|null, locked: bool, default_median: string}
 */
interface InvestorPerks
{
    /**
     * The Listing Builder's perk step for one application, read under `business.view`.
     *
     * @return ListingPerk
     */
    public function listing(int $userId, int $contextRevision, string $businessId, string $applicationId): array;

    /**
     * Drafts the perk, replacing an unconfirmed draft. Refused unless it passes affordability.
     * Needs `application.save`.
     *
     * @param  array<string, mixed>  $input
     * @return ListingPerk
     */
    public function draft(int $userId, int $contextRevision, string $businessId, string $applicationId, array $input, string $requestId): array;

    /**
     * Withdraws the unconfirmed draft, so the raise has no perk. Needs `application.save`.
     *
     * @return ListingPerk
     */
    public function withdraw(int $userId, int $contextRevision, string $businessId, string $applicationId): array;

    /**
     * The business's perks waiting for, or holding, a partner's confirmation, for the partner
     * working an assignment there.
     *
     * @return list<Perk>
     */
    public function forAuditor(int $userId, int $contextRevision, string $assignmentId): array;

    /**
     * The partner confirms a drafted perk with their authenticator code; it is then fixed.
     *
     * @return list<Perk>
     */
    public function confirm(int $userId, int $contextRevision, string $assignmentId, string $perkId, string $code): array;

    /**
     * The confirmed perk of a published raise, for the deal page and the prospectus; null when none.
     *
     * @return Perk|null
     */
    public function forCampaign(string $campaignId): ?array;

    /** Whether the application has a drafted perk that no partner has confirmed yet. */
    public function awaitingConfirmation(string $applicationId): bool;
}
