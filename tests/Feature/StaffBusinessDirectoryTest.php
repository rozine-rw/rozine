<?php

declare(strict_types=1);

use App\Application\Business\Contracts\BusinessDirectoryStore;
use App\Application\Business\Contracts\BusinessExposureStore;
use App\Application\Business\Contracts\ReadinessRequirementStore;
use App\Application\Business\Contracts\ServicingRecord;
use App\Application\Operations\Contracts\PlatformPauses;
use App\Domain\Operations\PlatformSwitch;
use App\Models\AuditAssignment;
use App\Models\BusinessApplication;
use App\Models\BusinessCampaign;
use App\Models\BusinessCampaignClosure;
use App\Models\BusinessMandate;
use App\Models\BusinessProfile;
use App\Models\Party;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Sanctum\Sanctum;
use Tests\Support\BusinessQuoteFixture as QuoteFixture;
use Tests\Support\PrimaryFailedClosingFixture;
use Tests\Support\PrimaryHoldingFixture;
use Tests\Support\StaffFixture;

beforeEach(function (): void {
    $this->analyst = businessDirectoryStaff(['analyst']);
});

/** @param  list<string>  $roles */
function businessDirectoryStaff(array $roles): User
{
    $user = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($user, $roles, 'Business directory assignment.');

    return $user;
}

/**
 * A published note on its own Business, renamed so rows read clearly.
 *
 * @param  array<string, mixed>  $payload
 * @param  array<string, mixed>  $attributes
 */
function businessDirectoryNote(string $business, string $industry, array $payload, array $attributes = []): BusinessCampaign
{
    $campaign = BusinessCampaign::factory()->create(['payload' => $payload, ...$attributes]);
    $profile = BusinessProfile::query()->whereKey($campaign->business_id)->sole();
    $profile->forceFill(['profile' => [...$profile->profile, 'name' => $business, 'industry' => $industry]])->save();

    return $campaign;
}

test('every staff role may open the Business directory; participants and guests may not', function (): void {
    $this->actingAs($this->analyst)->get(route('staff.businesses.index'))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/parties')->where('kind', 'business')->where('viewer.role', 'analyst')
            ->where('contract_version', 'staff-business-directory-v1')->where('nav.businesses.url', '/admin/businesses')
            ->where('nav.auditors', null)->where('nav.investors', null)->where('policy', [['key' => 'min_revenue', 'value' => 'RWF 30,000,000'],
                ['key' => 'min_statement_years', 'value' => '3'], ['key' => 'rdb_certificate', 'value' => '', 'term' => 'required'],
                ['key' => 'max_notes', 'value' => '', 'term' => 'not_set']])->where('party', null));
    $this->actingAs(businessDirectoryStaff(['superadmin']))->get(route('staff.businesses.index'))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('viewer.role', 'superadmin')->where('nav.auditors.url', '/admin/auditors'));
    $this->actingAs(businessDirectoryStaff(['treasury']))->get(route('staff.businesses.index'))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('viewer.role', 'analyst'));
    $this->actingAs(User::factory()->create(['party_id' => Party::factory()]))->get(route('staff.businesses.index'))->assertForbidden();
    auth()->logout();
    $this->get(route('staff.businesses.index'))->assertRedirect(route('login'));
});

test('an empty platform shows the design with zero figures, no sectors and no rows', function (): void {
    $this->actingAs($this->analyst)->get(route('staff.businesses.index'))->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('stats', [['key' => 'total_businesses', 'value' => ['kind' => 'count', 'value' => 0]],
                ['key' => 'avg_rating', 'value' => ['kind' => 'text', 'value' => '—']],
                ['key' => 'active_notes', 'value' => ['kind' => 'count', 'value' => 0]],
                ['key' => 'capital_raised', 'value' => ['kind' => 'money', 'value' => ['currency' => 'RWF', 'amount' => '0']]]])
            // No arrears or freeze read exists, so All is the only chip.
            ->where('chips', [['key' => 'all', 'count' => 0, 'link' => ['url' => '/admin/businesses', 'method' => 'get'], 'active' => true]])
            ->has('filters', 1)->where('filters.0.key', 'sort')->where('filters.0.value', 'raised')
            ->where('shown', 0)->where('total', 0)->where('directory', ['kind' => 'business', 'rows' => []]));
});

