<?php

declare(strict_types=1);

use App\Application\Business\Contracts\InvestorDealCatalogue;
use App\Application\Primary\Contracts\AutomaticInvestingStore;
use App\Application\Primary\Contracts\HoldingPayouts;
use App\Application\Primary\Contracts\InvestorHoldings;
use App\Application\Primary\Contracts\PrimaryCheckout;
use App\Application\Primary\ManageAutomaticInvesting;
use App\Application\Primary\ReadyAutomaticMoney;
use App\Application\Primary\RemindAutomaticInvestingBudgets;
use App\Application\Primary\RunAutomaticInvesting;
use App\Application\Wallet\Contracts\NoteRepayments;
use App\Application\Wallet\Contracts\WalletStore;
use App\Domain\Operations\CommandRejection;
use App\Domain\Operations\PlatformSwitch;
use App\Domain\Primary\AutomaticAllocation;
use App\Domain\Primary\InvestingStyle;
use App\Domain\Primary\RiskStatements;
use App\Infrastructure\Business\RetainedInvestorDeals;
use App\Infrastructure\Primary\EloquentAutomaticInvestingStore;
use App\Models\BusinessCampaign;
use App\Models\BusinessCampaignClosure;
use App\Models\CommandOperation;
use App\Models\PartyNotice;
use App\Models\PrimaryCommitment;
use App\Models\PrimaryReservationRecord;
use App\Notifications\Account\PlatformAnnouncement;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;
use Illuminate\Testing\PendingCommand;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\AccountFreezeFixture;
use Tests\Support\InvestorWalletFixture;
use Tests\Support\PlatformPauseFixture;
use Tests\Support\PrimaryReservationFixture;
use Tests\TestCase;

/*
 * Automatic investing (BRS v4.1 INV-R04, INV-R07, INV-R09, INV-R10), Auto-Deploy for an institution:
 * the investor's settings, the engine that places waiting main-wallet money into open raises through
 * the ordinary checkout, the notice of each automatic commitment and the monthly budget reminder.
 */

/** Runs an Artisan command with output assertions available. */
function automaticCommand(TestCase $test, string $command): PendingCommand
{
    $pending = $test->artisan($command);
    if (! $pending instanceof PendingCommand) {
        throw new LogicException('Interactive command testing must be enabled.');
    }

    return $pending;
}

/** The deal catalogue with the published label and sector set, so the rules under test do not depend on the fixture's rating. */
/** @param  array<string, mixed>  $extra */
function automaticCatalogue(string $band, string $industry, array $extra = []): void
{
    $real = app(RetainedInvestorDeals::class);
    app()->instance(InvestorDealCatalogue::class, new readonly class($real, $band, $industry, $extra) implements InvestorDealCatalogue
    {
        /** @param  array<string, mixed>  $extra */
        public function __construct(private InvestorDealCatalogue $real, private string $band, private string $industry, private array $extra) {}

        public function deals(): array
        {
            $open = BusinessCampaign::query()->whereNotIn('id', BusinessCampaignClosure::query()->select('business_campaign_id'))
                ->orderByDesc('live_at')->orderByDesc('id')->pluck('id')->all();

            return array_values(array_filter(array_map($this->card(...), $open)));
        }

        public function deal(string $campaignId): ?array
        {
            $deal = $this->real->deal($campaignId);

            return $deal === null ? null : $this->dress($deal);
        }

        public function card(string $campaignId): ?array
        {
            // A factory campaign has no published payload to read: it reads as a raise with no card.
            $payload = BusinessCampaign::query()->whereKey($campaignId)->first()?->payload;
            if (is_array($payload) && ! array_key_exists('campaign_id', $payload)) {
                return null;
            }
            $card = $this->real->card($campaignId);

            return $card === null ? null : $this->dress($card);
        }

        public function updates(string $campaignId): array
        {
            return $this->real->updates($campaignId);
        }

        /**
         * @param  array<string, mixed>  $deal
         * @return array<string, mixed>
         */
        private function dress(array $deal): array
        {
            return [...$deal, 'industry' => $this->industry, 'rating' => ['band' => $this->band, 'score' => '4.2'], ...$this->extra];
        }
    });
}

