<?php

declare(strict_types=1);

use App\Application\Operations\BrowseActivityTrail;
use App\Models\BusinessCampaign;
use App\Models\BusinessProfile;
use App\Models\CommandOperation;
use App\Models\IdentityAuditEvent;
use App\Models\Party;
use App\Models\RoleMembership;
use App\Models\StaffAccount;
use App\Models\User;
use Illuminate\Pagination\Cursor;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Sanctum\Sanctum;
use Tests\Support\StaffFixture;

/**
 * @param  list<string>  $roles
 * @param  array<string, mixed>  $attributes
 */
function trailStaff(array $roles, array $attributes = []): User
{
    $user = User::factory()->withTwoFactor()->create($attributes);
    StaffFixture::provision($user, $roles, 'Activity trail assignment.');

    return $user;
}

beforeEach(function (): void {
    $this->travelTo(now()->setDate(2026, 10, 8)->setTime(10, 0));
});

test('Compliance and superadmin read the designed trail; other staff, participants and guests do not', function (): void {
    $officer = trailStaff(['compliance']);

    $this->actingAs($officer)->get(route('staff.events.index'))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/events')->where('contract_version', 'staff-activity-v1')
            ->where('nav.events.url', '/admin/activity')->where('export', ['state' => 'idle'])->where('actions', ['export' => ['url' => '/admin/activity/exports', 'method' => 'post']])
            ->where('filters', ['q' => '', 'preset' => null, 'from' => null, 'to' => null])->where('total', 1)->where('more', null)
            ->where('events.0.action', ['code' => 'staff.configure', 'label' => 'Changed staff access', 'tone' => 'purple'])
            ->where('events.0.actor', 'Server console')->where('events.0.source', 'Server console')->where('events.0.target', $officer->name)
            ->where('events.0.reason', 'Activity trail assignment.')
            ->where('events.0.changes', [['field' => 'enabled', 'before' => 'false', 'after' => 'true'], ['field' => 'roles', 'before' => '', 'after' => 'compliance']]));
    $this->actingAs(trailStaff(['superadmin']))->get(route('staff.events.index'))->assertOk();
    foreach (['analyst', 'approver', 'treasury'] as $role) {
        $this->actingAs(trailStaff([$role]))->get(route('staff.events.index'))->assertForbidden();
    }
    $this->actingAs(User::factory()->create(['party_id' => Party::factory()]))->get(route('staff.events.index'))->assertForbidden();
    auth()->logout();
    $this->get(route('staff.events.index'))->assertRedirect(route('login'));
});

