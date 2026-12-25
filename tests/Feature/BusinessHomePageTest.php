<?php

declare(strict_types=1);

use App\Application\Business\Contracts\BusinessCampaignStore;
use App\Application\Business\GetApplicationLifecycle;
use App\Application\Primary\Contracts\PrimaryCheckout;
use App\Application\Primary\Contracts\PrimaryFunding;
use App\Domain\Underwriting\LoanCapacity;
use App\Models\BusinessApplicationQuote;
use App\Models\BusinessApplicationSubmission;
use App\Models\BusinessCampaign;
use App\Models\BusinessExposureReservation;
use App\Models\PrimaryReservationRecord;
use App\Models\PrimaryReservationVersion;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Sanctum\Sanctum;
use Tests\Support\AuditSealingFixture;
use Tests\Support\BusinessAuthorityFixture as AuthorityFixture;
use Tests\Support\BusinessQuoteFixture as QuoteFixture;
use Tests\Support\ConsentFixture;
use Tests\Support\InvestorWalletFixture;
use Tests\Support\PrimaryReservationFixture;

beforeEach(function (): void {
    $this->freezeSecond();
    $this->withoutVite();
    $this->props = function (User $user, string $business): array {
        $props = $this->actingAs($user)->get(route('business.show', ['business' => $business]))->assertOk()
            ->assertInertia(fn (Assert $page): Assert => $page->component('business/home'))->viewData('page')['props'];

        return array_diff_key($props, array_flip(['auth', 'name', 'locale', 'errors', 'sidebarOpen', 'nonLiveEnvironment', 'head', 'cart_count', 'investing_for', 'switched_off', 'checkout_holds', 'risk_acknowledgement', 'staff_console']));
    };
    $this->purchase = function (BusinessCampaign $campaign, string $units): void {
        $investor = PrimaryReservationFixture::investor();
        $checkout = app(PrimaryCheckout::class);
        $result = $checkout->reserve($investor['user']->id, 1, $campaign->id, $units, (string) Str::uuid(), PrimaryReservationFixture::terms(...));
        $root = PrimaryReservationRecord::query()->whereKey($result['data']['reservation_id'])->sole();
        $version = PrimaryReservationVersion::query()->where('primary_reservation_id', $root->id)->sole();
        expect($checkout->confirm($investor['user']->id, 1, $campaign->id, $root->id, 1, $version->payload['terms']['disclosure_version'],
            $version->payload['disclosure_sha256'], (string) Str::uuid(), PrimaryReservationFixture::terms(...))['code'])->toBe('RESERVATION_CONFIRMED');
    };
});

