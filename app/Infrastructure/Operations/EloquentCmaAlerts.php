<?php

declare(strict_types=1);

namespace App\Infrastructure\Operations;

use App\Application\Operations\Contracts\CmaAlerts;
use Carbon\CarbonImmutable;
use DateTimeInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/** `cma_alerts`, raised idempotently by its unique trigger and subject; the whole-market halts are read from `secondary_halts`. */
final readonly class EloquentCmaAlerts implements CmaAlerts
{
    public function marketHalts(): array
    {
        $halts = DB::table('secondary_halts')
            ->whereNull('business_campaign_id')
            ->orderBy('halted_at')
            ->orderBy('id')
            ->get(['id', 'reason', 'halted_at'])
            ->all();

        return array_values(array_map(fn (object $halt): array => [
            'id' => (string) $halt->id,
            'reason' => (string) $halt->reason,
            'halted_at' => CarbonImmutable::parse((string) $halt->halted_at)->toIso8601String(),
        ], $halts));
    }

    public function raise(string $trigger, string $subjectId, string $summary, DateTimeInterface $at): bool
    {
        return DB::table('cma_alerts')->insertOrIgnore([
            'id' => strtolower((string) Str::ulid()),
            'trigger' => $trigger,
            'subject_id' => $subjectId,
            'summary' => $summary,
            'raised_at' => CarbonImmutable::instance($at),
        ]) === 1;
    }

    public function latest(int $limit): array
    {
        $alerts = DB::table('cma_alerts')
            ->orderByDesc('raised_at')
            ->orderByDesc('id')
            ->limit($limit)
            ->get()
            ->all();

        return array_values(array_map(fn (object $alert): array => [
            'id' => (string) $alert->id,
            'trigger' => match ((string) $alert->trigger) {
                'cpa_deadline_missed' => 'cpa_deadline_missed',
                'reconciliation_break' => 'reconciliation_break',
                default => 'market_halted',
            },
            'subject_id' => (string) $alert->subject_id,
            'summary' => (string) $alert->summary,
            'raised_at' => CarbonImmutable::parse((string) $alert->raised_at)->toIso8601String(),
            'delivered_at' => $alert->delivered_at === null ? null : CarbonImmutable::parse((string) $alert->delivered_at)->toIso8601String(),
        ], $alerts));
    }
}
