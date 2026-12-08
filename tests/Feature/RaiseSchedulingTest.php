<?php

declare(strict_types=1);

use App\Application\Business\Contracts\AcceptedApplicationStore;
use App\Application\Business\Contracts\BusinessCampaignStore;
use App\Application\Business\Contracts\InvestorDealCatalogue;
use App\Application\Business\Contracts\ScheduledRaises;
use App\Application\Primary\OpenScheduledRaises;
use App\Application\Primary\RunAutomaticInvesting;
use App\Domain\Identity\IdentityViolation;
use App\Domain\Operations\CommandRejection;
use App\Domain\Operations\PlatformSwitch;
use App\Domain\Primary\RiskStatements;
use App\Models\BusinessCampaign;
use App\Models\PartyNotice;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Testing\PendingCommand;
use Inertia\Testing\AssertableInertia as Assert;
use PragmaRX\Google2FA\Google2FA;
use Tests\Support\AuditSealingFixture;
use Tests\Support\InvestorWalletFixture;
use Tests\Support\PlatformPauseFixture;
use Tests\Support\PrimaryReservationFixture;
use Tests\TestCase;

/*
 * Raise scheduling (BRS v4.1 NOTE-R03): with the founders' switch on, a published raise waits until
 * the automatic-investing money ready to buy it reaches the opening share of its target, then opens
 * in approval order for its full 30 days. With the switch at 0% every raise opens at once, as before.
 */

/** Runs an Artisan command with output assertions available. */
function schedulingCommand(TestCase $test, string $command): PendingCommand
{
    $pending = $test->artisan($command);
    if (! $pending instanceof PendingCommand) {
        throw new LogicException('Interactive command testing must be enabled.');
    }

    return $pending;
}

function setOpenPercent(int $percent): void
{
    DB::table('policy_settings')->updateOrInsert(['key' => 'raise_open_percent'], ['value' => $percent, 'revision' => 1, 'updated_at' => now()]);
}

/** The waiting raises read as rated Strong, so the money rules under test do not depend on the fixture's rating. */
function strongScheduledRaises(): void
{
    $real = app(ScheduledRaises::class);
    app()->instance(ScheduledRaises::class, new readonly class($real) implements ScheduledRaises
    {
        public function __construct(private ScheduledRaises $real) {}

        public function openPercent(): int
        {
            return $this->real->openPercent();
        }

        public function waiting(): array
        {
            return array_map(fn (array $raise): array => [...$raise, 'band' => 'strong'], $this->real->waiting());
        }

        public function check(string $id, int $matchedUnits, int $position, ?string $expectedOn): void
        {
            $this->real->check($id, $matchedUnits, $position, $expectedOn);
        }

        public function requestRefresh(string $id): bool
        {
            return $this->real->requestRefresh($id);
        }

        public function open(string $id): ?string
        {
            return $this->real->open($id);
        }
    });
}

/**
 * Open raises read as rated Strong, and the one named by `$closed->campaign` as closed, so the engine's rules
 * under test do not depend on the fixture's rating.
 */
function strongOpenRaises(object $closed): void
{
    $real = app(InvestorDealCatalogue::class);
    app()->instance(InvestorDealCatalogue::class, new readonly class($real, $closed) implements InvestorDealCatalogue
    {
        public function __construct(private InvestorDealCatalogue $real, private object $closed) {}

        public function deals(): array
        {
            return array_map($this->dress(...), $this->real->deals());
        }

        public function deal(string $campaignId): ?array
        {
            $deal = $this->real->deal($campaignId);

            return $deal === null ? null : $this->dress($deal);
        }

        public function card(string $campaignId): ?array
        {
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
            return [...$deal, 'rating' => ['band' => 'Strong', 'score' => '4.2'], ...(property_exists($this->closed, 'campaign') && $this->closed->campaign === $deal['campaign_id'] ? ['lifecycle' => 'closed'] : [])];
        }
    });
}

