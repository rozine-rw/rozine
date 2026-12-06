<?php

declare(strict_types=1);

use App\Application\Business\Contracts\RepeatRaiseHistory;
use App\Application\Operations\Contracts\ReconciliationStore;
use App\Application\Operations\Contracts\SandboxMeasureStore;
use App\Application\Operations\Contracts\StaffServicingStore;
use App\Application\Operations\MeasureSandbox;
use App\Domain\Operations\SandboxMeasures;
use App\Infrastructure\Secondary\EloquentSecondaryMarket;
use App\Models\Complaint;
use App\Models\PrimaryHolding;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\InvestorWalletFixture;
use Tests\Support\PrimaryHoldingFixture;
use Tests\Support\PrimaryIssuanceFixture;
use Tests\Support\StaffFixture;

use function Pest\Laravel\actingAs;

/*
 * BRS v4.1 ADM-R12: every measure promised to the CMA is tracked live, with the application's own
 * targets, a status colour and a 12-week trend, on one screen the CMA supervisor seat reads.
 */

/** @param  list<string>  $roles */
function sandboxStaff(array $roles = ['superadmin']): User
{
    $staff = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($staff, $roles, 'Sandbox measures.');

    return $staff;
}

it('works out the measures every day into this week and shows them with targets and trend', function (): void {
    $this->withoutVite();
    Carbon::setTestNow(CarbonImmutable::parse('2026-10-10 10:00:00', 'Africa/Kigali'));
    PrimaryIssuanceFixture::close('2026-10-09T22:30:00+00:00', units: ['1000', '80', '1080'], buyers: ['solo', 'solo', 'other']);
    $firsts = DB::table('primary_commitments as commitments')->join('primary_reservations as reservations', 'reservations.id', '=', 'commitments.primary_reservation_id')
        ->orderBy('reservations.party_id')->orderBy('commitments.confirmed_at')->orderBy('commitments.id')
        ->get(['reservations.party_id', 'reservations.principal'])->unique('party_id')->pluck('principal')->map(fn (mixed $principal): int => (int) $principal);
    $small = round(100 * $firsts->filter(fn (int $principal): bool => $principal <= 50000)->count() / $firsts->count(), 2);
    DB::table('sandbox_measure_weeks')->insert(['week_start' => '2026-09-28', 'measure' => 'small_first_investment', 'value' => 40, 'measured_at' => now('UTC')]);

    expect(Artisan::call('sandbox:measures'))->toBe(0)
        ->and(Artisan::call('sandbox:measures'))->toBe(0);

    expect(DB::table('sandbox_measure_weeks')->where('week_start', '2026-10-05')->count())->toBe(count(SandboxMeasures::CATALOGUE))
        ->and((float) DB::table('sandbox_measure_weeks')->where('week_start', '2026-10-05')->where('measure', 'small_first_investment')->value('value'))->toBe($small)
        ->and(DB::table('sandbox_measure_weeks')->where('week_start', '2026-10-05')->where('measure', 'return_vs_table')->value('value'))->toBeNull()
        ->and(DB::table('sandbox_measure_weeks')->where('week_start', '2026-10-05')->where('measure', 'reconciliation_variance')->value('value'))->toBeNull();

    $props = null;
    actingAs(sandboxStaff(['supervisor']))->get(route('staff.sandbox-measures.index'))->assertOk()->assertInertia(function (Assert $page) use (&$props): void {
        $page->component('admin/sandbox-measures');
        $props = $page->toArray()['props'];
    });
    $measures = $props['measures'];

    expect($props['contract_version'])->toBe('staff-sandbox-measures-v1')
        ->and($props['measured_at'])->toBe('2026-10-05')
        ->and($props['measures'])->toHaveCount(16)
        ->and(array_column($measures, 'key'))->toBe(array_keys(SandboxMeasures::CATALOGUE))
        ->and($measures[2]['value'])->toEqual($small)
        ->and($measures[2]['status'])->toBe($small >= 50 ? 'green' : 'red')
        ->and($measures[2]['trend'])->toEqual([['week_start' => '2026-09-28', 'value' => 40], ['week_start' => '2026-10-05', 'value' => $small]])
        ->and($measures[14])->toMatchArray(['value' => null, 'status' => 'none', 'not_measured' => 'no_reconciled_day', 'window' => 'days_30'])
        ->and($measures[2]['window'])->toBe('all_time')
        ->and($measures[6])->toMatchArray(['value' => null, 'status' => 'none', 'not_measured' => 'no_completed_payouts'])
        ->and($measures[15]['target'])->toEqual(90)
        ->and(json_encode($props['nav']))->toContain('sandbox_measures');
});

