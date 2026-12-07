<?php

declare(strict_types=1);

use App\Application\Identity\BrowseRoleAccessRequests;
use App\Application\Identity\Contracts\IdentityAccessStore;
use App\Models\IdentityAuditEvent;
use App\Models\Party;
use App\Models\RoleAccessRequest;
use App\Models\RoleMembership;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\StaffFixture;

/*
 * Business and Auditor access are asked for on the launcher's own cards (#616), not by email: a
 * verified person sends what staff need (KYC-R03 for a Business representative, AUD-R01 for an
 * ICPAR-licensed Audit Partner) once per role, and staff who grant that role read the request.
 */

beforeEach(function (): void {
    $this->withoutVite();
    /** What the launcher offers this person to ask for. */
    $this->launcherAccess = function (User $user): array {
        $props = [];
        $this->actingAs($user)->get(route('dashboard'))->assertOk()->assertInertia(function (Assert $page) use (&$props): void {
            $props = $page->toArray()['props']['access_requests'];
        });

        return $props;
    };
});

/**
 * A verified person holding these memberships.
 *
 * @param  array<string, string>  $memberships
 */
function accessRequester(array $memberships = ['investor' => 'active'], bool $verified = true): User
{
    $party = ($verified ? Party::factory()->verified() : Party::factory())->create();
    foreach ($memberships as $role => $status) {
        RoleMembership::factory()->for($party)->create(['role' => $role, 'status' => $status]);
    }

    return User::factory()->for($party)->create(['name' => 'Jean Mugisha']);
}

/**
 * @param  array<string, mixed>  $overrides
 * @return array<string, mixed>
 */
function accessRequest(array $overrides = []): array
{
    return ['request_id' => (string) Str::uuid(), 'role' => 'business', 'organization' => '  Kivu Harvest Ltd ', 'reference' => '',
        'phone' => '+250 788 000 000', 'note' => 'Coffee washing station', ...$overrides];
}

it('sends Business access from the launcher once, shows it as sent, and replays the same request', function (): void {
    $user = accessRequester();
    $link = ['url' => '/identity/access-requests', 'method' => 'post'];

    expect(($this->launcherAccess)($user))->toBe(['requestable' => ['business'], 'sent' => [], 'unavailable' => ['auditor' => 'AUDITOR_ONLY_ROLE'], 'link' => $link])
        ->and(($this->launcherAccess)(accessRequester([]))['requestable'])->toBe(['business', 'auditor']);
    $this->actingAs($user);

    $command = accessRequest();
    $this->post(route('identity.access-requests.store'), $command)->assertRedirect(route('dashboard'))->assertSessionHasNoErrors();
    $this->post(route('identity.access-requests.store'), $command)->assertRedirect(route('dashboard'))->assertSessionHasNoErrors();

    $row = RoleAccessRequest::query()->sole();
    expect($row->only(['party_id', 'role', 'organization', 'reference', 'phone', 'note']))->toBe(['party_id' => $user->party_id, 'role' => 'business',
        'organization' => 'Kivu Harvest Ltd', 'reference' => null, 'phone' => '+250 788 000 000', 'note' => 'Coffee washing station'])
        ->and(($this->launcherAccess)($user))->toBe(['requestable' => [], 'sent' => ['business' => $row->created_at->toIso8601String()],
            'unavailable' => ['auditor' => 'AUDITOR_ONLY_ROLE'], 'link' => $link]);

    $this->post(route('identity.access-requests.store'), accessRequest())
        ->assertSessionHasErrors(['role' => 'You already asked for this access. Rozine will contact you.']);
    $this->post(route('identity.access-requests.store'), [...$command, 'note' => 'Something else'])
        ->assertSessionHasErrors(['role' => 'That request was already sent with different details. Try again.']);
    expect(RoleAccessRequest::query()->count())->toBe(1);
});

it('asks an Auditor for the ICPAR licence and a Business for its name, and checks the phone', function (): void {
    $this->actingAs(accessRequester([]));
    $route = route('identity.access-requests.store');

    $this->post($route, accessRequest(['organization' => '']))->assertSessionHasErrors(['organization' => 'Enter the business name.']);
    $this->post($route, accessRequest(['role' => 'auditor', 'organization' => '', 'reference' => '']))
        ->assertSessionHasErrors(['reference' => 'Enter your ICPAR licence number.']);
    $this->post($route, accessRequest(['phone' => 'call me']))->assertSessionHasErrors(['phone' => 'Enter a phone number with digits only, for example +250 788 000 000.']);
    $this->post($route, accessRequest(['role' => 'investor']))->assertSessionHasErrors('role');

    $this->post($route, accessRequest(['role' => 'auditor', 'organization' => '', 'reference' => 'ICPAR-2041', 'phone' => null, 'note' => null]))
        ->assertSessionHasNoErrors();
    expect(RoleAccessRequest::query()->sole()->only(['role', 'organization', 'reference', 'phone', 'note']))
        ->toBe(['role' => 'auditor', 'organization' => '', 'reference' => 'ICPAR-2041', 'phone' => null, 'note' => null]);
});