beforeEach(function (): void {
    $this->withoutVite();
    $this->freezeSecond();
    InvestorWalletFixture::policy(maximum: null);
    $this->fixture = AuditSealingFixture::ready();
    AuditSealingFixture::seal($this->fixture);
    AuditSealingFixture::publish($this->fixture);
    $this->store = app(BusinessCampaignStore::class);
    $this->store->release($this->fixture['audit']['staff']->id, $this->fixture['application']->id, 0, 'Verified release.', (string) Str::uuid());
    $this->business = $this->fixture['audit']['business'];
    $this->owner = $this->fixture['audit']['authority']['users'][0];
    $this->publish = fn (?string $request = null): array => $this->store->publish($this->owner->id, 1, $this->business,
        $this->fixture['application']->id, $this->fixture['application']->refresh()->revision, 'listing-fee-waiver-1', $request ?? (string) Str::uuid());
    $this->page = '/business/'.$this->business.'/applications/'.$this->fixture['application']->id.'/publish';
    $this->raise = fn (): object => DB::table('scheduled_raises')->sole();
    $this->check = fn (): object => DB::table('scheduled_raise_checks')->sole();
    /** An investor with automatic investing on, a current risk acknowledgement and the given wallet and budget. */
    $this->automaticInvestor = function (string $cash, int $budget = 0, array $excluded = []): array {
        $investor = PrimaryReservationFixture::investor($cash);
        $this->actingAs($investor['user'])->postJson(route('investor.risks.acknowledge'), [
            'request_id' => (string) Str::uuid(), 'identity_context_revision' => 1, 'version' => RiskStatements::VERSION,
            'statements_sha256' => RiskStatements::sha256(), 'acknowledged' => true])->assertOk();
        $this->actingAs($investor['user'])->from(route('investor.profile', ['section' => 'automation']))->post(route('investor.profile.automation'), [
            'enabled' => true, 'monthly_budget' => $budget, 'style' => 'balanced', 'reinvest' => true, 'excluded_sectors' => $excluded])->assertSessionHasNoErrors();

        return $investor;
    };
});

it('opens a raise at once while the switch is at 0%, and the scheduler has nothing to do', function (): void {
    expect(app(ScheduledRaises::class)->openPercent())->toBe(0)
        ->and(($this->publish)()['code'])->toBe('LISTING_PUBLISHED')
        ->and(BusinessCampaign::query()->count())->toBe(1)
        ->and(DB::table('scheduled_raises')->count())->toBe(0);

    schedulingCommand($this, 'raises:open-scheduled')->expectsOutputToContain('Opened 0 scheduled raises; 0 still waiting; asked 0 for fresh statements.')->assertSuccessful();
});

it('schedules the raise while the switch is on, shows the Business where it stands, and refuses a second publish', function (): void {
    setOpenPercent(80);
    $request = (string) Str::uuid();
    $scheduled = ($this->publish)($request);

    expect($scheduled['code'])->toBe('LISTING_SCHEDULED')
        ->and(($this->publish)($request))->toBe($scheduled)
        ->and($this->store->findPublication($this->owner->id, 1, $request)['code'])->toBe('LISTING_SCHEDULED')
        ->and($scheduled['data']['receipt']['amount'])->toBe(['amount' => '0', 'currency' => 'RWF'])
        ->and(BusinessCampaign::query()->count())->toBe(0)
        ->and(($this->publish)()['code'])->toBe('LISTING_ALREADY_PUBLISHED');
    $raise = ($this->raise)();
    expect($raise->id)->toBe($scheduled['data']['scheduled_raise_id'])
        ->and((int) $raise->units)->toBe(intdiv((int) $raise->principal, 5000))
        ->and($raise->band)->not->toBe('')->and($raise->industry)->not->toBe('');

    // No automatic money is ready: it keeps its place, with no date yet.
    schedulingCommand($this, 'raises:open-scheduled')->expectsOutputToContain('Opened 0 scheduled raises; 1 still waiting; asked 0 for fresh statements.')->assertSuccessful();
    expect((array) ($this->check)())->toMatchArray(['matched_units' => 0, 'position' => 1, 'expected_on' => null, 'blocked_by' => null]);

    $this->actingAs($this->owner)->get($this->page)->assertOk()->assertInertia(fn (Assert $page): Assert => $page->component('business/publish')
        ->where('allowed_actions', [])->where('listing', null)->where('map', null)
        ->where('scheduled', ['scheduled_at' => now('UTC')->toIso8601String(), 'position' => 1, 'matched_pct' => 0, 'open_pct' => 80,
            'expected_on' => null, 'blocked_by' => null, 'refresh_requested' => false]));
    $this->actingAs($this->owner)->get(route('business.show', ['business' => $this->business]))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('today', fn (Collection $today): bool => $today->contains([
            'kind' => 'raise_scheduled', 'title' => $this->fixture['application']->refresh()->draft['title'], 'expected_on' => null, 'position' => 1, 'matched_pct' => 0,
            'link' => ['url' => $this->page, 'method' => 'get']]))->etc());
});

