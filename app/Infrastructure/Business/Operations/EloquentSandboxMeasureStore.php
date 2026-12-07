<?php

declare(strict_types=1);

namespace App\Infrastructure\Business\Operations;

use App\Application\Operations\Contracts\SandboxMeasureStore;
use App\Models\BusinessApplicationQuote;
use App\Models\BusinessExposureReservation;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

/**
 * Works out the CMA sandbox measures straight from the retained records (BRS v4.1 ADM-R12). Windows:
 * the last 12 weeks for flows, all time for investor and prospectus shares.
 */
final class EloquentSandboxMeasureStore implements SandboxMeasureStore
{
    private const int WINDOW_DAYS = 84;

    public function figures(string $now): array
    {
        $at = CarbonImmutable::parse($now)->utc();
        $since = $at->subDays(self::WINDOW_DAYS)->toIso8601String();

        return [
            'listing_to_disbursement' => $this->number(DB::selectOne("SELECT percentile_cont(0.5) WITHIN GROUP (ORDER BY hours) AS value FROM (
                SELECT extract(epoch FROM (min(events.created_at) - campaigns.live_at)) / 3600 AS hours
                FROM disbursement_events events JOIN disbursements ON disbursements.id = events.disbursement_id
                JOIN business_campaigns campaigns ON campaigns.id = disbursements.business_campaign_id
                WHERE events.kind = 'succeeded' GROUP BY campaigns.id, campaigns.live_at HAVING min(events.created_at) >= ?) paid", [$since])),
            'small_first_investment' => $this->number(DB::selectOne('SELECT 100.0 * avg(CASE WHEN principal <= 50000 THEN 1 ELSE 0 END) AS value FROM (
                SELECT DISTINCT ON (reservations.party_id) reservations.principal FROM primary_commitments commitments
                JOIN primary_reservations reservations ON reservations.id = commitments.primary_reservation_id
                ORDER BY reservations.party_id, commitments.confirmed_at, commitments.id) firsts')),
            'automatic_money_share' => $this->number(DB::selectOne('SELECT 100.0 * sum(CASE WHEN automatic.id IS NULL THEN 0 ELSE reservations.principal END)
                / nullif(sum(reservations.principal), 0) AS value FROM primary_commitments commitments
                JOIN primary_reservations reservations ON reservations.id = commitments.primary_reservation_id
                LEFT JOIN automatic_commitments automatic ON automatic.primary_reservation_id = reservations.id
                WHERE commitments.confirmed_at >= ? AND NOT EXISTS (SELECT 1 FROM primary_held_claim_releases releases
                    WHERE releases.primary_reservation_id = reservations.id)', [$since])),
            'automatic_kept_on' => $this->number(DB::selectOne('SELECT 100.0 * avg(CASE WHEN latest.enabled THEN 1 ELSE 0 END) AS value FROM (
                SELECT DISTINCT ON (party_id) party_id, enabled FROM automatic_investing_settings ORDER BY party_id, revision DESC) latest
                WHERE (SELECT min(created_at) FROM automatic_investing_settings first WHERE first.party_id = latest.party_id AND first.enabled) <= ?',
                [$at->subMonthsNoOverflow(3)->toIso8601String()])),
            'resale_fill' => $this->resaleFill($since),
            'prospectus_corrections' => $this->number(DB::selectOne("SELECT 100.0 * avg(CASE WHEN signed > 1 THEN 1 ELSE 0 END) AS value FROM (
                SELECT count(*) AS signed FROM business_prospectus_versions WHERE kind = 'signed' GROUP BY business_application_id) prospectuses")),
            'retail_concentration' => $this->number(DB::selectOne('SELECT 100.0 * avg(CASE WHEN largest <= 0.25 * total THEN 1 ELSE 0 END) AS value FROM (
                SELECT by_business.party_id, max(by_business.units) AS largest, sum(by_business.units) AS total FROM (
                    SELECT holdings.party_id, campaigns.business_id, sum(holdings.units) AS units FROM primary_holdings holdings
                    JOIN business_campaigns campaigns ON campaigns.id = holdings.business_campaign_id
                    GROUP BY holdings.party_id, campaigns.business_id) by_business
                GROUP BY by_business.party_id
                HAVING (SELECT min(issued_at) FROM primary_holdings first WHERE first.party_id = by_business.party_id) <= ?) investors
                WHERE NOT EXISTS (SELECT 1 FROM institutional_investors institutions WHERE institutions.party_id = investors.party_id)',
                [$at->subMonthsNoOverflow(6)->toIso8601String()])),
            'reconciliation_variance' => (float) DB::table('reconciliation_variances')->where('business_date', '>=', $at->subDays(30)->toDateString())->count(),
            // A complaint counts once it was resolved inside 48 hours or its 48 hours have run out (QA #1011).
            'complaints_48h' => $this->number(DB::selectOne("SELECT 100.0 * avg(CASE WHEN in_time THEN 1 ELSE 0 END) AS value FROM (
                SELECT complaints.created_at, EXISTS (SELECT 1 FROM complaint_messages messages WHERE messages.complaint_id = complaints.id
                    AND messages.resolves AND messages.created_at <= complaints.created_at + interval '48 hours') AS in_time
                FROM complaints WHERE complaints.created_at >= ? AND complaints.created_at <= ?) due
                WHERE in_time OR due.created_at <= ?", [$since, $at->toIso8601String(), $at->subHours(48)->toIso8601String()])),
        ];
    }

    public function raiseListings(): array
    {
        $listings = [];
        foreach (DB::table('business_campaigns')->orderBy('live_at')->orderBy('id')->get(['id', 'business_id', 'live_at']) as $row) {
            $listings[(string) $row->business_id][(string) $row->id] = CarbonImmutable::parse((string) $row->live_at)->utc()->toIso8601String();
        }

        return $listings;
    }

    public function save(string $weekStart, array $values, string $measuredAt): void
    {
        $rows = [];
        foreach ($values as $measure => $value) {
            $rows[] = ['week_start' => $weekStart, 'measure' => $measure, 'value' => $value, 'measured_at' => $measuredAt];
        }
        DB::table('sandbox_measure_weeks')->upsert($rows, ['week_start', 'measure'], ['value', 'measured_at']);
    }

    public function weeks(string $since): array
    {
        $weeks = [];
        foreach (DB::table('sandbox_measure_weeks')->where('week_start', '>=', $since)->orderBy('week_start')->orderBy('measure')->get() as $row) {
            $week = CarbonImmutable::parse((string) $row->week_start)->toDateString();
            $weeks[$week] ??= ['week_start' => $week, 'values' => []];
            $weeks[$week]['values'][(string) $row->measure] = is_numeric($row->value) ? (float) $row->value : null;
        }

        return array_values($weeks);
    }

    /** Median hours a Strong or Stable note's resale listing took to sell, over listings sold in the window. */
    private function resaleFill(string $since): ?float
    {
        $hours = [];
        $bands = [];
        $sold = DB::table('secondary_listings')->where('state', 'sold')->where('updated_at', '>=', $since)
            ->orderBy('updated_at')->get(['business_campaign_id', 'listed_at', 'updated_at']);
        foreach ($sold as $listing) {
            $campaignId = (string) $listing->business_campaign_id;
            $bands[$campaignId] ??= $this->band($campaignId);
            if (in_array($bands[$campaignId], ['strong', 'stable'], true)) {
                $hours[] = (CarbonImmutable::parse((string) $listing->updated_at)->getTimestamp() - CarbonImmutable::parse((string) $listing->listed_at)->getTimestamp()) / 3600;
            }
        }
        if ($hours === []) {
            return null;
        }
        sort($hours);
        $middle = intdiv(count($hours), 2);

        return round(count($hours) % 2 === 1 ? $hours[$middle] : ($hours[$middle - 1] + $hours[$middle]) / 2, 2);
    }

    /** The rating band the note was priced at, from the quote its exposure reservation carried. */
    private function band(string $campaignId): string
    {
        $reservationId = DB::table('business_campaigns')->where('id', $campaignId)->value('exposure_reservation_id');
        $reservation = is_string($reservationId) ? BusinessExposureReservation::query()->whereKey($reservationId)->first() : null;
        $quoteId = $reservation?->payload['quote_id'] ?? null;
        $quote = is_string($quoteId) ? BusinessApplicationQuote::query()->whereKey($quoteId)->first() : null;

        return $quote === null ? '' : strtolower((string) data_get($quote->payload, 'result.scorecard.band', ''));
    }

    private function number(mixed $row): ?float
    {
        $value = is_object($row) ? ($row->value ?? null) : null;

        return is_numeric($value) ? round((float) $value, 2) : null;
    }
}
