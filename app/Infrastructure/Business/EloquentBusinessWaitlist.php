<?php

declare(strict_types=1);

namespace App\Infrastructure\Business;

use App\Application\Business\Contracts\BusinessWaitlist;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

final class EloquentBusinessWaitlist implements BusinessWaitlist
{
    public function paused(): bool
    {
        return (bool) (DB::table('onboarding_pace_days')->orderByDesc('day')->value('paused') ?? false);
    }

    public function recordDay(string $day, ?int $queueWaitDays, bool $paused, int $released): void
    {
        DB::table('onboarding_pace_days')->upsert([['day' => $day, 'queue_wait_days' => $queueWaitDays, 'paused' => $paused,
            'released' => $released, 'calculated_at' => now('UTC')]], ['day'], ['queue_wait_days', 'paused', 'released', 'calculated_at']);
    }

    public function isNewApplicant(string $businessId): bool
    {
        return ! DB::table('business_campaigns')->where('business_id', $businessId)->exists()
            && ! DB::table('business_waitlist')->where('business_id', $businessId)->exists();
    }

    public function waiting(): array
    {
        return array_values(DB::table('business_waitlist')->whereNull('released_at')->whereNull('left_at')->orderBy('joined_at')->orderBy('id')
            ->get(['id', 'business_id', 'joined_at', 'expected_start_on'])
            ->map(fn (object $row): array => ['id' => (string) $row->id, 'business_id' => (string) $row->business_id,
                'joined_at' => (string) $row->joined_at, 'expected_start_on' => substr((string) $row->expected_start_on, 0, 10)])->all());
    }

    public function find(string $businessId): ?array
    {
        foreach ($this->waiting() as $index => $entry) {
            if ($entry['business_id'] === $businessId) {
                return ['entry' => $entry, 'position' => $index + 1];
            }
        }

        return null;
    }

    public function join(string $businessId, string $expectedStartOn): bool
    {
        return DB::table('business_waitlist')->insertOrIgnore(['id' => strtolower((string) Str::ulid()), 'business_id' => $businessId,
            'joined_at' => now('UTC'), 'expected_start_on' => $expectedStartOn]) === 1;
    }

    public function reschedule(string $entryId, string $expectedStartOn): void
    {
        DB::table('business_waitlist')->where('id', $entryId)->update(['expected_start_on' => $expectedStartOn]);
    }

    public function release(string $entryId): void
    {
        DB::table('business_waitlist')->where('id', $entryId)->whereNull('released_at')->whereNull('left_at')->update(['released_at' => now('UTC')]);
    }

    public function leave(string $businessId): bool
    {
        return DB::table('business_waitlist')->where('business_id', $businessId)->whereNull('released_at')->whereNull('left_at')
            ->update(['left_at' => now('UTC')]) === 1;
    }
}