it('opens the raise once the automatic money ready reaches the opening share, for 30 days from then, and notifies the Business', function (): void {
    setOpenPercent(80);
    ($this->publish)();
    $units = (int) ($this->raise)()->units;
    // RWF 5,000,000 in the wallet: 10% of it per business is 100 units, unless the 10% raise cap is smaller.
    $ready = min(100, intdiv($units * 10, 100));
    ($this->automaticInvestor)('5000000');
    setOpenPercent(max(1, intdiv($ready * 100, $units)));
    strongScheduledRaises();
    $this->travel(2)->hours();

    schedulingCommand($this, 'raises:open-scheduled')->expectsOutputToContain('Opened 1 scheduled raises; 0 still waiting; asked 0 for fresh statements.')->assertSuccessful();

    $campaign = BusinessCampaign::query()->sole();
    $outcome = DB::table('scheduled_raise_outcomes')->sole();
    expect($outcome->business_campaign_id)->toBe($campaign->id)->and($outcome->outcome)->toBe('opened')
        ->and($campaign->live_at->toIso8601String())->toBe(now('UTC')->startOfSecond()->toIso8601String())
        ->and($campaign->expires_at->diffInSeconds($campaign->live_at, true))->toBe(30 * 86400.0)
        ->and((array) ($this->check)())->toMatchArray(['matched_units' => $ready, 'expected_on' => now('Africa/Kigali')->toDateString()])
        ->and(app(ScheduledRaises::class)->open(($this->raise)()->id))->toBe($campaign->id)
        ->and(app(ScheduledRaises::class)->waiting())->toBe([]);
    $notice = PartyNotice::query()->where('kind', 'business.raise_opened')->sole();
    expect($notice->facts['campaign_id'])->toBe($campaign->id);
    $this->actingAs($this->owner)->getJson(route('business.notices.index', $this->business))->assertOk()
        ->assertJsonPath('data.notices.0.kind', 'business.raise_opened')
        ->assertJsonPath('data.notices.0.link', ['url' => "/business/{$this->business}/campaigns/{$campaign->id}", 'method' => 'get']);
    $this->actingAs($this->owner)->get($this->page)->assertOk()->assertInertia(fn (Assert $page): Assert => $page->where('scheduled', null)
        ->where('listing.campaign.url', "/business/{$this->business}/campaigns/{$campaign->id}"));
});

it('publishes no new raise while staff pause new raises or the business, and opens nothing waiting until they resume (OD-30)', function (): void {
    $pause = PlatformPauseFixture::pause(PlatformSwitch::NewRaises);
    expect(($this->publish)()['code'])->toBe('RAISES_PAUSED');
    PlatformPauseFixture::resume($pause);
    $business = PlatformPauseFixture::pause(PlatformSwitch::Business, $this->business);
    expect(($this->publish)()['code'])->toBe('BUSINESS_PAUSED')->and(DB::table('scheduled_raises')->count())->toBe(0);
    PlatformPauseFixture::resume($business);

    setOpenPercent(80);
    ($this->publish)();
    $units = (int) ($this->raise)()->units;
    $ready = min(100, intdiv($units * 10, 100));
    ($this->automaticInvestor)('5000000');
    setOpenPercent(max(1, intdiv($ready * 100, $units)));
    strongScheduledRaises();
    $pause = PlatformPauseFixture::pause(PlatformSwitch::NewRaises);

    // The money covers it, but it keeps its place while paused.
    schedulingCommand($this, 'raises:open-scheduled')->expectsOutputToContain('Opened 0 scheduled raises; 1 still waiting')->assertSuccessful();
    expect(BusinessCampaign::query()->count())->toBe(0)->and((array) ($this->check)())->toMatchArray(['position' => 1]);

    PlatformPauseFixture::resume($pause);
    schedulingCommand($this, 'raises:open-scheduled')->expectsOutputToContain('Opened 1 scheduled raises; 0 still waiting')->assertSuccessful();
    expect(BusinessCampaign::query()->count())->toBe(1);
});

it('keeps a raise the money does not cover yet, expects it next month when the budgets would, and keeps that money for it', function (): void {
    setOpenPercent(80);
    ($this->publish)();
    $units = (int) ($this->raise)()->units;
    // RWF 50,000 waiting (10 units) now; the RWF 5,000,000 budget lets it take 100 units of this business once it arrives.
    $limit = min(100, intdiv($units * 10, 100));
    ($this->automaticInvestor)('50000', 5000000);
    strongScheduledRaises();
    $percent = intdiv($limit * 100, $units);
    setOpenPercent($percent);
    expect($percent)->toBeGreaterThan(0)->and(intdiv($units * $percent + 99, 100))->toBeGreaterThan(10);

    $result = app(OpenScheduledRaises::class)->handle(now('Africa/Kigali')->toImmutable());

    expect($result)->toBe(['waiting' => 1, 'opened' => 0, 'refresh_requested' => 0])
        ->and((array) ($this->check)())->toMatchArray(['matched_units' => min(10, $limit), 'position' => 1,
            'expected_on' => now('Africa/Kigali')->addMonthNoOverflow()->startOfMonth()->toDateString()])
        ->and(BusinessCampaign::query()->count())->toBe(0);
});

