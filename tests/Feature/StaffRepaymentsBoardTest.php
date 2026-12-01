<?php

declare(strict_types=1);

use App\Application\Environment\EnvironmentIsolation;
use App\Http\Resources\StaffNavigationResource;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\PrimaryIssuanceFixture;
use Tests\Support\StaffFixture;

/*
 * The Repayments board (#815) over the `staff-servicing-read-v1` snapshot (#841): one row per
 * repaying note with its lateness, what is owed and the policy stage due, under PAR30. Read-only.
 * The Risk Center's arrears board is the same read keeping only late or unreadable notes.
 */

/** @param list<string> $roles */
function repaymentsBoardStaff(array $roles): User
{
    $user = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($user, $roles, 'Repayments board observer.');

    return $user;
}

/** @param list<string> $businesses */
function repaymentsBoardSimulation(array $businesses): void
{
    $isolation = Mockery::mock(EnvironmentIsolation::class.'[profile]', [app(), app('config')]);
    $isolation->allows(['profile' => 'uat']);
    app()->instance(EnvironmentIsolation::class, $isolation);
    config(['app.uat_money_simulation' => true, 'app.uat_money_simulation_businesses' => $businesses]);
}

beforeEach(function (): void {
    $this->withoutVite();
    $this->freezeSecond();
    $this->page = function (User $staff, array $query = [], string $route = 'staff.repayments.index'): array {
        $props = [];
        $this->actingAs($staff)->get(route($route, $query))->assertOk()
            ->assertInertia(function (Assert $page) use (&$props): void {
                $page->component('admin/servicing');
                $props = $page->toArray()['props'];
            });

        return $props;
    };
});

it('lists each repaying note with its lateness, what is owed and the policy stage due', function (): void {
    ['campaign' => $campaign, 'instruction' => $instruction] = PrimaryIssuanceFixture::close(now()->toIso8601String());
    repaymentsBoardSimulation([$campaign->businessId]);
    $staff = repaymentsBoardStaff(['treasury']);

    $due = CarbonImmutable::parse($instruction->dueDates[0])->setTimezone('Africa/Kigali')->startOfDay();
    $this->travelTo($due->addDays(31));
    $props = ($this->page)($staff);

    expect($props)->toMatchArray(['contract_version' => 'staff-servicing-read-v1', 'allowed_actions' => [], 'board' => 'repayments',
        'in_arrears' => 1, 'mode' => 'simulation', 'search' => ''])
        ->and($props['coverage'])->toBe(['issued_notes' => 1, 'available_notes' => 1, 'complete' => true])
        ->and($props['par30']['percent'])->toBe('100.000000')->and($props['par30']['threshold_exceeded'])->toBeTrue()
        ->and($props['pd'])->toBe(['state' => 'not_calibrated', 'value' => null])
        ->and($props['nav']['repayments'])->toBe(['url' => '/admin/repayments', 'method' => 'get'])
        ->and($props['notes'])->toHaveCount(1);
    $row = $props['notes'][0];
    expect($row)->toMatchArray(['id' => $campaign->campaignId, 'availability' => 'simulation', 'reason' => null, 'state' => 'overdue',
        'dpd' => 31, 'policy_stage_due' => 'default',
        'link' => ['url' => '/admin/businesses?business='.$campaign->businessId, 'method' => 'get']])
        ->and($row['title'])->toBeString()->and($row['principal_outstanding']['currency'])->toBe('RWF')
        ->and($row['payments_total'])->toBeGreaterThan(0)->and($row['next_due_on'])->toBeString()
        ->and(($this->page)($staff, ['q' => $campaign->campaignId])['notes'])->toHaveCount(1)
        ->and(($this->page)($staff, ['q' => 'Atlantis']))->toMatchArray(['notes' => [], 'search' => 'Atlantis']);
});

it('finds a note by its Business name or a fragment of the Business id, and shows the name (QA #864)', function (): void {
    ['campaign' => $campaign] = PrimaryIssuanceFixture::close(now()->toIso8601String());
    repaymentsBoardSimulation([$campaign->businessId]);
    $staff = repaymentsBoardStaff(['treasury']);
    $name = (string) DB::table('business_profiles')->where('id', $campaign->businessId)->value(DB::raw("profile->>'name'"));

    $row = ($this->page)($staff)['notes'][0];
    expect($name)->not->toBe('')
        ->and($row)->toMatchArray(['business_id' => $campaign->businessId, 'business' => $name])
        ->and(array_column(($this->page)($staff, ['q' => mb_strtoupper($name)])['notes'], 'id'))->toBe([$campaign->campaignId])
        ->and(array_column(($this->page)($staff, ['q' => substr($campaign->businessId, -8)])['notes'], 'id'))->toBe([$campaign->campaignId])
        ->and(array_column(($this->page)($staff, ['q' => $name], 'staff.arrears.index')['notes'], 'id'))->toBe([]);
});

