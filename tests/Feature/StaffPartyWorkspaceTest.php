<?php

declare(strict_types=1);

use App\Models\BusinessProfile;
use App\Models\Party;
use App\Models\User;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Sanctum\Sanctum;
use Tests\Support\AccountFreezeFixture;
use Tests\Support\AuditorFixture;
use Tests\Support\InvestorWalletFixture;
use Tests\Support\StaffFixture;

/*
 * Full-page party workspaces (Erastus, 3 Dec 2026): staff manage a Business, an Investor or an Audit
 * Partner on its own page instead of the directory's narrow drawer. The page carries the same 360,
 * the same controls and the same permissions; the drawer stays as a quick look that opens it, and
 * every decision taken on the page comes back to it.
 */

beforeEach(function (): void {
    $this->officer = AccountFreezeFixture::officer();
});

it("opens an Investor's workspace with the 360 and controls the drawer had, and comes back to it after a freeze", function (): void {
    $partyId = InvestorWalletFixture::ready()['party']->id;
    $page = '/admin/investors/'.$partyId;

    $this->actingAs($this->officer)->get(route('staff.investors.index', ['investor' => $partyId]))->assertOk()
        ->assertInertia(fn (Assert $inertia) => $inertia->component('admin/parties')
            ->where('party.links.workspace', ['url' => $page, 'method' => 'get']));

    $this->actingAs($this->officer)->get($page)->assertOk()
        ->assertInertia(fn (Assert $inertia) => $inertia->component('admin/party-workspace')
            ->where('party.id', $partyId)->where('party.kind', 'investor')
            ->where('party.actions', ['freeze' => ['url' => '/admin/accounts/'.$partyId.'/freeze', 'method' => 'post']])
            ->where('links.directory', ['url' => '/admin/investors', 'method' => 'get']));

    $this->from($page)->actingAs($this->officer)->post(route('staff.accounts.freeze', ['party' => $partyId]),
        ['reason' => 'Provider fraud alert FA-2291.', 'request_id' => (string) Str::uuid()])
        ->assertRedirect($page)->assertSessionHasNoErrors();
    $this->actingAs($this->officer)->get($page)->assertOk()
        ->assertInertia(fn (Assert $inertia) => $inertia->where('party.freeze.actor', $this->officer->name)
            ->where('party.actions', ['release' => ['url' => '/admin/accounts/'.$partyId.'/release', 'method' => 'post']]));
});

it("opens a Business's and an Audit Partner's workspace, each linked from its quick look", function (): void {
    $business = BusinessProfile::factory()->create();
    $this->actingAs($this->officer)->get(route('staff.businesses.index', ['business' => $business->id]))->assertOk()
        ->assertInertia(fn (Assert $inertia) => $inertia->where('party.links.workspace', ['url' => '/admin/businesses/'.$business->id, 'method' => 'get']));
    $this->actingAs($this->officer)->get(route('staff.businesses.show', ['business' => $business->id]))->assertOk()
        ->assertInertia(fn (Assert $inertia) => $inertia->component('admin/party-workspace')->where('party.id', $business->id)
            ->where('party.kind', 'business')->where('party.actions.freeze', ['url' => '/admin/accounts/'.$business->entity_party_id.'/freeze', 'method' => 'post'])
            ->where('links.directory', ['url' => '/admin/businesses', 'method' => 'get']));

    $partner = AuditorFixture::make();
    $this->actingAs($this->officer)->get(route('staff.auditors.index', ['auditor' => $partner['party']->id]))->assertOk()
        ->assertInertia(fn (Assert $inertia) => $inertia->where('party.links.workspace', ['url' => '/admin/auditors/'.$partner['party']->id, 'method' => 'get']));
    $this->actingAs($this->officer)->get(route('staff.auditors.show', ['auditor' => $partner['party']->id]))->assertOk()
        ->assertInertia(fn (Assert $inertia) => $inertia->component('admin/party-workspace')->where('party.kind', 'auditor')
            ->where('links.directory', ['url' => '/admin/auditors', 'method' => 'get']));
});

it('says a party it cannot find is not found, and keeps the workspace to staff who may see the party', function (): void {
    $missing = strtolower((string) Str::ulid());
    $this->actingAs($this->officer)->get('/admin/businesses/'.$missing)->assertNotFound();
    $this->actingAs($this->officer)->get('/admin/investors/'.$missing)->assertNotFound();
    $this->actingAs($this->officer)->get('/admin/auditors/'.$missing)->assertNotFound();

    $partyId = InvestorWalletFixture::ready()['party']->id;
    $colleague = User::factory()->withTwoFactor()->create(['party_id' => Party::factory()]);
    StaffFixture::provision($colleague, ['treasury'], 'Treasury desk.');
    $this->actingAs($colleague)->get('/admin/investors/'.$partyId)->assertForbidden();

    auth()->logout();
    $this->get('/admin/investors/'.$partyId)->assertRedirect(route('login'));
});

it('keeps the API 360 without a console workspace link', function (): void {
    $business = BusinessProfile::factory()->create();
    Sanctum::actingAs($this->officer, ['staff:businesses:read']);

    $this->getJson(route('api.v1.staff.businesses.index', ['business' => $business->id]))->assertOk()
        ->assertJsonPath('data.party.links', fn (array $links): bool => ! array_key_exists('workspace', $links));
});