beforeEach(function (): void {
    $this->withoutVite();
    $this->freezeSecond();
    InvestorWalletFixture::policy(maximum: null);
    $this->campaign = PrimaryReservationFixture::campaign();
    $this->investor = PrimaryReservationFixture::investor('1000000');
    $this->user = $this->investor['user'];
    $this->party = (string) $this->investor['party']->id;
    automaticCatalogue('Strong', 'Agriculture');
    $this->acknowledge = fn () => $this->actingAs($this->user)->postJson(route('investor.risks.acknowledge'), [
        'request_id' => (string) Str::uuid(), 'identity_context_revision' => 1, 'version' => RiskStatements::VERSION,
        'statements_sha256' => RiskStatements::sha256(), 'acknowledged' => true])->assertOk();
    $this->settings = fn (array $input = []) => $this->actingAs($this->user)->from(route('investor.profile', ['section' => 'automation']))
        ->post(route('investor.profile.automation'), [...['enabled' => true, 'monthly_budget' => 0, 'style' => 'balanced', 'reinvest' => true,
            'excluded_sectors' => []], ...$input]);
    $this->deal = fn (): array => app(InvestorDealCatalogue::class)->deal($this->campaign->id) ?? throw new RuntimeException('No deal.');
    // 10% of the RWF 1,000,000 wallet is the most per business, unless the raise's cap or its 80% share is smaller.
    $this->expected = function (): int {
        $total = (int) ($this->deal)()['units']['total'];

        return min(20, intdiv($total * 10, 100), intdiv($total * 80, 100));
    };
});

it('shows the settings screen with the defaults, then saves each change as a new revision', function (): void {
    $this->actingAs($this->user)->get(route('investor.profile', ['section' => 'automation']))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->component('investor/profile')
            ->where('automation.available', true)->where('automation.configured', false)->where('automation.institution', null)
            ->where('automation.settings.enabled', false)->where('automation.settings.style', 'balanced')->where('automation.settings.reinvest', true)
            ->where('automation.sectors', ['Agriculture'])->where('automation.reminder_day', 20)->where('automation.recent', [])
            ->where('automation.money_back', ['committed' => 0, 'notes' => 0, 'notes_count' => 0, 'last_payout_on' => null])
            ->where('actions.save_automation', ['url' => '/investor/profile/automatic-investing', 'method' => 'post']));

    ($this->settings)(['monthly_budget' => 100000, 'excluded_sectors' => ['Tobacco']])->assertRedirect(route('investor.profile', ['section' => 'automation']));
    ($this->settings)(['style' => 'ambitious', 'enabled' => false])->assertSessionHasNoErrors();
    ($this->settings)(['style' => 'reckless'])->assertSessionHasErrors(['style' => 'Choose Steady, Balanced or Ambitious.']);
    ($this->settings)(['monthly_budget' => -1])->assertSessionHasErrors('monthly_budget');
    ($this->settings)(['excluded_sectors' => array_map(fn (int $n): string => "Sector {$n}", range(1, 31))])->assertSessionHasErrors('excluded_sectors');

    $this->get(route('investor.profile', ['section' => 'automation']))->assertInertia(fn (Assert $page): Assert => $page
        ->where('automation.configured', true)->where('automation.settings.revision', 2)->where('automation.settings.enabled', false)
        ->where('automation.settings.style', 'ambitious')->where('automation.settings.excluded_sectors', [])
        ->where('automation.sectors', ['Agriculture']));
    expect(DB::table('automatic_investing_settings')->where('party_id', $this->party)->orderBy('revision')->pluck('style')->all())->toBe(['balanced', 'ambitious'])
        ->and(fn () => DB::table('automatic_investing_settings')->update(['style' => 'steady']))->toThrow(Exception::class);
});

