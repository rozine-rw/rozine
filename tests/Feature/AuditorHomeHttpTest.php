<?php

declare(strict_types=1);

use App\Application\Auditor\Contracts\AuditorPulse;
use App\Application\Auditor\ListAuditJobs;
use App\Application\Identity\SelectActiveRole;
use App\Http\Resources\AuditorJobsResource;
use App\Models\Party;
use App\Models\RoleMembership;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\AuditAssignmentFixture;
use Tests\Support\AuditorFixture;
use Tests\Support\AuditSealingFixture;

use function Pest\Laravel\actingAs;

beforeEach(function (): void {
    $this->withoutVite();
});

/**
 * A live Auditor page's own props, without the props every Inertia page shares, after checking
 * it renders `$component`.
 *
 * @return array<string, mixed>
 */
function auditorHomeProps(User $user, string $url = '/auditor', string $component = 'auditor/home'): array
{
    $props = [];
    actingAs($user)->get($url)->assertOk()
        ->assertInertia(function (Assert $page) use (&$props, $component): Assert {
            $props = $page->toArray()['props'];

            return $page->component($component);
        });

    return array_diff_key($props, array_flip(['auth', 'name', 'locale', 'errors', 'sidebarOpen', 'nonLiveEnvironment', 'head', 'cart_count', 'investing_for', 'switched_off', 'checkout_holds', 'risk_acknowledgement', 'staff_console']));
}

/**
 * Compares a live page with the fixture that stands for its TypeScript contract, key by key. A
 * null on either side, or a list, ends the comparison at that key.
 *
 * @param  array<array-key, mixed>  $live
 * @param  array<array-key, mixed>  $fixture
 */
function auditorHomeSameShape(array $live, array $fixture, string $path = ''): void
{
    expect(array_keys($live))->toEqualCanonicalizing(array_keys($fixture), "Keys differ at {$path}");
    foreach ($live as $key => $value) {
        if (is_array($value) && is_array($fixture[$key]) && ! array_is_list($value) && ! array_is_list($fixture[$key])) {
            auditorHomeSameShape($value, $fixture[$key], $path.'.'.$key);
        }
    }
}

it('denies Home to guests, other roles and an Auditor without two-factor authentication', function (): void {
    $this->get(route('auditor.home'))->assertRedirect(route('login'));
    $party = Party::factory()->verified()->create();
    $investor = User::factory()->withTwoFactor()->for($party)->create();
    RoleMembership::factory()->for($party)->active()->create(['role' => 'investor']);
    app(SelectActiveRole::class)->handle($investor->id, 'investor', 0, (string) Str::uuid());
    $this->actingAs($investor)->get(route('auditor.home'))->assertForbidden()
        ->assertInertia(fn (Assert $page): Assert => $page->component('identity/access-denied', false)->where('code', 'ROLE_NOT_AVAILABLE'));
    $this->getJson(route('auditor.home'))->assertForbidden()->assertJsonPath('code', 'ROLE_NOT_AVAILABLE');
    $fixture = AuditorFixture::make();
    $fixture['user']->forceFill(['two_factor_confirmed_at' => null])->save();
    $this->actingAs($fixture['user'])->get(route('auditor.home'))->assertForbidden()
        ->assertInertia(fn (Assert $page): Assert => $page->component('identity/access-denied', false)->where('code', 'MFA_REQUIRED')
            ->missing('auditor')->missing('standing'));
});