test('rows carry real notes, ratings and KYC, and the chips, sectors, sort and search narrow them', function (): void {
    $seed = businessDirectoryNote('Isoko Farms', 'Agriculture', ['title' => 'Seed stock', 'public_evidence' => ['rating' => ['band' => 'stable', 'score' => '3.1']]]);
    $mill = businessDirectoryNote('Kivu Mills', 'Manufacturing', ['title' => 'Mill line', 'public_evidence' => ['rating' => ['band' => 'strong', 'score' => '4.4']]]);
    $cancelled = businessDirectoryNote('Rugali Freight', 'Retail', ['title' => 'Trucks'], ['live_at' => now()->subDay()->startOfSecond()]);
    BusinessCampaignClosure::factory()->create(['business_campaign_id' => $cancelled->id, 'closed_at' => now()->subHour()->startOfSecond()]);
    $bakery = BusinessProfile::factory()->create(['entity_party_id' => Party::factory(),
        'profile' => ['name' => 'Amahoro Bakery', 'company_code' => 'RDB-77', 'industry' => 'Food', 'district' => 'Huye', 'established_year' => 2019]]);

    $this->actingAs($this->analyst)->get(route('staff.businesses.index'))->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('stats.0.value.value', 4)->where('stats.1.value', ['kind' => 'text', 'value' => '3.8 / 5'])
            ->where('stats.2.value.value', 2)->where('stats.3.value.value.amount', '0')
            ->where('chips', fn (Collection $chips): bool => $chips->pluck('count', 'key')->all() === ['all' => 4])
            ->where('filters.0', ['key' => 'sector', 'value' => 'all', 'options' => [['value' => 'all', 'label' => 'All sectors'],
                ['value' => 'Agriculture', 'label' => 'Agriculture'], ['value' => 'Food', 'label' => 'Food'],
                ['value' => 'Manufacturing', 'label' => 'Manufacturing'], ['value' => 'Retail', 'label' => 'Retail']]])
            ->where('shown', 4)->where('total', 4)
            ->where('directory.rows', function (Collection $rows) use ($seed, $bakery): bool {
                return $rows->pluck('name')->all() === ['Amahoro Bakery', 'Isoko Farms', 'Kivu Mills', 'Rugali Freight']
                    && $rows->firstWhere('name', 'Isoko Farms') === ['id' => $seed->business_id, 'name' => 'Isoko Farms', 'sector' => 'Agriculture',
                        'rating' => ['band' => 'stable', 'score' => '3.1'], 'active_notes' => 1, 'investors' => 0, 'raised' => ['currency' => 'RWF', 'amount' => '0'],
                        'capacity_used_pct' => null, 'health' => 'listed', 'frozen' => null, 'kyc' => 'verified',
                        'link' => ['url' => '/admin/businesses?business='.$seed->business_id, 'method' => 'get']]
                    && $rows->firstWhere('name', 'Amahoro Bakery')['kyc'] === 'pending' && $rows->firstWhere('name', 'Amahoro Bakery')['rating'] === null
                    && $rows->firstWhere('name', 'Amahoro Bakery')['id'] === $bakery->id
                    && $rows->firstWhere('name', 'Rugali Freight')['active_notes'] === 0 && $rows->firstWhere('name', 'Rugali Freight')['rating'] === null
                    && $rows->pluck('health', 'name')->all() === ['Amahoro Bakery' => 'kyb_pending', 'Isoko Farms' => 'listed', 'Kivu Mills' => 'listed', 'Rugali Freight' => 'listed']
                    && $rows->every(fn (array $row): bool => $row['frozen'] === null);
            }));

    $this->actingAs($this->analyst)->get(route('staff.businesses.index', ['sort' => 'name', 'sector' => 'Agriculture', 'q' => 'isoko']))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('search', 'isoko')->where('filters.0.value', 'Agriculture')->where('filters.1.value', 'name')
            ->where('stats.0.value.value', 1)->where('stats.1.value.value', '3.1 / 5')
            ->where('chips', [['key' => 'all', 'count' => 1, 'active' => true,
                'link' => ['url' => '/admin/businesses?q=isoko&sector=Agriculture&sort=name', 'method' => 'get']]])
            ->where('shown', 1)->where('total', 1)->where('directory.rows.0.name', 'Isoko Farms')
            ->where('directory.rows.0.link.url', '/admin/businesses?q=isoko&sector=Agriculture&sort=name&business='.$seed->business_id));
    foreach (['active_notes', 'investors'] as $sort) {
        $this->actingAs($this->analyst)->get(route('staff.businesses.index', ['sort' => $sort]))->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('filters.1.value', $sort)
                ->where('filters.1.options', fn (Collection $options): bool => $options->pluck('label')->all()
                    === ['Sort: Capital raised', 'Sort: Active notes', 'Sort: Investors', 'Sort: Name (A–Z)'])
                ->where('directory.rows', fn (Collection $rows): bool => $rows->pluck($sort)->all() === $rows->pluck($sort)->sortDesc()->values()->all()));
    }
    $this->actingAs($this->analyst)->get(route('staff.businesses.index', ['sort' => 'active_notes']))
        ->assertInertia(fn (Assert $page) => $page->where('directory.rows.0.name', 'Isoko Farms'));
    $this->actingAs($this->analyst)->get(route('staff.businesses.index', ['sector' => 'all', 'q' => 'kivu']))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('filters.0.value', 'all')->where('directory.rows.0.id', $mill->business_id));
    // Health filters wait for an arrears and freeze read, so none is accepted.
    foreach (['healthy', 'watch', 'distressed', 'frozen', 'everyone'] as $chip) {
        $this->actingAs($this->analyst)->get(route('staff.businesses.index', ['chip' => $chip]))->assertSessionHasErrors('chip');
    }
});

