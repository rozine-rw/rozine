<?php

declare(strict_types=1);

namespace App\Infrastructure\Business\Map;

use App\Application\Map\Contracts\MapUsage;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Map usage rows and the ADM-R13 aggregates. Weeks are Kigali weeks; an investment made from the
 * map is a commitment to a raise confirmed on the day the Investor opened it from the map or the
 * next. A perk use "after an alert" is one at the same business within 2 hours of the alert.
 */
final class EloquentMapUsage implements MapUsage
{
    private const string ZONE = 'Africa/Kigali';

    public function record(int $userId, string $kind, ?string $campaignId, string $day): void
    {
        DB::table('map_usage')->insertOrIgnore(['id' => strtolower((string) Str::ulid()), 'user_id' => $userId, 'day' => $day,
            'kind' => $kind, 'campaign_id' => $campaignId === null ? null : strtolower($campaignId), 'created_at' => now('UTC')]);
    }

    public function figures(array $weekStarts, array $months, string $currentMonth): array
    {
        $weeks = [];
        foreach ($weekStarts as $start) {
            $from = CarbonImmutable::parse($start, self::ZONE);
            $until = $from->addWeek();
            $users = fn (string $kind): int => (int) DB::table('map_usage')->where('kind', $kind)->where('day', '>=', $from->toDateString())
                ->where('day', '<', $until->toDateString())->distinct()->count('user_id');
            $weeks[] = ['week_start' => $start, 'map_users' => $users('opened'), 'raising_users' => $users('raising'),
                'map_investments' => (int) (DB::selectOne(<<<'SQL'
                    SELECT count(DISTINCT c.id) AS made FROM map_usage m
                    JOIN users u ON u.id = m.user_id
                    JOIN primary_reservations r ON r.party_id = u.party_id AND lower(r.business_campaign_id) = m.campaign_id
                    JOIN primary_commitments c ON c.primary_reservation_id = r.id
                    WHERE m.kind = 'deal' AND m.day >= ? AND m.day < ?
                        AND (c.confirmed_at AT TIME ZONE 'Africa/Kigali')::date BETWEEN m.day AND m.day + 1
                    SQL, [$from->toDateString(), $until->toDateString()])->made ?? 0),
                'alerts_sent' => DB::table('nearby_alerts')->where('sent_at', '>=', $from->utc())->where('sent_at', '<', $until->utc())->count(),
                'alerts_opened' => DB::table('nearby_alerts')->where('sent_at', '>=', $from->utc())->where('sent_at', '<', $until->utc())->whereNotNull('opened_at')->count(),
                'perk_uses_after_alert' => (int) (DB::selectOne(<<<'SQL'
                    SELECT count(DISTINCT p.id) AS used FROM perk_uses p
                    JOIN nearby_alerts a ON a.user_id = p.user_id AND a.business_id = p.business_id
                        AND p.scanned_at >= a.sent_at AND p.scanned_at <= a.sent_at + interval '2 hours'
                    WHERE p.scanned_at >= ? AND p.scanned_at < ?
                    SQL, [$from->utc(), $until->utc()])->used ?? 0)];
        }
        $monthly = [];
        foreach ($months as $month) {
            $claims = DB::table('perk_claims')->where('month', $month);
            $monthly[] = ['month' => $month, 'uses' => DB::table('perk_uses')->where('month', $month)->count(), 'claims' => (clone $claims)->count(),
                'decided' => (clone $claims)->whereNotNull('decision')->count(), 'upheld' => (clone $claims)->where('decision', 'upheld')->count()];
        }
        $live = DB::table('investor_perks')->whereNotNull('confirmed_at')->whereNull('ended_at')->whereNull('withdrawn_at');
        $perks = [];
        foreach ((clone $live)->orderBy('confirmed_at')->get() as $perk) {
            /** @var list<array{name: string, price: string}> $items */
            $items = json_decode((string) data_get($perk, 'items'), true);
            /** @var array{limit?: string|int} $affordability */
            $affordability = json_decode((string) data_get($perk, 'affordability'), true);
            $percent = data_get($perk, 'percent');
            $perks[] = ['business_id' => (string) data_get($perk, 'business_id'),
                'name' => (string) (DB::table('business_profiles')->where('id', data_get($perk, 'business_id'))->selectRaw("profile->>'name' AS name")->value('name') ?? 'Business'),
                'terms' => ['kind' => data_get($perk, 'kind') === 'fixed' ? 'fixed' : 'percent', 'percent' => $percent === null ? null : (int) $percent,
                    'max_per_use' => self::whole(data_get($perk, 'max_per_use')), 'fixed_amount' => self::whole(data_get($perk, 'fixed_amount')),
                    'uses_per_month' => (int) data_get($perk, 'uses_per_month'), 'items' => array_map(fn (array $item): array => ['name' => (string) $item['name'],
                        'price' => (string) $item['price']], $items)],
                'uses' => DB::table('perk_uses')->where('perk_id', data_get($perk, 'id'))->where('month', $currentMonth)->count(),
                'limit' => (string) ($affordability['limit'] ?? '0')];
        }

        return ['weeks' => $weeks,
            'investors' => (int) DB::table('primary_holdings')->join('users', 'users.party_id', '=', 'primary_holdings.party_id')->distinct()->count('users.id'),
            'alerts_on' => DB::table('nearby_alert_consents')->whereNull('withdrawn_at')->distinct()->count('user_id'),
            'offering' => (clone $live)->distinct()->count('business_id'),
            'paused' => DB::table('perk_pauses')->where('month', $currentMonth)->whereNull('resumed_at')->count(),
            'ended' => DB::table('investor_perks')->whereNotNull('ended_at')->count(),
            'months' => $monthly, 'live' => $perks];
    }

    private static function whole(mixed $value): ?string
    {
        return $value === null ? null : explode('.', (string) $value)[0];
    }
}
