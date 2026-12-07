<?php

declare(strict_types=1);

namespace App\Application\Map;

use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Map\Contracts\MapUsage;
use App\Domain\Perks\PerkTerms;
use Carbon\CarbonImmutable;

/**
 * Admin's map, alerts and perks figures (BRS v4.1 ADM-R13): whether the map, nearby alerts and
 * perks bring investors back. Aggregates only; no investor location exists to show.
 *
 * @phpstan-import-type Week from MapUsage
 * @phpstan-import-type Month from MapUsage
 *
 * @phpstan-type PerkCost array{business_id: string, name: string, uses: int, cost_at_most: string, limit: string, over: bool}
 * @phpstan-type Measures array{weeks: list<Week>, alerts: array{on: int, investors: int}, perks: array{offering: int, paused: int,
 *     ended: int, months: list<Month>, costs: list<PerkCost>}}
 */
final readonly class MapPerkMeasures
{
    private const int WEEKS = 8;

    private const int MONTHS = 6;

    public function __construct(private MapUsage $usage, private AuthorizeStaffPermission $staff) {}

    /** @param  'opened'|'raising'|'deal'  $kind */
    public function record(int $userId, string $kind, ?string $campaignId): void
    {
        $this->usage->record($userId, $kind, $kind === 'deal' ? $campaignId : null, CarbonImmutable::now('Africa/Kigali')->toDateString());
    }

    /**
     * Read under `primary.view`, as the market's other figures are.
     *
     * @return Measures
     */
    public function handle(int $actorId): array
    {
        $this->staff->check($actorId, 'primary.view');
        $today = CarbonImmutable::now('Africa/Kigali')->startOfDay();
        $monday = $today->startOfWeek(CarbonImmutable::MONDAY);
        $weeks = array_map(fn (int $back): string => $monday->subWeeks($back)->toDateString(), range(self::WEEKS - 1, 0));
        $months = array_map(fn (int $back): string => $today->startOfMonth()->subMonthsNoOverflow($back)->format('Y-m'), range(self::MONTHS - 1, 0));
        $figures = $this->usage->figures($weeks, $months, $today->format('Y-m'));
        $costs = [];
        foreach ($figures['live'] as $perk) {
            $cost = PerkTerms::valueOfOneUse($perk['terms'])->multipliedBy($perk['uses']);
            $costs[] = ['business_id' => $perk['business_id'], 'name' => $perk['name'], 'uses' => $perk['uses'],
                'cost_at_most' => (string) $cost, 'limit' => $perk['limit'], 'over' => $cost->isGreaterThan($perk['limit'])];
        }

        return ['weeks' => $figures['weeks'], 'alerts' => ['on' => $figures['alerts_on'], 'investors' => $figures['investors']],
            'perks' => ['offering' => $figures['offering'], 'paused' => $figures['paused'], 'ended' => $figures['ended'],
                'months' => $figures['months'], 'costs' => $costs]];
    }
}