test('a Business still onboarding shows its real stage, not a pending audit or untracked health', function (): void {
    $business = fn (string $name, bool $verified = true): BusinessProfile => BusinessProfile::factory()->create([
        'entity_party_id' => $verified ? Party::factory()->verified() : Party::factory(), 'profile' => ['name' => $name, 'company_code' => null, 'industry' => 'Services',
            'district' => 'Gasabo', 'established_year' => 2020]]);
    $business('Emojis Technologies', false);
    $business('Gisozi Paints');
    BusinessApplication::factory()->create(['business_id' => $business('Huye Coffee')->id]);
    AuditAssignment::factory()->create(['business_id' => $business('Juru Textiles')->id]);
    businessDirectoryNote('Kivu Mills', 'Services', ['title' => 'Mill line']);

    $this->actingAs($this->analyst)->get(route('staff.businesses.index', ['sort' => 'name']))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('directory.rows', fn (Collection $rows): bool => $rows->pluck('health', 'name')->all() === [
            'Emojis Technologies' => 'kyb_pending', 'Gisozi Paints' => 'not_applied', 'Huye Coffee' => 'applying',
            'Juru Textiles' => 'auditing', 'Kivu Mills' => 'listed']
            && $rows->every(fn (array $row): bool => $row['rating'] === null)));
});

