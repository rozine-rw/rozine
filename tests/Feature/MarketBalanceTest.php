<?php

declare(strict_types=1);

use App\Application\Business\Contracts\BusinessCampaignStore;
use App\Application\Business\Contracts\ScheduledRaises;
use App\Application\Identity\Contracts\AccountFreezes;
use App\Application\Operations\Contracts\MarketBalanceAlerts;
use App\Application\Operations\Contracts\MarketBalanceStore;
use App\Application\Operations\MeasureMarketBalance;
use App\Domain\Primary\RiskStatements;
use App\Models\User;
use App\Notifications\Staff\MarketBalanceTurnedRed;
use Brick\Math\BigDecimal;
use Brick\Math\RoundingMode;
use Illuminate\Console\Scheduling\Event;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Exceptions;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Schedule;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\AuditSealingFixture;
use Tests\Support\InvestorWalletFixture;
use Tests\Support\PrimaryReservationFixture;
use Tests\Support\StaffFixture;

/*
 * BRS v4.1 ADM-R10: once a day the market balance compares the money automatic investors could
 * actually put into the approved raises due to open with those raises, never counting a monthly
 * budget; the screen shows it with its colour and meaning beside the queue wait, idle money and
 * Distressed room, and every console user is e-mailed when a figure turns red.
 */

/** Approved raises read as rated Strong, so the money rules under test do not depend on the fixture's rating. */
function strongApprovedRaises(): void
{
    $real = app(MarketBalanceStore::class);
    app()->instance(MarketBalanceStore::class, new readonly class($real) implements MarketBalanceStore
    {
        public function __construct(private MarketBalanceStore $real) {}

        public function approvedRaises(): array
        {
            return array_map(fn (array $raise): array => [...$raise, 'band' => 'strong'], $this->real->approvedRaises());
        }

        public function queueWaitDays(string $today): ?int
        {
            return $this->real->queueWaitDays($today);
        }

        public function save(string $day, array $figures): void
        {
            $this->real->save($day, $figures);
        }

        public function since(string $day): array
        {
            return $this->real->since($day);
        }

        public function before(string $day): ?array
        {
            return $this->real->before($day);
        }
    });
}

beforeEach(function (): void {
    $this->withoutVite();
    $this->freezeSecond();
    Notification::fake();
    InvestorWalletFixture::policy(maximum: null);
    $this->fixture = AuditSealingFixture::ready();
    AuditSealingFixture::seal($this->fixture);
    AuditSealingFixture::publish($this->fixture);
    $this->staff = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($this->staff, ['superadmin'], 'Market balance reader.');
    /** An investor with automatic investing on, a current risk acknowledgement and the given wallet and budget. */
    $this->automaticInvestor = function (string $cash, int $budget = 0): array {
        $investor = PrimaryReservationFixture::investor($cash);
        $this->actingAs($investor['user'])->postJson(route('investor.risks.acknowledge'), [
            'request_id' => (string) Str::uuid(), 'identity_context_revision' => 1, 'version' => RiskStatements::VERSION,
            'statements_sha256' => RiskStatements::sha256(), 'acknowledged' => true])->assertOk();
        $this->actingAs($investor['user'])->from(route('investor.profile', ['section' => 'automation']))->post(route('investor.profile.automation'), [
            'enabled' => true, 'monthly_budget' => $budget, 'style' => 'balanced', 'reinvest' => true, 'excluded_sectors' => []])->assertSessionHasNoErrors();

        return $investor;
    };
    $this->page = function (): array {
        $props = [];
        $this->actingAs($this->staff)->get(route('staff.market-balance.index'))->assertOk()->assertInertia(function (Assert $page) use (&$props): void {
            $page->component('admin/market-balance');
            $props = $page->toArray()['props'];
        });

        return $props;
    };
});

it('says when no balance is calculated yet', function (): void {
    $props = ($this->page)();

    expect($props['contract_version'])->toBe('staff-market-balance-v1')
        ->and($props['latest'])->toBeNull()
        ->and($props['trend'])->toHaveCount(12)
        ->and($props['trend'][11]['balance'])->toBeNull()
        ->and($props['nav']['market_balance'])->toBe(['url' => '/admin/market-balance', 'method' => 'get']);

    $this->actingAs(User::factory()->create())->get(route('staff.market-balance.index'))->assertForbidden();
    $event = collect(Schedule::events())->first(fn (Event $event): bool => str_contains((string) $event->command, 'market:balance'));
    expect($event?->expression)->toBe('0 6 * * *')->and($event?->timezone)->toBe('Africa/Kigali');
});