it('places waiting money into an open raise, at most 10% of the wallet per business, marked automatic and notified', function (): void {
    ($this->acknowledge)();
    ($this->settings)()->assertSessionHasNoErrors();
    $expected = ($this->expected)();

    automaticCommand($this, 'primary:auto-invest')->expectsOutputToContain("Placed {$expected} units in 1 commitments across 1 raises; 0 failed; 0 units on standby.")->assertSuccessful();

    $commitment = PrimaryCommitment::query()->sole();
    $automatic = DB::table('automatic_commitments')->sole();
    $notice = PartyNotice::query()->where('party_id', $this->party)->where('kind', 'primary.automatic_commitment')->sole();
    expect((int) $automatic->units)->toBe($expected)->and($automatic->share)->toBe('automatic')->and($automatic->business_campaign_id)->toBe($this->campaign->id)
        ->and($notice->facts)->toMatchArray(['label' => 'Strong', 'units' => (string) $expected, 'amount' => (string) ($expected * 5000),
            'commitment_id' => $commitment->id, 'campaign_id' => $this->campaign->id])
        ->and(PartyNotice::query()->where('party_id', $this->party)->where('kind', 'primary.commitment_confirmed')->count())->toBe(1);

    // The most per business is reached: a second pass places nothing more.
    expect(app(RunAutomaticInvesting::class)->handle())->toMatchArray(['commitments' => 0, 'units' => 0])
        ->and(PrimaryCommitment::query()->count())->toBe(1);
    $this->get(route('investor.profile', ['section' => 'automation']))->assertInertia(fn (Assert $page): Assert => $page
        ->where('automation.recent.0.commitment_id', $commitment->id)->where('automation.recent.0.units', $expected)
        ->where('automation.recent.0.amount', $expected * 5000)->where('automation.recent.0.state', 'confirmed')
        ->where('automation.money_back.committed', $expected * 5000));
});

it('stops counting a paper against its business once it is repaid in full (QA #1240)', function (): void {
    ($this->acknowledge)();
    ($this->settings)()->assertSessionHasNoErrors();
    app(RunAutomaticInvesting::class)->handle();
    $held = app(AutomaticInvestingStore::class)->exposure($this->party);
    $repaid = new readonly class((string) $this->campaign->id) implements NoteRepayments
    {
        public function __construct(private string $repaidCampaignId) {}

        public function repaid(string $campaignId): bool
        {
            return $campaignId === $this->repaidCampaignId;
        }
    };

    expect($held)->toHaveCount(1)->and($held[0]['campaign_id'])->toBe($this->campaign->id)->and($held[0]['principal'])->toBeGreaterThan(0)
        ->and((new EloquentAutomaticInvestingStore($repaid))->exposure($this->party))->toBe([]);
});

it('commits after the first 12 hours as the open share', function (): void {
    ($this->acknowledge)();
    ($this->settings)()->assertSessionHasNoErrors();
    $this->travel(13)->hours();

    app(RunAutomaticInvesting::class)->handle();

    expect(DB::table('automatic_commitments')->value('share'))->toBe('open');
});

