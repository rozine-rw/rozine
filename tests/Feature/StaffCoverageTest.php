<?php

declare(strict_types=1);

use App\Application\Auditor\SetAuditorAvailability;
use App\Http\Resources\StaffCoverageResource;
use App\Models\BusinessProfile;
use App\Models\User;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Sanctum\Sanctum;
use Tests\Support\AuditAssignmentFixture;
use Tests\Support\StaffFixture;

/*
 * Partner coverage (MVP-ADMIN-SCR-07) from live records: every district of Rwanda, with the Audit
 * Partners dispatch could reach there (BRS AUD-R01, AUD-R02) and its open audits (#824).
 */

/** @param list<string> $roles */
function coverageStaff(array $roles): User
{
    $user = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($user, $roles, 'Coverage assignment.');

    return $user;
}

/**
 * The page's district rows that match.
 *
 * @param  array<string, mixed>  $props
 * @param  callable(array<string, mixed>): bool  $matches
 * @return list<array<string, mixed>>
 */
function coverageRows(array $props, callable $matches): array
{
    /** @var list<array<string, mixed>> $rows */
    $rows = $props['districts'];

    return array_values(array_filter($rows, $matches));
}

beforeEach(function (): void {
    $this->freezeSecond();
    $this->page = function (User $staff, array $query = []): array {
        $props = [];
        $this->actingAs($staff)->get(route('staff.coverage.index', $query))->assertOk()
            ->assertInertia(function (Assert $page) use (&$props): void {
                $page->component('admin/coverage');
                $props = $page->toArray()['props'];
            });

        return $props;
    };
});

it('counts the partners dispatch could reach in each district and its open audits, until none is taking work', function (): void {
    $fixture = AuditAssignmentFixture::make();
    $district = (string) BusinessProfile::query()->whereKey($fixture['business'])->sole()->profile['district'];
    $province = (string) array_key_first(array_filter(config()->array('rwanda.districts'), fn (mixed $names): bool => is_array($names) && in_array($district, $names, true)));
    $staff = coverageStaff(['compliance']);
    $row = fn (int $partners, int $audits, string $capacity): array => ['id' => 'dst_'.Str::lower($district), 'district' => $district, 'province' => $province,
        'active_partners' => $partners, 'accepting_partners' => 2, 'audits_open' => $audits, 'capacity' => $capacity,
        'link' => ['url' => '/admin/coverage?district='.$district, 'method' => 'get']];
    $statuses = fn (): array => array_column(($this->page)($staff, ['district' => $district])['detail']['partners'], 'status', 'id');
    $first = $fixture['partners'][0]['party']->id;
    $second = $fixture['partners'][1]['party']->id;
    $mine = fn (array $props): array => coverageRows($props, fn (array $row): bool => $row['district'] === $district)[0];
    $uncovered = fn (array $props): int => count(coverageRows($props, fn (array $row): bool => $row['capacity'] === 'uncovered'));

    $props = ($this->page)($staff);
    expect($props)->toMatchArray(['contract_version' => 'staff-coverage-v1', 'allowed_actions' => [], 'search' => ''])
        ->and($props['districts'])->toHaveCount(30)->and($mine($props))->toBe($row(2, 0, 'covered'))
        ->and($props['stats'][0])->toBe(['key' => 'districts', 'value' => ['kind' => 'count', 'value' => 30]])
        ->and($props['stats'][1])->toBe(['key' => 'uncovered', 'value' => ['kind' => 'count', 'value' => $uncovered($props)]])
        ->and($uncovered($props))->toBeLessThan(30)
        ->and($props['stats'][2])->toBe(['key' => 'audits_open', 'value' => ['kind' => 'count', 'value' => 0]])
        ->and($props['nav']['coverage'])->toBe(['url' => '/admin/coverage', 'method' => 'get'])
        ->and($props['detail'])->toBeNull();

    $detail = ($this->page)($staff, ['district' => $district, 'q' => $district])['detail'];
    $partners = collect($fixture['partners'])->sortBy(fn (array $partner): string => $partner['party']->id)->values();
    expect($detail)->toBe(['district' => $district, 'province' => $province,
        'close' => ['url' => '/admin/coverage?q='.$district, 'method' => 'get'],
        'partners' => $partners->map(fn (array $partner): array => ['id' => $partner['party']->id, 'name' => $partner['user']->name, 'status' => 'ready',
            'link' => ['url' => '/admin/auditors?auditor='.$partner['party']->id, 'method' => 'get']])->all()])
        ->and(($this->page)($staff, ['district' => 'Atlantis'])['detail'])->toBeNull();

    AuditAssignmentFixture::request($fixture);
    app(SetAuditorAvailability::class)->handle($fixture['partners'][0]['user']->id, 1, 3, false, (string) Str::uuid());
    expect($mine(($this->page)($staff)))->toBe($row(1, 1, 'covered'))
        ->and($statuses())->toEqual([$first => 'paused', $second => 'ready']);

    app(SetAuditorAvailability::class)->handle($fixture['partners'][1]['user']->id, 1, 3, false, (string) Str::uuid());
    $props = ($this->page)($staff);
    expect($mine($props))->toBe($row(0, 1, 'uncovered'))
        ->and($statuses())->toEqual([$first => 'paused', $second => 'paused'])
        ->and($props['stats'][1]['value']['value'])->toBe(30)->and($props['stats'][2]['value']['value'])->toBe(1)
        ->and(($this->page)($staff, ['q' => $district])['districts'])->toHaveCount(1)
        ->and(($this->page)($staff, ['q' => 'Atlantis']))->toMatchArray(['districts' => [], 'search' => 'Atlantis']);
});