it('renders a first-time Auditor Home in the live contract shape with its empty states and real links', function (): void {
    $this->travelTo(CarbonImmutable::parse('2026-10-03T17:00:00Z'));
    $fixture = AuditorFixture::make();
    $fixture['user']->forceFill(['name' => 'Synthetic Partner'])->save();
    $props = auditorHomeProps($fixture['user']);
    /** @var array{props: array<string, mixed>} $minimal */
    $minimal = json_decode((string) file_get_contents(resource_path('fixtures/ui/auditor-home-live-minimal.json')), true, flags: JSON_THROW_ON_ERROR);
    auditorHomeSameShape($props, $minimal['props']);
    expect($props)->toMatchArray([
        'contract_version' => 'auditor-filing-v1', 'identity_context_revision' => 1, 'server_time' => now()->toIso8601String(),
        'allowed_actions' => [], 'engagement' => ['status' => 'unavailable', 'link' => ['url' => '/auditor/engagement', 'method' => 'get']],
        'auditor' => ['name' => 'Synthetic Partner', 'firm' => null, 'accreditation' => null, 'avatar_url' => null, 'since_year' => null],
        'quality_score' => null, 'earned_this_month' => ['currency' => 'RWF', 'amount' => '0'], 'active_deals' => 0, 'licence_expires_on' => null,
        'availability' => ['accepting' => false, 'districts' => [], 'max_jobs_per_week' => 4, 'address' => null, 'max_active' => 3, 'revision' => 0, 'update' => ['url' => '/auditor/availability', 'method' => 'post']],
        'nearby' => ['count' => 0, 'districts' => []], 'in_progress' => [],
        'standing' => ['current' => false, 'reason' => 'ACCREDITATION_REQUIRED', 'on_time_pct' => null, 'avg_variance_pct' => null,
            'variance_flagged' => false, 'jobs_done' => 0, 'clock_expiries' => 0],
        'activity' => [], 'wallet' => ['available' => ['currency' => 'RWF', 'amount' => '0']], 'unread_notifications' => 0,
    ])->and($props['links'])->toBe([
        'home' => ['url' => '/auditor', 'method' => 'get'], 'jobs' => ['url' => '/auditor/jobs', 'method' => 'get'],
        'portfolio' => ['url' => '/auditor/portfolio', 'method' => 'get'], 'profile' => ['url' => '/auditor/profile', 'method' => 'get'],
        'launcher' => ['url' => '/dashboard', 'method' => 'get'], 'conflicts' => ['url' => '/auditor/conflicts', 'method' => 'get'],
        'operation' => ['url' => '/auditor/operations/{request_id}', 'method' => 'get'],
        'statement' => ['url' => '/auditor/profile?section=earnings', 'method' => 'get'], 'withdraw' => null,
        'notifications' => ['url' => '/auditor/notices', 'method' => 'get'],
    ]);
    $this->get('/auditor')->assertHeaderContains('Cache-Control', 'no-store')->assertHeaderContains('Cache-Control', 'private');
    foreach (['jobs' => 'auditor/jobs', 'portfolio' => 'auditor/portfolio', 'profile' => 'auditor/profile', 'conflicts' => 'auditor/conflicts'] as $tab => $component) {
        $this->get($props['links'][$tab]['url'])->assertOk()->assertInertia(fn (Assert $page): Assert => $page->component($component)
            ->where('links.home', $props['links']['home'])->where('links.portfolio', $props['links']['portfolio']));
    }
});

