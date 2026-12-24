<?php

declare(strict_types=1);

namespace App\Infrastructure\Business\Operations;

use App\Application\Operations\Contracts\MarketBalanceStore;
use App\Models\BusinessApplicationQuote;
use App\Models\BusinessApplicationRelease;
use App\Models\BusinessExposureReservation;
use Carbon\CarbonImmutable;
use Illuminate\Database\Query\Builder as QueryBuilder;
use Illuminate\Support\Facades\DB;

/** Reads approved raises from releases and scheduled raises; keeps one row of figures a Kigali day in `market_balance_days`. */
final class EloquentMarketBalanceStore implements MarketBalanceStore
{
    public function approvedRaises(): array
    {
        $raises = [];
        $released = BusinessApplicationRelease::query()
            ->whereNotExists(fn (QueryBuilder $query): QueryBuilder => $query->selectRaw('1')->from('business_campaigns')
                ->whereColumn('business_campaigns.business_application_id', 'business_application_releases.business_application_id'))
            ->whereNotExists(fn (QueryBuilder $query): QueryBuilder => $query->selectRaw('1')->from('scheduled_raises')
                ->whereColumn('scheduled_raises.business_application_id', 'business_application_releases.business_application_id'))
            ->whereNotExists(fn (QueryBuilder $query): QueryBuilder => $query->selectRaw('1')->from('business_application_closures')
                ->whereColumn('business_application_closures.business_application_id', 'business_application_releases.business_application_id'))
            ->orderBy('created_at')->orderBy('id')->get();
        foreach ($released as $release) {
            $reservation = BusinessExposureReservation::query()->find($release->exposure_reservation_id);
            $quoteId = $reservation?->payload['quote_id'] ?? null;
            $quote = is_string($quoteId) ? BusinessApplicationQuote::query()->whereKey($quoteId)->first() : null;
            // A release is always accepted on a quote; one whose quote is gone is left out rather than counted as nothing.
            if ($quote !== null) {
                $raises[] = ['business_id' => $release->business_id, 'units' => (int) data_get($quote->payload, 'result.capacity.offer.units', 0),
                    'unit_price' => (int) $reservation->unit_price,
                    'band' => strtolower((string) data_get($quote->payload, 'result.scorecard.band', '')),
                    'term_months' => $this->term($release->business_application_id),
                    'industry' => (string) (DB::table('business_profiles')->where('id', $release->business_id)->value('profile->industry') ?? ''), 'kind' => 'released'];
            }
        }
        $waiting = DB::table('scheduled_raises')
            ->whereNotExists(fn (QueryBuilder $query): QueryBuilder => $query->selectRaw('1')->from('scheduled_raise_outcomes')
                ->whereColumn('scheduled_raise_outcomes.scheduled_raise_id', 'scheduled_raises.id'))
            ->orderBy('approved_at')->orderBy('id')->get(['business_id', 'business_application_id', 'units', 'principal', 'band', 'industry']);
        foreach ($waiting as $raise) {
            $raises[] = ['business_id' => (string) $raise->business_id, 'units' => (int) $raise->units,
                'unit_price' => intdiv((int) $raise->principal, max(1, (int) $raise->units)), 'band' => strtolower((string) $raise->band),
                'term_months' => $this->term((string) $raise->business_application_id), 'industry' => (string) $raise->industry, 'kind' => 'scheduled'];
        }

        return $raises;
    }

    public function queueWaitDays(string $today): ?int
    {
        $newest = DB::table('scheduled_raises')->leftJoin('scheduled_raise_checks', 'scheduled_raise_checks.scheduled_raise_id', '=', 'scheduled_raises.id')
            ->whereNotExists(fn (QueryBuilder $query): QueryBuilder => $query->selectRaw('1')->from('scheduled_raise_outcomes')
                ->whereColumn('scheduled_raise_outcomes.scheduled_raise_id', 'scheduled_raises.id'))
            ->orderByDesc('scheduled_raises.approved_at')->orderByDesc('scheduled_raises.id')->first(['scheduled_raise_checks.expected_on']);
        if ($newest === null) {
            return 0;
        }
        $expected = data_get($newest, 'expected_on');

        return $expected === null ? null : max(0, (int) CarbonImmutable::parse($today)->diffInDays(CarbonImmutable::parse(substr((string) $expected, 0, 10)), false));
    }

    public function save(string $day, array $figures): void
    {
        DB::table('market_balance_days')->upsert([['day' => $day, 'figures' => json_encode($figures, JSON_THROW_ON_ERROR), 'calculated_at' => now('UTC')]],
            ['day'], ['figures', 'calculated_at']);
    }

    public function since(string $day): array
    {
        return array_values(array_map(self::day(...), DB::table('market_balance_days')->where('day', '>=', $day)->orderBy('day')->get()->all()));
    }

    public function before(string $day): ?array
    {
        $row = DB::table('market_balance_days')->where('day', '<', $day)->orderByDesc('day')->first();

        return $row === null ? null : self::day($row);
    }

    private function term(string $applicationId): int
    {
        return (int) (DB::table('business_applications')->where('id', $applicationId)->value('draft->term_months') ?? 0);
    }

    /** @return array{day: string, figures: array<string, mixed>} */
    private static function day(object $row): array
    {
        /** @var array<string, mixed> $figures */
        $figures = json_decode((string) data_get($row, 'figures'), true, flags: JSON_THROW_ON_ERROR);

        return ['day' => substr((string) data_get($row, 'day'), 0, 10), 'figures' => $figures];
    }
}