it('leaves out an investor who is off, excludes the sector, has no risk acknowledgement, is frozen or has too few businesses for a Distressed raise', function (Closure $arrange): void {
    $arrange($this);

    expect(app(RunAutomaticInvesting::class)->handle())->toMatchArray(['commitments' => 0, 'units' => 0])
        ->and(PrimaryCommitment::query()->count())->toBe(0);
})->with([
    'switched off' => [function ($test): void {
        ($test->acknowledge)();
        ($test->settings)(['enabled' => false]);
    }],
    'sector excluded' => [function ($test): void {
        ($test->acknowledge)();
        ($test->settings)(['excluded_sectors' => ['Agriculture']]);
    }],
    'no risk acknowledgement' => [function ($test): void {
        ($test->settings)();
    }],
    'frozen' => [function ($test): void {
        ($test->acknowledge)();
        ($test->settings)();
        AccountFreezeFixture::freeze($test->party);
    }],
    'business paused by staff (OD-30)' => [function ($test): void {
        ($test->acknowledge)();
        ($test->settings)();
        PlatformPauseFixture::pause(PlatformSwitch::Business, $test->campaign->business_id);
    }],
    'Distressed under ten businesses' => [function ($test): void {
        ($test->acknowledge)();
        ($test->settings)(['style' => 'ambitious']);
        automaticCatalogue('Distressed', 'Agriculture');
    }],
    'no settings' => [function ($test): void {
        ($test->acknowledge)();
    }],
    'no automatic room left in the raise' => [function ($test): void {
        ($test->acknowledge)();
        ($test->settings)();
        automaticCatalogue('Strong', 'Agriculture', ['units' => ['total' => 1, 'available' => 1]]);
    }],
    'Distressed with a note elsewhere but under ten businesses' => [function ($test): void {
        ($test->acknowledge)();
        ($test->settings)(['style' => 'ambitious']);
        $campaign = BusinessCampaign::factory()->create();
        PrimaryReservationRecord::factory()->withInitialVersion()->create(['party_id' => $test->party, 'units' => 10, 'principal' => '50000',
            'business_campaign_id' => $campaign->id, 'origin_operation_id' => CommandOperation::factory()->create(['actor_key' => 'party:'.$test->party,
                'actor_user_id' => $test->user->id, 'command' => 'primary.reserve', 'target_type' => 'campaign', 'target_id' => $campaign->id])->id]);
        automaticCatalogue('Distressed', 'Agriculture');
    }],
    'wallet unreadable' => [function ($test): void {
        ($test->acknowledge)();
        ($test->settings)();
        app()->instance(WalletStore::class, Mockery::mock(WalletStore::class, function ($wallets): void {
            $wallets->shouldReceive('page')->andThrow(new RuntimeException('The wallet store is down.'));
        }));
    }],
    'no live raise' => [function ($test): void {
        ($test->acknowledge)();
        ($test->settings)();
        automaticCatalogue('Strong', 'Agriculture', ['lifecycle' => 'closed']);
    }],
]);

it('counts a failed purchase and releases any hold it left', function (): void {
    ($this->acknowledge)();
    ($this->settings)()->assertSessionHasNoErrors();
    $real = app(PrimaryCheckout::class);
    $mode = new class
    {
        public string $now = 'refused';
    };
    app()->instance(PrimaryCheckout::class, Mockery::mock(PrimaryCheckout::class, function ($checkout) use ($mode, $real): void {
        $checkout->shouldReceive('reserve')->andReturnUsing(fn (int $user, int $revision, string $campaign, string $units, string $request, Closure $admit): array => $mode->now === 'refused'
            ? ['code' => 'RESERVATION_REFUSED'] : $real->reserve($user, $revision, $campaign, $units, $request, $admit));
        $checkout->shouldReceive('reservationFacts')->andReturnUsing(fn (int $user, int $revision, string $campaign, string $reservation): array => $mode->now === 'broken'
            ? throw new RuntimeException('The checkout is down.') : $real->reservationFacts($user, $revision, $campaign, $reservation));
        $checkout->shouldReceive('confirm')->andReturn(['code' => 'RESERVATION_STALE']);
        $checkout->shouldReceive('release')->andReturnUsing(fn (int $user, int $revision, string $campaign, string $reservation, int $expected, string $request): array => $real->release($user, $revision, $campaign, $reservation, $expected, $request));
    }));

    foreach (['refused', 'unconfirmed', 'broken'] as $next) {
        $mode->now = $next;
        expect(app(RunAutomaticInvesting::class)->handle())->toMatchArray(['commitments' => 0, 'units' => 0, 'failures' => 1]);
    }
    expect(PrimaryCommitment::query()->count())->toBe(0)->and(DB::table('automatic_commitments')->count())->toBe(0);
});

