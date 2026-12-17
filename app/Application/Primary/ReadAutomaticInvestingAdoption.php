<?php

declare(strict_types=1);

namespace App\Application\Primary;

use App\Application\Primary\Contracts\AutomaticInvestingStore;
use Carbon\CarbonImmutable;

/**
 * How investors set up automatic investing (BRS v4.1 ADM-R09), for the admin Primary Market page, so
 * Rozine knows what investors want and can find businesses to match. Everyone, retail and institutions:
 * the share with it on, switched off, or never switched on (opted out at sign-up or later); then, among
 * those with it on, each INV-R04 setting: investing style, monthly budget band, "Reinvest balance" and
 * the sectors excluded, plus the share who reached their budget last month. Trends read the share on by
 * week and by month. Aggregates only: a group, or a base, of fewer than ten investors is hidden (null),
 * so no figure points at one investor. Read live from the versioned settings, so it is never staler than a day.
 *
 * Inference (no BRS opt-out step at sign-up exists): "opted out" is an investor who never switched it
 * on, with or without saved settings; "switched off" is one who had it on and turned it off.
 *
 * @phpstan-import-type Revision from AutomaticInvestingStore
 * @phpstan-import-type AdoptionInvestor from AutomaticInvestingStore
 *
 * @phpstan-type Share array{key: string, pct: string}
 * @phpstan-type Settings array{styles: list<Share>, budgets: list<Share>, reinvest_pct: string, excluded: list<Share>}
 * @phpstan-type Segment array{key: string, group: array{investors: int, enabled: int, status: list<Share>, settings: Settings|null,
 *     budget_reached_pct: string|null}|null}
 * @phpstan-type Point array{at: string, on_pct: string|null}
 * @phpstan-type Adoption array{as_of: string, min_group: int, budget_month: string, segments: list<Segment>, weekly: list<Point>, monthly: list<Point>}
 */
