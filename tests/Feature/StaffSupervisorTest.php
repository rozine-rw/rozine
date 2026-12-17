<?php

declare(strict_types=1);

use App\Domain\Identity\IdentityViolation;
use App\Domain\Identity\StaffPermission;
use App\Models\ExceptionAction;
use App\Models\InvestorAccountRestriction;
use App\Models\StaffAccount;
use App\Models\User;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\InvestorWalletFixture;
use Tests\Support\StaffFixture;

/*
 * The CMA supervisor seat (#818; BRS ADM-R06): a staff role that reads the whole console
 * (originations, holdings, trading, CPA reports, ledger, reconciliation and exceptions) and holds no
 * permission that changes anything, so every action is hidden from them and refused if tried.
 */

/** Every read permission the console has, and nothing that acts. */
const SUPERVISOR_READS = ['activity.view', 'admin.open', 'audit.reports.view', 'businesses.view', 'disbursements.view', 'exceptions.view', 'health.view',
    'ledger.view', 'messaging.view', 'payments.view', 'primary.view', 'reconciliation.view'];

function supervisor(): User
{
    $user = User::factory()->withTwoFactor()->create(['name' => 'Claire Supervisor']);
    StaffFixture::provision($user, ['supervisor'], 'CMA supervisor seat for the sandbox.');

    return $user;
}

it('holds every read permission and nothing that changes anything', function (): void {
    $held = StaffFixture::permissions(['supervisor']);
    sort($held);

    expect($held)->toBe(SUPERVISOR_READS)
        ->and(array_filter($held, fn (string $permission): bool => ! str_ends_with($permission, '.view') && $permission !== 'admin.open'))->toBe([])
        ->and(StaffPermission::roles())->toContain('supervisor');
});

it('is held alone, never beside a role that acts', function (): void {
    expect(fn () => StaffPermission::normalizeRoles(['supervisor', 'analyst']))->toThrow(IdentityViolation::class, 'STAFF_ROLE_EXCLUSIVE')
        ->and(StaffPermission::normalizeRoles(['supervisor', 'supervisor']))->toBe(['supervisor']);
});

it('opens the console’s views, named as the supervisor, with every action hidden', function (): void {
    $seat = supervisor();

    $this->actingAs($seat)->get(route('staff.ledger.index'))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('viewer.role', 'supervisor'));
    foreach (['staff.reconciliation.index', 'staff.exceptions.index', 'staff.payments.index', 'staff.disbursements.index', 'staff.notes.index',
        'staff.businesses.index', 'staff.reports.index', 'staff.repayments.index', 'staff.arrears.index', 'staff.primary-market.index', 'staff.system-health.index', 'staff.messaging.index'] as $route) {
        $this->actingAs($seat)->get(route($route))->assertOk();
    }
    $this->actingAs($seat)->get(route('staff.staff.index'))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('grant', null));
});

it('is refused when it tries to act', function (): void {
    $seat = supervisor();
    $person = User::factory()->withTwoFactor()->create();

    $this->actingAs($seat)->post(route('staff.staff.grant'), ['request_id' => (string) Str::uuid(), 'email' => $person->email, 'role' => 'analyst',
        'reason' => 'Trying to add an operator.'])->assertForbidden();
});

it('reads exceptions but is never offered, given or allowed to work one', function (): void {
    $seat = supervisor();
    $treasury = User::factory()->withTwoFactor()->create(['name' => 'Eric Nshuti']);
    StaffFixture::provision($treasury, ['treasury'], 'Exceptions assignment.');
    InvestorWalletFixture::policy(maximum: null);
    $hold = InvestorAccountRestriction::factory()->create(['party_id' => InvestorWalletFixture::ready()['party']->id, 'effective_at' => now()->subDay()]);

    $this->actingAs($seat)->get(route('staff.exceptions.index'))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('exceptions.0.id', $hold->id)->where('exceptions.0.actions', null));
    $this->actingAs($treasury)->get(route('staff.exceptions.index'))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('exceptions.0.actions.assign.owners', [['id' => $treasury->id, 'name' => 'Eric Nshuti']]));
    $this->actingAs($seat)->from('/admin/exceptions')->post(route('staff.exceptions.assign', ['kind' => 'halt', 'subject' => $hold->id]),
        ['request_id' => (string) Str::uuid(), 'owner' => $treasury->id])
        ->assertSessionHasErrors(['owner' => 'The CMA supervisor seat reads exceptions but never works them.']);
    expect(ExceptionAction::query()->count())->toBe(0);
});

it('can be granted by a Super-admin as an operator’s one role', function (): void {
    $superadmin = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($superadmin, ['superadmin'], 'Platform administration.');
    $person = User::factory()->withTwoFactor()->create(['name' => 'Cleo CMA']);

    $this->actingAs($superadmin)->post(route('staff.staff.grant'), ['request_id' => (string) Str::uuid(), 'email' => $person->email,
        'role' => 'supervisor', 'reason' => 'CMA supervisor seat under ADM-R06.'])->assertSessionHasNoErrors();

    expect(StaffAccount::query()->findOrFail($person->id)->roleNames())->toBe(['supervisor']);
});