it('counts an offer staff released as an approved raise and the money investors could put into it, never a monthly budget', function (): void {
    app(BusinessCampaignStore::class)->release($this->fixture['audit']['staff']->id, $this->fixture['application']->id, 0, 'Verified release.', (string) Str::uuid());
    strongApprovedRaises();
    $raises = app(MarketBalanceStore::class)->approvedRaises();
    expect($raises)->toHaveCount(1)->and($raises[0]['kind'])->toBe('released')->and($raises[0]['units'])->toBeGreaterThan(0)
        ->and($raises[0]['term_months'])->toBe((int) $this->fixture['application']->refresh()->draft['term_months']);
    $units = $raises[0]['units'];
    // RWF 50,000 waiting is 10 units; the RWF 5,000,000 monthly budget is never counted as money.
    ($this->automaticInvestor)('50000', 5000000);

    $figures = app(MeasureMarketBalance::class)->handle();

    $usable = min(10, intdiv($units * 10, 100));
    expect($figures['balance'])->toMatchArray(['usable' => $usable * 5000, 'approved' => $units * 5000,
        'balance' => (string) BigDecimal::of($usable)->dividedBy($units, 2, RoundingMode::Down), 'status' => 'red', 'means' => 'not_enough'])
        ->and($figures['ready'])->toBe(50000)
        ->and($figures['investors'])->toBe(1)
        ->and($figures['raises'])->toBe(['released' => 1, 'scheduled' => 0])
        ->and($figures['queue_wait'])->toBe(['days' => 0, 'status' => 'green'])
        ->and($figures['idle'])->toMatchArray(['average' => '0.0', 'status' => 'green'])
        ->and($figures['distressed'])->toBe(['room' => 0, 'scheduled' => 0, 'status' => 'none'])
        ->and($figures['by_label']['strong']['approved'])->toBe($units * 5000)
        ->and($figures['by_label']['distressed'])->toMatchArray(['approved' => 0, 'balance' => null]);

    // The balance turned red: every console user is e-mailed once, not again on a second run the same day.
    Notification::assertSentTo($this->staff, MarketBalanceTurnedRed::class, fn (MarketBalanceTurnedRed $mail): bool => $mail->turnedRed === ['balance']);
    expect(Artisan::call('market:balance'))->toBe(0);
    Notification::assertSentToTimes($this->staff, MarketBalanceTurnedRed::class, 1);
    expect(DB::table('market_balance_days')->count())->toBe(1);

    $props = ($this->page)();
    expect($props['latest']['balance']['balance'])->toBe($figures['balance']['balance'])
        ->and($props['trend'][11]['balance'])->toBe($figures['balance']['balance'])
        ->and($props['trend'][11]['queue_wait'])->toBe(0);
});

it('reads money ready with no raise due as too much money waiting', function (): void {
    ($this->automaticInvestor)('500000');

    $figures = app(MeasureMarketBalance::class)->handle();

    expect($figures['balance'])->toBe(['usable' => 0, 'approved' => 0, 'balance' => null, 'status' => 'red', 'means' => 'too_much'])
        ->and($figures['ready'])->toBe(500000)
        ->and($figures['by_term']['6'])->toMatchArray(['balance' => null, 'status' => 'none']);
    Notification::assertSentTo($this->staff, MarketBalanceTurnedRed::class);

    // QA #1011: the screen gets the terms as a list naming their months, never a map keyed 3–6 that
    // arrives renumbered from 0 and leaves terms 4–6 undefined.
    $latest = ($this->page)()['latest'];
    expect(array_column($latest['by_term'], 'months'))->toBe([3, 4, 5, 6])
        ->and($latest['by_term'][3])->toMatchArray(['months' => 6, 'balance' => null, 'status' => 'none'])
        ->and($latest['balance']['usable'])->toBe(0);
});

it('places each investor\'s money across raises in turn, skipping what their style refuses and stopping once it is spent', function (): void {
    app(BusinessCampaignStore::class)->release($this->fixture['audit']['staff']->id, $this->fixture['application']->id, 0, 'Verified release.', (string) Str::uuid());
    $real = app(MarketBalanceStore::class);
    $raise = $real->approvedRaises()[0];
    // Four raises from four businesses: the investor's RWF 10,000 is two units and the per-business
    // limit is one, so Strong takes one, Distressed none (the style allows none yet), Stable the last.
    $raises = [[...$raise, 'business_id' => 'b1', 'band' => 'strong', 'units' => 100], [...$raise, 'business_id' => 'b2', 'band' => 'distressed', 'units' => 100],
        [...$raise, 'business_id' => 'b3', 'band' => 'stable', 'units' => 100], [...$raise, 'business_id' => 'b4', 'band' => 'strong', 'units' => 100]];
    app()->instance(MarketBalanceStore::class, new readonly class($real, $raises) implements MarketBalanceStore
    {
        /** @param  list<array{business_id: string, units: int, unit_price: int, band: string, term_months: int, industry: string, kind: 'released'|'scheduled'}>  $raises */
        public function __construct(private MarketBalanceStore $real, private array $raises) {}

        public function approvedRaises(): array
        {
            return $this->raises;
        }

        public function queueWaitDays(string $today): ?int
        {
            return $this->real->queueWaitDays($today);
        }

        public function save(string $day, array $figures): void
        {
            $this->real->save($day, $figures);
        }

        public function since(string $day): array
        {
            return $this->real->since($day);
        }

        public function before(string $day): ?array
        {
            return $this->real->before($day);
        }
    });
    ($this->automaticInvestor)('10000');

    $figures = app(MeasureMarketBalance::class)->handle();

    expect($figures['balance'])->toMatchArray(['usable' => 10000, 'approved' => 400 * 5000])
        ->and($figures['by_label']['strong']['usable'])->toBe(10000)
        ->and($figures['by_label']['stable'])->toMatchArray(['usable' => 5000, 'approved' => 100 * 5000])
        ->and($figures['by_label']['distressed'])->toMatchArray(['usable' => 0, 'approved' => 100 * 5000])
        ->and(MeasureMarketBalance::label('Stable'))->toBe('stable')
        ->and(MeasureMarketBalance::label('Unrated'))->toBe('distressed');
});