test('rows come from the identity log and the command journal, newest first, with their outcome and changes', function (): void {
    $officer = trailStaff(['compliance'], ['name' => 'Diane Uwase']);
    $approver = trailStaff(['approver'], ['name' => 'Eric Ndoli']);
    $investor = User::factory()->create(['name' => 'Aline Uwase', 'party_id' => Party::factory()]);
    $membership = RoleMembership::factory()->create(['party_id' => $investor->party_id, 'role' => 'investor']);
    IdentityAuditEvent::factory()->create(['actor_key' => 'user:'.$officer->id, 'actor_user_id' => $officer->id, 'target_type' => 'membership',
        'target_id' => $membership->id, 'action' => 'membership.change', 'reason' => 'Identity documents matched.',
        'before' => ['status' => 'pending', 'revision' => 1], 'after' => ['status' => 'active', 'revision' => 2, 'evidence_reference' => 'case:1'],
        'created_at' => now()->subMinutes(30)]);
    IdentityAuditEvent::factory()->create(['actor_key' => 'user:'.$investor->id, 'actor_user_id' => $investor->id, 'target_type' => 'bookmark',
        'target_id' => (string) Str::ulid(), 'action' => 'bookmark.save', 'created_at' => now()->subMinutes(20)]);
    CommandOperation::factory()->create(['actor_key' => 'party:'.$investor->party_id, 'actor_user_id' => $investor->id, 'command' => 'primary.confirm',
        'target_type' => 'primary_reservation', 'target_id' => 'res-1', 'result' => ['status' => 'completed', 'code' => 'PURCHASE_CONFIRMED'],
        'created_at' => now()->subMinutes(10)]);
    CommandOperation::factory()->create(['actor_key' => 'staff:'.$approver->id, 'actor_user_id' => $approver->id, 'command' => 'disbursement.approve',
        'target_type' => 'disbursement', 'target_id' => 'disb-1', 'result' => ['status' => 'rejected', 'code' => 'SELF_APPROVAL_FORBIDDEN'],
        'created_at' => now()->subMinutes(5)]);
    CommandOperation::factory()->create(['actor_key' => 'staff:'.$approver->id, 'actor_user_id' => $approver->id, 'command' => 'audit.location.verify',
        'target_type' => 'audit.location', 'target_id' => 'loc-1', 'result' => [], 'created_at' => now()->subMinute()]);

    $this->actingAs($officer)->get(route('staff.events.index'))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('total', 6)->has('events', 6)
            ->where('events.2.action', ['code' => 'audit.location.verify', 'label' => 'Verified a dispatch location', 'tone' => 'green'])
            ->where('events.2.target', 'Audit location LOC-1')->where('events.2.changes', [])->where('events.2.reason', null)
            ->where('events.3.action', ['code' => 'disbursement.approve', 'label' => 'Approved a disbursement (refused)', 'tone' => 'red'])
            ->where('events.3.actor', 'Eric Ndoli')->where('events.3.source', 'Admin console')->where('events.3.target', 'Disbursement DISB-1')
            ->where('events.3.changes', [['field' => 'outcome', 'before' => null, 'after' => 'SELF_APPROVAL_FORBIDDEN']])
            ->where('events.4.action', ['code' => 'primary.confirm', 'label' => 'Confirmed a purchase', 'tone' => 'green'])
            ->where('events.4.actor', 'Aline Uwase')->where('events.4.source', 'Participant app')
            ->where('events.5.action.label', 'Changed a membership')->where('events.5.target', 'Aline Uwase')->where('events.5.source', 'Admin console')
            ->where('events.5.reason', 'Identity documents matched.')
            ->where('events.5.changes', [['field' => 'status', 'before' => 'pending', 'after' => 'active']])
            ->where('events', fn (Collection $events): bool => $events->pluck('action.code')->doesntContain('bookmark.save')));

    $this->actingAs($officer)->get(route('staff.events.index', ['q' => 'ndoli']))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('total', 3)->where('search', 'ndoli')->where('filters.q', 'ndoli'));
    $this->actingAs($officer)->get(route('staff.events.index', ['q' => 'membership']))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('total', 1));
    $this->actingAs($officer)->get(route('staff.events.index', ['q' => 'aline uwase']))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('total', 2));
    $this->actingAs($officer)->get(route('staff.events.index', ['q' => 'reversal', 'preset' => '7d']))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('total', 0)->where('events', [])
            ->where('filters', ['q' => 'reversal', 'preset' => '7d', 'from' => null, 'to' => null]));
    $this->actingAs($officer)->get(route('staff.events.index', ['limit' => 2]))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('events', 2)->where('total', 6)
            ->where('more', ['url' => '/admin/activity?limit=500', 'method' => 'get']));
    $this->actingAs($officer)->get(route('staff.events.index', ['limit' => 2, 'q' => 'a', 'preset' => '30d']))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('more.url', '/admin/activity?q=a&preset=30d&limit=500'));
    $this->actingAs($officer)->get(route('staff.events.index', ['preset' => 'year']))->assertSessionHasErrors('preset');
});

