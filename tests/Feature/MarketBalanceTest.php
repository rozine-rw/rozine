<?php

declare(strict_types=1);

use App\Application\Business\Contracts\BusinessCampaignStore;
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
});
