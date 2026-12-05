<?php

declare(strict_types=1);

namespace App\Application\Operations;

use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Operations\Contracts\MarketBalanceStore;
use Carbon\CarbonImmutable;

/**
 * Admin's market balance screen (BRS v4.1 ADM-R10), read under `primary.view`: the newest day's
 * figures and a 12-week trend, one point a week from the last day calculated in it.
 *
 * @phpstan-type TrendWeek array{week_start: string, balance: string|null, queue_wait: int|null, idle: string|null, distressed_room: int|null}
 */
final readonly class ReadMarketBalance
{
    public const int WEEKS = 12;

    public function __construct(private MarketBalanceStore $store, private AuthorizeStaffPermission $staff) {}

    /** @return array{latest: array<string, mixed>|null, trend: list<TrendWeek>} */
    public function handle(int $actorId): array
    {
        $this->staff->check($actorId, 'primary.view');
        $monday = CarbonImmutable::now('Africa/Kigali')->startOfWeek(CarbonImmutable::MONDAY);
        $first = $monday->subWeeks(self::WEEKS - 1);
        $days = $this->store->since($first->toDateString());
        $lastOfWeek = [];
        foreach ($days as $day) {
            $lastOfWeek[CarbonImmutable::parse($day['day'])->startOfWeek(CarbonImmutable::MONDAY)->toDateString()] = $day['figures'];
        }
        $trend = [];
        for ($week = 0; $week < self::WEEKS; $week++) {
            $start = $first->addWeeks($week)->toDateString();
            $figures = $lastOfWeek[$start] ?? null;
            $trend[] = ['week_start' => $start, 'balance' => self::text(data_get($figures, 'balance.balance')),
                'queue_wait' => self::whole(data_get($figures, 'queue_wait.days')), 'idle' => self::text(data_get($figures, 'idle.average')),
                'distressed_room' => self::whole(data_get($figures, 'distressed.room'))];
        }

        return ['latest' => $days === [] ? null : end($days)['figures'], 'trend' => $trend];
    }

    private static function text(mixed $value): ?string
    {
        return is_string($value) ? $value : null;
    }

    private static function whole(mixed $value): ?int
    {
        return is_int($value) ? $value : null;
    }
}
