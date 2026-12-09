<?php

declare(strict_types=1);

use App\Application\Primary\Contracts\AutomaticInvestingStore;
use App\Application\Primary\ReadAutomaticInvestingAdoption;
use App\Models\RoleMembership;
use App\Models\User;
use Carbon\CarbonImmutable;

/**
 * @param  list<array{party_id: string, institution: bool, since: string}>  $investors
 * @param  list<array{party_id: string, enabled: bool, monthly_budget: int, style: string, reinvest: bool, excluded_sectors: list<string>, saved_at: string}>  $revisions
 * @param  array<string, int>  $received
 */
function adoptionStore(array $investors, array $revisions, array $received): void
{
    app()->instance(AutomaticInvestingStore::class, Mockery::mock(AutomaticInvestingStore::class, function ($store) use ($investors, $revisions, $received): void {
        $store->allows('investors')->andReturn($investors);
        $store->allows('revisions')->andReturn($revisions);
        $store->allows('receivedBetween')->with('2026-10-31T22:00:00+00:00', '2026-11-30T22:00:00+00:00')->andReturn($received);
    }));
}

/**
 * @param  list<string>  $excluded
 * @return array{party_id: string, enabled: bool, monthly_budget: int, style: string, reinvest: bool, excluded_sectors: list<string>, saved_at: string}
 */
function adoptionRevision(string $party, bool $enabled, int $budget = 0, string $style = 'balanced', bool $reinvest = false, array $excluded = [],
    string $at = '2026-10-15T10:00:00+00:00'): array
{
    return ['party_id' => $party, 'enabled' => $enabled, 'monthly_budget' => $budget, 'style' => $style, 'reinvest' => $reinvest,
        'excluded_sectors' => $excluded, 'saved_at' => $at];
}

