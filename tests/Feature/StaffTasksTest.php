<?php

declare(strict_types=1);

use App\Application\Auditor\Contracts\AuditorDirectoryStore;
use App\Application\Auditor\Contracts\AuditReportRegisterStore;
use App\Application\Business\Contracts\StaffApplicationQueue;
use App\Application\Identity\ConfigureStaffAccess;
use App\Application\Identity\Contracts\InvestorVerificationReviewStore;
use App\Application\Identity\Contracts\PersonalDataRequests;
use App\Application\Identity\Contracts\RoleApplicationStore;
use App\Application\Identity\Contracts\ScreeningCases;
use App\Application\Identity\GrantStaffAccess;
use App\Application\Operations\BrowseStaffTasks;
use App\Application\Operations\Contracts\UnpaidFundedRaises;
use App\Application\Primary\Contracts\CartCheckouts;
use App\Models\Complaint;
use App\Models\InvestorAccountRestriction;
use App\Models\User;
use App\Models\WalletProviderEvent;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Mockery\MockInterface;
use Tests\Support\AuditAssignmentFixture;
use Tests\Support\InvestorWalletFixture;
use Tests\Support\StaffFixture;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\get;
use function Pest\Laravel\mock;
use function Pest\Laravel\post;

/*
 * Tasks (Erastus, 23 Dec 2026): "We need a tasks menu in the admin console that will show what is
 * needed from each admin or role". Every task is an open item of a queue that already exists, needed
 * from whoever may decide it, and it opens the page where it is handled.
 */

beforeEach(function (): void {
    $this->withoutVite();
    $this->freezeSecond();
    Notification::fake();
});

/** @param  list<string>  $roles */
function taskStaff(array $roles, string $name): User
{
    $user = User::factory()->withTwoFactor()->create(['name' => $name]);
    StaffFixture::provision($user, $roles, 'Tasks assignment.');

    return $user;
}

/**
 * @param  array<string, string|int>  $query
 * @return array<string, mixed>
 */
function taskPage(User $user, array $query = []): array
{
    $props = [];
    actingAs($user)->get(route('staff.tasks.index', $query))->assertOk()->assertInertia(function (Assert $page) use (&$props): Assert {
        $props = $page->toArray()['props'];

        return $page->component('admin/tasks')->where('contract_version', 'staff-tasks-v1');
    });

    return $props;
}

/**
 * The tasks of one kind that a viewer sees among everyone's.
 *
 * @return list<array<string, mixed>>
 */
function tasksOf(User $viewer, string $kind): array
{
    return array_values(array_filter(taskPage($viewer, ['for' => 'all', 'limit' => 1000])['tasks'], fn (array $task): bool => $task['kind'] === $kind));
}

/**
 * A queue that answers with these rows.
 *
 * @param  class-string  $store
 * @param  array<array-key, mixed>  $rows
 */
function standIn(string $store, string $method, array $rows): void
{
    mock($store, fn (MockInterface $mock) => $mock->allows([$method => $rows]));
}

/** A complaint an Investor opened just now. */
function openComplaint(): Complaint
{
    actingAs(InvestorWalletFixture::investor()['user'])->post(route('investor.complaints.store'), ['request_id' => (string) Str::uuid(), 'body' => 'I was charged twice.'])
        ->assertSessionHasNoErrors();

    return Complaint::query()->latest('created_at')->latest('id')->firstOrFail();
}

/** A founder's proposed platform fee of 4%, as in Erastus's screenshot. */
function proposeFee(User $founder): string
{
    actingAs($founder)->post('/admin/policies/changes', ['request_id' => (string) Str::uuid(), 'key' => 'platform_fee', 'value' => '400', 'reason' => 'Agreed in December.'])
        ->assertSessionHasNoErrors();
    $id = (string) DB::table('policy_changes')->where('status', 'pending')->value('id');
    if (! DB::table('policy_change_decisions')->where('policy_change_id', $id)->where('user_id', $founder->id)->exists()) {
        post("/admin/policies/changes/{$id}/approve", ['request_id' => (string) Str::uuid(), 'reason' => 'Agreed.'])->assertSessionHasNoErrors();
    }

    return $id;
}

