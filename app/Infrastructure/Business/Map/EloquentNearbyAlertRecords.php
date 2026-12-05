<?php

declare(strict_types=1);

namespace App\Infrastructure\Business\Map;

use App\Application\Map\Contracts\NearbyAlertRecords;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

final class EloquentNearbyAlertRecords implements NearbyAlertRecords
{
    public function consent(int $userId): ?array
    {
        $row = DB::table('nearby_alert_consents')->where('user_id', $userId)->whereNull('withdrawn_at')->first(['wording_version', 'given_at']);

        return $row === null ? null : ['wording_version' => (string) $row->wording_version,
            'given_at' => CarbonImmutable::parse((string) $row->given_at)->utc()->toIso8601String()];
    }

    public function give(int $userId, string $wordingVersion, CarbonImmutable $at): void
    {
        DB::transaction(function () use ($userId, $wordingVersion, $at): void {
            DB::select('SELECT pg_advisory_xact_lock(hashtextextended(?, 0))', ['nearby-alerts|'.$userId]);
            $current = $this->consent($userId);
            if ($current !== null && $current['wording_version'] === $wordingVersion) {
                return;
            }
            if ($current !== null) {
                $this->withdraw($userId, $at);
            }
            DB::table('nearby_alert_consents')->insert(['id' => strtolower((string) Str::ulid()), 'user_id' => $userId, 'wording_version' => $wordingVersion, 'given_at' => $at]);
        });
    }

    public function withdraw(int $userId, CarbonImmutable $at): void
    {
        DB::table('nearby_alert_consents')->where('user_id', $userId)->whereNull('withdrawn_at')->update(['withdrawn_at' => $at]);
    }

    public function locked(int $userId, callable $operation): mixed
    {
        return DB::transaction(function () use ($userId, $operation): mixed {
            DB::select('SELECT pg_advisory_xact_lock(hashtextextended(?, 0))', ['nearby-alerts|'.$userId]);

            return $operation();
        });
    }

    public function sentFor(int $userId, string $requestId): ?array
    {
        $row = DB::table('nearby_alerts')->where('user_id', $userId)->where('request_id', $requestId)->first(['id', 'business_id', 'sent_at']);

        return $row === null ? null : ['id' => (string) data_get($row, 'id'), 'business_id' => (string) data_get($row, 'business_id'),
            'sent_at' => CarbonImmutable::parse((string) data_get($row, 'sent_at'))->utc()->toIso8601String()];
    }

    public function sentSince(int $userId, CarbonImmutable $since): array
    {
        /** @var array<string, int> $counts */
        $counts = DB::table('nearby_alerts')->where('user_id', $userId)->where('sent_at', '>=', $since)
            ->groupBy('business_id')->selectRaw('business_id, count(*) AS sent')->pluck('sent', 'business_id')
            ->map(fn (mixed $sent): int => (int) $sent)->all();

        return $counts;
    }

    public function record(int $userId, string $businessId, string $requestId, CarbonImmutable $at): array
    {
        $id = strtolower((string) Str::ulid());
        DB::table('nearby_alerts')->insert(['id' => $id, 'user_id' => $userId, 'business_id' => $businessId, 'sent_at' => $at, 'request_id' => $requestId]);

        return ['id' => $id, 'business_id' => $businessId, 'sent_at' => $at->utc()->toIso8601String()];
    }

    public function opened(int $userId, string $alertId, CarbonImmutable $at): bool
    {
        $row = DB::table('nearby_alerts')->where('id', strtolower($alertId))->where('user_id', $userId)->first(['opened_at']);
        if ($row === null) {
            return false;
        }
        if ($row->opened_at === null) {
            DB::table('nearby_alerts')->where('id', strtolower($alertId))->whereNull('opened_at')->update(['opened_at' => $at]);
        }

        return true;
    }
}