it('offers a released application for publication before anything is listed', function (): void {
    $fixture = AuditSealingFixture::ready();
    AuditSealingFixture::seal($fixture);
    AuditSealingFixture::publish($fixture);
    $business = $fixture['audit']['business'];
    $application = $fixture['application'];
    $user = $fixture['audit']['authority']['users'][0];
    app(BusinessCampaignStore::class)->release($fixture['audit']['staff']->id, $application->id, 0, 'Verified release.', (string) Str::uuid());

    $props = ($this->props)($user, $business);

    // Before its first listing, the rating is the one staff released with the application.
    $rating = BusinessApplicationSubmission::query()->whereKey($application->refresh()->current_submission_id)->sole()->payload['public_evidence']['rating'];
    expect($rating)->toBeArray()->and($props['rating'])->toBe(['band' => $rating['band'], 'score' => $rating['score']]);
    // The sealed report awaiting the Business and the approved application are its two unread notices.
    // Its own accepted raise is the one commitment its quote never counted, so headroom is the capacity it leaves.
    $sizing = $this->actingAs($user)->get(route('business.rating', ['business' => $business]))->assertOk()->viewData('page')['props']['sizing'];
    $principal = BusinessExposureReservation::query()->where('business_application_id', $application->id)->sole()->principal;
    // It is that application's offer, so it names the day its quote was priced (QA #1179), not the day it was submitted.
    $quoteId = BusinessApplicationSubmission::query()->whereKey($application->current_submission_id)->value('business_application_quote_id');
    expect($sizing['priced_on'])->toBe(CarbonImmutable::parse(BusinessApplicationQuote::query()->whereKey($quoteId)->value('created_at'))
        ->setTimezone('Africa/Kigali')->toDateString());
    expect($props['headroom'])->toBe($sizing['headroom'])
        ->and($sizing['headroom']['amount'])->toBe((string) headroomLeft((int) $sizing['approved']['amount'] - (int) $principal));
    expect($props)->toMatchArray(['live_raise' => null, 'notes' => [], 'unread_notifications' => 2,
        'wallet' => ['available' => ['currency' => 'RWF', 'amount' => '0']], 'create_application' => null,
        'today' => [['kind' => 'application_approved', 'title' => $application->refresh()->draft['title'], 'fee' => ['currency' => 'RWF', 'amount' => '0'],
            'link' => ['url' => "/business/{$business}/applications/{$application->id}/publish", 'method' => 'get']]],
        'capital' => ['raised' => ['currency' => 'RWF', 'amount' => '0'], 'investors' => 0, 'active_notes' => 0,
            'repaid' => ['currency' => 'RWF', 'amount' => '0'], 'on_time_pct' => null]])
        ->and($props['business']['name'])->toBeString()->not->toBe('')
        ->and(array_keys($props['business']))->toBe(['name', 'company_code', 'industry', 'district'])
        ->and($props['links'])->toBe(['home' => ['url' => "/business/{$business}", 'method' => 'get'], 'launcher' => ['url' => '/dashboard', 'method' => 'get'],
            'reports' => ['url' => "/business/{$business}/reports", 'method' => 'get'], 'readiness' => ['url' => "/business/{$business}/readiness", 'method' => 'get'],
            'market' => ['url' => "/business/{$business}/market", 'method' => 'get'],
            'profile' => ['url' => "/business/{$business}/profile", 'method' => 'get'],
            'wallet' => ['url' => "/business/{$business}/wallet", 'method' => 'get'],
            'deposit' => ['url' => "/business/{$business}/wallet?kind=deposit", 'method' => 'get'], 'withdraw' => null, 'notifications' => ['url' => "/business/{$business}/notices", 'method' => 'get'],
            'rating' => ['url' => "/business/{$business}/rating", 'method' => 'get'], 'apply' => null]);
});

it('leads Today with a sealed audit report awaiting co-signatures, opening its co-sign page, until it is signed', function (string $kind): void {
    $this->freezeSecond();
    $fixture = AuditSealingFixture::ready(kind: $kind);
    AuditSealingFixture::seal($fixture);
    $due = now('UTC')->addHours(24)->format('Y-m-d\TH:i:s\Z');
    $business = $fixture['audit']['business'];
    $user = $fixture['audit']['authority']['users'][0];
    $url = "/business/{$business}/audit-reports/{$fixture['report']->id}";

    expect(($this->props)($user, $business)['today'])->toBe([['kind' => 'audit_cosign', 'report_kind' => $kind, 'cosign' => false, 'due_at' => $due, 'hours_left' => 24,
        'link' => ['url' => $url, 'method' => 'get']]]);
    $this->get($url)->assertOk()->assertInertia(fn (Assert $page): Assert => $page->component('business/audit-cosign')
        ->where('report.id', $fixture['report']->id));
    Sanctum::actingAs($user, ['business:read']);
    $this->getJson(route('api.v1.business.show', ['business' => $business]))->assertOk()->assertJsonPath('data.today', []);

    expect(AuditSealingFixture::publish($fixture)['status'])->toBe('completed')
        ->and(($this->props)($user, $business)['today'])->toBe([]);
})->with(['flash', 'monthly']);

it('asks for the co-signature only on a report sealed under the legacy policy, which has no review deadline', function (string $kind): void {
    $this->freezeSecond();
    $fixture = AuditSealingFixture::ready(kind: $kind);
    AuditSealingFixture::sealLegacy($fixture);
    $business = $fixture['audit']['business'];

    expect(($this->props)($fixture['audit']['authority']['users'][0], $business)['today'])->toBe([['kind' => 'audit_cosign', 'report_kind' => $kind,
        'cosign' => true, 'due_at' => null, 'hours_left' => null,
        'link' => ['url' => "/business/{$business}/audit-reports/{$fixture['report']->id}", 'method' => 'get']]]);
})->with(['flash', 'monthly']);