it('counts businesses repaying on time that raise again, and reads PAR30 from servicing', function (): void {
    Carbon::setTestNow(CarbonImmutable::parse('2026-12-05 08:00:00', 'UTC'));
    $store = new class implements SandboxMeasureStore
    {
        /** @var array<string, array<string, float|null>> */
        public array $saved = [];

        public function figures(string $now): array
        {
            return ['listing_to_disbursement' => 30.5, 'return_vs_table' => 0.4];
        }

        public function raiseListings(): array
        {
            return [
                'on-time-again' => ['n1' => '2026-01-01T08:00:00+00:00', 'n2' => '2026-11-20T08:00:00+00:00'],
                'on-time-final-month' => ['n3' => '2026-07-01T08:00:00+00:00'],
                'late' => ['n4' => '2026-01-01T08:00:00+00:00', 'n5' => '2026-10-01T08:00:00+00:00'],
                'still-repaying' => ['n6' => '2026-10-01T08:00:00+00:00'],
                'no-schedule-yet' => ['n7' => '2026-11-30T08:00:00+00:00'],
            ];
        }

        public function save(string $weekStart, array $values, string $measuredAt): void
        {
            $this->saved = [$weekStart => $values];
        }

        public function weeks(string $since): array
        {
            return [];
        }
    };
    app()->instance(SandboxMeasureStore::class, $store);
    app()->instance(RepeatRaiseHistory::class, new class implements RepeatRaiseHistory
    {
        public function forBusiness(string $businessId): array
        {
            $notes = [
                'on-time-again' => [['campaign_id' => 'n1', 'due_dates' => ['2026-03-01', '2026-04-01'], 'paid_on' => [1 => '2026-02-28', 2 => '2026-04-01']]],
                // Final instalment due 20 Dec: in its final month with nothing late, not raised again yet.
                'on-time-final-month' => [['campaign_id' => 'n3', 'due_dates' => ['2026-11-20', '2026-12-20'], 'paid_on' => [1 => '2026-11-19']]],
                'late' => [['campaign_id' => 'n4', 'due_dates' => ['2026-03-01'], 'paid_on' => [1 => '2026-03-04']]],
                'still-repaying' => [['campaign_id' => 'n6', 'due_dates' => ['2026-11-01', '2027-03-01'], 'paid_on' => [1 => '2026-11-01']]],
                // Funded but no repayment schedule yet: it cannot have been repaid on time.
                'no-schedule-yet' => [['campaign_id' => 'n7', 'due_dates' => [], 'paid_on' => []]],
            ];

            return ['notes' => $notes[$businessId], 'failed_raises' => []];
        }
    });
    app()->instance(StaffServicingStore::class, new class implements StaffServicingStore
    {
        public function read(): array
        {
            return ['par30' => ['percent' => '6.25']];
        }
    });

    $values = app(MeasureSandbox::class)->handle();

    expect($values['repeat_after_on_time'])->toBe(50.0)
        ->and($values['par30'])->toBe(6.25)
        ->and($values['listing_to_disbursement'])->toBe(30.5)
        ->and($values['return_vs_table'])->toBeNull()
        ->and($values)->toHaveCount(16)
        ->and(array_keys($store->saved))->toBe(['2026-11-30']);
});

it('keeps the sandbox measures to staff who may view the market', function (): void {
    actingAs(User::factory()->withTwoFactor()->create())->get(route('staff.sandbox-measures.index'))->assertForbidden();
});

it('measures how long Strong and Stable resale listings took to sell within the window', function (): void {
    Carbon::setTestNow(CarbonImmutable::parse('2026-10-10 10:00:00', 'Africa/Kigali'));
    PrimaryIssuanceFixture::close('2026-10-09T22:30:00+00:00');
    $holding = PrimaryHolding::query()->orderBy('id')->firstOrFail();
    $seller = User::query()->where('party_id', $holding->party_id)->sole();
    $buyer = InvestorWalletFixture::funded('1000000');
    $market = app(EloquentSecondaryMarket::class);
    $listing = $market->list($seller->id, 1, $holding->id, '4', '2700', (string) Str::uuid())['data']['listing'];
    PrimaryHoldingFixture::flushDeferredChecks();
    Carbon::setTestNow(now()->addHours(3));
    $reservation = $market->reserve($buyer['user']->id, 1, $listing['listing_id'], '4', (string) Str::uuid())['data']['reservation'];
    PrimaryHoldingFixture::flushDeferredChecks();
    $market->settle($buyer['user']->id, 1, $listing['listing_id'], $reservation['reservation_id'], (string) Str::uuid());
    PrimaryHoldingFixture::flushDeferredChecks();
    $store = app(SandboxMeasureStore::class);

    // The fixture's note is priced Strong; the listing sold three hours after it was listed.
    expect(DB::table('secondary_listings')->where('state', 'sold')->count())->toBe(1)
        ->and($store->figures(now('UTC')->toIso8601String())['resale_fill'])->toBe(3.0)
        ->and($store->figures(now('UTC')->addDays(90)->toIso8601String())['resale_fill'])->toBeNull();
});