test('a submitted application reads as applied, and as in its baseline audit while a CPA holds an unpublished audit', function (): void {
    $fixture = QuoteFixture::ready();
    QuoteFixture::submit($fixture, QuoteFixture::acceptance($fixture));
    $businessId = (string) $fixture['audit']['business'];
    $stage = fn (string $expected) => $this->actingAs($this->analyst)->get(route('staff.businesses.index', ['business' => $businessId]))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('directory.rows.0.health', $expected)->where('party.health', $expected));

    // The accepted audit has no published report yet, so the CPA's work is still open.
    $stage('auditing');
    DB::table('audit_assignments')->where('business_id', $businessId)->update(['status' => 'completed', 'completed_at' => now()]);
    $stage('applied');
});

test('a note repaid in full is not active, so it neither counts nor sorts its Business above one with a live note', function (): void {
    $repaid = businessDirectoryNote('Akagera Dairy', 'Agriculture', ['title' => 'Cooling tanks']);
    $live = businessDirectoryNote('Bugesera Grain', 'Agriculture', ['title' => 'Silo']);
    app()->instance(ServicingRecord::class, new class($repaid->business_id, [$repaid->id]) implements ServicingRecord
    {
        /** @param  list<string>  $notes */
        public function __construct(private string $businessId, private array $notes) {}

        public function forBusiness(string $businessId): array
        {
            return ['repaid' => $businessId === $this->businessId ? array_map(fn (string $note): array => ['campaign_id' => $note,
                'exposure_reservation_id' => (string) Str::ulid(), 'principal' => '5000000'], $this->notes) : [], 'instalments_paid' => 0, 'paid_on_time' => 0];
        }
    });

    $this->actingAs($this->analyst)->get(route('staff.businesses.index', ['sort' => 'active_notes']))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('stats.2.value.value', 1)
            ->where('directory.rows', fn (Collection $rows): bool => $rows->pluck('active_notes', 'name')->all() === ['Bugesera Grain' => 1, 'Akagera Dairy' => 0]));
    $this->actingAs($this->analyst)->get(route('staff.businesses.index', ['business' => $live->business_id]))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('party.list.rows.0.detail.value', 'active'));
});