it('moves the submitted application page on to approved, with its publish link, once staff release it', function (): void {
    $fixture = AuditSealingFixture::ready();
    AuditSealingFixture::seal($fixture);
    AuditSealingFixture::publish($fixture);
    $business = $fixture['audit']['business'];
    $application = $fixture['application'];
    $user = $fixture['audit']['authority']['users'][0];
    $page = fn (User $viewer, string $owner, string $id): array => $this->actingAs($viewer)
        ->get(route('business.applications.show', ['business' => $owner, 'application' => $id]))->assertOk()->viewData('page')['props']['submission'];

    expect($page($user, $business, $application->id)['lifecycle']['stage'])->toBe('staff');
    app(BusinessCampaignStore::class)->release($fixture['audit']['staff']->id, $application->id, 0, 'Verified release.', (string) Str::uuid());
    $approved = $page($user, $business, $application->id);
    expect($approved['lifecycle']['stage'])->toBeIn(['publish', 'map']);
    expect(array_column($approved['timeline'], 'state'))->toBe(['done', 'done', 'current', 'pending'])
        ->and($approved['publish'])->toBe(['url' => "/business/{$business}/applications/{$application->id}/publish", 'method' => 'get']);
});

it('shows a listed application\'s page as published, with nothing left to publish', function (): void {
    $campaign = PrimaryReservationFixture::campaign();
    $published = $this->actingAs(User::query()->findOrFail($campaign->actor_user_id))
        ->get(route('business.applications.show', ['business' => $campaign->business_id, 'application' => $campaign->business_application_id]))
        ->assertOk()->viewData('page')['props']['submission'];

    expect($published['lifecycle'])->toBe(['stage' => 'live', 'link' => ['method' => 'get', 'url' => "/business/{$campaign->business_id}/campaigns/{$campaign->id}"]]);
    expect(array_column($published['timeline'], 'state'))->toBe(['done', 'done', 'done', 'done'])->and($published['publish'])->toBeNull();
});

