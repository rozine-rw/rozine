<?php

declare(strict_types=1);

namespace App\Application\Business;

use App\Application\Business\Contracts\BusinessProspectuses;
use App\Application\Business\Contracts\InvestorDealCatalogue;
use App\Application\Operations\Contracts\PlatformFeatures;
use App\Application\Operations\Contracts\PolicySettings;
use App\Application\Primary\GetInvestorViewer;
use App\Domain\Operations\CommandRejection;
use App\Domain\Operations\PlatformFeature;

/**
 * The signed prospectus behind a deal, as an Investor reads it before paying (BRS v3.0 PRO-R04,
 * KYC-R05). Whoever may read the Deals deck may read it; it stays readable after the raise closes,
 * since the commercial papers it describes outlive the campaign. While App Control has the platform
 * fee switched off (CMA sandbox, 13 Dec 2026), the prospectus says the fee is waived rather than
 * printing a 2% fee that will not be charged; otherwise it shows the fee the founders keep in force.
 *
 * @phpstan-import-type PublishedInputs from BusinessProspectuses
 * @phpstan-import-type SignedSummary from BusinessProspectuses
 */
final class GetInvestorProspectus
{
    public function __construct(private GetInvestorViewer $viewer, private InvestorDealCatalogue $catalogue, private BusinessProspectuses $prospectuses,
        private PlatformFeatures $features, private PolicySettings $policies) {}

    /**
     * @return array{summary: SignedSummary, inputs: PublishedInputs,
     *     facts: array{principal: string, term_months: int, instalment: string, verified_monthly_revenue: string, latest_sealed_report_at: string|null},
     *     quoted_lines: list<int>, contracted_months: list<string>, campaign_id: string, business_name: string, platform_fee_waived: bool, platform_fee_bps: int}
     */
    public function handle(int $userId, string $campaignId): array
    {
        $this->viewer->admit($userId);
        $card = $this->catalogue->card($campaignId) ?? throw new CommandRejection('DEAL_NOT_FOUND', 404);
        $prospectus = $this->prospectuses->published($campaignId) ?? throw new CommandRejection('PROSPECTUS_NOT_FOUND', 404);

        return [...$prospectus, 'campaign_id' => $campaignId, 'business_name' => (string) $card['name'],
            'platform_fee_waived' => ! $this->features->enabled(PlatformFeature::PlatformFee), 'platform_fee_bps' => $this->policies->value('platform_fee')];
    }
}