it('counts nothing from an investor who excludes the raise\'s sector', function (): void {
    setOpenPercent(1);
    ($this->publish)();
    ($this->automaticInvestor)('1000000', 0, [($this->raise)()->industry]);

    expect(app(OpenScheduledRaises::class)->handle())->toBe(['waiting' => 1, 'opened' => 0, 'refresh_requested' => 0])
        ->and((int) ($this->check)()->matched_units)->toBe(0)
        ->and(fn () => DB::table('scheduled_raises')->update(['units' => 1]))->toThrow(Exception::class);
});

it('opens every waiting raise once the switch goes back to 0%', function (): void {
    setOpenPercent(80);
    ($this->publish)();
    setOpenPercent(0);

    expect(app(OpenScheduledRaises::class)->handle())->toBe(['waiting' => 0, 'opened' => 1, 'refresh_requested' => 0])
        ->and(BusinessCampaign::query()->count())->toBe(1);
});

it('asks the Business once for its latest statements after 14 days waiting', function (): void {
    setOpenPercent(80);
    ($this->publish)();
    $this->travel(OpenScheduledRaises::REFRESH_AFTER_DAYS)->days();

    schedulingCommand($this, 'raises:open-scheduled')->expectsOutputToContain('Opened 0 scheduled raises; 1 still waiting; asked 1 for fresh statements.')->assertSuccessful();
    schedulingCommand($this, 'raises:open-scheduled')->expectsOutputToContain('asked 0 for fresh statements.')->assertSuccessful();

    $notice = PartyNotice::query()->where('kind', 'business.raise_refresh_due')->sole();
    expect($notice->facts['application_id'])->toBe($this->fixture['application']->id)
        ->and(app(ScheduledRaises::class)->requestRefresh(($this->raise)()->id))->toBeFalse()
        ->and(($this->check)()->refresh_requested_at)->not->toBeNull();
    $this->actingAs($this->owner)->get($this->page)->assertInertia(fn (Assert $page): Assert => $page->where('scheduled.refresh_requested', true));
    $this->actingAs($this->owner)->getJson(route('business.notices.index', $this->business))->assertOk()
        ->assertJsonPath('data.notices.0.kind', 'business.raise_refresh_due')
        ->assertJsonPath('data.notices.0.link', ['url' => $this->page, 'method' => 'get']);
});

it('asks for the refresh before any check was recorded', function (): void {
    setOpenPercent(80);
    ($this->publish)();

    expect(app(ScheduledRaises::class)->requestRefresh(($this->raise)()->id))->toBeTrue()
        ->and((array) ($this->check)())->toMatchArray(['matched_units' => 0, 'position' => 1]);
});

it('keeps a raise waiting, with what blocks it, when its release checks no longer pass', function (): void {
    setOpenPercent(80);
    ($this->publish)();
    $id = ($this->raise)()->id;
    app(ScheduledRaises::class)->check($id, 0, 1, null);
    app()->instance(AcceptedApplicationStore::class, Mockery::mock(AcceptedApplicationStore::class, function ($accepted): void {
        $accepted->shouldReceive('withReleaseInput')->andReturnUsing(fn () => throw new CommandRejection('REPORT_NOT_CURRENT'),
            fn () => throw new IdentityViolation('AUTHORITY_CHANGED'));
    }));

    expect(app(ScheduledRaises::class)->open($id))->toBeNull()
        ->and(($this->check)()->blocked_by)->toBe('REPORT_NOT_CURRENT')
        ->and(app(ScheduledRaises::class)->open($id))->toBeNull()
        ->and(($this->check)()->blocked_by)->toBe('AUTHORITY_CHANGED')
        ->and(DB::table('scheduled_raise_outcomes')->count())->toBe(0);
});

