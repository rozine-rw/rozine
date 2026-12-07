<?php

declare(strict_types=1);

namespace App\Application\Map\Contracts;

/**
 * Counts how the Portfolio map is used (BRS v4.1 ADM-R13), once a day per Investor and kind, and
 * reads the aggregate figures behind Admin's map, alerts and perks page. No position is ever kept.
 *
 * @phpstan-import-type Terms from \App\Domain\Perks\PerkTerms
 *
 * @phpstan-type Week array{week_start: string, map_users: int, raising_users: int, map_investments: int,
 *     alerts_sent: int, alerts_opened: int, perk_uses_after_alert: int}
 * @phpstan-type Month array{month: string, uses: int, claims: int, decided: int, upheld: int}
 * @phpstan-type LivePerk array{business_id: string, name: string, terms: Terms, uses: int, limit: string}
 * @phpstan-type Figures array{weeks: list<Week>, investors: int, alerts_on: int, offering: int, paused: int, ended: int,
 *     months: list<Month>, live: list<LivePerk>}
 */
interface MapUsage
{
    /** @param  'opened'|'raising'|'deal'  $kind */
    public function record(int $userId, string $kind, ?string $campaignId, string $day): void;

    /**
     * The aggregate figures for the weeks starting on each Monday given (Kigali days), the months
     * given, and the current month's live perks.
     *
     * @param  list<string>  $weekStarts
     * @param  list<string>  $months
     * @return Figures
     */
    public function figures(array $weekStarts, array $months, string $currentMonth): array;
}