test('presets count back from now and a date range covers whole Kigali days', function (): void {
    $officer = trailStaff(['compliance']);
    foreach (['old' => now()->subDays(40), 'month' => now()->subDays(20), 'week' => now()->subDays(3), 'yesterday' => now()->subDay()] as $target => $at) {
        CommandOperation::factory()->create(['command' => 'wallet.deposit', 'target_type' => 'investor_wallet', 'target_id' => $target, 'created_at' => $at]);
    }

    $count = fn (array $query): int => $this->actingAs($officer)->get(route('staff.events.index', $query))->assertOk()->inertiaPage()['props']['total'];
    expect($count([]))->toBe(5)
        ->and($count(['preset' => 'today']))->toBe(1)
        ->and($count(['preset' => '7d']))->toBe(3)
        ->and($count(['preset' => '30d']))->toBe(4)
        ->and($count(['from' => now()->subDays(25)->toDateString(), 'to' => now()->subDays(2)->toDateString()]))->toBe(2)
        ->and($count(['to' => now()->subDays(30)->toDateString()]))->toBe(1)
        ->and($count(['from' => now()->toDateString()]))->toBe(1)
        ->and($count(['preset' => 'today', 'from' => '2020-01-01']))->toBe(1);
    $this->actingAs($officer)->get(route('staff.events.index', ['preset' => 'today', 'from' => '2020-01-01']))
        ->assertInertia(fn (Assert $page) => $page->where('filters', ['q' => '', 'preset' => 'today', 'from' => null, 'to' => null]));
    $this->actingAs($officer)->get(route('staff.events.index', ['from' => '2026-09-01', 'to' => '2026-10-01']))
        ->assertInertia(fn (Assert $page) => $page->where('filters', ['q' => '', 'preset' => null, 'from' => '2026-09-01', 'to' => '2026-10-01']));
    $this->actingAs($officer)->get(route('staff.events.index', ['from' => '2026-10-01', 'to' => '2026-09-01']))->assertSessionHasErrors('to');
});

test('the trail answers over the API with the read ability and links API routes', function (): void {
    $officer = trailStaff(['compliance']);
    CommandOperation::factory()->count(2)->create();

    Sanctum::actingAs($officer, ['staff:events:read']);
    $this->getJson('/api/v1/staff/activity?limit=1')->assertOk()
        ->assertJsonPath('data.contract_version', 'staff-activity-v1')
        ->assertJsonPath('data.nav.events.url', '/api/v1/staff/activity')
        ->assertJsonPath('data.more.url', '/api/v1/staff/activity?limit=500')
        ->assertJsonPath('data.total', 3);
    Sanctum::actingAs($officer, ['staff:investors:read']);
    $this->getJson('/api/v1/staff/activity')->assertForbidden();
});

test('the trail names the person or Business an entry acted on instead of its ID', function (): void {
    $officer = trailStaff(['compliance']);
    $party = Party::factory()->verified()->create();
    User::factory()->for($party)->create(['name' => 'Grace Ingabire']);
    $campaign = BusinessCampaign::factory()->create();
    $business = BusinessProfile::query()->whereKey($campaign->business_id)->sole();
    $business->forceFill(['profile' => [...$business->profile, 'name' => 'Works Bridge']])->save();
    $at = now();
    foreach ([['party', strtoupper($party->id), 'investor.risk.acknowledge'], ['business', $business->id, 'business.profile.update'],
        ['campaign', strtoupper($campaign->id), 'campaign.cancel'], ['application', $campaign->business_application_id, 'application.save'],
        ['business_profile', $business->id, 'business.profile.update'], ['auditor.party', $party->id, 'accreditation.review'],
        ['business.entity', strtoupper($business->entity_party_id), 'business.authority.configure']] as [$type, $id, $command]) {
        CommandOperation::factory()->create(['command' => $command, 'target_type' => $type, 'target_id' => $id, 'created_at' => $at = $at->addMinute()]);
    }

    $this->actingAs($officer)->get(route('staff.events.index'))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('events.0.target', 'Business · Works Bridge')->where('events.0.action.label', 'Configured a Business mandate')
            ->where('events.1.target', 'Grace Ingabire')->where('events.1.action.label', 'Reviewed a licence')
            ->where('events.2.target', 'Business · Works Bridge')->where('events.3.target', 'Application · Works Bridge')
            ->where('events.4.target', 'Note · Works Bridge')->where('events.5.target', 'Business · Works Bridge')->where('events.6.target', 'Grace Ingabire'));
});