it('offers nothing to ask for, says why, and refuses a request outside the roles a person may still ask for', function (array $memberships, bool $verified, string $role, array $requestable, array $unavailable): void {
    $user = accessRequester($memberships, $verified);

    expect(($this->launcherAccess)($user))->toMatchArray(['requestable' => $requestable, 'unavailable' => $unavailable]);
    $this->post(route('identity.access-requests.store'), accessRequest(['role' => $role, 'reference' => 'ICPAR-1']))
        ->assertSessionHasErrors(['role' => "This access can't be requested from your account. Refresh the page to see your apps."]);
    expect(RoleAccessRequest::query()->exists())->toBeFalse();
})->with([
    'an Auditor asking for Business' => [['auditor' => 'active'], true, 'business', [], ['business' => 'AUDITOR_ACCOUNT', 'auditor' => 'ROLE_ON_RECORD']],
    'a Business member asking for Auditor' => [['business' => 'active'], true, 'auditor', [], ['business' => 'ROLE_ON_RECORD', 'auditor' => 'AUDITOR_ONLY_ROLE']],
    'a pending Business member asking again' => [['business' => 'pending'], true, 'business', [], ['business' => 'ROLE_ON_RECORD', 'auditor' => 'AUDITOR_ONLY_ROLE']],
    'a person still being verified' => [['investor' => 'active'], false, 'business', [], []],
    'a revoked Business member asking for Business again' => [['business' => 'revoked'], true, 'business', ['auditor'], ['business' => 'ROLE_ON_RECORD']],
]);

it('refuses a signed-in account with no Party, which has nothing to ask for', function (): void {
    $user = User::factory()->create();

    expect(($this->launcherAccess)($user))->toMatchArray(['requestable' => [], 'sent' => [], 'unavailable' => []]);
    $this->post(route('identity.access-requests.store'), accessRequest())->assertSessionHasErrors('role');
});

it('shows staff who grant each role the requests for it, newest first, and refuses everyone else', function (): void {
    $business = accessRequester();
    $this->actingAs($business)->post(route('identity.access-requests.store'), accessRequest())->assertSessionHasNoErrors();
    $this->travel(1)->minutes();
    $auditor = accessRequester([]);
    $this->actingAs($auditor)->post(route('identity.access-requests.store'),
        accessRequest(['role' => 'auditor', 'organization' => 'Ledger & Co', 'reference' => 'ICPAR-2041']))->assertSessionHasNoErrors();

    $staff = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($staff, ['compliance'], 'Access request review.');
    $props = [];
    $this->actingAs($staff)->get(route('staff.access-requests.index'))->assertOk()->assertInertia(function (Assert $page) use (&$props): void {
        $page->component('admin/access-requests');
        $props = $page->toArray()['props'];
    });

    $rows = RoleAccessRequest::query()->orderByDesc('created_at')->get();
    expect($props['roles'])->toBe(['business', 'auditor'])
        ->and($props['links'])->toBe(['business' => ['url' => '/admin/businesses', 'method' => 'get'], 'auditor' => ['url' => '/admin/auditors', 'method' => 'get']])
        ->and($props['nav']['access_requests'])->toBeNull()
        ->and($props['viewer']['role'])->toBe('compliance')
        ->and($props['requests'])->toBe([
            ['id' => $rows[0]->id, 'role' => 'auditor', 'name' => 'Jean Mugisha', 'email' => $auditor->email, 'organization' => 'Ledger & Co',
                'reference' => 'ICPAR-2041', 'phone' => '+250 788 000 000', 'note' => 'Coffee washing station', 'sent_at' => $rows[0]->created_at->toIso8601String(), 'outcome' => null,
                'handled_at' => null, 'identity_verified' => true, 'grant' => ['url' => '/admin/access-requests/'.$rows[0]->id.'/grant', 'method' => 'post']],
            ['id' => $rows[1]->id, 'role' => 'business', 'name' => 'Jean Mugisha', 'email' => $business->email, 'organization' => 'Kivu Harvest Ltd',
                'reference' => null, 'phone' => '+250 788 000 000', 'note' => 'Coffee washing station', 'sent_at' => $rows[1]->created_at->toIso8601String(), 'outcome' => null,
                'handled_at' => null, 'identity_verified' => true, 'grant' => ['url' => '/admin/businesses?onboard_request='.$rows[1]->id, 'method' => 'get']],
        ]);
    // The Business link opens "+ Onboard a business" filled from the request (#627).
    $this->actingAs($staff)->get($props['requests'][1]['grant']['url'])->assertOk()->assertInertia(fn (Assert $page): Assert => $page
        ->where('onboard.prefill', ['name' => 'Kivu Harvest Ltd', 'rdb_code' => '', 'representative_email' => $business->email])
        ->where('onboard.request_closed', false));
    // Only an open Business request fills the form, and only for staff who onboard Businesses.
    $this->actingAs($staff)->get(route('staff.businesses.index', ['onboard_request' => $rows[0]->id]))
        ->assertInertia(fn (Assert $page): Assert => $page->where('onboard.prefill', null)->where('onboard.request_closed', true));
    $this->actingAs($staff)->get(route('staff.businesses.index'))->assertInertia(fn (Assert $page): Assert => $page->where('onboard.prefill', null)
        ->where('onboard.request_closed', false));
    $this->actingAs($staff)->get(route('staff.businesses.index', ['onboard_request' => 'not-a-ulid']))->assertSessionHasErrors('onboard_request');
    // Staff who do not onboard Businesses get nothing for the same still-open request.
    $analyst = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($analyst, ['analyst'], 'Directory without onboarding.');
    expect(app(BrowseRoleAccessRequests::class)->onboardingPrefill($analyst->id, $rows[1]->id))->toBeNull()
        ->and(app(BrowseRoleAccessRequests::class)->onboardingPrefill($staff->id, $rows[1]->id))->not->toBeNull();
    $this->actingAs($analyst)->get($props['requests'][1]['grant']['url'])->assertInertia(fn (Assert $page): Assert => $page->where('onboard', null));
    RoleMembership::factory()->create(['party_id' => $business->party_id, 'role' => 'business', 'status' => 'pending']);
    // Once handled, the same link says the request is closed instead of silently showing the directory.
    $this->actingAs($staff)->get($props['requests'][1]['grant']['url'])->assertInertia(fn (Assert $page): Assert => $page->where('onboard.prefill', null)
        ->where('onboard.request_closed', true));

    $treasury = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($treasury, ['treasury'], 'Access request refusal.');
    $this->actingAs($treasury)->get(route('staff.access-requests.index'))->assertForbidden();
    $this->actingAs($treasury)->get(route('staff.dashboard'))->assertInertia(fn (Assert $page): Assert => $page->where('nav.access_requests', null));
});

