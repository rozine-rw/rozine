<?php

declare(strict_types=1);

use App\Application\Operations\Contracts\PlatformPauses;
use App\Application\Operations\PausePlatform;
use App\Domain\Identity\SandboxNotice;
use App\Domain\Operations\PlatformSwitch;
use App\Domain\Primary\RiskStatements;
use App\Models\BusinessProfile;
use App\Models\Party;
use App\Models\PlatformPause;
use App\Models\PrimaryReservationRecord;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\AccountFreezeFixture;
use Tests\Support\InvestorWalletFixture;
use Tests\Support\PlatformPauseFixture;
use Tests\Support\PrimaryReservationFixture;
use Tests\Support\StaffFixture;

/*
 * Finer halts (BRS v4.2 OD-30 under ADM-R02): beside SEC-R08's market and note halts, Compliance and
 * Super-admins pause new raises, new sign-ups, withdrawals or one business from App Control, each
 * with a written reason recorded with their name, and resume it with another. A pause only stops new
 * work: a paused raise keeps its commitments and its 30-day clock, and withdrawals already
 * requested are still paid.
 */

/**
 * A list read from the page's props, as a collection.
 *
 * @return Collection<array-key, mixed>
 */
function pausesProp(mixed $value): Collection
{
    return new Collection(is_array($value) ? $value : []);
}

beforeEach(function (): void {
    $this->withoutVite();
    $this->officer = AccountFreezeFixture::officer();
    $this->body = fn (array $fields = [], string $reason = 'Provider outage INC-88 under review.', ?string $request = null): array => [
        'reason' => $reason, 'request_id' => $request ?? (string) Str::uuid(), ...$fields];
    $this->board = function (): array {
        $props = [];
        $this->actingAs($this->officer)->get(route('staff.sections.show', ['section' => 'app-control']))->assertOk()
            ->assertInertia(function (Assert $page) use (&$props): void {
                $props = $page->toArray()['props'];
            });

        return $props['platform_pauses'];
    };
});

it('pauses and resumes each switch from App Control with a reason, and shows who paused it, when and why', function (): void {
    $board = ($this->board)();
    expect(pausesProp($board['switches'])->pluck('key')->all())->toBe(['new_raises', 'sign_ups', 'withdrawals'])
        ->and(pausesProp($board['switches'])->every(fn (array $row): bool => $row['pause'] === null
            && $row['pause_action'] === ['url' => '/admin/app-control/pauses', 'method' => 'post']))->toBeTrue()
        ->and($board['businesses'])->toBe([])->and($board['history'])->toBe([]);

    $this->actingAs($this->officer)->post(route('staff.platform.pause'), ($this->body)(['switch' => 'withdrawals']))
        ->assertRedirect(route('staff.sections.show', ['section' => 'app-control', 'tab' => 'pauses']))->assertSessionHasNoErrors();

    $pause = PlatformPause::query()->sole();
    expect($pause->only(['switch', 'business_id', 'reason', 'paused_by_user_id']))->toBe(['switch' => 'withdrawals', 'business_id' => null,
        'reason' => 'Provider outage INC-88 under review.', 'paused_by_user_id' => $this->officer->id])
        ->and(DB::table('command_operations')->where('command', 'platform.pause')->where('target_type', 'platform_switch')
            ->where('target_id', 'withdrawals')->count())->toBe(1)
        ->and(app(PlatformPauses::class)->paused(PlatformSwitch::Withdrawals))->toBeTrue();
    $withdrawals = pausesProp(($this->board)()['switches'])->firstWhere('key', 'withdrawals');
    expect($withdrawals['pause_action'])->toBeNull()
        ->and($withdrawals['pause'])->toMatchArray(['pause_id' => $pause->id, 'reason' => 'Provider outage INC-88 under review.',
            'paused_by' => $this->officer->name, 'resumed_at' => null,
            'resume' => ['url' => '/admin/app-control/pauses/'.$pause->id.'/resume', 'method' => 'post']]);

    $this->actingAs($this->officer)->post(route('staff.platform.resume', ['pause' => $pause->id]), ($this->body)([], 'Provider confirmed INC-88 resolved.'))
        ->assertSessionHasNoErrors();
    expect(app(PlatformPauses::class)->paused(PlatformSwitch::Withdrawals))->toBeFalse();
    $board = ($this->board)();
    expect($board['history'])->toHaveCount(1)
        ->and($board['history'][0])->toMatchArray(['switch' => 'withdrawals', 'resume_reason' => 'Provider confirmed INC-88 resolved.',
            'resumed_by' => $this->officer->name])
        ->and(pausesProp($board['switches'])->firstWhere('key', 'withdrawals')['pause'])->toBeNull();
});