it('counts a raise waiting for its opening check, with the date that check expects', function (): void {
    $store = app(BusinessCampaignStore::class);
    $store->release($this->fixture['audit']['staff']->id, $this->fixture['application']->id, 0, 'Verified release.', (string) Str::uuid());
    DB::table('policy_settings')->updateOrInsert(['key' => 'raise_open_percent'], ['value' => 80, 'revision' => 1, 'updated_at' => now()]);
    $store->publish($this->fixture['audit']['authority']['users'][0]->id, 1, $this->fixture['audit']['business'], $this->fixture['application']->id,
        $this->fixture['application']->refresh()->revision, 'listing-fee-waiver-1', (string) Str::uuid());
    $waiting = DB::table('scheduled_raises')->sole();
    $today = now('Africa/Kigali')->toDateString();

    $raises = app(MarketBalanceStore::class)->approvedRaises();
    expect($raises)->toHaveCount(1)->and($raises[0])->toMatchArray(['kind' => 'scheduled', 'units' => (int) $waiting->units, 'business_id' => (string) $waiting->business_id])
        ->and(app(MarketBalanceStore::class)->queueWaitDays($today))->toBeNull();

    app(ScheduledRaises::class)->check((string) $waiting->id, 0, 1, now('Africa/Kigali')->addDays(9)->toDateString());
    expect(app(MarketBalanceStore::class)->queueWaitDays($today))->toBe(9);
});

it('writes the red alert with every figure, and keeps e-mailing the rest when one console user cannot be reached', function (): void {
    $figures = ['balance' => ['balance' => '0.40', 'usable' => 1500000, 'approved' => 3750000], 'queue_wait' => ['days' => 12], 'idle' => ['average' => '4.5']];
    $mail = (new MarketBalanceTurnedRed(['balance', 'queue_wait'], $figures, 'https://staging.rozine.rw/admin/market-balance'))->toMail($this->staff);
    $rendered = (string) $mail->render();
    expect($mail->subject)->toBe('Market balance alert: Market balance, Queue wait turned red')
        ->and($rendered)->toContain('0.40')->toContain('RWF 1,500,000')->toContain('RWF 3,750,000')->toContain('12 days')->toContain('4.5 days');

    $empty = (new MarketBalanceTurnedRed(['idle'], ['balance' => ['balance' => null], 'queue_wait' => ['days' => null], 'idle' => ['average' => null]], 'https://example.test'))->toMail($this->staff);
    expect((string) $empty->render())->toContain('No approved raises due')->toContain('Not known yet')->toContain('No money waiting')->toContain('RWF 0');

    $second = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($second, ['superadmin'], 'Second market balance reader.');
    Exceptions::fake();
    $recipients = DB::table('staff_accounts')->where('enabled', true)->count();
    Notification::shouldReceive('sendNow')->times($recipients)->andThrow(new RuntimeException('Mail server down.'));
    app(MarketBalanceAlerts::class)->send(['balance'], $figures);
    Exceptions::assertReported(RuntimeException::class);
    expect($recipients)->toBeGreaterThanOrEqual(2);
});

it('counts everyone with automatic investing on and says why any of them are left out of the money that counts', function (): void {
    ($this->automaticInvestor)('100000');
    $frozen = ($this->automaticInvestor)('100000');
    app(AccountFreezes::class)->freeze($this->staff->id, $frozen['party']->id, 'Suspicious deposits under review.', (string) Str::uuid());

    $figures = app(MeasureMarketBalance::class)->handle();

    // QA #1011: the screen said "0 investors with automatic investing on" while one was; it now says
    // whose money counts, how many are switched on, and why the others are left out.
    expect($figures['investors'])->toBe(1)
        ->and($figures['switched_on'])->toBe(['on' => 2, 'frozen' => 1, 'unacknowledged' => 0, 'wallet_inactive' => 0])
        ->and(($this->page)()['latest']['switched_on']['on'])->toBe(2);
});