it('leads with a note it cannot read and never shows it as current', function (): void {
    ['campaign' => $first] = PrimaryIssuanceFixture::close(now()->toIso8601String());
    ['campaign' => $second] = PrimaryIssuanceFixture::close(now()->toIso8601String());
    repaymentsBoardSimulation([$first->businessId]);

    $props = ($this->page)(repaymentsBoardStaff(['treasury']));

    expect($props['coverage']['complete'])->toBeFalse()->and($props['par30']['percent'])->toBeNull()
        ->and(array_column($props['notes'], 'id'))->toBe([$second->campaignId, $first->campaignId])
        ->and($props['notes'][0])->toMatchArray(['availability' => 'unavailable', 'reason' => 'outside_simulation_coverage', 'title' => null,
            'state' => null, 'dpd' => null, 'next_due_on' => null, 'next_amount' => null, 'principal_outstanding' => null,
            'repaid_pct' => null, 'payments_made' => null, 'payments_total' => null, 'policy_stage_due' => null]);
});

it('shows servicing as unavailable outside the staging simulation', function (): void {
    PrimaryIssuanceFixture::close(now()->toIso8601String());

    $props = ($this->page)(repaymentsBoardStaff(['superadmin']));

    expect($props['mode'])->toBe('unavailable')->and($props['par30']['state'])->toBe('unavailable')
        ->and($props['notes'][0]['reason'])->toBe('servicing_unavailable');
});

it('is for staff who may see payments, and links from the console only for them', function (): void {
    $this->actingAs(repaymentsBoardStaff(['analyst']))->get(route('staff.repayments.index'))->assertForbidden();
    $this->actingAs(repaymentsBoardStaff(['treasury']))->get(route('staff.repayments.index', ['q' => str_repeat('a', 121)]))->assertSessionHasErrors('q');

    expect((new StaffNavigationResource([]))->resolve(request())['repayments'])->toBeNull()
        ->and((new StaffNavigationResource(['payments.view']))->resolve(request())['repayments'])->toBe(['url' => '/admin/repayments', 'method' => 'get']);
});

it('keeps only late or unreadable notes on the Risk Center arrears board (COL-R01 to R06)', function (): void {
    ['campaign' => $late, 'instruction' => $instruction] = PrimaryIssuanceFixture::close(now()->toIso8601String());
    ['campaign' => $unread] = PrimaryIssuanceFixture::close(now()->toIso8601String());
    repaymentsBoardSimulation([$late->businessId]);
    $staff = repaymentsBoardStaff(['treasury']);
    $arrears = fn (array $query = []): array => ($this->page)($staff, $query, 'staff.arrears.index');

    // Before the first instalment falls due, only the unreadable note is listed.
    expect($arrears())->toMatchArray(['board' => 'arrears', 'in_arrears' => 0])
        ->and(array_column($arrears()['notes'], 'id'))->toBe([$unread->campaignId])
        ->and(array_column(($this->page)($staff)['notes'], 'id'))->toBe([$unread->campaignId, $late->campaignId]);

    $this->travelTo(CarbonImmutable::parse($instruction->dueDates[0])->setTimezone('Africa/Kigali')->startOfDay()->addDays(8));
    $props = $arrears();

    expect($props['in_arrears'])->toBe(1)->and(array_column($props['notes'], 'id'))->toBe([$unread->campaignId, $late->campaignId])
        ->and($props['notes'][1])->toMatchArray(['dpd' => 8, 'policy_stage_due' => 'escalation'])
        ->and($props['nav']['arrears'])->toBe(['url' => '/admin/arrears', 'method' => 'get'])
        ->and($arrears(['q' => $late->campaignId])['notes'])->toHaveCount(1);
    $this->actingAs(repaymentsBoardStaff(['analyst']))->get(route('staff.arrears.index'))->assertForbidden();
    expect((new StaffNavigationResource([]))->resolve(request())['arrears'])->toBeNull();
});