it('pauses one business, lists it apart from the businesses that can still be paused, and resumes it', function (): void {
    $business = BusinessProfile::factory()->create();
    expect(pausesProp(($this->board)()['pausable'])->pluck('business_id')->all())->toContain($business->id);

    $this->actingAs($this->officer)->post(route('staff.platform.pause'), ($this->body)(['switch' => 'business', 'business_id' => strtoupper($business->id)]))
        ->assertSessionHasNoErrors();
    $board = ($this->board)();
    expect($board['businesses'])->toHaveCount(1)->and($board['businesses'][0]['business_id'])->toBe($business->id)
        ->and(pausesProp($board['pausable'])->pluck('business_id')->all())->not->toContain($business->id)
        ->and(app(PlatformPauses::class)->newRaiseRefusal($business->id))->toBe('BUSINESS_PAUSED')
        ->and(app(PlatformPauses::class)->pausedBusinesses([]))->toBe([])
        ->and(app(PlatformPauses::class)->pausedBusinesses([strtoupper($business->id), (string) Str::ulid()]))->toBe([$business->id]);

    // A platform-wide pause of new raises is the reason named first.
    PlatformPauseFixture::pause(PlatformSwitch::NewRaises, officer: $this->officer);
    expect(app(PlatformPauses::class)->newRaiseRefusal($business->id))->toBe('RAISES_PAUSED');

    PlatformPauseFixture::resume($board['businesses'][0]['pause_id'], $this->officer);
    expect(app(PlatformPauses::class)->paused(PlatformSwitch::Business, $business->id))->toBeFalse();
});

it('refuses what it cannot do, says why on the reason, and replays a repeated request', function (): void {
    $post = fn (array $body, ?User $as = null) => $this->actingAs($as ?? $this->officer)->post(route('staff.platform.pause'), $body);

    $post(($this->body)(['switch' => 'sign_ups'], ''))->assertSessionHasErrors(['reason' => 'Write the reason. It is recorded with your name.']);
    $post(($this->body)(['switch' => 'sign_ups'], '   '))->assertSessionHasErrors(['reason' => 'Write the reason. It is recorded with your name.']);
    $post(($this->body)(['switch' => 'everything']))->assertSessionHasErrors('switch');
    $post(($this->body)(['switch' => 'business']))->assertSessionHasErrors(['business_id' => 'Choose the business to pause.']);
    $post(($this->body)(['switch' => 'business', 'business_id' => (string) Str::ulid()]))->assertSessionHasErrors(['reason' => 'This business no longer exists.']);

    $request = (string) Str::uuid();
    $post(($this->body)(['switch' => 'sign_ups'], request: $request))->assertSessionHasNoErrors();
    $post(($this->body)(['switch' => 'sign_ups'], request: $request))->assertSessionHasNoErrors();
    expect(PlatformPause::query()->count())->toBe(1);
    $post(($this->body)(['switch' => 'sign_ups']))->assertSessionHasErrors(['reason' => 'This is already paused. Refresh the page.']);

    $pause = PlatformPause::query()->sole();
    $resume = fn (string $id, string $reason = 'Cleared.') => $this->actingAs($this->officer)->post(route('staff.platform.resume', ['pause' => $id]), ($this->body)([], $reason));
    $resume((string) Str::ulid())->assertSessionHasErrors(['reason' => 'This pause no longer exists. Refresh the page.']);
    $resume($pause->id)->assertSessionHasNoErrors();
    $resume($pause->id)->assertSessionHasErrors(['reason' => 'This has already been resumed. Refresh the page.']);

    $colleague = User::factory()->withTwoFactor()->create(['party_id' => Party::factory()]);
    StaffFixture::provision($colleague, ['treasury'], 'Treasury desk.');
    $post(($this->body)(['switch' => 'withdrawals']), $colleague)->assertForbidden();
    $this->actingAs($colleague)->get(route('staff.sections.show', ['section' => 'app-control']))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->missing('platform_pauses'));

    expect(app(PausePlatform::class)->resume($this->officer->id, $pause->id, '  ', (string) Str::uuid()))
        ->toBe(['status' => 'rejected', 'code' => 'REASON_REQUIRED', 'data' => []])
        // Last: the trigger's error aborts the test's transaction.
        ->and(fn () => PlatformPause::query()->sole()->forceFill(['reason' => 'changed'])->save())->toThrow(QueryException::class);
});

