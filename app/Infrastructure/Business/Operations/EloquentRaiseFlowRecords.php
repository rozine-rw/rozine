<?php

declare(strict_types=1);

namespace App\Infrastructure\Business\Operations;

use App\Application\Operations\Contracts\RaiseFlowRecords;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

/**
 * Reads raise flow facts straight from the retained records: campaigns, the opening check's
 * schedule, fundings, disbursement events, commitments, withdrawals and standby.
 */
final class EloquentRaiseFlowRecords implements RaiseFlowRecords
{
    public function raises(string $since): array
    {
        $rows = DB::table('business_campaigns as campaigns')
            ->leftJoin('business_profiles as profiles', 'profiles.id', '=', 'campaigns.business_id')
            ->leftJoin('scheduled_raise_outcomes as outcomes', 'outcomes.business_campaign_id', '=', 'campaigns.id')
            ->leftJoin('scheduled_raises as scheduled', 'scheduled.id', '=', 'outcomes.scheduled_raise_id')
            ->leftJoin('primary_campaign_fundings as fundings', 'fundings.business_campaign_id', '=', 'campaigns.id')
            ->where('campaigns.live_at', '>=', $since)
            ->orderBy('campaigns.live_at')->orderBy('campaigns.id')
            ->selectRaw("campaigns.id, profiles.profile->>'name' AS business, campaigns.principal, campaigns.unit_price, campaigns.live_at, scheduled.approved_at,
                fundings.created_at AS funded_at, (SELECT min(events.created_at) FROM disbursement_events events
                    JOIN disbursements ON disbursements.id = events.disbursement_id
                    WHERE disbursements.business_campaign_id = campaigns.id AND events.kind = 'succeeded') AS disbursed_at")
            ->get();

        $raises = [];
        foreach ($rows as $row) {
            $principal = (int) $row->principal;
            $raises[] = ['id' => (string) $row->id, 'business' => is_string($row->business) ? $row->business : 'Business',
                'principal' => $principal, 'units' => intdiv($principal, (int) $row->unit_price), 'live_at' => $this->time($row->live_at),
                'approved_at' => $this->optional($row->approved_at), 'funded_at' => $this->optional($row->funded_at),
                'disbursed_at' => $this->optional($row->disbursed_at)];
        }

        return $raises;
    }

    public function commitments(array $campaignIds): array
    {
        if ($campaignIds === []) {
            return [];
        }
        $rows = DB::table('primary_commitments as commitments')
            ->join('primary_reservations as reservations', 'reservations.id', '=', 'commitments.primary_reservation_id')
            ->leftJoin('automatic_commitments as automatic', 'automatic.primary_reservation_id', '=', 'reservations.id')
            ->leftJoin('primary_held_claim_releases as releases', 'releases.primary_reservation_id', '=', 'reservations.id')
            ->leftJoin('automatic_standby_events as used', function ($join): void {
                $join->on('used.primary_reservation_id', '=', 'reservations.id')->where('used.kind', '=', 'used');
            })
            ->leftJoin('automatic_standby as standby', 'standby.id', '=', 'used.standby_id')
            ->whereIn('reservations.business_campaign_id', $campaignIds)
            ->orderBy('commitments.confirmed_at')->orderBy('commitments.id')
            ->select(['reservations.business_campaign_id', 'reservations.units', 'automatic.share', 'commitments.confirmed_at',
                'standby.placed_at AS standby_at', 'releases.created_at AS withdrawn_at'])
            ->get();

        $commitments = [];
        foreach ($rows as $row) {
            $commitments[] = ['campaign_id' => (string) $row->business_campaign_id, 'units' => (int) $row->units,
                'share' => is_string($row->share) ? $row->share : null, 'confirmed_at' => $this->time($row->confirmed_at),
                'standby_at' => $this->optional($row->standby_at), 'withdrawn_at' => $this->optional($row->withdrawn_at)];
        }

        return $commitments;
    }

    public function standby(array $campaignIds): array
    {
        if ($campaignIds === []) {
            return [];
        }
        $rows = DB::table('automatic_standby as standby')
            ->whereIn('standby.business_campaign_id', $campaignIds)
            ->orderBy('standby.placed_at')->orderBy('standby.id')
            ->selectRaw("standby.business_campaign_id, standby.placed_at,
                (SELECT min(events.created_at) FROM automatic_standby_events events WHERE events.standby_id = standby.id
                    AND events.kind IN ('released', 'cancelled')) AS ended_at,
                (SELECT count(*) FROM automatic_standby_events events WHERE events.standby_id = standby.id AND events.kind = 'used') AS used")
            ->get();

        $standby = [];
        foreach ($rows as $row) {
            $standby[] = ['campaign_id' => (string) $row->business_campaign_id, 'placed_at' => $this->time($row->placed_at),
                'ended_at' => $this->optional($row->ended_at), 'used' => (int) $row->used];
        }

        return $standby;
    }

    private function time(mixed $value): string
    {
        return CarbonImmutable::parse(is_string($value) ? $value : 'now')->utc()->toIso8601String();
    }

    private function optional(mixed $value): ?string
    {
        return is_string($value) ? $this->time($value) : null;
    }
}