it('moves a request out of the open queue once staff create the membership it asked for, keeping what was sent', function (): void {
    $business = accessRequester();
    $this->actingAs($business)->post(route('identity.access-requests.store'), accessRequest())->assertSessionHasNoErrors();
    $this->travel(1)->minutes();
    $auditor = accessRequester([]);
    $this->actingAs($auditor)->post(route('identity.access-requests.store'),
        accessRequest(['role' => 'auditor', 'organization' => '', 'reference' => 'ICPAR-2041']))->assertSessionHasNoErrors();
    $this->travel(1)->minutes();
    $later = accessRequester();
    $this->actingAs($later)->post(route('identity.access-requests.store'), accessRequest())->assertSessionHasNoErrors();

    // Staff onboard the first Business (still pending) and verify the Auditor; the latest Business stays open.
    RoleMembership::factory()->create(['party_id' => $business->party_id, 'role' => 'business', 'status' => 'pending']);
    RoleMembership::factory()->create(['party_id' => $auditor->party_id, 'role' => 'auditor', 'status' => 'active']);
    // A requester whose identity is no longer verified shows as such, so staff know a grant would be refused.
    Party::query()->whereKey($later->party_id)->update(['verified_at' => null]);

    $staff = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($staff, ['compliance'], 'Access request outcomes.');
    $rows = [];
    $this->actingAs($staff)->get(route('staff.access-requests.index'))->assertOk()->assertInertia(function (Assert $page) use (&$rows): void {
        $rows = $page->toArray()['props']['requests'];
    });

    expect(array_map(fn (array $row): array => [$row['email'], $row['outcome']], $rows))->toBe([
        [$later->email, null],
        [$auditor->email, 'active'],
        [$business->email, 'pending'],
    ])->and($rows[2]['organization'])->toBe('Kivu Harvest Ltd')
        ->and(array_map(fn (array $row): bool => $row['identity_verified'], $rows))->toBe([false, true, true])
        ->and($rows[0]['handled_at'])->toBeNull()
        ->and($rows[1]['handled_at'])->toBe(RoleMembership::query()->where('party_id', $auditor->party_id)->sole()->updated_at?->toIso8601String())
        ->and(RoleAccessRequest::query()->count())->toBe(3);
});

