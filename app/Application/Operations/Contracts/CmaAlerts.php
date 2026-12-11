<?php

declare(strict_types=1);

namespace App\Application\Operations\Contracts;

use DateTimeInterface;

/**
 * The CMA alert outbox (BRS v4.2 ADM-R07). An alert is raised once for its trigger and subject and
 * is never changed except to be marked delivered; until the CMA names a delivery route it stays in
 * the outbox, which the supervisor seat and staff read.
 *
 * @phpstan-type Trigger 'cpa_deadline_missed'|'reconciliation_break'|'market_halted'
 * @phpstan-type Alert array{id: string, trigger: Trigger, subject_id: string, summary: string, raised_at: string, delivered_at: string|null}
 * @phpstan-type MarketHalt array{id: string, reason: string, halted_at: string}
 */
interface CmaAlerts
{
    /**
     * Every halt of the whole resale market ever recorded (SEC-R08), lifted or not, oldest first, so
     * even a short halt is reported.
     *
     * @return list<MarketHalt>
     */
    public function marketHalts(): array;

    /**
     * Puts one alert in the outbox. True only the first time for this trigger and subject.
     *
     * @param  Trigger  $trigger
     */
    public function raise(string $trigger, string $subjectId, string $summary, DateTimeInterface $at): bool;

    /**
     * The latest alerts, newest first.
     *
     * @return list<Alert>
     */
    public function latest(int $limit): array;
}