it('keeps a raise waiting for a new staff release once the terms staff released no longer match', function (): void {
    setOpenPercent(80);
    ($this->publish)();
    $id = ($this->raise)()->id;
    app(ScheduledRaises::class)->check($id, 0, 1, null);
    $real = app(AcceptedApplicationStore::class);
    app()->instance(AcceptedApplicationStore::class, Mockery::mock(AcceptedApplicationStore::class, function ($accepted) use ($real): void {
        $accepted->shouldReceive('withReleaseInput')->andReturnUsing(fn (string $business, string $application, Closure $operation): mixed => $real->withReleaseInput($business, $application,
            fn (array $input): mixed => $operation([...$input, 'principal' => ['currency' => 'RWF', 'amount' => '1']])));
    }));

    expect(app(ScheduledRaises::class)->open($id))->toBeNull()
        ->and(($this->check)()->blocked_by)->toBe('STAFF_RELEASE_REQUIRED')
        ->and(DB::table('scheduled_raise_outcomes')->count())->toBe(0);
});

it('keeps scheduling off in production while automatic investing is off there', function (): void {
    setOpenPercent(80);
    app()->detectEnvironment(fn (): string => 'production');

    try {
        expect(app(ScheduledRaises::class)->openPercent())->toBe(0);
        config(['app.automatic_investing_in_production' => true]);
        expect(app(ScheduledRaises::class)->openPercent())->toBe(80);
    } finally {
        app()->detectEnvironment(fn (): string => 'testing');
    }
});

it('sets nothing aside for an open raise while no money is waiting, and the waiting raise keeps waiting', function (): void {
    // The retained audit fixture uses one synthetic credential across its test users.
    Cache::forget('fortify.2fa_codes.'.md5((new Google2FA)->getCurrentOtp('JBSWY3DPEHPK3PXP')));
    PrimaryReservationFixture::campaign();
    strongOpenRaises(new class
    {
        public ?string $campaign = null;
    });
    setOpenPercent(80);
    ($this->publish)();
    strongScheduledRaises();

    expect(app(OpenScheduledRaises::class)->handle())->toBe(['waiting' => 1, 'opened' => 0, 'refresh_requested' => 0])
        ->and((int) ($this->check)()->matched_units)->toBe(0);
});

it('opens a waiting raise only on money no open raise is in line for, so opening and the engine never count the same money', function (): void {
    // The retained audit fixture uses one synthetic credential across its test users.
    Cache::forget('fortify.2fa_codes.'.md5((new Google2FA)->getCurrentOtp('JBSWY3DPEHPK3PXP')));
    $older = PrimaryReservationFixture::campaign();
    $closed = new class
    {
        public ?string $campaign = null;
    };
    strongOpenRaises($closed);
    setOpenPercent(80);
    ($this->publish)();
    strongScheduledRaises();
    $units = (int) ($this->raise)()->units;
    // Each investor has exactly 1% of the raise waiting, and a RWF 5,000,000 budget (100 units per business) leaves that whole amount placeable.
    $place = intdiv($units + 99, 100);
    expect($place)->toBeLessThanOrEqual(min(100, intdiv($units * 10, 100)));
    setOpenPercent(1);
    $cash = (string) ($place * 5000);
    $first = ($this->automaticInvestor)($cash, 5000000);

    // The older open raise is in line for the first investor's money: none of it counts here.
    expect(app(OpenScheduledRaises::class)->handle())->toBe(['waiting' => 1, 'opened' => 0, 'refresh_requested' => 0])
        ->and((int) ($this->check)()->matched_units)->toBe(0);
    // The engine then places that money into the open raise, as the scheduler foresaw.
    expect(app(RunAutomaticInvesting::class)->handle())->toMatchArray(['commitments' => 1, 'units' => $place])
        ->and(DB::table('automatic_commitments')->sole()->business_campaign_id)->toBe($older->id);

    // New money goes first to the open raise that still has room, so the waiting raise still waits.
    $second = ($this->automaticInvestor)($cash, 5000000);
    expect(app(OpenScheduledRaises::class)->handle()['opened'])->toBe(0)
        ->and((int) ($this->check)()->matched_units)->toBe(0);

    // Once no open raise is in line for it, the same money opens the waiting raise, and the engine fills it.
    $closed->campaign = $older->id;
    expect(app(OpenScheduledRaises::class)->handle()['opened'])->toBe(1)
        ->and((int) ($this->check)()->matched_units)->toBe($place);
    $campaign = BusinessCampaign::query()->whereKeyNot($older->id)->sole();
    app(RunAutomaticInvesting::class)->handle();
    $placed = DB::table('automatic_commitments')->where('business_campaign_id', $campaign->id)->get();
    expect($placed->pluck('party_id')->all())->toBe([(string) $second['party']->id])
        ->and($placed->sum('units'))->toBe($place)
        ->and(DB::table('automatic_commitments')->where('party_id', (string) $first['party']->id)->count())->toBe(1);
});