it('refuses settings outside the rules at the application boundary and offers nothing before verification', function (): void {
    $automation = app(ManageAutomaticInvesting::class);
    $sectors = array_map(fn (int $n): string => "Sector {$n}", range(1, 31));

    expect($automation->show(2147483647))->toMatchArray(['available' => false, 'configured' => false, 'money_back' => null, 'recent' => []])
        ->and(fn () => $automation->save($this->user->id, ['enabled' => true, 'monthly_budget' => 0, 'style' => 'reckless', 'reinvest' => true, 'excluded_sectors' => []]))
        ->toThrow(CommandRejection::class, 'VALIDATION_FAILED')
        ->and(fn () => $automation->save($this->user->id, ['enabled' => true, 'monthly_budget' => -1, 'style' => 'balanced', 'reinvest' => true, 'excluded_sectors' => []]))
        ->toThrow(CommandRejection::class, 'VALIDATION_FAILED')
        ->and(fn () => $automation->save($this->user->id, ['enabled' => true, 'monthly_budget' => 0, 'style' => 'balanced', 'reinvest' => true, 'excluded_sectors' => $sectors]))
        ->toThrow(CommandRejection::class, 'VALIDATION_FAILED');
});

it('counts the payouts still to come for Get my money back and the budget reminder', function (): void {
    Notification::fake();
    ($this->settings)(['monthly_budget' => 5000000])->assertSessionHasNoErrors();
    $day = CarbonImmutable::now('Africa/Kigali')->addMonthNoOverflow()->setDay(25)->setTime(9, 0);
    $instalment = fn (CarbonImmutable $on, string $principal, string $return, int $index = 1): array => ['index' => $index, 'due_on' => $on->toDateString(),
        'principal' => ['currency' => 'RWF', 'amount' => $principal], 'return' => ['currency' => 'RWF', 'amount' => $return]];
    app()->instance(InvestorHoldings::class, Mockery::mock(InvestorHoldings::class, function ($holdings) use ($day, $instalment): void {
        $holdings->shouldReceive('awaitingIssue')->andReturn([]);
        $holdings->shouldReceive('forInvestor')->andReturn([
            ['id' => 'past', 'schedule' => [$instalment($day->subMonths(3), '1000', '100')]],
            ['id' => 'open', 'schedule' => [$instalment($day, '2000', '200'), $instalment($day->addMonthNoOverflow(), '3000', '300', 2)]],
            // Repaid early (QA #953): its later instalments are already paid, so nothing of it is still to come.
            ['id' => 'repaid', 'schedule' => [$instalment($day->addMonthsNoOverflow(2), '9000', '900')]],
        ]);
    }));
    app()->instance(HoldingPayouts::class, Mockery::mock(HoldingPayouts::class, function ($payouts): void {
        $payouts->shouldReceive('forHoldings')->andReturn(['repaid' => [['recorded_at' => '2026-12-08T09:00:00Z', 'instalments' => [1],
            'principal' => '9000', 'return' => '900', 'net' => '9900']]]);
        $payouts->shouldReceive('forLots')->andReturn([]);
    }));

    expect(app(ManageAutomaticInvesting::class)->show($this->user->id)['money_back'])
        ->toBe(['committed' => 0, 'notes' => 5500, 'notes_count' => 1, 'last_payout_on' => $day->addMonthNoOverflow()->toDateString()]);
    expect(app(RemindAutomaticInvestingBudgets::class)->handle($day))->toBe(1)
        ->and(PartyNotice::query()->where('party_id', $this->party)->where('kind', 'wallet.budget_reminder')->sole()->facts)
        ->toMatchArray(['received' => '0', 'due' => '2200', 'gap' => '4997800']);
});