it('needs a policy change from the founder who has not decided yet, and from nobody once it is decided', function (): void {
    $erastus = taskStaff(['superadmin', 'founder'], 'Erastus Kirui');
    $robert = taskStaff(['founder'], 'Robert Mugisha');
    $analyst = taskStaff(['analyst'], 'Aline Uwase');
    $change = proposeFee($erastus);

    $page = taskPage($robert);
    expect($page['tasks'])->toHaveCount(1)->and($page['tasks'][0])->toMatchArray([
        'id' => 'policy_change:'.$change, 'kind' => 'policy_change', 'subject' => null, 'count' => 1, 'due_at' => null, 'overdue' => false, 'owner' => null,
        'people' => ['Robert Mugisha'], 'roles' => ['founder'], 'mine' => true, 'link' => ['url' => '/admin/policies', 'method' => 'get'],
        'opened_at' => now('UTC')->format('Y-m-d\TH:i:s\Z')])
        ->and($page['tasks'][0]['policy'])->toMatchArray(['key' => 'platform_fee', 'unit' => 'bps', 'from' => 200, 'to' => 400])
        ->and($page['tasks'][0])->not->toHaveKey('target')
        ->and($page['nav']['tasks'])->toBe(['url' => '/admin/tasks', 'method' => 'get'])->and($page['badges']['tasks'])->toBe(1);

    // Erastus sees that it waits on Robert, not on himself; so does everyone else who works the console.
    $mine = array_column(taskPage($erastus)['tasks'], 'kind');
    expect($mine)->not->toContain('policy_change')->and(tasksOf($erastus, 'policy_change')[0])->toMatchArray(['people' => ['Robert Mugisha'], 'mine' => false])
        ->and(tasksOf($analyst, 'policy_change'))->toHaveCount(1);
    $people = array_column(taskPage($analyst, ['for' => (string) $robert->id])['by_person'], null, 'name');
    expect($people['Robert Mugisha'])->toMatchArray(['count' => 1, 'active' => true, 'link' => ['url' => '/admin/tasks?for='.$robert->id, 'method' => 'get']])
        ->and($people['Erastus Kirui']['count'])->toBe(0);
    expect(array_column(taskPage($analyst, ['for' => 'founder'])['tasks'], 'kind'))->toBe(['policy_change']);

    actingAs($robert)->post("/admin/policies/changes/{$change}/approve", ['request_id' => (string) Str::uuid(), 'reason' => 'Agreed.'])->assertSessionHasNoErrors();
    expect(taskPage($robert)['tasks'])->toBe([])->and(tasksOf($analyst, 'policy_change'))->toBe([]);
});

it('says that nobody can decide a policy change while only one person is a founder', function (): void {
    $erastus = taskStaff(['superadmin', 'founder'], 'Erastus Kirui');
    proposeFee($erastus);

    expect(tasksOf($erastus, 'policy_change')[0])->toMatchArray(['people' => [], 'roles' => ['founder'], 'mine' => false])
        ->and(array_column(taskPage($erastus)['by_role'], 'count', 'key')['founder'])->toBe(1);
});

it('needs a staff access approval from another super-admin than the one who asked or the one who receives it', function (): void {
    $requester = taskStaff(['superadmin'], 'Erastus Kirui');
    $approver = taskStaff(['superadmin'], 'Robert Mugisha');
    $recipient = User::factory()->withTwoFactor()->create(['name' => 'Grace Mukamana']);
    app(GrantStaffAccess::class)->handle($requester->id, $recipient->email, 'superadmin', 'New administrator.', (string) Str::uuid());

    expect(tasksOf($approver, 'staff_access')[0])->toMatchArray(['subject' => 'Grace Mukamana', 'people' => ['Robert Mugisha'], 'mine' => true,
        'link' => ['url' => '/admin/staff', 'method' => 'get']])
        ->and(tasksOf($requester, 'staff_access')[0]['mine'])->toBeFalse()
        ->and(tasksOf(taskStaff(['analyst'], 'Aline Uwase'), 'staff_access'))->toBe([]);
});