test('cursor pages cover both journals without duplicates and recheck access', function (): void {
    $officer = trailStaff(['compliance']);
    $sameId = (string) Str::ulid();
    IdentityAuditEvent::factory()->create(['id' => $sameId, 'action' => 'membership.change', 'created_at' => now()->subMinute()]);
    CommandOperation::factory()->create(['id' => $sameId, 'command' => 'wallet.deposit', 'created_at' => now()->subMinute()]);
    CommandOperation::factory()->count(48)->create(['command' => 'wallet.deposit', 'created_at' => now()]);
    CommandOperation::factory()->count(7)->create(['command' => 'wallet.deposit', 'created_at' => now()->subMinutes(2)]);

    $first = $this->actingAs($officer)->get(route('staff.events.index'))->assertOk()->inertiaPage()['props'];
    expect($first['events'])->toHaveCount(50)->and($first['more'])->not->toBeNull();
    DB::flushQueryLog();
    DB::enableQueryLog();
    $second = $this->actingAs($officer)->get($first['more']['url'])->assertOk()->inertiaPage()['props'];
    $queries = collect(DB::getQueryLog());
    $staffReads = $queries->filter(fn (array $query): bool => str_contains($query['query'], 'from "staff_accounts"'));
    $trailReads = $queries->filter(fn (array $query): bool => str_contains($query['query'], 'from "identity_audit_events"'));
    DB::disableQueryLog();
    expect($staffReads->count())->toBe(1)->and($trailReads->count())->toBe(1)->and($second['total'])->toBe(58);
    $keys = collect([...$first['events'], ...$second['events']])->pluck('cursor_key');
    expect($keys)->toHaveCount(58)->and($keys->unique())->toHaveCount(58)->and($second['more'])->toBeNull();
    $this->actingAs($officer)->get(route('staff.events.index', ['cursor' => 'invalid']))->assertSessionHasErrors('cursor');
    StaffAccount::query()->findOrFail($officer->id)->forceFill(['enabled' => false])->save();
    $this->actingAs($officer)->get($first['more']['url'])->assertForbidden();
});

test('cursor paging keeps existing rows across concurrent inserts and refreshes new entries', function (): void {
    $officer = trailStaff(['compliance']);
    for ($index = 0; $index < 110; $index++) {
        CommandOperation::factory()->create(['command' => 'wallet.deposit', 'target_type' => 'investor_wallet',
            'target_id' => 'cursor-concurrent-'.$index, 'created_at' => now()->subMinutes($index + 1)]);
    }
    $initial = $this->actingAs($officer)->get(route('staff.events.index', ['q' => 'cursor-concurrent']))->assertOk()->inertiaPage()['props'];
    expect($initial['events'])->toHaveCount(50)->and($initial['total'])->toBe(110);
    $newest = CommandOperation::factory()->create(['command' => 'wallet.deposit', 'target_type' => 'investor_wallet',
        'target_id' => 'cursor-concurrent-new', 'created_at' => now()]);
    $backfill = CommandOperation::factory()->create(['command' => 'wallet.deposit', 'target_type' => 'investor_wallet',
        'target_id' => 'cursor-concurrent-backfill', 'created_at' => now()->subMinutes(75)]);
    $initialEvents = $initial['events'];
    if (! is_array($initialEvents)) {
        throw new LogicException('Expected activity rows.');
    }
    $all = collect($initialEvents);
    $next = $initial['more'];
    while ($next !== null) {
        $page = $this->actingAs($officer)->get($next['url'])->assertOk()->inertiaPage()['props'];
        expect($page['total'])->toBe(112);
        $all = $all->concat($page['events']);
        $next = $page['more'];
    }
    $keys = $all->pluck('cursor_key');
    expect($keys)->toHaveCount(111)->and($keys->unique())->toHaveCount(111)
        ->and($keys)->toContain('operations:'.$backfill->id)->not->toContain('operations:'.$newest->id);
    $refreshed = $this->actingAs($officer)->get(route('staff.events.index', ['q' => 'cursor-concurrent']))->assertOk()->inertiaPage()['props'];
    $refreshedEvents = $refreshed['events'];
    if (! is_array($refreshedEvents)) {
        throw new LogicException('Expected refreshed activity rows.');
    }
    expect(collect($refreshedEvents)->pluck('cursor_key'))->toContain('operations:'.$newest->id);
    $olderThanAll = (new Cursor(['created_at' => '1900-01-01 00:00:00', 'id' => (string) Str::ulid(), 'journal' => 'identity']))->encode();
    $emptyPage = $this->actingAs($officer)->get(route('staff.events.index', ['q' => 'cursor-concurrent', 'cursor' => $olderThanAll]))->assertOk()->inertiaPage()['props'];
    expect($emptyPage['events'])->toBe([])->and($emptyPage['total'])->toBe(112)->and($emptyPage['more'])->toBeNull();
    $emptySearch = $this->actingAs($officer)->get(route('staff.events.index', ['q' => 'no-such-activity']))->assertOk()->inertiaPage()['props'];
    expect($emptySearch['events'])->toBe([])->and($emptySearch['total'])->toBe(0);
});