it('keeps a sent request as it was sent', function (): void {
    $this->actingAs(accessRequester())->post(route('identity.access-requests.store'), accessRequest())->assertSessionHasNoErrors();

    expect(fn () => DB::table('role_access_requests')->update(['note' => 'Changed']))->toThrow(QueryException::class)
        ->and(fn () => DB::table('role_access_requests')->delete())->toThrow(QueryException::class)
        ->and(fn () => DB::table('role_access_requests')->insert(['id' => (string) Str::ulid(), 'party_id' => RoleAccessRequest::query()->value('party_id'),
            'role' => 'investor', 'organization' => '', 'operation_id' => (string) Str::ulid(), 'created_at' => now()]))->toThrow(QueryException::class);
});

it('grants the Auditor access a request asked for, once, from the access requests page', function (): void {
    $auditor = accessRequester([]);
    $this->actingAs($auditor)->post(route('identity.access-requests.store'),
        accessRequest(['role' => 'auditor', 'organization' => '', 'reference' => 'ICPAR-2041']))->assertSessionHasNoErrors();
    $request = RoleAccessRequest::query()->sole();
    $staff = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($staff, ['compliance'], 'Auditor access grant.');

    $this->actingAs($staff)->from(route('staff.access-requests.index'))->post(route('staff.access-requests.grant', $request))
        ->assertRedirect(route('staff.access-requests.index'))
        ->assertSessionHas('toast', ['type' => 'success', 'message' => 'Auditor access granted. They upload their ICPAR certificate next, and it lands on the Auditor Network desk.']);
    expect(RoleMembership::query()->where('party_id', $auditor->party_id)->sole()->only(['role', 'status']))->toBe(['role' => 'auditor', 'status' => 'active'])
        ->and(IdentityAuditEvent::query()->where('action', 'membership.request_grant')->sole()->actor_user_id)->toBe($staff->id);

    // A second grant changes nothing.
    $this->actingAs($staff)->from(route('staff.access-requests.index'))->post(route('staff.access-requests.grant', $request))
        ->assertSessionHas('toast', ['type' => 'success', 'message' => 'This person already has an Auditor membership.']);
    expect(RoleMembership::query()->where('party_id', $auditor->party_id)->count())->toBe(1);

    // A person holding another role, or not verified, is refused; staff without the permission are forbidden.
    $investor = accessRequester();
    $other = (string) Str::ulid();
    DB::table('role_access_requests')->insert(['id' => $other, 'party_id' => $investor->party_id, 'role' => 'auditor', 'organization' => '',
        'operation_id' => (string) Str::ulid(), 'created_at' => now()]);
    $this->actingAs($staff)->from(route('staff.access-requests.index'))->post(route('staff.access-requests.grant', $other))
        ->assertSessionHas('toast', ['type' => 'error', 'message' => 'This person holds another role. An Auditor keeps no other role.']);
    $unverified = accessRequester([], false);
    $pending = (string) Str::ulid();
    DB::table('role_access_requests')->insert(['id' => $pending, 'party_id' => $unverified->party_id, 'role' => 'auditor', 'organization' => '',
        'operation_id' => (string) Str::ulid(), 'created_at' => now()]);
    $this->actingAs($staff)->from(route('staff.access-requests.index'))->post(route('staff.access-requests.grant', $pending))
        ->assertSessionHas('toast', ['type' => 'error', 'message' => "Verify this person's identity before granting Auditor access."]);
    $business = (string) Str::ulid();
    DB::table('role_access_requests')->insert(['id' => $business, 'party_id' => $unverified->party_id, 'role' => 'business', 'organization' => 'Kivu',
        'operation_id' => (string) Str::ulid(), 'created_at' => now()]);
    $this->actingAs($staff)->from(route('staff.access-requests.index'))->post(route('staff.access-requests.grant', $business))
        ->assertSessionHas('toast', ['type' => 'error', 'message' => 'We could not grant Auditor access. Refresh and try again.']);
    $treasury = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($treasury, ['treasury'], 'Access request refusal.');
    $this->actingAs($treasury)->post(route('staff.access-requests.grant', $request))->assertForbidden();
});

it('replays a repeated Auditor access grant with the same request', function (): void {
    $auditor = accessRequester([]);
    $this->actingAs($auditor)->post(route('identity.access-requests.store'),
        accessRequest(['role' => 'auditor', 'organization' => '', 'reference' => 'ICPAR-2042']))->assertSessionHasNoErrors();
    $staff = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($staff, ['compliance'], 'Auditor access grant.');
    $grant = fn (): array => app(IdentityAccessStore::class)->grantRequestedAuditorAccess($staff->id, RoleAccessRequest::query()->sole()->id, 'Licence confirmed.', 'b5c0f0b2-6a52-4a7e-9a55-6f7d1c0e0001');

    $granted = $grant();
    expect($granted['membership']['role'])->toBe('auditor')->and($grant())->toBe($granted)
        ->and(IdentityAuditEvent::query()->where('action', 'membership.request_grant')->count())->toBe(1);
});