it('lists complaints against their clocks, overdue first, and asks only the owner once one is assigned', function (): void {
    $grace = taskStaff(['compliance'], 'Grace Mukamana');
    $eric = taskStaff(['compliance'], 'Eric Nshuti');
    $late = openComplaint();
    $this->travel(5)->hours();
    $new = openComplaint();

    $complaints = tasksOf($grace, 'complaint_acknowledge');
    expect(array_column($complaints, 'id'))->toBe(['complaint_acknowledge:'.$late->id, 'complaint_acknowledge:'.$new->id])
        ->and(array_column($complaints, 'overdue'))->toBe([true, false])
        ->and($complaints[0])->toMatchArray(['people' => ['Eric Nshuti', 'Grace Mukamana'], 'mine' => true, 'due_at' => now('UTC')->subHour()->format('Y-m-d\TH:i:s\Z'),
            'link' => ['url' => '/admin/complaints?complaint='.$late->id, 'method' => 'get']])
        ->and($complaints[0]['subject'])->toEndWith(' · '.$late->reference);

    actingAs($grace)->post(route('staff.exceptions.assign', ['kind' => 'complaint', 'subject' => $late->id]), ['request_id' => (string) Str::uuid(), 'owner' => (string) $eric->id])
        ->assertSessionHasNoErrors();
    expect(tasksOf($grace, 'complaint_acknowledge')[0])->toMatchArray(['owner' => 'Eric Nshuti', 'people' => ['Eric Nshuti'], 'mine' => false])
        ->and(array_column(taskPage($grace)['tasks'], 'id'))->not->toContain('complaint_acknowledge:'.$late->id)
        ->and(array_column(taskPage($eric)['tasks'], 'id'))->toContain('complaint_acknowledge:'.$late->id);

    // An owner who can no longer answer complaints does not hold it back from those who can.
    app(ConfigureStaffAccess::class)->handle($eric->id, true, 'Moved to Treasury.', (string) Str::uuid(), ['treasury']);
    expect(tasksOf($grace, 'complaint_acknowledge')[0])->toMatchArray(['owner' => null, 'people' => ['Grace Mukamana'], 'mine' => true])
        ->and(array_column(taskPage($eric)['tasks'], 'id'))->not->toContain('complaint_acknowledge:'.$late->id);

    actingAs($grace)->post(route('staff.complaints.acknowledge', ['complaint' => $new->id]), ['request_id' => (string) Str::uuid()])->assertSessionHasNoErrors();
    expect(array_column(tasksOf($grace, 'complaint_resolve'), 'id'))->toBe(['complaint_resolve:'.$new->id]);
    post(route('staff.complaints.answer', ['complaint' => $new->id]), ['request_id' => (string) Str::uuid(), 'body' => 'The duplicate charge was refunded.', 'resolves' => true])
        ->assertSessionHasNoErrors();
    expect(tasksOf($grace, 'complaint_resolve'))->toBe([]);

    // The search finds a task by its subject or by who it is needed from, and the counts follow it.
    $found = taskPage($grace, ['for' => 'all', 'q' => $late->reference]);
    expect(array_column($found['tasks'], 'id'))->toBe(['complaint_acknowledge:'.$late->id])->and($found['scopes'][1])->toMatchArray(['count' => 1, 'active' => true,
        'link' => ['url' => '/admin/tasks?q='.$late->reference.'&for=all', 'method' => 'get']]);
});