test("a Business's 360 carries its notes, rating, KYC and history, and an unknown Business is not found", function (): void {
    $cancelled = businessDirectoryNote('Rugali Freight', 'Retail', ['title' => 'Trucks', 'public_evidence' => ['rating' => ['band' => 'weak', 'score' => '2.4']]],
        ['live_at' => now()->subDay()->startOfSecond()]);
    BusinessCampaignClosure::factory()->create(['business_campaign_id' => $cancelled->id, 'closed_at' => now()->subHours(2)->startOfSecond()]);
    $publisher = User::query()->whereKey($cancelled->actor_user_id)->sole();
    $expired = BusinessCampaign::factory()->create(['payload' => ['title' => 'Old raise'], 'live_at' => now()->subDays(40)->startOfSecond()]);
    BusinessCampaignClosure::factory()->create(['business_campaign_id' => $expired->id, 'phase' => 'expired', 'actor_user_id' => null, 'closed_at' => $expired->expires_at]);
    // A repeat raise the system cancelled after a missed final instalment reads as a cancellation (BRS v4.1 REP-R03).
    $missed = BusinessCampaign::factory()->create(['payload' => ['title' => 'Repeat raise'], 'live_at' => now()->subDays(3)->startOfSecond()]);
    BusinessCampaignClosure::factory()->create(['business_campaign_id' => $missed->id, 'phase' => 'missed_final', 'actor_user_id' => null,
        'closed_at' => now()->subHour()->startOfSecond()]);
    $bakery = BusinessProfile::factory()->create(['entity_party_id' => Party::factory(),
        'profile' => ['name' => 'Amahoro Bakery', 'company_code' => 'RDB-77', 'industry' => 'Food', 'district' => 'Huye', 'established_year' => 2019]]);
    $mandate = BusinessMandate::factory()->create(['business_id' => $bakery->id, 'actor_user_id' => $this->analyst->id, 'reason' => 'Reviewed the RDB extract.',
        'created_at' => now()->subDay()]);
    BusinessMandate::factory()->create(['business_id' => $bakery->id, 'version' => 2, 'actor_user_id' => $this->analyst->id, 'reason' => 'Mandate withdrawn.',
        'terms' => [...$mandate->terms, 'status' => 'revoked']]);

    $this->actingAs($this->analyst)->get(route('staff.businesses.index', ['business' => $cancelled->business_id, 'chip' => 'all']))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('party.id', $cancelled->business_id)->where('party.kind', 'business')->where('party.name', 'Rugali Freight')
            ->where('party.subtitle', 'Retail · Gasabo')->where('party.health', 'listed')
            ->where('party.stats', [['key' => 'active_notes', 'value' => ['kind' => 'count', 'value' => 0]], ['key' => 'investors', 'value' => ['kind' => 'count', 'value' => 0]],
                ['key' => 'raised', 'value' => ['kind' => 'money', 'value' => ['currency' => 'RWF', 'amount' => '0']]],
                ['key' => 'rating', 'value' => ['kind' => 'rating', 'value' => ['band' => 'weak', 'score' => '2.4']]]])
            ->where('party.list', ['key' => 'active_notes', 'rows' => [['id' => $cancelled->id, 'title' => 'Trucks', 'tone' => 'red', 'detail' => ['kind' => 'note_status', 'value' => 'failed']]]])
            ->where('party.history.0.action', ['code' => 'campaign.cancel', 'label' => 'Note cancelled · Trucks', 'tone' => 'red'])
            ->where('party.history.0.actor', $publisher->name)
            ->where('party.history.1.action', ['code' => 'campaign.publish', 'label' => 'Note published · Trucks', 'tone' => 'green'])
            ->where('party.history.1.reason', null)
            ->where('party.kyc', ['state' => 'verified', 'due_on' => null])->where('party.licence', null)->where('party.freeze', null)
            ->where('party.restrictions', [])->where('party.actions', [])->where('party.links.close', ['url' => '/admin/businesses', 'method' => 'get']));

    $this->actingAs($this->analyst)->get(route('staff.businesses.index', ['business' => $expired->business_id]))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('party.history.0.action.code', 'campaign.expire')
            ->where('party.history.0.action.label', 'Note closed unfunded at its deadline · Old raise')
            ->where('party.history.0.action.tone', 'amber')->where('party.history.0.actor', 'System')
            ->where('party.list.rows.0.detail.value', 'failed'));
    $this->actingAs($this->analyst)->get(route('staff.businesses.index', ['business' => $missed->business_id]))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('party.history.0.action', ['code' => 'campaign.cancel', 'label' => 'Note cancelled · Repeat raise', 'tone' => 'red'])
            ->where('party.history.0.actor', 'System'));

    $this->actingAs($this->analyst)->get(route('staff.businesses.index', ['business' => $bakery->id]))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('party.subtitle', 'Food · RDB-77 · Huye')->where('party.kyc.state', 'pending')->where('party.health', 'kyb_pending')
            ->where('party.list', ['key' => 'active_notes', 'rows' => []])
            ->where('party.history.0.action', ['code' => 'business.authority.revoke', 'label' => 'Authority revoked', 'tone' => 'red'])
            ->where('party.history.0.reason', 'Mandate withdrawn.')
            ->where('party.history.1.action', ['code' => 'business.authority.configure', 'label' => 'Authority recorded', 'tone' => 'blue'])
            ->where('party.history.1.actor', $this->analyst->name)->where('party.history.1.reason', 'Reviewed the RDB extract.'));

    $this->actingAs($this->analyst)->get(route('staff.businesses.index', ['business' => strtolower((string) Str::ulid())]))->assertNotFound();

    Sanctum::actingAs($this->analyst, ['staff:businesses:read']);
    foreach ([[$cancelled, 'campaign.cancel', 'Note cancelled · Trucks', 'red'],
        [$expired, 'campaign.expire', 'Note closed unfunded at its deadline · Old raise', 'amber']] as [$campaign, $code, $label, $tone]) {
        $this->getJson('/api/v1/staff/businesses?business='.$campaign->business_id)->assertOk()
            ->assertJsonPath('data.party.history.0.action.code', $code)
            ->assertJsonPath('data.party.history.0.action.label', $label)
            ->assertJsonPath('data.party.history.0.action.tone', $tone);
    }
});