final readonly class ReadAutomaticInvestingAdoption
{
    /** Any group of fewer than this many investors is hidden (ADM-R09). */
    public const int MIN_GROUP = 10;

    private const string ZONE = 'Africa/Kigali';

    private const array STYLES = ['steady', 'balanced', 'ambitious'];

    /** Monthly budget bands in RWF, from (included) and to (excluded); the institutions' RWF 30M minimum is its own band. */
    private const array BUDGETS = ['under_50k' => [0, 50_000], '50k_200k' => [50_000, 200_000], '200k_1m' => [200_000, 1_000_000],
        '1m_30m' => [1_000_000, 30_000_000], '30m_up' => [30_000_000, PHP_INT_MAX]];

    public function __construct(private AutomaticInvestingStore $store) {}

    /** @return Adoption */
    public function handle(?CarbonImmutable $now = null): array
    {
        $now = ($now ?? CarbonImmutable::now())->setTimezone(self::ZONE);
        $investors = $this->store->investors();
        $history = [];
        foreach ($this->store->revisions() as $revision) {
            $history[$revision['party_id']][] = $revision;
        }
        $month = $now->startOfMonth();
        $received = $this->store->receivedBetween($month->subMonth()->utc()->toIso8601String(), $month->utc()->toIso8601String());
        $segments = [];
        foreach (['all' => null, 'retail' => false, 'institution' => true] as $key => $institution) {
            $members = array_values(array_filter($investors, fn (array $investor): bool => $institution === null || $investor['institution'] === $institution));
            $segments[] = $this->segment($key, $members, $history, $received, $month);
        }
        $weekly = [];
        for ($week = 7; $week >= 0; $week--) {
            $weekly[] = $this->point($investors, $history, $now->subWeeks($week));
        }
        $monthly = [];
        // One point per month (QA #957): each past month read at its end, the current one to date.
        for ($back = 5; $back >= 1; $back--) {
            $monthly[] = $this->point($investors, $history, $month->subMonths($back - 1), $month->subMonths($back));
        }
        $monthly[] = $this->point($investors, $history, $now);

        return ['as_of' => $now->toIso8601String(), 'min_group' => self::MIN_GROUP, 'budget_month' => $month->subMonth()->format('Y-m'),
            'segments' => $segments, 'weekly' => $weekly, 'monthly' => $monthly];
    }

    /**
     * @param  list<AdoptionInvestor>  $members
     * @param  array<string, list<Revision>>  $history
     * @param  array<string, int>  $received
     * @return Segment
     */
    private function segment(string $key, array $members, array $history, array $received, CarbonImmutable $month): array
    {
        $count = count($members);
        $status = ['on' => 0, 'switched_off' => 0, 'opted_out' => 0];
        $on = [];
        $reached = 0;
        $measured = 0;
        foreach ($members as $member) {
            $revisions = $history[$member['party_id']] ?? [];
            $current = $revisions === [] ? null : $revisions[count($revisions) - 1];
            $wasOn = array_filter($revisions, fn (array $revision): bool => $revision['enabled']) !== [];
            if ($current !== null && $current['enabled']) {
                $on[] = $current;
            }
            $status[$current !== null && $current['enabled'] ? 'on' : ($wasOn ? 'switched_off' : 'opted_out')]++;
            $atMonthEnd = self::asOf($revisions, $month);
            if ($atMonthEnd !== null && $atMonthEnd['enabled']) {
                $measured++;
                $reached += ($received[$member['party_id']] ?? 0) >= $atMonthEnd['monthly_budget'] ? 1 : 0;
            }
        }
        if ($count < self::MIN_GROUP) {
            return ['key' => $key, 'group' => null];
        }

        return ['key' => $key, 'group' => ['investors' => $count, 'enabled' => count($on),
            'status' => array_map(fn (string $state, int $times): array => ['key' => $state, 'pct' => self::pct($times, $count)], array_keys($status), $status),
            'settings' => count($on) >= self::MIN_GROUP ? self::settings($on) : null,
            'budget_reached_pct' => $measured >= self::MIN_GROUP ? self::pct($reached, $measured) : null]];
    }

    /**
     * Each INV-R04 setting's adoption among the investors with it on (at least ten of them).
     *
     * @param  list<Revision>  $on
     * @return Settings
     */
    private static function settings(array $on): array
    {
        $enabled = count($on);
        $share = fn (callable $test): string => self::pct(count(array_filter($on, $test)), $enabled);
        $budgets = [];
        foreach (self::BUDGETS as $band => [$from, $to]) {
            $budgets[] = ['key' => $band, 'pct' => $share(fn (array $settings): bool => $settings['monthly_budget'] >= $from && $settings['monthly_budget'] < $to)];
        }
        $sectors = array_count_values(array_merge([], ...array_map(fn (array $settings): array => array_values(array_unique($settings['excluded_sectors'])), $on)));
        arsort($sectors);

        return ['styles' => array_map(fn (string $style): array => ['key' => $style, 'pct' => $share(fn (array $settings): bool => $settings['style'] === $style)], self::STYLES),
            'budgets' => $budgets, 'reinvest_pct' => $share(fn (array $settings): bool => $settings['reinvest']),
            'excluded' => array_map(fn (int|string $sector, int $times): array => ['key' => (string) $sector, 'pct' => self::pct($times, $enabled)], array_keys($sectors), $sectors)];
    }

    /**
     * The share of investors with it on at a moment, hidden while fewer than ten were investors then.
     * A month point is read at the month's end and dated by its first day (`$label`).
     *
     * @param  list<AdoptionInvestor>  $investors
     * @param  array<string, list<Revision>>  $history
     * @return Point
     */
    private function point(array $investors, array $history, CarbonImmutable $at, ?CarbonImmutable $label = null): array
    {
        $then = array_filter($investors, fn (array $investor): bool => CarbonImmutable::parse($investor['since']) <= $at);
        $on = array_filter($then, fn (array $investor): bool => self::asOf($history[$investor['party_id']] ?? [], $at)['enabled'] ?? false);

        return ['at' => ($label ?? $at)->toIso8601String(), 'on_pct' => count($then) >= self::MIN_GROUP ? self::pct(count($on), count($then)) : null];
    }

    /**
     * The revision in force just before a moment.
     *
     * @param  list<Revision>  $revisions
     * @return Revision|null
     */
    private static function asOf(array $revisions, CarbonImmutable $at): ?array
    {
        $before = array_filter($revisions, fn (array $revision): bool => CarbonImmutable::parse($revision['saved_at']) < $at);

        return $before === [] ? null : $before[array_key_last($before)];
    }

    /** A whole percent, rounded half up; the whole is never zero where this is called. */
    private static function pct(int $part, int $whole): string
    {
        return (string) intdiv($part * 200 + $whole, $whole * 2);
    }
}