test('an export is asked for with a reason, recorded, and downloads every entry it covers as CSV (#818)', function (): void {
    $officer = trailStaff(['compliance'], ['name' => 'Cora Compliance']);
    IdentityAuditEvent::factory()->create(['target_id' => (string) $officer->id, 'action' => 'staff.configure', 'reason' => '=HYPERLINK("x")',
        'created_at' => now()->subHour()]);
    $request = (string) Str::uuid();

    $this->actingAs($officer)->post(route('staff.events.exports.request'), ['reason' => 'RCMA request 2026-114.', 'request_id' => $request, 'preset' => '7d'])
        ->assertRedirect('/admin/activity?preset=7d&export='.$request)->assertSessionHasNoErrors();
    $this->actingAs($officer)->get('/admin/activity?preset=7d&export='.$request)->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('export.state', 'ready')->where('export.requested.actor', 'Cora Compliance')
            ->where('export.download', ['url' => '/admin/activity/exports/'.$request, 'method' => 'get']));

    $csv = $this->actingAs($officer)->get(route('staff.events.exports.download', ['export' => $request]))->assertOk()
        ->assertHeader('Content-Type', 'text/csv; charset=UTF-8')->streamedContent();
    $lines = array_values(array_filter(explode("\n", $csv)));
    expect($lines[0])->toBe('id,at,journal,actor,actor_kind,action,target_type,target_id,target_name,reason,before,after,outcome_status,outcome_code')
        ->and($csv)->toContain("'=HYPERLINK")->and($csv)->toContain('activity.export')->and(count($lines))->toBeGreaterThan(2);

    $this->actingAs(trailStaff(['superadmin']))->get(route('staff.events.exports.download', ['export' => $request]))->assertNotFound();
    $this->actingAs($officer)->get(route('staff.events.exports.download', ['export' => (string) Str::uuid()]))->assertNotFound();
    $this->actingAs($officer)->post(route('staff.events.exports.request'), ['reason' => '  x  ', 'request_id' => $request, 'preset' => 'today'])
        ->assertSessionHasErrors(['reason' => 'This export was already asked for with different details. Start again.']);
    $blank = (string) Str::uuid();
    $this->actingAs($officer)->post(route('staff.events.exports.request'), ['reason' => '   ', 'request_id' => $blank])
        ->assertSessionHasErrors('reason');
    $refused = (string) Str::uuid();
    expect(app(BrowseActivityTrail::class)->requestExport($officer->id, ['q' => '', 'preset' => null, 'from' => null, 'to' => null],
        ' ', $refused)['code'])->toBe('REASON_REQUIRED');
    $this->actingAs($officer)->get(route('staff.events.exports.download', ['export' => $refused]))->assertNotFound();
    $this->actingAs(trailStaff(['treasury']))->post(route('staff.events.exports.request'), ['reason' => 'Mine.', 'request_id' => (string) Str::uuid()])
        ->assertForbidden();
});

test('the CMA supervisor reads the trail and exports it, and changes nothing (#818)', function (): void {
    $seat = trailStaff(['supervisor']);

    $this->actingAs($seat)->get(route('staff.events.index'))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('nav.events.url', '/admin/activity')->where('viewer.role', 'supervisor'));
    $this->actingAs($seat)->post(route('staff.events.exports.request'), ['reason' => 'Quarterly CMA export.', 'request_id' => (string) Str::uuid()])
        ->assertSessionHasNoErrors();
});
