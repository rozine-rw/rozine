<?php

declare(strict_types=1);

namespace App\Application\Map\Contracts;

use Carbon\CarbonImmutable;

/**
 * The Investor's consent to nearby alerts and the alerts sent (BRS v4.1 MAP-R04): which business
 * and when, never where. Consent keeps its wording version and time (KYC-R05).
 *
 * @phpstan-type Consent array{wording_version: string, given_at: string}
 * @phpstan-type SentAlert array{id: string, business_id: string, sent_at: string}
 */
interface NearbyAlertRecords
{
    /** @return Consent|null */
    public function consent(int $userId): ?array;

    /** Records consent under this wording; consent already in force on the same wording is kept. */
    public function give(int $userId, string $wordingVersion, CarbonImmutable $at): void;

    public function withdraw(int $userId, CarbonImmutable $at): void;

    /**
     * Runs the operation holding the Investor's alert lock, so two phones cannot both send the day's alert.
     *
     * @template TResult
     *
     * @param  callable(): TResult  $operation
     * @return TResult
     */
    public function locked(int $userId, callable $operation): mixed;

    /** @return SentAlert|null */
    public function sentFor(int $userId, string $requestId): ?array;

    /**
     * Alerts sent to the Investor since the time, counted by business.
     *
     * @return array<string, int>
     */
    public function sentSince(int $userId, CarbonImmutable $since): array;

    /** @return SentAlert */
    public function record(int $userId, string $businessId, string $requestId, CarbonImmutable $at): array;

    /** Marks the Investor's alert opened (its first tap only); false when it is not theirs. */
    public function opened(int $userId, string $alertId, CarbonImmutable $at): bool;
}