it('shows open offers in the partner\'s districts on Home and as the Jobs badge on every tab that carries it', function (): void {
    $fixture = AuditAssignmentFixture::make(1);
    $offer = AuditAssignmentFixture::request($fixture);
    $partner = $fixture['partners'][0];
    $eligible = auditorHomeProps($partner['user'], '/auditor/jobs', 'auditor/jobs')['eligible'];
    expect($eligible)->toHaveCount(1)->and($eligible[0]['id'])->toBe($offer->id)->and($eligible[0]['district'])->toBe('Gasabo')->and($eligible[0])->not->toHaveKey('distance_km');
    $props = auditorHomeProps($partner['user']);
    expect($props['nearby'])->toBe(['count' => 1, 'districts' => ['Gasabo']])
        ->and($props['in_progress'])->toBe([])->and($props['allowed_actions'])->toBe(['availability.update'])
        ->and($props['standing'])->toMatchArray(['current' => true, 'reason' => null])
        ->and($props['licence_expires_on'])->toBe(now()->addYear()->format('Y-m-d'))
        ->and($props['engagement']['status'])->toBe('current')
        ->and($props['availability']['accepting'])->toBeTrue();
    foreach (['/auditor/profile' => 'auditor/profile', '/auditor/engagement' => 'auditor/engagement', '/auditor/portfolio' => 'auditor/portfolio'] as $url => $component) {
        expect(auditorHomeProps($partner['user'], $url, $component)['open_jobs'])->toBe(1);
    }
    $work = app(ListAuditJobs::class)->handle($partner['user']->id, 1);
    expect(AuditorJobsResource::openJobs($work))->toBe(1)
        ->and(AuditorJobsResource::openJobs([...$work, 'next_cursor' => strtolower((string) Str::ulid())]))->toBe(0);
    AuditAssignmentFixture::respond($partner['user'], $offer->refresh());
    $accepted = auditorHomeProps($partner['user']);
    expect($accepted['nearby'])->toBe(['count' => 0, 'districts' => []])
        ->and($accepted['in_progress'])->toHaveCount(1)
        ->and($accepted['in_progress'][0])->toMatchArray(['id' => $offer->id, 'state' => 'assigned', 'business' => 'Synthetic business',
            'status' => 'in_progress', 'link' => ['url' => '/auditor/jobs/'.$offer->id, 'method' => 'get']]);
});

it('lists the partner\'s filings as recent activity and counts them as jobs done', function (): void {
    $this->travelTo(now('UTC')->startOfMonth()->addDays(4)->setTime(10, 0));
    $fixture = AuditSealingFixture::ready();
    $props = auditorHomeProps($fixture['user']);
    expect($props['activity'])->toBe([])->and($props['standing']['jobs_done'])->toBe(0)
        ->and($props['standing']['on_time_pct'])->toBeNull()->and($props['standing']['clock_expiries'])->toBe(0)
        ->and($props['in_progress'][0]['status'])->toBe('in_progress');
    $sealed = AuditSealingFixture::seal($fixture);
    $props = auditorHomeProps($fixture['user']);
    expect($props['activity'])->toBe([['kind' => 'report_filed', 'at' => $sealed['data']['sealed']['sealed_at'], 'business' => 'Synthetic business', 'variance_pct' => '0.0']])
        ->and($props['standing'])->toMatchArray(['avg_variance_pct' => '0.0', 'variance_flagged' => false])
        ->and($props['standing']['jobs_done'])->toBe(1)->and($props['in_progress'][0]['status'])->toBe('awaiting_cosign')
        ->and(auditorHomeProps($fixture['user'], '/auditor/profile', 'auditor/profile')['jobs_done'])->toBe(1)
        ->and($props['standing']['on_time_pct'])->toBe(100)
        ->and(auditorHomeProps($fixture['user'], '/auditor/profile', 'auditor/profile')['on_time_pct'])->toBe(100)
        // An accredited partner's "Since" tile carries the year they were first accredited (#589).
        ->and(auditorHomeProps($fixture['user'], '/auditor/profile', 'auditor/profile')['auditor']['since_year'])->toBe(now('Africa/Kigali')->year)
        ->and($props['auditor']['since_year'])->toBe(now('Africa/Kigali')->year);

    $assignment = $fixture['assignment']->refresh();
    $assignment->forceFill(['state' => [...$assignment->state, 'complete_by' => CarbonImmutable::parse($sealed['data']['sealed']['sealed_at'])->subSecond()->format('Y-m-d\TH:i:s\Z')]])->save();
    expect(auditorHomeProps($fixture['user'])['standing']['on_time_pct'])->toBe(0);
});