it('reminds an investor short of their monthly budget from day 20, once a month, in-app and by e-mail', function (): void {
    Notification::fake();
    ($this->settings)(['monthly_budget' => 5000000])->assertSessionHasNoErrors();
    $month = CarbonImmutable::now('Africa/Kigali');
    $reminders = app(RemindAutomaticInvestingBudgets::class);

    expect($reminders->handle($month->setDay(19)->setTime(9, 0)))->toBe(0)
        ->and($reminders->handle($month->setDay(25)->setTime(9, 0)))->toBe(1)
        ->and($reminders->handle($month->setDay(26)->setTime(9, 0)))->toBe(1);

    $notice = PartyNotice::query()->where('party_id', $this->party)->where('kind', 'wallet.budget_reminder')->sole();
    expect($notice->facts)->toMatchArray(['budget' => '5000000', 'received' => '1000000', 'due' => '0', 'gap' => '4000000', 'month' => $month->format('Y-m')]);
    Notification::assertSentToTimes($this->user, PlatformAnnouncement::class, 1);
    Notification::assertSentTo($this->user, PlatformAnnouncement::class,
        fn (PlatformAnnouncement $mail): bool => str_contains($mail->body, 'add RWF 4,000,000'));

    // Once the budget is reached there is no reminder.
    ($this->settings)(['monthly_budget' => 1000000])->assertSessionHasNoErrors();
    expect($reminders->handle($month->addMonthNoOverflow()->setDay(25)))->toBe(1)
        ->and($reminders->handle($month->setDay(27)))->toBe(0);
    automaticCommand($this, 'primary:remind-budgets')->assertSuccessful();
});

it('keeps the engine and the reminders off in production until it is switched on', function (): void {
    app()->detectEnvironment(fn (): string => 'production');

    try {
        automaticCommand($this, 'primary:auto-invest')->expectsOutputToContain('Automatic investing is off in production.')->assertSuccessful();
        automaticCommand($this, 'primary:remind-budgets')->expectsOutputToContain('Automatic investing is off in production.')->assertSuccessful();
    } finally {
        app()->detectEnvironment(fn (): string => 'testing');
    }
});

it('puts about 5% on standby when a raise reaches 100%, once, notified and shown on the profile (INV-R11)', function (): void {
    ($this->acknowledge)();
    ($this->settings)()->assertSessionHasNoErrors();
    automaticCatalogue('Strong', 'Agriculture', ['lifecycle' => 'sold_out_pending_settlement']);
    $total = (int) ($this->deal)()['units']['total'];
    $queued = fn (): int => array_sum(array_column(app(AutomaticInvestingStore::class)->places($this->party, now()->subYear()->toDateTimeString(), true)['places'], 'units'));
    $before = $queued();

    $result = app(RunAutomaticInvesting::class)->handle();

    $standby = DB::table('automatic_standby')->sole();
    expect($result)->toMatchArray(['commitments' => 0, 'standby' => (int) $standby->units])
        ->and((int) $standby->units)->toBeGreaterThan(0)->toBeLessThanOrEqual(AutomaticAllocation::standbyUnits($total))
        ->and($standby->party_id)->toBe($this->party)->and((int) $standby->position)->toBe(1)
        ->and(PartyNotice::query()->where('party_id', $this->party)->where('kind', 'primary.automatic_standby')->sole()->facts)
        ->toMatchArray(['units' => (string) $standby->units, 'amount' => (string) ($standby->units * 5000), 'campaign_id' => $this->campaign->id]);

    // Placed once per raise, and its units are held out of the queue for other raises, in RWF 1,000 queue pieces.
    expect(app(RunAutomaticInvesting::class)->handle()['standby'])->toBe(0)
        ->and(DB::table('automatic_standby')->count())->toBe(1)
        ->and($queued())->toBe($before - intdiv((int) $standby->units * 5000, AutomaticAllocation::QUEUE_UNIT));
    automaticCommand($this, 'primary:auto-invest')->expectsOutputToContain('; 0 units on standby.')->assertSuccessful();

    $this->actingAs($this->user)->get(route('investor.profile', ['section' => 'automation']))->assertInertia(fn (Assert $page): Assert => $page
        ->where('automation.standby.0.id', $standby->id)->where('automation.standby.0.units', (int) $standby->units)
        ->where('automation.standby.0.amount', $standby->units * 5000)
        ->where('automation.standby.0.cancel', ['url' => "/investor/profile/automatic-investing/standby/{$standby->id}/cancel", 'method' => 'post']));
    expect(fn () => DB::table('automatic_standby')->update(['units' => 1]))->toThrow(Exception::class);
});