it('shows the live raise, then funded capital, from retained publication and funding facts only', function (): void {
    InvestorWalletFixture::policy(maximum: null);
    $campaign = PrimaryReservationFixture::campaign();
    $user = User::query()->findOrFail($campaign->actor_user_id);
    ($this->purchase)($campaign, '1080');

    $live = ($this->props)($user, $campaign->business_id);
    $note = ['id' => $campaign->id, 'title' => $campaign->payload['title'], 'status' => 'active', 'created_at' => $campaign->payload['recorded_at'],
        'funded_pct' => 50.0, 'investors' => 1, 'raised' => ['currency' => 'RWF', 'amount' => '5400000'],
        'target' => ['currency' => 'RWF', 'amount' => $campaign->payload['principal']],
        'link' => ['url' => "/business/{$campaign->business_id}/campaigns/{$campaign->id}", 'method' => 'get']];

    expect($live['notes'])->toBe([$note])
        ->and($live['live_raise'])->toBe(array_intersect_key($note, array_flip(['title', 'funded_pct', 'investors', 'raised', 'target', 'link'])))
        ->and($live['rating'])->toBe(['band' => $campaign->payload['public_evidence']['rating']['band'], 'score' => $campaign->payload['public_evidence']['rating']['score']])
        ->and($live['today'])->toBe([])
        ->and($live['capital']['active_notes'])->toBe(0);

    ($this->purchase)($campaign, '1080');
    $stage = fn (): string => app(GetApplicationLifecycle::class)->handle($user->id, 1, $campaign->business_id, $campaign->business_application_id)['stage'];
    expect($stage())->toBe('sold_out_pending_settlement');
    app(PrimaryFunding::class)->lock($campaign->id, fn (string $id): array => ['campaign_id' => $id, 'publication_sha256' => $campaign->sha256,
        ...array_fill_keys(['eligibility', 'policy', 'connections', 'destination'], ['status' => 'passed', 'evidence' => ['synthetic' => 'Isolated test.']])]);
    DB::statement('SET CONSTRAINTS ALL IMMEDIATE');
    expect($stage())->toBe('funded_pending_disbursement');
    $funded = ($this->props)($user, $campaign->business_id);

    expect($funded['live_raise'])->toBeNull()
        ->and($funded['notes'][0])->toMatchArray(['status' => 'funded', 'funded_pct' => 100.0, 'investors' => 2,
            'raised' => ['currency' => 'RWF', 'amount' => $campaign->payload['principal']]])
        ->and($funded['capital'])->toBe(['raised' => ['currency' => 'RWF', 'amount' => $campaign->payload['principal']], 'investors' => 2,
            'active_notes' => 1, 'repaid' => ['currency' => 'RWF', 'amount' => '0'], 'on_time_pct' => null]);

    // Once funded, its own raise page lists who holds the notes by kind and amount, and never who they are.
    $investors = $this->actingAs($user)->get(route('business.campaigns.show', ['business' => $campaign->business_id, 'campaign' => $campaign->id]))
        ->assertOk()->viewData('page')['props']['investors'];
    $half = ['kind' => 'person', 'units' => '1080', 'principal' => ['currency' => 'RWF', 'amount' => '5400000']];
    expect($investors)->toBe(['raised' => ['currency' => 'RWF', 'amount' => $campaign->payload['principal']], 'holders' => 2,
        'average' => ['currency' => 'RWF', 'amount' => '5400000'],
        'mix' => [['kind' => 'person', 'holders' => 2, 'percent' => '100'], ['kind' => 'organization', 'holders' => 0, 'percent' => '0']],
        'list' => [$half, $half]]);
    // An approved institution invests through its representative's Party and counts as an institution (QA #1088).
    $party = (string) DB::table('primary_reservations')->where('business_campaign_id', $campaign->id)->orderBy('party_id')->value('party_id');
    $application = (string) Str::ulid();
    DB::table('role_applications')->insert(['id' => $application, 'party_id' => $party, 'role' => 'institution', 'revision' => 1, 'status' => 'approved',
        'state' => encrypt([]), 'submitted_at' => now(), 'decided_at' => now(), 'created_at' => now(), 'updated_at' => now()]);
    DB::table('institutional_investors')->insert(['id' => (string) Str::ulid(), 'party_id' => $party, 'role_application_id' => $application,
        'legal_name' => 'Walk Pension Fund', 'rdb_code' => '123456789', 'institution_type' => 'pension_fund', 'monthly_commitment' => 30000000,
        'approved_by_user_id' => $user->id, 'approved_at' => now(), 'created_at' => now(), 'updated_at' => now()]);
    $investors = $this->actingAs($user)->get(route('business.campaigns.show', ['business' => $campaign->business_id, 'campaign' => $campaign->id]))
        ->assertOk()->viewData('page')['props']['investors'];
    expect($investors['mix'])->toBe([['kind' => 'person', 'holders' => 1, 'percent' => '50'], ['kind' => 'organization', 'holders' => 1, 'percent' => '50']])
        ->and(array_column($investors['list'], 'kind'))->toEqualCanonicalizing(['person', 'organization']);

    // Headroom is the engine's capacity less the funded note, in whole issuance units.
    $approved = $this->actingAs($user)->get(route('business.rating', ['business' => $campaign->business_id]))->viewData('page')['props']['sizing']['approved']['amount'];
    expect($funded['headroom'])->toBe(['currency' => 'RWF', 'amount' => (string) headroomLeft((int) $approved - (int) $campaign->payload['principal'])]);
});

it('keeps a cancelled raise as a failed note and leaves no live raise', function (): void {
    $campaign = PrimaryReservationFixture::campaign();
    expect(app(BusinessCampaignStore::class)->cancel($campaign->actor_user_id, 1, $campaign->business_id, $campaign->id, 1, null, (string) Str::uuid())['code'])
        ->toBe('CAMPAIGN_CANCELLED');

    $props = ($this->props)(User::query()->findOrFail($campaign->actor_user_id), $campaign->business_id);

    expect($props['live_raise'])->toBeNull()
        ->and($props['notes'][0])->toMatchArray(['id' => $campaign->id, 'status' => 'failed', 'funded_pct' => 0.0, 'investors' => 0,
            'raised' => ['currency' => 'RWF', 'amount' => '0']]);
});