it('weighs a sealed money difference into the filing\'s variance and flags the average off the zero tolerance', function (): void {
    $this->travelTo(now('UTC')->startOfMonth()->addDays(4)->setTime(10, 0));
    $fixture = AuditSealingFixture::ready(findings: true);
    expect(auditorHomeProps($fixture['user'])['standing'])->toMatchArray(['avg_variance_pct' => null, 'variance_flagged' => false]);
    AuditSealingFixture::seal($fixture);
    $props = auditorHomeProps($fixture['user']);

    // Counted RWF 37,000,000 against RWF 38,000,000 reported: 1,000,000 / 38,000,000 = 2.6%.
    expect($props['activity'][0]['variance_pct'])->toBe('2.6')
        ->and($props['standing'])->toMatchArray(['avg_variance_pct' => '2.6', 'variance_flagged' => true]);
});

it('keeps the exact zero-tolerance flag when a sealed monthly variance rounds to zero', function (bool $difference): void {
    $this->travelTo(now('UTC')->startOfMonth()->addDays(4)->setTime(10, 0));
    $fixture = AuditSealingFixture::ready(kind: 'monthly', findings: $difference);
    AuditSealingFixture::seal($fixture);

    expect(auditorHomeProps($fixture['user'])['standing'])->toMatchArray([
        'avg_variance_pct' => '0.0', 'variance_flagged' => $difference,
    ]);
})->with([true, false]);

it('counts the offers that ran out on a partner as clock expiries', function (): void {
    $fixture = AuditAssignmentFixture::make();
    $offer = AuditAssignmentFixture::request($fixture);
    $first = AuditAssignmentFixture::recipient($fixture, $offer);
    $this->travel(1)->hours();
    expect(Artisan::call('audits:advance-offers'))->toBe(0);
    $second = AuditAssignmentFixture::recipient($fixture, $offer->refresh());

    expect($second['party']->id)->not->toBe($first['party']->id)
        ->and(auditorHomeProps($first['user'])['standing']['clock_expiries'])->toBe(1)
        ->and(auditorHomeProps($second['user'])['standing']['clock_expiries'])->toBe(0);
});

it('dates the Since tile from the partner\'s first accreditation, not the day their profile was opened (#589)', function (): void {
    $this->travelTo(CarbonImmutable::parse('2025-12-30 10:00', 'Africa/Kigali'));
    $fixture = AuditorFixture::make();
    $submission = AuditorFixture::submit($fixture['user']);
    $since = fn (): ?int => auditorHomeProps($fixture['user'], '/auditor/profile', 'auditor/profile')['auditor']['since_year'];
    expect($since())->toBeNull();

    $this->travelTo(CarbonImmutable::parse('2026-01-02 10:00', 'Africa/Kigali'));
    AuditorFixture::review($fixture['staff'], $fixture['party']->id, 1, 'approve', $submission['data']['submission_id']);
    $this->travelTo(CarbonImmutable::parse('2026-01-20 10:00', 'Africa/Kigali'));
    AuditorFixture::review($fixture['staff'], $fixture['party']->id, 2, 'recheck');

    expect($since())->toBe(2026);
});

it('changes the Home fingerprint when an audit in the partner\'s districts is offered, so the open page reloads without a refresh', function (): void {
    $fixture = AuditAssignmentFixture::make(1);
    $partner = $fixture['partners'][0];
    $pulse = fn (): string => $this->actingAs($partner['user'])->getJson(route('auditor.home.version'))->assertOk()
        ->assertHeader('Cache-Control', 'no-store, private')->json('version');
    $before = $pulse();
    $props = auditorHomeProps($partner['user']);
    expect($props['pulse'])->toBe($before)->and($props['live'])->toBe(['url' => '/auditor/version', 'method' => 'get'])
        ->and($pulse())->toBe($before);

    AuditAssignmentFixture::request($fixture);
    $after = $pulse();
    expect($after)->not->toBe($before)->and(auditorHomeProps($partner['user'])['nearby'])->toBe(['count' => 1, 'districts' => ['Gasabo']]);

    auth()->logout();
    $this->getJson(route('auditor.home.version'))->assertUnauthorized();
});

it('gives an account with no party the same empty pulse', function (): void {
    expect(app(AuditorPulse::class)->version(PHP_INT_MAX))->toBe(hash('sha256', 'none'));
});