test("a Business's 360 lists the readiness requirements it has triggered, for staff who may view Businesses (RDY-R03, #821)", function (): void {
    $seed = businessDirectoryNote('Isoko Farms', 'Agriculture', ['title' => 'Seed stock']);
    $store = app(ReadinessRequirementStore::class);
    $store->trigger($seed->business_id, 'C1', 'met', null, '2026-11-10');
    $store->trigger($seed->business_id, 'F2', 'due', '2026-12-10', '2026-11-10');

    $this->actingAs($this->analyst)->get(route('staff.businesses.index', ['business' => $seed->business_id]))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('party.readiness', $store->forBusiness($seed->business_id))
            ->where('party.readiness.0.code', 'C1')->where('party.readiness.1.status', 'due'));
    $this->actingAs($this->analyst)->get(route('staff.businesses.index'))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('party', null));
});

test("a Business's 360 monitors its open raise and clock, a pause that stops it and why no new raise may open (APP-D01, #821)", function (): void {
    $live = businessDirectoryNote('Isoko Farms', 'Agriculture', ['title' => 'Seed stock']);
    $monitors = function () use ($live): array {
        $props = [];
        $this->actingAs($this->analyst)->get(route('staff.businesses.index', ['business' => $live->business_id]))->assertOk()
            ->assertInertia(function (Assert $page) use (&$props): void {
                $props = $page->toArray()['props']['party']['monitors'];
            });

        return $props;
    };

    expect($monitors())->toBe(['prospectus' => null, 'raise' => ['open' => [['campaign_id' => $live->id, 'title' => 'Seed stock',
        'closes_at' => $live->expires_at->toIso8601String()]], 'business_paused' => false, 'new_raise_refusal' => null], 'repeat' => null]);

    $compliance = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($compliance, ['compliance'], 'Platform pauses.');
    expect(app(PlatformPauses::class)->pause($compliance->id, PlatformSwitch::Business, $live->business_id, 'Director dispute under review.', (string) Str::uuid())['status'])
        ->toBe('completed');
    expect($monitors()['raise'])->toMatchArray(['business_paused' => true, 'new_raise_refusal' => 'BUSINESS_PAUSED']);
});