it('puts an audit no partner can take on whoever runs audits, opening its Business, until it is resolved', function (): void {
    $fixture = AuditAssignmentFixture::make(0);
    $assignment = AuditAssignmentFixture::request($fixture);

    expect(tasksOf($fixture['staff'], 'audit_partner')[0])->toMatchArray(['id' => 'audit_partner:'.$assignment->id, 'mine' => true, 'overdue' => false,
        'link' => ['url' => '/admin/businesses/'.$fixture['business'], 'method' => 'get']]);
    actingAs($fixture['staff'])->post(route('staff.exceptions.resolve', ['kind' => 'audit', 'subject' => $assignment->id]),
        ['request_id' => (string) Str::uuid(), 'reason' => 'A partner was found by phone.'])->assertSessionHasNoErrors();
    expect(tasksOf($fixture['staff'], 'audit_partner'))->toBe([]);
});

it('lists late audits and disputed reports, and leaves a failed Flash visit without a report alone', function (): void {
    $staff = taskStaff(['superadmin'], 'Erastus Kirui');
    $row = fn (string $id, string $status, ?string $report): array => ['assignment_id' => $id, 'report_id' => $report, 'business_id' => '01k0000000000000000000abcd',
        'business' => 'Kivu Harvest', 'status' => $status, 'due_at' => now()->subHour()->toIso8601String()];
    mock(AuditReportRegisterStore::class, function ($mock) use ($row): void {
        $mock->shouldReceive('waiting')->andReturn([$row('01k0000000000000000000abc1', 'offered', null)]);
        $mock->shouldReceive('register')->andReturn([$row('01k0000000000000000000abc2', 'overdue', null), $row('01k0000000000000000000abc3', 'disputed', '01k0000000000000000000abc4'),
            $row('01k0000000000000000000abc5', 'escalated', null), $row('01k0000000000000000000abc6', 'published', '01k0000000000000000000abc7')]);
    });

    $audits = array_values(array_filter(taskPage($staff, ['for' => 'all'])['tasks'], fn (array $task): bool => str_starts_with($task['kind'], 'audit_')));
    expect(array_column($audits, 'kind'))->toBe(['audit_overdue', 'audit_dispute'])->and(array_column($audits, 'overdue'))->toBe([true, false])
        ->and($audits[1]['due_at'])->toBeNull();
});

it('lists open exceptions to whoever may resolve them, each opening its row', function (): void {
    $this->travelTo(now('Africa/Kigali')->setTime(10, 0));
    InvestorWalletFixture::policy(maximum: null);
    $investor = InvestorWalletFixture::ready();
    $hold = InvestorAccountRestriction::factory()->create(['party_id' => $investor['party']->id, 'effective_at' => now()->subDays(3)]);
    InvestorWalletFixture::settle(InvestorWalletFixture::deposit($investor, '20000')['data']['intent_id'], eventId: 'evt-mismatch', amount: '25000');
    $variance = (string) WalletProviderEvent::query()->where('provider_event_id', 'evt-mismatch')->value('id');
    $grace = taskStaff(['compliance'], 'Grace Mukamana');
    $admin = taskStaff(['superadmin'], 'Erastus Kirui');
    $links = fn (User $viewer): array => array_map(fn (array $task): string => $task['link']['url'],
        array_column(array_filter(taskPage($viewer, ['for' => 'all'])['tasks'], fn (array $task): bool => str_starts_with($task['kind'], 'exception_')), null, 'kind'));
    $open = $links($admin);
    expect(array_keys($open))->toBe(['exception_variance', 'exception_halt'])
        ->and($open['exception_halt'])->toBe('/admin/exceptions?kind=halt&q=HLD-'.Str::upper(Str::substr($hold->id, -6)));
    foreach ($open as $url) {
        actingAs($admin)->get($url)->assertOk()->assertInertia(fn (Assert $page) => $page->has('exceptions', 1));
    }
    expect(array_column(tasksOf($admin, 'exception_variance'), 'id'))->toBe(['exception_variance:'.$variance]);

    $id = '01k0000000000000000000abcd';
    standIn(CartCheckouts::class, 'stuck', [['checkout_id' => $id, 'investor' => 'Aline Uwase', 'settles_at' => now()->subHour()->toIso8601String()]]);
    standIn(UnpaidFundedRaises::class, 'unopened', [['id' => $id, 'business' => 'Kivu Harvest', 'funded_at' => now()->subHour()->toIso8601String()]]);
    standIn(ScreeningCases::class, 'open', [['id' => $id, 'name' => 'Test Match', 'opened_at' => now()->subDay()->toIso8601String()]]);
    expect($links($admin))->toMatchArray(['exception_cart_release' => '/admin/exceptions?kind=cart_release&q=CRT-00ABCD',
        'exception_disbursement' => '/admin/exceptions?kind=disbursement&q=RSE-00ABCD'])
        ->and($links($grace))->toMatchArray(['exception_screening' => '/admin/exceptions?kind=screening&q=SCR-00ABCD']);
});

