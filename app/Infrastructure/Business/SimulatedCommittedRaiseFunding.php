<?php

declare(strict_types=1);

namespace App\Infrastructure\Business;

use App\Application\Business\Contracts\PrimaryCampaignSource;
use App\Application\Business\Contracts\RepeatRaiseHistory;
use App\Application\Disbursement\Contracts\SimulatedRaiseFunding;
use App\Application\Environment\UatMoneySimulation;
use App\Application\Operations\Contracts\PolicySettings;
use App\Application\Primary\Contracts\CampaignFundingEvidence;
use App\Application\Primary\Contracts\PrimaryFunding;
use App\Domain\Business\RepeatRaiseWait;
use App\Domain\Operations\CommandRejection;
use App\Domain\Wallet\WalletViolation;
use App\Models\BusinessCampaign;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

/**
 * Records a named synthetic Business's fully committed raise as funded on UAT under the money
 * simulation, through the real Primary funding lock, which still checks every commitment and its
 * committed cash. The admission it hands that lock is the simulation's own, never live evidence.
 * A raise not yet fully committed, closed or otherwise refused is left as it is and tried again on
 * the next run, and so is one whose newest commitment is still inside its 12-hour cooling-off: money
 * reaches the Business only once every commitment's cooling-off ended (BRS v4.1 INV-R08, NOTE-R04),
 * and a repeat raise's money only once the Business's other notes are repaid in full (REP-R03).
 * Outside the simulation, and for any Business staging does not name, it does nothing.
 */
final readonly class SimulatedCommittedRaiseFunding implements SimulatedRaiseFunding
{
    public const string POLICY_VERSION = 'uat-simulation-v1';

    public function __construct(private UatMoneySimulation $simulation, private PrimaryFunding $funding,
        private CampaignFundingEvidence $fundings, private PrimaryCampaignSource $campaigns, private RepeatRaiseHistory $history, private PolicySettings $policies) {}

    public function fundCommitted(int $limit): array
    {
        $result = ['funded' => 0, 'waiting' => 0];
        if ($limit < 1 || ! $this->simulation->active()) {
            return $result;
        }
        $candidates = BusinessCampaign::query()->where('live_at', '<=', now('UTC'))->orderByDesc('id')->get(['id', 'business_id'])
            ->filter(fn (BusinessCampaign $campaign): bool => $this->simulation->covers($campaign->business_id)
                && $this->fundings->find($campaign->id) === null)
            ->take($limit);
        foreach ($candidates as $campaign) {
            // A purchase that used standby counts its cooling-off from when the standby was placed (INV-R11).
            // Each commitment keeps the cooling-off in force when it started, so every one is checked, not only the newest.
            $starts = DB::table('primary_commitments')->join('primary_reservations', 'primary_reservations.id', '=', 'primary_commitments.primary_reservation_id')
                ->leftJoin('automatic_standby_events', 'automatic_standby_events.primary_reservation_id', '=', 'primary_reservations.id')
                ->leftJoin('automatic_standby', 'automatic_standby.id', '=', 'automatic_standby_events.standby_id')
                ->where('primary_reservations.business_campaign_id', $campaign->id)
                ->pluck(DB::raw('coalesce(automatic_standby.placed_at, primary_commitments.confirmed_at) as started_at'))->all();
            $cooling = array_filter($starts, function (mixed $start): bool {
                $from = CarbonImmutable::parse((string) $start);

                return $from->addHours($this->policies->valueAt('cooling_off_hours', $from))->isFuture();
            });
            $today = now('Africa/Kigali')->toDateString();
            if ($cooling !== []
                || RepeatRaiseWait::release($this->history->forBusiness($campaign->business_id)['notes'], $campaign->id, $today,
                    $this->policies->valueAt('max_notes', CarbonImmutable::parse((string) ($campaign->getAttribute('live_at') ?? 'now')))) !== 'release') {
                $result['waiting']++;

                continue;
            }
            try {
                DB::transaction(fn (): array => $this->funding->lock($campaign->id, fn (string $campaignId): array => $this->admission($campaignId)));
                $result['funded']++;
            } catch (CommandRejection|WalletViolation) {
                $result['waiting']++;
            }
        }

        return $result;
    }

    /** @return array<string, mixed> */
    private function admission(string $campaignId): array
    {
        $campaign = $this->campaigns->lockForFunding($campaignId);
        $evidence = ['policy_version' => self::POLICY_VERSION, 'environment' => 'uat', 'business_id' => $campaign['business_id'],
            'source' => 'UAT money simulation: synthetic test Business named by staging, not live admission.'];

        return ['campaign_id' => $campaignId, 'publication_sha256' => $campaign['publication_sha256'],
            ...array_fill_keys(['eligibility', 'policy', 'connections', 'destination'], ['status' => 'passed', 'evidence' => $evidence])];
    }
}