test('staff web and API history distinguish an authentic funded failure from unfunded expiry', function (string $cause): void {
    $this->freezeSecond();
    ['campaign' => $campaign] = PrimaryFailedClosingFixture::close($cause);
    PrimaryHoldingFixture::flushDeferredChecks();
    $closure = BusinessCampaignClosure::query()->sole();
    $publication = BusinessCampaign::query()->whereKey($campaign->campaignId)->sole();
    $entry = ['id' => $closure->id, 'at' => $closure->closed_at->utc()->toIso8601String(), 'actor' => 'System',
        'action' => ['code' => 'campaign.failed_closing', 'label' => 'Funded note closed after failure · '.$publication->payload['title'], 'tone' => 'red'],
        'reason' => null];
    expect($closure->phase)->toBe('failed_closing')
        ->and($closure->closed_at->lessThan($publication->expires_at))->toBeTrue()
        ->and($closure->payload['closing']['cause'])->toBe($cause)
        ->and($closure->payload['committed_refunded'])->toBe(['currency' => 'RWF', 'amount' => $campaign->principal])
        ->and(DB::table('primary_holdings')->count())->toBe(0)
        ->and(app(BusinessExposureStore::class)->current($campaign->businessId))->toBe([]);
    $entries = DB::table('ledger_entries')->orderBy('id')->get()->toJson();
    $lines = DB::table('ledger_lines')->orderBy('id')->get()->toJson();
    $returns = DB::table('primary_campaign_closure_returns')->orderBy('primary_reservation_id')->get()->toJson();

    $this->actingAs($this->analyst)->get(route('staff.businesses.index', ['business' => $campaign->businessId]))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('party.id', $campaign->businessId)
            ->where('party.history', function (Collection $history) use ($closure, $entry): bool {
                expect($history->where('id', $closure->id)->values()->all())->toEqual([$entry]);

                return true;
            })
            ->where('party.list.rows.0.detail.value', 'failed')->where('party.list.rows.0.tone', 'red'));
    Sanctum::actingAs($this->analyst, ['staff:businesses:read']);
    $this->getJson('/api/v1/staff/businesses?business='.$campaign->businessId)->assertOk()
        ->assertJsonPath('data.party.id', $campaign->businessId)
        ->assertJsonPath('data.party.history', function (array $history) use ($closure, $entry): bool {
            expect(collect($history)->where('id', $closure->id)->values()->all())->toEqual([$entry]);

            return true;
        })
        ->assertJsonPath('data.party.list.rows.0.detail.value', 'failed');

    expect(DB::table('ledger_entries')->orderBy('id')->get()->toJson())->toBe($entries)
        ->and(DB::table('ledger_lines')->orderBy('id')->get()->toJson())->toBe($lines)
        ->and(DB::table('primary_campaign_closure_returns')->orderBy('primary_reservation_id')->get()->toJson())->toBe($returns)
        ->and(BusinessCampaignClosure::query()->sole()->payload)->toBe($closure->payload);
})->with(['auto_recheck', 'worker_recheck', 'reconciled_failure']);

test('a funded Business counts its funded principal, its distinct Investors and its authority history', function (): void {
    // One Investor makes two purchases and another takes the rest of the raise, which funds the note.
    ['campaign' => $campaign] = PrimaryHoldingFixture::committed(['540', '540', '1080'], buyers: [0 => 'same', 1 => 'same']);
    $principal = (string) DB::table('primary_campaign_fundings')->where('business_campaign_id', $campaign->id)->value('principal');
    $rating = $campaign->payload['public_evidence']['rating'] ?? null;

    $this->actingAs($this->analyst)->get(route('staff.businesses.index', ['business' => $campaign->business_id]))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('stats.2.value.value', 1)->where('stats.3.value.value.amount', $principal)
            ->where('directory.rows.0.id', $campaign->business_id)->where('directory.rows.0.investors', 2)
            ->where('directory.rows.0.raised', ['currency' => 'RWF', 'amount' => $principal])->where('directory.rows.0.active_notes', 1)
            ->where('directory.rows.0.rating', $rating === null ? null : ['band' => $rating['band'], 'score' => $rating['score']])
            ->where('party.list.rows.0', ['id' => $campaign->id, 'title' => $campaign->payload['title'], 'tone' => 'blue', 'detail' => ['kind' => 'note_status', 'value' => 'funded']])
            ->where('party.history', fn (Collection $history): bool => $history->pluck('action.code')->contains('business.authority.configure')
                && $history->firstWhere('action.code', 'business.authority.configure')['reason'] === 'Reviewed complete authority evidence.'));
});

test('a live raise counts the Investors committed to it before it funds, as Primary market does', function (): void {
    // One Investor makes two purchases and another buys once; the raise is still live.
    ['campaign' => $campaign] = PrimaryHoldingFixture::committed(['540', '540', '1080'], fund: false, buyers: [0 => 'same', 1 => 'same']);

    $this->actingAs($this->analyst)->get(route('staff.businesses.index', ['business' => $campaign->business_id]))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('directory.rows.0.id', $campaign->business_id)->where('directory.rows.0.investors', 2)
            ->where('directory.rows.0.raised', ['currency' => 'RWF', 'amount' => '0'])->where('directory.rows.0.active_notes', 1));
});