it('serves the bearer transport with its own links and scoped abilities', function (): void {
    $campaign = PrimaryReservationFixture::campaign();
    $user = User::query()->findOrFail($campaign->actor_user_id);
    $url = route('api.v1.business.show', ['business' => $campaign->business_id]);

    Sanctum::actingAs($user, ['business:read']);
    $this->getJson($url)->assertOk()
        ->assertJsonPath('data.links.home.url', "/api/v1/business/{$campaign->business_id}")
        ->assertJsonPath('data.links.launcher.url', '/api/v1/identity')
        ->assertJsonPath('data.notes.0.link.url', "/api/v1/business/{$campaign->business_id}/campaigns/{$campaign->id}")
        ->assertJsonPath('data.links.reports', null)->assertJsonPath('data.links.profile', null)->assertJsonPath('data.links.rating', null)
        ->assertJsonPath('data.create_application', null);
    Sanctum::actingAs($user, ['business:command']);
    $this->getJson($url)->assertForbidden();
    $this->actingAs($user)->getJson(route('business.show', ['business' => $campaign->business_id, 'identity_context_revision' => -1]))
        ->assertUnprocessable()->assertJsonValidationErrors('identity_context_revision');
});

it('refuses a person outside the business mandate', function (): void {
    $campaign = PrimaryReservationFixture::campaign();
    $other = AuditSealingFixture::ready()['audit']['authority']['users'][0];

    $this->actingAs($other)->get(route('business.show', ['business' => $campaign->business_id]))->assertNotFound();
});

it('starts a raise where the mandate allows it, and resumes an open draft', function (): void {
    $ready = QuoteFixture::ready();
    $authority = $ready['audit']['authority'];
    $user = $authority['users'][0];
    $none = AuthorityFixture::configure(AuthorityFixture::relatedOrganization($authority), 1)['data']['business']['id'];
    $draft = AuthorityFixture::configure(AuthorityFixture::relatedOrganization($authority), 1)['data']['business']['id'];
    $created = $this->actingAs($user)->postJson("/business/{$draft}/applications",
        ['identity_context_revision' => 1, 'expected_revision' => 0, 'request_id' => (string) Str::uuid()])->assertOk()->json();
    /** @var array<string, mixed> $fixture */
    $fixture = json_decode((string) file_get_contents(resource_path('fixtures/ui/business-home.json')), true, flags: JSON_THROW_ON_ERROR)['props'];

    $fresh = ($this->props)($user, $none);
    expect(array_keys($fresh))->toEqualCanonicalizing(array_keys($fixture))
        ->and(array_keys($fresh['links']))->toEqualCanonicalizing(array_keys($fixture['links']))
        ->and(array_keys($fresh['capital']))->toEqualCanonicalizing(array_keys($fixture['capital']))
        ->and($fresh['create_application'])->toBe(['action' => ['url' => "/business/{$none}/applications", 'method' => 'post'],
            'operation' => ['url' => '/business/application-operations/{request_id}', 'method' => 'get'], 'identity_context_revision' => 1, 'expected_revision' => 0])
        ->and($fresh['links']['apply'])->toBeNull();

    $resumed = ($this->props)($user, $draft);
    expect($resumed['links']['apply'])->toBe($created['data']['next'])
        ->and($resumed['create_application'])->toBeNull()
        ->and($resumed['notes'])->toBe([])
        // Its statements are not verified yet, so Today says what the draft waits on, never "all caught up".
        ->and($resumed['today'])->toBe([['kind' => 'application_blocked', 'title' => null, 'code' => 'UNDERWRITING_EVIDENCE_REQUIRED',
            'link' => $created['data']['next']]])
        ->and($fresh['today'])->toBe([]);
});