/**
 * QA #1011: reads the measures page as a superadmin and returns them keyed by measure.
 *
 * @return array<string, array<string, mixed>>
 */
function sandboxMeasuresByKey(): array
{
    $props = [];
    actingAs(sandboxStaff())->get(route('staff.sandbox-measures.index'))->assertOk()->assertInertia(function (Assert $page) use (&$props): void {
        $props = $page->toArray()['props'];
    });

    /** @var list<array<string, mixed>> $measures */
    $measures = $props['measures'];

    return array_column($measures, null, 'key');
}

it('counts a complaint resolved inside 48 hours at once, a late one once its 48 hours run out, and reconciliation only once a day can be reconciled', function (): void {
    $this->withoutVite();
    Carbon::setTestNow(CarbonImmutable::parse('2026-12-04 08:26:00', 'Africa/Kigali'));
    $investor = InvestorWalletFixture::investor();
    $compliance = sandboxStaff(['compliance']);
    $open = function () use ($investor): Complaint {
        actingAs($investor['user'])->post(route('investor.complaints.store'), ['request_id' => (string) Str::uuid(), 'body' => 'Charged twice.'])
            ->assertSessionHasNoErrors();

        return Complaint::query()->latest('created_at')->latest('id')->firstOrFail();
    };
    $resolved = $open();
    Carbon::setTestNow(CarbonImmutable::parse('2026-12-04 08:32:00', 'Africa/Kigali'));
    actingAs($compliance)->post(route('staff.complaints.answer', ['complaint' => $resolved->id]), ['request_id' => (string) Str::uuid(),
        'body' => 'Refunded.', 'resolves' => true])->assertSessionHasNoErrors();
    $open();

    // Two days on, at the 06:00 run: the resolved one counts, the open one has 26 more minutes to go.
    Carbon::setTestNow(CarbonImmutable::parse('2026-12-06 06:00:00', 'Africa/Kigali'));
    expect(Artisan::call('sandbox:measures'))->toBe(0);
    $measures = sandboxMeasuresByKey();
    expect($measures['complaints_48h'])->toMatchArray(['value' => 100, 'status' => 'green', 'not_measured' => null, 'window' => 'weeks_12'])
        ->and($measures['reconciliation_variance'])->toMatchArray(['value' => null, 'not_measured' => 'no_reconciled_day'])
        ->and($measures['automatic_kept_on'])->toMatchArray(['value' => null, 'not_measured' => 'no_investor_3_months'])
        ->and($measures['retail_concentration'])->toMatchArray(['value' => null, 'not_measured' => 'no_investor_6_months'])
        ->and($measures['resale_fill'])->toMatchArray(['value' => null, 'not_measured' => 'no_resale']);

    // Once the open one's 48 hours run out it counts against the measure; the accounts now report.
    app()->instance(ReconciliationStore::class, new class implements ReconciliationStore
    {
        public function accounts(DateTimeInterface $asOf): array
        {
            return [['id' => 'deposits', 'ledger' => '10', 'statement' => '10'], ['id' => 'withdrawals', 'ledger' => '0', 'statement' => '0']];
        }

        public function breaks(DateTimeInterface $asOf): array
        {
            return [];
        }
    });
    Carbon::setTestNow(CarbonImmutable::parse('2026-12-06 09:00:00', 'Africa/Kigali'));
    expect(Artisan::call('sandbox:measures'))->toBe(0);
    $measures = sandboxMeasuresByKey();
    expect($measures['complaints_48h'])->toMatchArray(['value' => 50, 'status' => 'red'])
        ->and($measures['reconciliation_variance'])->toMatchArray(['value' => 0, 'status' => 'green', 'not_measured' => null]);
});

it('colours a measure against its own comparison, and gives a reason only when there is no value', function (): void {
    expect(SandboxMeasures::status('par30', 4.99))->toBe('green')
        ->and(SandboxMeasures::status('par30', 5.0))->toBe('red')
        ->and(SandboxMeasures::gap('par30', null))->toBe('no_loan_book')
        ->and(SandboxMeasures::gap('par30', 0.0))->toBeNull()
        ->and(SandboxMeasures::gap('return_vs_table', 1.0))->toBe('no_completed_payouts');
});