it('uses standby first when an investor withdraws, as a standby commitment', function (): void {
    ($this->acknowledge)();
    ($this->settings)()->assertSessionHasNoErrors();
    automaticCatalogue('Strong', 'Agriculture', ['lifecycle' => 'sold_out_pending_settlement']);
    app(RunAutomaticInvesting::class)->handle();
    $standby = DB::table('automatic_standby')->sole();
    $units = ($this->deal)()['units'];
    automaticCatalogue('Strong', 'Agriculture', ['units' => [...$units, 'available' => 1]]);

    expect(app(RunAutomaticInvesting::class)->handle())->toMatchArray(['commitments' => 1, 'units' => 1]);

    $used = DB::table('automatic_standby_events')->sole();
    expect($used->kind)->toBe('used')->and((int) $used->units)->toBe(1)
        ->and(DB::table('automatic_commitments')->sole()->share)->toBe('standby')
        ->and(PrimaryCommitment::query()->count())->toBe(1);
    $left = app(AutomaticInvestingStore::class)->standby($this->campaign->id);
    expect($left === [] ? 0 : $left[0]['units'])->toBe((int) $standby->units - 1);
});

it('lets the investor cancel their own standby once, and no one else\'s', function (): void {
    ($this->acknowledge)();
    ($this->settings)()->assertSessionHasNoErrors();
    automaticCatalogue('Strong', 'Agriculture', ['lifecycle' => 'sold_out_pending_settlement']);
    app(RunAutomaticInvesting::class)->handle();
    $standby = DB::table('automatic_standby')->sole();

    $cancel = fn (string $id) => $this->actingAs($this->user)->from(route('investor.profile', ['section' => 'automation']))
        ->post(route('investor.profile.standby_cancel', ['standby' => $id]));
    $other = PrimaryReservationFixture::investor('1000000');
    $this->actingAs($other['user'])->from(route('investor.profile', ['section' => 'automation']))
        ->post(route('investor.profile.standby_cancel', ['standby' => $standby->id]))->assertSessionHasErrors('standby');
    $cancel($standby->id)->assertRedirect(route('investor.profile', ['section' => 'automation']))->assertSessionHasNoErrors();
    $cancel($standby->id)->assertSessionHasErrors(['standby' => 'This standby has already ended.']);
    expect(DB::table('automatic_standby_events')->sole()->kind)->toBe('cancelled')
        ->and(app(AutomaticInvestingStore::class)->standby(null, $this->party))->toBe([]);
});

it('releases standby once its raise closes, ending it for good', function (): void {
    ($this->acknowledge)();
    ($this->settings)()->assertSessionHasNoErrors();
    automaticCatalogue('Strong', 'Agriculture', ['lifecycle' => 'sold_out_pending_settlement']);
    app(RunAutomaticInvesting::class)->handle();
    $standby = DB::table('automatic_standby')->sole();
    BusinessCampaignClosure::factory()->create(['business_campaign_id' => $this->campaign->id]);

    app(RunAutomaticInvesting::class)->handle();

    expect(DB::table('automatic_standby_events')->where('standby_id', $standby->id)->sole()->kind)->toBe('released')
        ->and(app(AutomaticInvestingStore::class)->standbyToRelease())->toBe([])
        ->and(app(AutomaticInvestingStore::class)->endStandby($standby->id, 'cancelled'))->toBeFalse();
});

it('places no standby when no one waiting could still buy any of the raise', function (): void {
    ($this->acknowledge)();
    ($this->settings)(['excluded_sectors' => ['Agriculture']])->assertSessionHasNoErrors();
    automaticCatalogue('Strong', 'Agriculture', ['lifecycle' => 'sold_out_pending_settlement']);

    expect(app(RunAutomaticInvesting::class)->handle())->toMatchArray(['commitments' => 0, 'standby' => 0])
        ->and(DB::table('automatic_standby')->count())->toBe(0)
        ->and(PartyNotice::query()->where('kind', 'primary.automatic_standby')->count())->toBe(0);
});

