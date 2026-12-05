<?php

declare(strict_types=1);

namespace App\Application\Business\Contracts;

/**
 * Raises a Business published while raise scheduling is on (BRS v4.1 NOTE-R03) that have not opened
 * yet. Each keeps the Business's signed publish request; opening it lists the raise exactly as an
 * immediate publish would, from that moment, for its full 30 days. Grants nothing: the caller is the
 * scheduler.
 *
 * @phpstan-type WaitingRaise array{id: string, business_id: string, application_id: string, units: int, principal: int,
 *     industry: string, band: string, approved_at: string, scheduled_at: string, refresh_requested: bool}
 */
interface ScheduledRaises
{
    /**
     * The share of a raise, in percent, that automatic-investing money must be ready for before it
     * opens. 0 means scheduling is off and every raise opens at once.
     */
    public function openPercent(): int;

    /**
     * Every scheduled raise still waiting, in approval order (oldest staff release first).
     *
     * @return list<WaitingRaise>
     */
    public function waiting(): array;

    /** Records the latest check: the matching units, the raise's place in the queue and the expected opening date, null while unknown. */
    public function check(string $id, int $matchedUnits, int $position, ?string $expectedOn): void;

    /**
     * Asks the Business, once, to upload its latest month of statements after 14 days waiting.
     *
     * @return bool true when the request was made now, false when it was made before
     */
    public function requestRefresh(string $id): bool;

    /**
     * Lists the raise now and returns its campaign. When a release check no longer passes it returns
     * null and keeps the refusal as what blocks the raise, which keeps waiting.
     */
    public function open(string $id): ?string;
}
