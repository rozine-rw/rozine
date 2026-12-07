<?php

declare(strict_types=1);

namespace App\Infrastructure\Disbursement;

use App\Application\Disbursement\Contracts\FundedCampaigns;
use App\Application\Environment\UatMoneySimulation;
use App\Application\Operations\Contracts\UnpaidFundedRaises;
use Carbon\CarbonImmutable;
use DateTimeInterface;
use Illuminate\Support\Facades\DB;
use Throwable;

/**
 * Funded raises (`primary_campaign_fundings`) with no `disbursements` row, joined to their Business
 * and application for the name and title. Why nothing opened comes from the funding source the
 * disbursement sweep itself reads: a source that refuses to list anything is unavailable, staging's
 * money simulation names the Businesses it pays, and anything else is a raise the sweep should have opened.
 */
final readonly class EloquentUnpaidFundedRaises implements UnpaidFundedRaises
{
    /** How long the every-minute disbursement sweep has before a funded raise counts as stalled. */
    private const int GRACE_MINUTES = 10;

    public function __construct(private FundedCampaigns $source, private UatMoneySimulation $simulation) {}

    public function unopened(DateTimeInterface $at): array
    {
        $rows = DB::table('primary_campaign_fundings')
            ->join('business_campaigns', 'business_campaigns.id', '=', 'primary_campaign_fundings.business_campaign_id')
            ->join('business_applications', 'business_applications.id', '=', 'business_campaigns.business_application_id')
            ->join('business_profiles', 'business_profiles.id', '=', 'primary_campaign_fundings.business_id')
            ->whereNotExists(fn ($query) => $query->select(DB::raw('1'))->from('disbursements')
                ->whereColumn('disbursements.business_campaign_id', 'primary_campaign_fundings.business_campaign_id'))
            ->where('primary_campaign_fundings.created_at', '<=', CarbonImmutable::instance($at)->utc()->subMinutes(self::GRACE_MINUTES))
            ->orderBy('primary_campaign_fundings.created_at')->orderBy('primary_campaign_fundings.business_campaign_id')
            ->get(['primary_campaign_fundings.business_campaign_id', 'primary_campaign_fundings.business_id', 'primary_campaign_fundings.principal',
                'primary_campaign_fundings.created_at', 'business_profiles.profile->name AS business_name', 'business_applications.draft->title AS note_title']);
        if ($rows->isEmpty()) {
            return [];
        }
        try {
            $this->source->funded(null, 1);
            $available = true;
        } catch (Throwable) {
            $available = false;
        }

        $raises = [];
        foreach ($rows as $row) {
            $raises[] = ['id' => strtolower((string) $row->business_campaign_id), 'business_id' => (string) $row->business_id,
                'business' => (string) $row->business_name, 'title' => (string) $row->note_title, 'amount' => (string) $row->principal,
                'funded_at' => CarbonImmutable::parse((string) $row->created_at)->toIso8601String(),
                'reason' => match (true) {
                    ! $available => 'PAYOUT_SOURCE_UNAVAILABLE',
                    $this->simulation->active() && ! $this->simulation->covers((string) $row->business_id) => 'OUTSIDE_MONEY_SIMULATION',
                    default => 'NOT_OPENED',
                }];
        }

        return $raises;
    }
}