it('skips the standby of an investor who has since switched automatic investing off when a place frees up', function (): void {
    ($this->acknowledge)();
    ($this->settings)()->assertSessionHasNoErrors();
    automaticCatalogue('Strong', 'Agriculture', ['lifecycle' => 'sold_out_pending_settlement']);
    app(RunAutomaticInvesting::class)->handle();
    DB::table('automatic_standby')->sole();
    ($this->settings)(['enabled' => false])->assertSessionHasNoErrors();
    $units = ($this->deal)()['units'];
    automaticCatalogue('Strong', 'Agriculture', ['units' => [...$units, 'available' => 1]]);

    expect(app(RunAutomaticInvesting::class)->handle())->toMatchArray(['commitments' => 0, 'units' => 0])
        ->and(DB::table('automatic_standby_events')->count())->toBe(0)
        ->and(PrimaryCommitment::query()->count())->toBe(0);
});

it('holds a Distressed raise to the style\'s share of outstanding principal once ten businesses are held, reading each held raise\'s label once', function (): void {
    automaticCatalogue('Distressed', 'Agriculture');
    $investor = ['party_id' => (string) $this->party, 'user_id' => (int) $this->user->id, 'context_revision' => 1, 'account_since' => now()->toDateTimeString(),
        'institution' => false, 'settings' => ['id' => 'settings', 'revision' => 1, 'enabled' => true, 'monthly_budget' => 0, 'style' => 'balanced',
            'reinvest' => true, 'excluded_sectors' => [], 'saved_at' => now()->toDateTimeString()]];
    // Nine Strong notes of RWF 100,000 in other businesses, plus this Distressed raise.
    $bands = [];
    $exposure = [];
    foreach (range(1, 9) as $business) {
        $bands["strong-{$business}"] = 'Strong';
        $exposure[] = ['campaign_id' => "strong-{$business}", 'business_id' => "business-{$business}", 'principal' => 100000];
    }
    $campaignId = (string) $this->campaign->id;
    $limit = function (int $distressed) use ($investor, $exposure, $campaignId, &$bands): int {
        return app(ReadyAutomaticMoney::class)->limit($investor, 100, 'Agriculture', 'Distressed', 'another-business', 1000000,
            [...$exposure, ['campaign_id' => $campaignId, 'business_id' => 'business-10', 'principal' => $distressed]], $bands);
    };

    // Balanced allows 25% Distressed: RWF 100,000 of RWF 1,000,000 leaves room, capped by 10% of the wallet per business.
    expect($limit(100000))->toBe(min(AutomaticAllocation::perBusinessUnits(0, 1000000, 0), AutomaticAllocation::styleUnits(InvestingStyle::Balanced, 1000000, 100000, 10)))
        ->toBeGreaterThan(0)
        ->and($bands[$campaignId])->toBe('Distressed')
        // RWF 300,000 of RWF 1,200,000 is already 25%: no more Distressed.
        ->and($limit(300000))->toBe(0);
});

it('sets no waiting money aside for an open raise with no automatic room left', function (): void {
    ($this->acknowledge)();
    ($this->settings)()->assertSessionHasNoErrors();
    automaticCatalogue('Strong', 'Agriculture', ['units' => ['total' => 1, 'available' => 1]]);
    $ready = app(ReadyAutomaticMoney::class);
    [$investors, $places, $wallets] = $ready->queue();
    $before = $places;
    $exposure = [];
    $bands = [];

    expect($places)->not->toBe([])
        ->and($ready->openRaises()[0]['room'])->toBe(0);
    $ready->setAsideForOpenRaises($investors, $places, $wallets, $exposure, $bands);
    expect($places)->toBe($before)->and($exposure)->toBe([]);
});