it('shows every district uncovered before any Audit Partner takes work', function (): void {
    $props = ($this->page)(coverageStaff(['superadmin']));

    expect($props['districts'])->toHaveCount(30)
        ->and(coverageRows($props, fn (array $row): bool => $row['capacity'] === 'uncovered' && $row['active_partners'] === 0
            && $row['accepting_partners'] === 0 && $row['link'] === null))->toHaveCount(30)
        ->and(array_column(array_column($props['stats'], 'value'), 'value'))->toBe([30, 30, 0])
        ->and((new StaffCoverageResource(['districts' => [], 'search' => '', 'roles' => ['analyst'], 'permissions' => []]))->resolve(request())['nav']['coverage'])->toBeNull();
});

it('is for staff who verify Audit Partners, and over API v1 with its own ability', function (): void {
    $this->actingAs(coverageStaff(['analyst']))->get(route('staff.coverage.index'))->assertForbidden();
    $this->actingAs(coverageStaff(['compliance']))->get(route('staff.coverage.index', ['q' => str_repeat('a', 121)]))->assertSessionHasErrors('q');

    $staff = coverageStaff(['compliance']);
    Sanctum::actingAs($staff, ['staff:coverage:read']);
    $this->getJson('/api/v1/staff/coverage')->assertOk()->assertJsonPath('data.contract_version', 'staff-coverage-v1')
        ->assertJsonPath('data.nav.coverage.url', '/api/v1/staff/coverage');
    Sanctum::actingAs($staff, ['staff:auditors:read']);
    $this->getJson('/api/v1/staff/coverage')->assertForbidden();
});

it('says why each partner who accepts a district cannot take an audit there now', function (): void {
    $partner = fn (string $id, ?string $reason): array => ['party_id' => $id, 'name' => 'Partner '.$id, 'reason' => $reason];
    $district = ['district' => 'Huye', 'province' => 'Southern', 'businesses' => 0, 'active_partners' => 0, 'audits_open' => 0, 'covered' => false,
        'partners' => [$partner('a', 'AUDIT_ENGAGEMENT_ACCEPTANCE_REQUIRED'), $partner('b', 'AUDITOR_CAPACITY_REACHED'), $partner('c', 'ACCREDITATION_EXPIRED'), $partner('d', 'AUDITOR_WEEKLY_LIMIT_REACHED')]];
    $props = (new StaffCoverageResource(['districts' => [$district], 'search' => '', 'district' => 'Huye', 'roles' => ['compliance'], 'permissions' => []]))->resolve(request());

    expect(array_column($props['detail']['partners'], 'status', 'id'))->toBe(['a' => 'terms', 'b' => 'full', 'c' => 'standing', 'd' => 'weekly'])
        ->and($props['districts'][0])->toMatchArray(['accepting_partners' => 4, 'capacity' => 'uncovered',
            'link' => ['url' => '/admin/coverage?district=Huye', 'method' => 'get']]);
});

it('counts a partner at their weekly limit as not ready, as dispatch would', function (): void {
    $fixture = AuditAssignmentFixture::make(1);
    $district = (string) BusinessProfile::query()->whereKey($fixture['business'])->sole()->profile['district'];
    $partner = $fixture['partners'][0];
    AuditAssignmentFixture::respond($partner['user'], AuditAssignmentFixture::request($fixture));
    app(SetAuditorAvailability::class)->handle($partner['user']->id, 1, 3, true, (string) Str::uuid(), null, 1);
    $props = ($this->page)(coverageStaff(['compliance']), ['district' => $district]);

    expect(array_column($props['detail']['partners'], 'status', 'id'))->toBe([$partner['party']->id => 'weekly'])
        ->and(coverageRows($props, fn (array $row): bool => $row['district'] === $district)[0])
        ->toMatchArray(['active_partners' => 0, 'accepting_partners' => 1, 'audits_open' => 1, 'capacity' => 'uncovered']);
});