it('closes sign-ups while paused: the page says so and the form creates nobody', function (): void {
    PlatformPauseFixture::pause(PlatformSwitch::SignUps, officer: $this->officer);
    auth()->logout();

    $this->get(route('register'))->assertOk()->assertInertia(fn (Assert $page) => $page->component('auth/register')->where('signUpsPaused', true));
    $this->post(route('register.store'), ['name' => 'Aline Uwase', 'email' => 'aline@example.test', 'password' => 'password',
        'password_confirmation' => 'password', 'sandbox_notice_version' => SandboxNotice::VERSION, 'sandbox_notice_sha256' => SandboxNotice::sha256(),
        ...legalConsentFields()])
        ->assertSessionHasErrors(['email' => 'New sign-ups are paused for now. Please try again later.']);

    expect(User::query()->where('email', 'aline@example.test')->exists())->toBeFalse();
});

it('refuses a new investor withdrawal while paused, says so on the quote, and pays it once resumed', function (): void {
    $investor = InvestorWalletFixture::funded();
    $pause = PlatformPauseFixture::pause(PlatformSwitch::Withdrawals, officer: $this->officer);

    expect(InvestorWalletFixture::withdraw($investor, '10000')['code'])->toBe('WITHDRAWALS_PAUSED');
    $this->actingAs($investor['user'])->get(route('investor.wallet', ['kind' => 'withdraw', 'amount' => '10000']))->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('funding.withdrawal.quote.refusal', 'WITHDRAWALS_PAUSED'));

    PlatformPauseFixture::resume($pause, $this->officer);
    expect(InvestorWalletFixture::withdraw($investor, '10000')['code'])->toBe('WITHDRAWAL_RECORDED');
});

it('holds no new investment in a paused business, and keeps its commitments and its 30-day clock', function (): void {
    InvestorWalletFixture::policy(maximum: null);
    $campaign = PrimaryReservationFixture::campaign();
    $expires = $campaign->expires_at->toIso8601String();
    $earlier = PrimaryReservationFixture::investor();
    $later = PrimaryReservationFixture::investor();
    $reserve = function (array $investor) use ($campaign) {
        $this->actingAs($investor['user'])->postJson(route('investor.risks.acknowledge'), ['request_id' => (string) Str::uuid(),
            'identity_context_revision' => 1, 'version' => RiskStatements::VERSION,
            'statements_sha256' => RiskStatements::sha256(), 'acknowledged' => true])->assertOk();

        return $this->actingAs($investor['user'])->postJson(route('investor.primary.reserve', ['campaign' => $campaign->id]), [
            'request_id' => (string) Str::uuid(), 'identity_context_revision' => 1, 'campaign_id' => $campaign->id, 'units' => '2',
            'expected_campaign_revision' => 1, 'quote_revision' => 1]);
    };
    $reserve($earlier)->assertJsonPath('code', 'RESERVATION_HELD');

    $pause = PlatformPauseFixture::pause(PlatformSwitch::Business, $campaign->business_id, $this->officer);
    $reserve($later)->assertJsonPath('status', 'rejected')->assertJsonPath('code', 'BUSINESS_PAUSED');

    expect(PrimaryReservationRecord::query()->pluck('party_id')->all())->toBe([$earlier['party']->id])
        ->and($campaign->refresh()->expires_at->toIso8601String())->toBe($expires);
    PlatformPauseFixture::resume($pause, $this->officer);
    $reserve($later)->assertJsonPath('code', 'RESERVATION_HELD');
});

it('reads the in-force pauses newest last and keeps the latest resumed ones', function (): void {
    $first = PlatformPauseFixture::pause(PlatformSwitch::NewRaises, officer: $this->officer);
    PlatformPauseFixture::pause(PlatformSwitch::SignUps, officer: $this->officer);
    PlatformPauseFixture::resume($first, $this->officer);

    $board = app(PlatformPauses::class)->board($this->officer->id);
    expect(pausesProp($board['in_force'])->pluck('switch')->all())->toBe(['sign_ups'])
        ->and(pausesProp($board['history'])->pluck('switch')->all())->toBe(['new_raises'])
        ->and($board['history'][0]['resumed_at'])->toBeString()
        ->and(fn () => PlatformPauseFixture::pause(PlatformSwitch::SignUps, officer: $this->officer))->toThrow(RuntimeException::class, 'ALREADY_PAUSED')
        ->and(fn () => PlatformPauseFixture::resume($first, $this->officer))->toThrow(RuntimeException::class, 'NOT_PAUSED');
});