it('lists the review queues, opening each item, with the rest of a long queue as one task', function (int $rest): void {
    $admin = taskStaff(['superadmin', 'compliance', 'analyst'], 'Erastus Kirui');
    $known = User::factory()->create(['name' => 'Aline Uwase']);
    $at = now()->subDay()->toIso8601String();
    $ids = array_map(fn (int $n): string => sprintf('01k00000000000000000000%03d', $n), range(1, BrowseStaffTasks::LISTED));
    standIn(StaffApplicationQueue::class, 'page', ['counts' => ['pending' => BrowseStaffTasks::LISTED + $rest], 'entries' => array_map(
        fn (string $id): array => ['id' => $id, 'business' => 'Kivu Harvest', 'submitted_at' => $at], $ids)]);
    standIn(InvestorVerificationReviewStore::class, 'queue', ['counts' => ['submitted' => 1], 'entries' => [
        ['id' => $ids[0], 'name' => $known->name, 'email' => $known->email, 'submitted_at' => $at]]]);
    mock(RoleApplicationStore::class, function ($mock) use ($ids, $at): void {
        $entry = fn (int $n, string $role, ?string $company): array => ['id' => $ids[$n], 'role' => $role, 'company' => $company, 'name' => 'Eric Nshuti', 'submitted_at' => $at];
        $mock->shouldReceive('queue')->withSomeOfArgs('business')->andReturn(['counts' => ['submitted' => 2], 'entries' => [$entry(0, 'business', 'Kivu Harvest'), $entry(1, 'institution', 'Kigali Fund')]]);
        $mock->shouldReceive('queue')->withSomeOfArgs('auditor')->andReturn(['counts' => ['submitted' => 1], 'entries' => [$entry(2, 'auditor', null)]]);
    });
    standIn(AuditorDirectoryStore::class, 'directory', ['queue' => [['party_id' => $ids[3], 'name' => 'Diane Ingabire', 'submitted_at' => $at]]]);
    standIn(PersonalDataRequests::class, 'queue', [
        ['id' => $ids[4], 'reference' => 'PDR-1', 'kind' => 'export', 'status' => 'received', 'person' => ['name' => 'Aline Uwase'], 'received_at' => $at, 'due_at' => now()->addDays(29)->toIso8601String()],
        ['id' => $ids[5], 'reference' => 'PDR-2', 'kind' => 'erasure', 'status' => 'erased', 'person' => ['name' => 'Aline Uwase'], 'received_at' => $at, 'due_at' => $at]]);

    $first = taskPage($admin, ['for' => 'all']);
    expect($first['tasks'])->toHaveCount(50)->and($first['pagination']['next'])->toBe(['url' => '/admin/tasks?for=all&limit=1000', 'method' => 'get']);
    $all = taskPage($admin, ['for' => 'all', 'limit' => 1000]);
    $byId = array_column($all['tasks'], null, 'id');
    expect($all['pagination']['next'])->toBeNull()->and($byId['application:more'])->toMatchArray(['count' => $rest, 'subject' => null, 'link' => ['url' => '/admin/applications', 'method' => 'get']])
        ->and($byId['application:'.$ids[0]]['link']['url'])->toBe('/admin/applications?application='.$ids[0])
        ->and($byId['identity:'.$ids[0]]['subject'])->toBe('Aline Uwase')
        ->and($byId['business_application:'.$ids[0]]['link']['url'])->toBe('/admin/businesses?application='.$ids[0])
        ->and($byId['institution_application:'.$ids[1]]['subject'])->toBe('Kigali Fund')
        ->and($byId['auditor_application:'.$ids[2]])->toMatchArray(['subject' => 'Eric Nshuti', 'link' => ['url' => '/admin/auditors?application='.$ids[2], 'method' => 'get']])
        ->and($byId['auditor_licence:'.$ids[3]]['link']['url'])->toBe('/admin/auditors/'.$ids[3])
        ->and($byId['personal_data_export:'.$ids[4]])->toMatchArray(['subject' => 'Aline Uwase · PDR-1', 'link' => ['url' => '/admin/personal-data', 'method' => 'get']])
        ->and($byId)->not->toHaveKey('personal_data_erasure:'.$ids[5])
        ->and($all['scopes'][1]['count'])->toBe(array_sum(array_column($all['tasks'], 'count')));
})->with([1, 3]);

