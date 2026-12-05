<?php

declare(strict_types=1);

namespace App\Application\Operations\Contracts;

/**
 * Reads the CMA sandbox measures (BRS v4.1 ADM-R12) from the retained records and keeps one value per
 * measure per Kigali week for the 12-week trend.
 *
 * @phpstan-type Week array{week_start: string, values: array<string, float|null>}
 */
interface SandboxMeasureStore
{
    /**
     * Every measure the records answer directly, as of now; null where nothing qualifies yet.
     *
     * @return array<string, float|null>
     */
    public function figures(string $now): array;

    /**
     * Each Business with a raise listed, and when each of its raises was listed, by raise, oldest first.
     *
     * @return array<string, array<string, string>>
     */
    public function raiseListings(): array;

    /** @param  array<string, float|null>  $values */
    public function save(string $weekStart, array $values, string $measuredAt): void;

    /** @return list<Week> oldest first */
    public function weeks(string $since): array;
}