it('says a draft waits on more verified months once some are verified, not on verification (QA #1001)', function (): void {
    $fixture = QuoteFixture::make(historyMonths: 1);

    $today = ($this->props)($fixture['audit']['authority']['users'][0], $fixture['audit']['business'])['today'];
    expect(array_column($today, 'code', 'kind'))->toMatchArray(['application_blocked' => 'VERIFIED_HISTORY_INSUFFICIENT']);
});

it('asks a signatory still to sign a half-signed draft, and tells the rest of the mandate who it waits for', function (): void {
    $fixture = QuoteFixture::ready(2);
    $business = $fixture['audit']['business'];
    $users = $fixture['audit']['authority']['users'];
    $signing = fn (User $user): array => array_values(array_filter(($this->props)($user, $business)['today'],
        fn (array $item): bool => in_array($item['kind'], ['application_signature', 'application_awaiting'], true)));

    // Nobody has signed yet: the draft is still being prepared, not waiting on anyone, and its evidence qualifies.
    expect($signing($users[0]))->toBe([])->and($signing($users[1]))->toBe([])
        ->and(array_column(($this->props)($users[0], $business)['today'], 'kind'))->not->toContain('application_blocked');

    expect(QuoteFixture::submit($fixture, QuoteFixture::acceptance($fixture))['code'])->toBe('APPLICATION_SIGNATURE_RECORDED');
    $pending = array_column(array_filter(QuoteFixture::review($fixture)['acceptance']['signers'],
        fn (array $signer): bool => $signer['state'] === 'pending'), 'name');
    $card = ['title' => $fixture['application']->refresh()->draft['title'], 'pending' => $pending,
        'link' => ($this->props)($users[0], $business)['links']['apply']];

    expect($pending)->toHaveCount(1)
        ->and($card['link'])->toBe(['url' => "/business/{$business}/applications/{$fixture['application']->id}", 'method' => 'get'])
        ->and($signing($users[1]))->toBe([['kind' => 'application_signature', ...$card]])
        ->and($signing($users[0]))->toBe([['kind' => 'application_awaiting', ...$card]]);
    Sanctum::actingAs($users[1], ['business:read']);
    $this->getJson(route('api.v1.business.show', ['business' => $business]))->assertOk()
        ->assertJsonPath('data.today.0.kind', 'application_signature')
        ->assertJsonPath('data.today.0.link.url', "/api/v1/business/{$business}/applications/{$fixture['application']->id}");

    // The last signature submits it: nothing waits on a signature any more.
    expect(QuoteFixture::submit($fixture, QuoteFixture::acceptance($fixture), 1)['code'])->toBe('APPLICATION_SUBMITTED')
        ->and($signing($users[0]))->toBe([])->and($signing($users[1]))->toBe([]);
});

it('asks every signatory to sign again once a new consent release replaces the agreement they signed', function (): void {
    $fixture = QuoteFixture::ready(2);
    $business = $fixture['audit']['business'];
    $users = $fixture['audit']['authority']['users'];
    $signing = fn (User $user): array => array_values(array_filter(($this->props)($user, $business)['today'],
        fn (array $item): bool => in_array($item['kind'], ['application_signature', 'application_awaiting'], true)));

    expect(QuoteFixture::submit($fixture, QuoteFixture::acceptance($fixture))['code'])->toBe('APPLICATION_SIGNATURE_RECORDED')
        ->and($signing($users[0])[0]['kind'])->toBe('application_awaiting');
    ConsentFixture::record($fixture['audit']['staff'], 1);
    $pending = array_column(QuoteFixture::review($fixture)['acceptance']['signers'], 'name');

    expect(array_column(QuoteFixture::review($fixture)['acceptance']['signers'], 'state'))->toBe(['pending', 'pending'])
        ->and($signing($users[0]))->toHaveCount(1)->and($signing($users[0])[0])->toMatchArray(['kind' => 'application_signature', 'pending' => $pending])
        ->and($signing($users[1])[0])->toMatchArray(['kind' => 'application_signature', 'pending' => $pending]);
});

/** What is left in whole issuance units, or none when it is below the minimum raise (QA #1219). */
function headroomLeft(int $left): int
{
    $units = max(0, intdiv($left, 5000) * 5000);

    return $units < LoanCapacity::MINIMUM_PRINCIPAL ? 0 : $units;
}