it('asks for the legal texts of this release to be published where they are not live yet', function (): void {
    $admin = taskStaff(['superadmin'], 'Erastus Kirui');

    expect(tasksOf($admin, 'legal_auditor_terms')[0])->toMatchArray(['people' => ['Erastus Kirui'], 'opened_at' => null,
        'link' => ['url' => '/admin/app-control?tab=legal', 'method' => 'get']]);
});

it('never needs anything from the CMA supervisor, and shows each viewer only the queues they may read', function (): void {
    $supervisor = taskStaff(['supervisor'], 'CMA Officer');
    $grace = taskStaff(['compliance'], 'Grace Mukamana');
    $analyst = taskStaff(['analyst'], 'Aline Uwase');
    openComplaint();

    $seen = taskPage($supervisor);
    expect($seen['tasks'])->toBe([])->and(array_column($seen['by_person'], 'name'))->toBe(['Aline Uwase', 'Grace Mukamana'])
        ->and(array_column($seen['by_role'], 'key'))->not->toContain('supervisor')
        ->and(tasksOf($grace, 'complaint_acknowledge')[0]['roles'])->not->toContain('supervisor')
        ->and(tasksOf($analyst, 'complaint_acknowledge'))->toBe([]);
});

it('puts the number waiting on the viewer beside Tasks on the dashboard, after the page', function (): void {
    $grace = taskStaff(['compliance'], 'Grace Mukamana');
    openComplaint();
    openComplaint();

    actingAs($grace)->get(route('staff.dashboard'))->assertOk()->assertInertia(fn (Assert $page) => $page->missing('tasks_waiting')
        ->where('nav.tasks', ['url' => '/admin/tasks', 'method' => 'get'])
        ->loadDeferredProps('tasks', fn (Assert $reload) => $reload->where('tasks_waiting', taskPage($grace)['badges']['tasks'])));
});

it('is for staff only and refuses a filter it does not know', function (): void {
    get('/admin/tasks')->assertRedirect(route('login'));
    actingAs(User::factory()->withTwoFactor()->create())->get('/admin/tasks')->assertForbidden();
    $staff = taskStaff(['analyst'], 'Aline Uwase');
    foreach (['nobody', '0', 'me;all'] as $for) {
        actingAs($staff)->get(route('staff.tasks.index', ['for' => $for]))->assertSessionHasErrors('for');
    }
});