it('reads each group and each setting as aggregates, hiding what fewer than ten investors chose', function (): void {
    $since = '2026-06-01T00:00:00+00:00';
    $investors = [];
    foreach (range(1, 12) as $n) {
        $investors[] = ['party_id' => "r{$n}", 'institution' => false, 'since' => $since];
    }
    foreach (range(1, 10) as $n) {
        $investors[] = ['party_id' => "i{$n}", 'institution' => true, 'since' => $n === 10 ? '2026-11-01T00:00:00+00:00' : $since];
    }
    $styles = [1 => 'balanced', 2 => 'balanced', 3 => 'balanced', 4 => 'balanced', 5 => 'balanced', 6 => 'steady', 7 => 'steady', 8 => 'steady',
        9 => 'ambitious', 10 => 'ambitious'];
    $budgets = [1 => 100_000, 2 => 100_000, 3 => 100_000, 4 => 100_000, 5 => 20_000, 6 => 20_000, 7 => 20_000, 8 => 20_000, 9 => 500_000, 10 => 0];
    $revisions = [];
    foreach (range(1, 10) as $n) {
        $revisions[] = adoptionRevision("r{$n}", true, $budgets[$n], $styles[$n], $n <= 7,
            match ($n) {
                1 => ['Tobacco', 'Tobacco'], 2 => ['Tobacco', 'Hospitality'], default => []
            });
    }
    $revisions[] = adoptionRevision('r11', true, at: '2026-09-01T10:00:00+00:00');
    $revisions[] = adoptionRevision('r11', false, at: '2026-11-20T10:00:00+00:00');
    $revisions[] = adoptionRevision('i1', true, 30_000_000, 'steady');
    $revisions[] = adoptionRevision('i2', true, 30_000_000, 'steady');
    $revisions[] = adoptionRevision('i3', false);
    adoptionStore($investors, $revisions, ['r1' => 100_000, 'r2' => 50_000, 'r5' => 20_000]);

    $adoption = app(ReadAutomaticInvestingAdoption::class)->handle(CarbonImmutable::parse('2026-12-05T06:00:00+00:00'));
    [$all, $retail, $institution] = $adoption['segments'];

    expect($adoption['as_of'])->toBe('2026-12-05T08:00:00+02:00')->and($adoption['min_group'])->toBe(10)->and($adoption['budget_month'])->toBe('2026-11')
        ->and($retail)->toBe(['key' => 'retail', 'group' => ['investors' => 12, 'enabled' => 10,
            'status' => [['key' => 'on', 'pct' => '83'], ['key' => 'switched_off', 'pct' => '8'], ['key' => 'opted_out', 'pct' => '8']],
            'settings' => [
                'styles' => [['key' => 'steady', 'pct' => '30'], ['key' => 'balanced', 'pct' => '50'], ['key' => 'ambitious', 'pct' => '20']],
                'budgets' => [['key' => 'under_50k', 'pct' => '50'], ['key' => '50k_200k', 'pct' => '40'], ['key' => '200k_1m', 'pct' => '10'],
                    ['key' => '1m_30m', 'pct' => '0'], ['key' => '30m_up', 'pct' => '0']],
                'reinvest_pct' => '70', 'excluded' => [['key' => 'Tobacco', 'pct' => '20'], ['key' => 'Hospitality', 'pct' => '10']]],
            'budget_reached_pct' => '30']])
        ->and($institution)->toBe(['key' => 'institution', 'group' => ['investors' => 10, 'enabled' => 2,
            'status' => [['key' => 'on', 'pct' => '20'], ['key' => 'switched_off', 'pct' => '0'], ['key' => 'opted_out', 'pct' => '80']],
            'settings' => null, 'budget_reached_pct' => null]])
        ->and($all['group']['investors'] ?? null)->toBe(22)
        ->and(array_column($all['group']['status'] ?? [], 'pct', 'key'))->toBe(['on' => '55', 'switched_off' => '5', 'opted_out' => '41'])
        ->and(array_column($all['group']['settings']['budgets'] ?? [], 'pct', 'key'))->toMatchArray(['30m_up' => '17'])
        ->and($all['group']['budget_reached_pct'] ?? null)->toBe('25')
        ->and(array_column($adoption['weekly'], 'on_pct', 'at'))->toMatchArray(['2026-10-17T08:00:00+02:00' => '62', '2026-12-05T08:00:00+02:00' => '55'])
        ->and(array_column($adoption['monthly'], 'on_pct', 'at'))->toBe(['2026-07-01T00:00:00+02:00' => '0', '2026-08-01T00:00:00+02:00' => '0',
            '2026-09-01T00:00:00+02:00' => '5', '2026-10-01T00:00:00+02:00' => '62', '2026-11-01T00:00:00+02:00' => '55',
            '2026-12-05T08:00:00+02:00' => '55']);
});

it('hides every group and every trend point while fewer than ten investors exist', function (): void {
    adoptionStore([['party_id' => 'a', 'institution' => false, 'since' => '2026-06-01T00:00:00+00:00']], [adoptionRevision('a', true)], []);

    $adoption = app(ReadAutomaticInvestingAdoption::class)->handle(CarbonImmutable::parse('2026-12-05T06:00:00+00:00'));

    expect(array_column($adoption['segments'], 'group'))->toBe([null, null, null])
        ->and(array_unique(array_column([...$adoption['weekly'], ...$adoption['monthly']], 'on_pct')))->toBe([null]);
});

it('reads investors, every settings revision and the money each Party received from the database', function (): void {
    $membership = RoleMembership::factory()->active()->create();
    $party = (string) $membership->party_id;
    $user = User::factory()->create(['party_id' => $party]);
    $store = app(AutomaticInvestingStore::class);
    $store->append($party, $user->id, ['enabled' => true, 'monthly_budget' => 50_000, 'style' => 'steady', 'reinvest' => false, 'excluded_sectors' => ['Tobacco']]);
    $store->append($party, $user->id, ['enabled' => false, 'monthly_budget' => 50_000, 'style' => 'steady', 'reinvest' => false, 'excluded_sectors' => []]);

    expect($store->investors())->toContain(['party_id' => $party, 'institution' => false, 'since' => $membership->created_at?->toAtomString()])
        ->and(array_map(fn (array $revision): array => [$revision['enabled'], $revision['excluded_sectors']], $store->revisions()))
        ->toBe([[true, ['Tobacco']], [false, []]])
        ->and($store->receivedBetween('2026-01-01T00:00:00+00:00', '2027-01-01T00:00:00+00:00'))->toBe([]);
});