test('the directory answers over the API with the read ability and links API routes', function (): void {
    $seed = businessDirectoryNote('Isoko Farms', 'Agriculture', ['title' => 'Seed stock']);

    Sanctum::actingAs($this->analyst, ['staff:businesses:read']);
    $this->getJson('/api/v1/staff/businesses?business='.$seed->business_id)->assertOk()
        ->assertJsonPath('data.contract_version', 'staff-business-directory-v1')
        ->assertJsonPath('data.nav.businesses.url', '/api/v1/staff/businesses')
        ->assertJsonPath('data.directory.rows.0.link.url', '/api/v1/staff/businesses?business='.$seed->business_id)
        ->assertJsonPath('data.party.links.close.url', '/api/v1/staff/businesses');
    Sanctum::actingAs($this->analyst, ['staff:investors:read']);
    $this->getJson('/api/v1/staff/businesses')->assertForbidden();
});

test('a Business verified for a later moment still reads as pending its KYC', function (): void {
    $campaign = businessDirectoryNote('Isoko Farms', 'Agriculture', ['title' => 'Seed stock']);
    $profile = BusinessProfile::query()->whereKey($campaign->business_id)->sole();
    Party::query()->whereKey($profile->entity_party_id)->update(['verified_at' => now()->addDay()]);

    $this->actingAs($this->analyst)->get(route('staff.businesses.index'))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('directory.rows.0.kyc', 'pending'));
});

test('the Business directory refuses an unknown closure phase in its read projection', function (): void {
    $this->freezeSecond();
    $campaign = businessDirectoryNote('Rugali Freight', 'Retail', ['title' => 'Trucks'], ['live_at' => now()->subDay()]);
    $closure = BusinessCampaignClosure::factory()->create(['business_campaign_id' => $campaign->id, 'closed_at' => now()->subHour()]);
    $stored = DB::table('business_campaign_closures')->where('id', $closure->id)->sole();
    $store = app(BusinessDirectoryStore::class);
    expect(collect($store->business($campaign->business_id)['history'] ?? [])->firstWhere('id', $closure->id))
        ->toMatchArray(['command' => 'campaign.cancel']);

    $query = DB::table('business_campaign_closures')->afterQuery(
        /**
         * @param  Collection<int, stdClass>  $rows
         * @return Collection<int, stdClass>
         */
        function (Collection $rows) use ($closure): Collection {
            expect($rows)->toHaveCount(1)->and($rows->sole()->id)->toBe($closure->id)
                ->and($rows->sole()->phase)->toBe('cancelled');
            $corrupt = clone $rows->sole();
            if (! $corrupt instanceof stdClass) {
                throw new LogicException('Expected a standard database closure projection.');
            }
            $corrupt->phase = 'unexpected_phase';

            return collect([$corrupt]);
        });
    $database = DB::getFacadeRoot();
    $reader = Mockery::mock($database, function ($mock) use ($query): void {
        $mock->shouldReceive('table')->once()->with('business_campaign_closures')->andReturn($query);
    })->makePartial();
    DB::swap($reader);
    try {
        expect(fn () => $store->business($campaign->business_id))->toThrow(new RuntimeException('CAMPAIGN_CLOSURE_INTEGRITY_FAILED'));
    } finally {
        DB::swap($database);
    }

    expect(DB::table('business_campaign_closures')->where('id', $closure->id)->sole())->toEqual($stored)
        ->and(collect($store->business($campaign->business_id)['history'] ?? [])->firstWhere('id', $closure->id))
        ->toMatchArray(['command' => 'campaign.cancel']);
});
