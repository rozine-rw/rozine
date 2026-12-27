<?php

declare(strict_types=1);

use App\Application\Business\Contracts\BusinessExposureStore;
use App\Application\Business\Contracts\CampaignTitles;
use App\Application\Business\Contracts\PrimaryCampaignSource;
use App\Application\Business\Contracts\RepeatRaiseHistory;
use App\Application\Business\Contracts\ServicingPayouts;
use App\Application\Business\Contracts\ServicingRecord;
use App\Application\Business\Contracts\ServicingStatements;
use App\Application\Disbursement\Contracts\FundedCampaigns;
use App\Application\Disbursement\Contracts\PayoutDestinations;
use App\Application\Disbursement\Contracts\PayoutProvider;
use App\Application\Disbursement\Contracts\SimulatedRaiseFunding;
use App\Application\Disbursement\FailedClosing;
use App\Application\Disbursement\FundedCampaignRef;
use App\Application\Disbursement\SyntheticDisbursementGuard;
use App\Application\Environment\EnvironmentIsolation;
use App\Application\Environment\UatMoneySimulation;
use App\Application\Identity\Contracts\InvestorDirectoryStore;
use App\Application\Operations\BrowseLedger;
use App\Application\Operations\Contracts\LedgerJournal;
use App\Application\Primary\Contracts\CampaignFundingEvidence;
use App\Application\Primary\Contracts\HeldNoteCapital;
use App\Application\Primary\Contracts\PrimaryFunding;
use App\Application\Primary\Contracts\RetainedNoteSchedules;
use App\Application\Primary\RetainedNoteInstalment;
use App\Application\Primary\RetainedNoteSchedule;
use App\Application\Secondary\Contracts\NoteUnitHolders;
use App\Application\Secondary\Contracts\SecondaryMarket;
use App\Application\Secondary\Contracts\SecondaryNotes;
use App\Application\Wallet\ApplyBusinessProviderOutcome;
use App\Application\Wallet\Contracts\SyntheticEventSigner;
use App\Application\Wallet\Contracts\WalletStore;
use App\Application\Wallet\RecordBusinessDeposit;
use App\Domain\Operations\CommandRejection;
use App\Domain\Wallet\WalletMoney;
use App\Domain\Wallet\WalletViolation;
use App\Infrastructure\Business\SimulatedCommittedRaiseFunding;
use App\Infrastructure\Disbursement\SimulatedFundedCampaigns;
use App\Infrastructure\Disbursement\SyntheticDisbursementSources;
use App\Infrastructure\Disbursement\SyntheticPayoutProvider;
use App\Infrastructure\Disbursement\UnavailableFundedCampaigns;
use App\Infrastructure\Disbursement\UnavailablePayoutProvider;
use App\Infrastructure\Secondary\EloquentSecondaryMarket;
use App\Infrastructure\Secondary\SimulatedSecondaryMarket;
use App\Infrastructure\Secondary\UnavailableSecondaryMarket;
use App\Infrastructure\Wallet\SimulatedNoteServicing;
use App\Infrastructure\Wallet\SimulatedServicingPayouts;
use App\Infrastructure\Wallet\SimulatedServicingRecord;
use App\Models\BusinessCampaign;
use App\Models\BusinessDepositIntent;
use App\Models\BusinessFundingMethod;
use App\Models\BusinessMandate;
use App\Models\Disbursement;
use App\Models\DisbursementClosing;
use App\Models\DisbursementIntent;
use App\Models\DisbursementProviderEvent;
use App\Models\SecondaryTransfer;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\QueryException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Testing\Fluent\AssertableJson;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\InvestorWalletFixture;
use Tests\Support\PrimaryHoldingFixture;
use Tests\Support\StaffFixture;
use Tests\TestCase;

/*
 * Staging's simulated money after funding (Erastus, 14 Nov 2026): on UAT with live money off, a raise
 * that reaches 100% issues its notes and pays the Business's own linked account, and resale opens.
 * Nothing of it reaches demo or production.
 */

/** UAT with the simulation on, naming these synthetic test Businesses. */
function asUatProfile(string ...$businesses): void
{
    $isolation = Mockery::mock(EnvironmentIsolation::class.'[profile]', [app(), app('config')]);
    $isolation->allows(['profile' => 'uat']);
    app()->instance(EnvironmentIsolation::class, $isolation);
    config(['app.uat_money_simulation' => true, 'app.uat_money_simulation_businesses' => $businesses]);
}

it('stays off on UAT until staging opts in', function (): void {
    expect(config('app.uat_money_simulation'))->toBeFalse();
    app()->instance(EnvironmentIsolation::class, Mockery::mock(EnvironmentIsolation::class, ['profile' => 'uat']));

    expect(app(UatMoneySimulation::class)->active())->toBeFalse();
});

it('is active only on UAT with live money off and its switch on', function (string $profile, bool $liveMoney, bool $switch, bool $active): void {
    app()->instance(EnvironmentIsolation::class, Mockery::mock(EnvironmentIsolation::class, ['profile' => $profile]));
    config(['isolation.live_money_enabled' => $liveMoney, 'app.uat_money_simulation' => $switch]);

    expect(app(UatMoneySimulation::class)->active())->toBe($active)
        ->and(app(SyntheticDisbursementGuard::class)->simulating())->toBe($active);
})->with([['uat', false, true, true], ['uat', true, true, false], ['uat', false, false, false], ['testing', false, true, false],
    ['local', false, true, false], ['demo', false, true, false], ['production', false, true, false]]);

it('binds the funding source, payout provider and resale to the simulation on UAT only', function (string $profile, bool $switch, string $funding, string $provider, string $market): void {
    app()->instance(EnvironmentIsolation::class, Mockery::mock(EnvironmentIsolation::class, ['profile' => $profile]));
    config(['app.uat_money_simulation' => $switch, 'app.secondary_trading' => false]);

    expect(get_class(app()->make(FundedCampaigns::class)))->toBe($funding)
        ->and(get_class(app()->make(PayoutProvider::class)))->toBe($provider)
        ->and(get_class(app()->make(SecondaryMarket::class)))->toBe($market);
})->with([
    ['uat', true, SimulatedFundedCampaigns::class, SyntheticPayoutProvider::class, SimulatedSecondaryMarket::class],
    ['uat', false, UnavailableFundedCampaigns::class, UnavailablePayoutProvider::class, UnavailableSecondaryMarket::class],
    ['testing', true, SyntheticDisbursementSources::class, SyntheticPayoutProvider::class, UnavailableSecondaryMarket::class],
    ['demo', true, UnavailableFundedCampaigns::class, UnavailablePayoutProvider::class, UnavailableSecondaryMarket::class],
    ['production', true, UnavailableFundedCampaigns::class, UnavailablePayoutProvider::class, UnavailableSecondaryMarket::class],
]);

it('refuses the simulated funding source and the provider scripts outside the simulation', function (): void {
    config(['app.uat_money_simulation' => true]);
    expect(fn () => (new SimulatedFundedCampaigns(app(SyntheticDisbursementSources::class), app(UatMoneySimulation::class)))->funded(null, 5))->toThrow(LogicException::class, 'UAT_SIMULATION_ONLY');

    asUatProfile();
    expect(fn () => app(SyntheticPayoutProvider::class)->scriptSend('nack'))->toThrow(LogicException::class, 'DISBURSEMENT_SYNTHETIC_ONLY');

    config(['app.uat_money_simulation' => false]);
    expect(fn () => app(SyntheticDisbursementGuard::class)->assertProviderAllowed())
        ->toThrow(LogicException::class, 'the synthetic payout provider runs only on local, testing or the UAT money simulation');
});

it('hands a failed closing to the retained funding source unchanged', function (): void {
    $funded = app(SyntheticDisbursementSources::class)->fund();
    asUatProfile();
    $retained = $this->createMock(FundedCampaigns::class);
    $closing = new FailedClosing('closing', 'disbursement', 'auto_recheck', ['dscr']);
    $retained->expects($this->once())->method('failClose')->with($funded, $closing);

    (new SimulatedFundedCampaigns($retained, app(UatMoneySimulation::class)))->failClose($funded, $closing);
});

it('pays a fully funded raise on UAT to the Business\'s linked account, issues its notes and keeps the scheduler idempotent', function (): void {
    ['campaign' => $publication] = PrimaryHoldingFixture::committed(units: ['1080', '1080'], requoted: [0]);
    $businessId = (string) BusinessCampaign::query()->whereKey($publication->id)->value('business_id');
    asUatProfile(strtoupper($businessId));

    // No linked account yet: the disbursement opens and waits for a destination; nothing is sent.
    expect(Artisan::call('disbursements:reconcile'))->toBe(0);
    $disbursement = Disbursement::query()->where('business_campaign_id', $publication->id)->sole();
    expect(DisbursementIntent::query()->where('disbursement_id', $disbursement->id)->exists())->toBeFalse();

    BusinessFundingMethod::factory()->create(['business_id' => $businessId, 'kind' => 'bank', 'label' => 'Bank of Kigali',
        'masked' => 'Account ····6789', 'reference' => 'bk:000123456789', 'verified_at' => now('UTC')->subMinute()]);
    expect(Artisan::call('disbursements:reconcile'))->toBe(0);
    $intent = DisbursementIntent::query()->where('disbursement_id', $disbursement->id)->sole();
    expect($intent->environment)->toBe('uat')
        ->and($intent->destination_sha256)->toBe(app(PayoutDestinations::class)->verified($businessId, 'uat')?->digest());

    // The next run reads the provider's answer and issues the notes.
    expect(Artisan::call('disbursements:reconcile'))->toBe(0);
    $closing = DisbursementClosing::query()->where('intent_id', $intent->id)->sole();
    $event = DisbursementProviderEvent::query()->where('intent_id', $intent->id)->where('state', 'succeeded')->sole();
    expect($closing->kind)->toBe('issued')
        ->and($closing->effective_at?->toISOString())->toBe($event->observed_at->toISOString())
        ->and($closing->effective_at?->greaterThanOrEqualTo($disbursement->funded_at))->toBeTrue()
        ->and(DB::table('primary_holdings')->where('business_campaign_id', $publication->id)->count())->toBe(2)
        ->and(app(RetainedNoteSchedules::class)->find($publication->id)?->campaignId)->toBe($publication->id);

    expect(Artisan::call('disbursements:reconcile'))->toBe(0)
        ->and(DisbursementClosing::query()->count())->toBe(1)->and(DB::table('primary_holdings')->count())->toBe(2);
});

it('fails a UAT disbursement on purpose under the test payment provider, closing the raise and issuing no notes (BRS v4.2 OD-34)', function (): void {
    ['campaign' => $publication] = PrimaryHoldingFixture::committed(units: ['1080', '1080'], requoted: [0]);
    $businessId = (string) BusinessCampaign::query()->whereKey($publication->id)->value('business_id');
    asUatProfile(strtoupper($businessId));
    config(['app.payment_provider' => 'test', 'app.payment_test_failures' => ['movements' => ['disbursement'], 'amounts_ending_in' => ['*']]]);
    BusinessFundingMethod::factory()->create(['business_id' => $businessId, 'kind' => 'bank', 'label' => 'Bank of Kigali',
        'masked' => 'Account ····6789', 'reference' => 'bk:000123456789', 'verified_at' => now('UTC')->subMinute()]);

    foreach (range(1, 3) as $run) {
        expect(Artisan::call('disbursements:reconcile'))->toBe(0);
    }
    $intent = DisbursementIntent::query()->sole();
    expect(DisbursementClosing::query()->where('intent_id', $intent->id)->sole()->kind)->toBe('failed_closing')
        ->and(DB::table('primary_holdings')->where('business_campaign_id', $publication->id)->count())->toBe(0);

    // The holder register lists each Investor's refund and no holder, since nothing was issued (CMA sandbox point 15).
    app()->forgetInstance(EnvironmentIsolation::class);
    config(['app.uat_money_simulation' => false]);
    $analyst = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($analyst, ['analyst'], 'Holder register review.');
    $register = holderRegister($this, $analyst, $publication->id);
    expect(array_unique(array_column($register, 'event')))->toBe(['refunded'])
        ->and($register)->toHaveCount(DB::table('ledger_entries')->where('kind', 'primary_refund')->count())
        ->and(array_column($register, 'amount_rwf'))->each->toMatch('/^[1-9]\d*$/');
});

/**
 * A raise funded, its Business wallet funded and its notes issued on UAT under the simulation.
 *
 * @return array{campaign: string, business: string, payer: User}
 */
function simulatedIssuedNote(string $deposit = '5000000'): array
{
    ['campaign' => $publication] = PrimaryHoldingFixture::committed(units: ['1080', '1080'], requoted: [0]);
    $businessId = (string) BusinessCampaign::query()->whereKey($publication->id)->value('business_id');
    $party = (string) BusinessMandate::query()->where('business_id', $businessId)->orderByDesc('version')->firstOrFail()->terms['people'][0]['party_id'];
    $payer = User::query()->where('party_id', $party)->sole();
    $method = BusinessFundingMethod::factory()->create(['business_id' => $businessId, 'kind' => 'bank', 'label' => 'Bank of Kigali',
        'masked' => 'Account ····6789', 'reference' => 'bk:000123456789', 'verified_at' => now('UTC')->subMinute()]);
    $result = app(RecordBusinessDeposit::class)->handle($payer->id, 1, $businessId, (string) Str::uuid(), ['currency' => 'RWF', 'amount' => $deposit], $method->id);
    $intent = BusinessDepositIntent::query()->whereKey((string) $result['data']['intent_id'])->sole();
    app(ApplyBusinessProviderOutcome::class)->handle(app(SyntheticEventSigner::class)->sign(['provider' => 'synthetic',
        'event_id' => 'synthetic-event-'.Str::lower(Str::random(12)), 'reference' => $intent->provider_reference, 'state' => 'succeeded',
        'amount' => $deposit, 'currency' => 'RWF', 'environment' => 'testing', 'observed_at' => now('UTC')->startOfSecond()->format(DATE_ATOM)]));
    asUatProfile($businessId);
    Artisan::call('disbursements:reconcile');
    Artisan::call('disbursements:reconcile');
    expect(app(RetainedNoteSchedules::class)->find($publication->id))->not->toBeNull();

    return ['campaign' => $publication->id, 'business' => $businessId, 'payer' => $payer];
}

/**
 * A note's holder register as staff download it, one keyed row per CSV line.
 *
 * @return list<array<string, string>>
 */
function holderRegister(TestCase $test, User $staff, string $noteId): array
{
    $response = $test->actingAs($staff)->get(route('staff.notes.index', ['register' => $noteId]))->assertOk()
        ->assertHeader('Content-Type', 'text/csv; charset=UTF-8');
    expect((string) $response->headers->get('Content-Disposition'))->toContain('rozine-holder-register-'.strtoupper($noteId));
    $lines = array_map(fn (string $line): array => str_getcsv($line, escape: ''), array_values(array_filter(explode("\n", (string) $response->streamedContent()))));
    $columns = array_shift($lines);
    expect($columns)->toBe(['at', 'event', 'holder', 'party_id', 'units', 'principal_rwf', 'return_rwf', 'fee_rwf', 'amount_rwf', 'reference']);

    return array_map(fn (array $line): array => array_combine($columns, array_map('strval', $line)), $lines);
}

/** Reads every note as if priced under the v4.1 table, carrying `$perInstalment` francs of spread on each instalment. */
function withLegacySpread(string $perInstalment): void
{
    app()->instance(RetainedNoteSchedules::class, new readonly class(app(RetainedNoteSchedules::class), $perInstalment) implements RetainedNoteSchedules
    {
        public function __construct(private RetainedNoteSchedules $live, private string $spread) {}

        public function find(string $campaignId): ?RetainedNoteSchedule
        {
            $schedule = $this->live->find($campaignId);

            return $schedule === null ? null : new RetainedNoteSchedule($schedule->campaignId, $schedule->businessId, $schedule->fundingId,
                $schedule->closing, $schedule->issuedAt, $schedule->principal, $schedule->contractualReturn, $schedule->gross, $schedule->holdings,
                array_map(fn (RetainedNoteInstalment $row): RetainedNoteInstalment => new RetainedNoteInstalment($row->index, $row->dueDate,
                    $row->principal, $row->contractualReturn, $row->gross, $this->spread), $schedule->instalments),
                (string) ((int) $this->spread * count($schedule->instalments)));
        }
    });
}

function investorAvailable(string $partyId): string
{
    return (string) DB::scalar("SELECT coalesce(sum(CASE WHEN line.direction = 'credit' THEN line.amount ELSE -line.amount END), 0)::text FROM ledger_lines line
        JOIN ledger_accounts account ON account.id = line.account_id JOIN investor_wallets wallet ON wallet.id = account.wallet_id
        WHERE account.kind = 'investor_available' AND wallet.party_id = ?", [$partyId]);
}

it('posts no spread when a note with none is repaid', function (): void {
    $note = simulatedIssuedNote();
    app()->instance(RetainedNoteSchedules::class, new readonly class(app(RetainedNoteSchedules::class)) implements RetainedNoteSchedules
    {
        public function __construct(private RetainedNoteSchedules $live) {}

        public function find(string $campaignId): ?RetainedNoteSchedule
        {
            $schedule = $this->live->find($campaignId);

            return $schedule === null ? null : new RetainedNoteSchedule($schedule->campaignId, $schedule->businessId, $schedule->fundingId,
                $schedule->closing, $schedule->issuedAt, $schedule->principal, $schedule->contractualReturn, $schedule->gross, $schedule->holdings,
                array_map(fn (RetainedNoteInstalment $row): RetainedNoteInstalment => new RetainedNoteInstalment($row->index, $row->dueDate,
                    $row->principal, $row->contractualReturn, $row->gross), $schedule->instalments));
        }
    });
    $first = app(RetainedNoteSchedules::class)->find($note['campaign'])->instalments[0];

    $this->actingAs($note['payer'])->postJson(route('business.repayments.pay', $note['business']),
        ['request_id' => (string) Str::uuid(), 'identity_context_revision' => 1, 'note_id' => $note['campaign'], 'option' => 'next_instalment',
            'expected_servicing_revision' => 1, 'quoted_total' => ['currency' => 'RWF', 'amount' => $first->gross]])
        ->assertOk()->assertJsonPath('code', 'REPAYMENT_RECEIVED');

    expect(DB::table('servicing_payouts')->count())->toBe(2)
        ->and(DB::table('servicing_spreads')->count())->toBe(0)
        ->and(DB::table('ledger_entries')->where('kind', 'servicing_spread')->count())->toBe(0);
});

it('adds Rozine\'s repayment fee to what the Business pays, keeps it on the repayment and pays the holders only their instalments', function (): void {
    $note = simulatedIssuedNote();
    DB::table('policy_settings')->upsert([['key' => 'repayment_fee', 'value' => 100, 'revision' => 2, 'updated_at' => now()]], ['key'], ['value', 'revision']);
    $first = app(RetainedNoteSchedules::class)->find($note['campaign'])->instalments[0];
    $fee = (string) intdiv((int) $first->businessGross * 100 + 5000, 10000);
    $total = (string) ((int) $first->businessGross + (int) $fee);

    // While Rozine's fees are off for the CMA sandbox, no repayment fee is charged.
    config(['app.cma_held_features_on' => false]);
    $this->actingAs($note['payer'])->get(route('business.repayments.show', $note['business']))
        ->assertInertia(fn (Assert $page): Assert => $page->where('pay.options.0.amounts.rozine_fee.amount', '0')
            ->where('pay.options.0.amounts.total.amount', $first->businessGross));
    config(['app.cma_held_features_on' => true]);

    $this->actingAs($note['payer'])->get(route('business.repayments.show', $note['business']))
        ->assertInertia(fn (Assert $page): Assert => $page->where('pay.options.0.amounts.rozine_fee.amount', $fee)
            ->where('pay.options.0.amounts.total.amount', $total));
    // A confirmation quoting the instalments alone is refused: the fee in force is part of the total.
    $this->actingAs($note['payer'])->postJson(route('business.repayments.pay', $note['business']),
        ['request_id' => (string) Str::uuid(), 'identity_context_revision' => 1, 'note_id' => $note['campaign'], 'option' => 'next_instalment',
            'expected_servicing_revision' => 1, 'quoted_total' => ['currency' => 'RWF', 'amount' => $first->businessGross]])
        ->assertStatus(409)->assertJsonPath('code', 'VERSION_CONFLICT');
    $this->actingAs($note['payer'])->postJson(route('business.repayments.pay', $note['business']),
        ['request_id' => (string) Str::uuid(), 'identity_context_revision' => 1, 'note_id' => $note['campaign'], 'option' => 'next_instalment',
            'expected_servicing_revision' => 1, 'quoted_total' => ['currency' => 'RWF', 'amount' => $total]])
        ->assertOk()->assertJsonPath('code', 'REPAYMENT_RECEIVED');

    $payouts = DB::table('servicing_payouts')->get();
    $revenue = DB::table('ledger_lines')->join('ledger_accounts', 'ledger_accounts.id', '=', 'ledger_lines.account_id')
        ->where('ledger_accounts.kind', 'repayment_fee_revenue')->sum('ledger_lines.amount');
    expect((string) DB::table('business_repayments')->value('rozine_fee'))->toBe($fee)
        ->and((string) $payouts->sum(fn (object $row): int => (int) $row->principal + (int) $row->contractual_return))->toBe($first->gross)
        ->and((string) $revenue)->toBe($fee);
    $this->actingAs($note['payer'])->get(route('business.repayments.show', $note['business']))
        ->assertInertia(fn (Assert $page): Assert => $page->where('recent.0.amount.amount', $total)->where('recent.0.applied.rozine_fee.amount', $fee)
            ->where('recent.0.applied.total.amount', $total)->where('recent.0.unapplied.amount', '0'));
    // The wallet's receipt of the repayment names the fee within its amount.
    $repayment = (string) DB::table('business_repayments')->value('id');
    $this->actingAs($note['payer'])->get(route('business.wallet.show', ['business' => $note['business'], 'receipt' => $repayment]))
        ->assertInertia(fn (Assert $page): Assert => $page->where('receipt.kind', 'repayment')->where('receipt.amount.amount', $total)
            ->where('receipt.rozine_fee.amount', $fee)->etc());

    // Finance keeps the rate the fee was charged at, on the instalments it was charged on, when the founders change it.
    DB::table('policy_settings')->where('key', 'repayment_fee')->update(['value' => 300]);
    $treasury = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($treasury, ['treasury'], 'Finance review.');
    $rate = ['unit' => 'percent', 'value' => '1%', 'listing_fee' => null, 'application_fee' => null];
    $ledger = app(BrowseLedger::class);
    expect($ledger->revenue($treasury->id)['charged']['repayment_fee'])->toBe([[...$rate, 'amount' => $fee, 'charged_on' => (string) ((int) $total - (int) $fee)]])
        ->and(collect($ledger->charges($treasury->id)['charges'])->firstWhere('stream', 'repayment_fee'))
        ->toMatchArray(['charged_on' => (string) ((int) $total - (int) $fee), 'rate' => $rate, 'fee' => $fee, 'partner_rate' => null]);
});

it('lets the Business repay its note on UAT at the full rate, pays each holder its share and posts the spread of a note priced under the v4.1 table', function (): void {
    $note = simulatedIssuedNote();
    // New notes carry no spread since 14 Dec 2026; one priced under the v4.1 table still does, on top of what its holders are owed.
    withLegacySpread('10000');
    $schedule = app(RetainedNoteSchedules::class)->find($note['campaign']);
    $first = $schedule->instalments[0];
    $holders = collect($schedule->holdings)->mapWithKeys(fn ($holding) => [$holding->partyId => investorAvailable($holding->partyId)])->all();

    $this->actingAs($note['payer'])->get(route('business.repayments.show', $note['business']))
        ->assertInertia(fn (Assert $page): Assert => $page->where('allowed_actions', ['repayment.pay'])
            ->where('note.id', strtolower($note['campaign']))->where('servicing.state', 'current')->where('servicing.revision', 1)
            ->where('servicing.progress.payments_made', 0)->where('servicing.progress.payments_total', count($schedule->instalments))
            ->where('pay.options.0.key', 'next_instalment')->where('pay.options.0.instalment_indexes', [1])
            ->where('pay.options.0.amounts.total.amount', $first->businessGross)->where('pay.funding.sufficient.next_instalment', true)
            ->where('schedule.0.status', 'upcoming')->where('actions.pay.method', 'post')->where('recent', []));

    $this->actingAs($note['payer'])->postJson(route('business.repayments.pay', $note['business']),
        ['request_id' => (string) Str::uuid(), 'identity_context_revision' => 1, 'note_id' => $note['campaign'], 'option' => 'next_instalment',
            'expected_servicing_revision' => 1, 'quoted_total' => ['currency' => 'RWF', 'amount' => $first->businessGross]])
        ->assertOk()->assertJsonPath('code', 'REPAYMENT_RECEIVED');

    $payouts = DB::table('servicing_payouts')->orderBy('id')->get();
    expect($payouts)->toHaveCount(2)
        ->and((string) $payouts->sum(fn (object $row): int => (int) $row->principal))->toBe($first->principal)
        ->and((string) $payouts->sum(fn (object $row): int => (int) $row->contractual_return))->toBe($first->contractualReturn);
    // Once paid out, each holder's held capital is complete again and reduced by the principal its lot was paid,
    // so the cart can price its fee band (QA #831).
    foreach ($payouts as $payout) {
        $held = app(HeldNoteCapital::class)->current($payout->party_id);
        $issued = (string) collect($schedule->holdings)->where('partyId', $payout->party_id)->sum(fn ($holding): int => (int) $holding->principal);
        expect($held['complete'])->toBeTrue()->and($held['outstanding_principal'])->toBe((string) ((int) $issued - (int) $payout->principal));
    }
    foreach ($payouts as $payout) {
        expect((int) $payout->fee)->toBe((int) round((int) $payout->contractual_return * $payout->rate_bps / 10000))
            ->and((int) $payout->net)->toBe((int) $payout->principal + (int) $payout->contractual_return - (int) $payout->fee)
            ->and(investorAvailable($payout->party_id))->toBe((string) ((int) $holders[$payout->party_id] + (int) $payout->net));
    }

    // The Business repaid the full rate; the 2-point spread left clearing once the holders were paid (BRS v4.1 FEE-R01, FEE-R02).
    $spread = DB::table('servicing_spreads')->sole();
    expect((int) $first->spread)->toBeGreaterThan(0)
        ->and((int) $first->businessGross)->toBe((int) $first->gross + (int) $first->spread)
        ->and((string) $spread->spread)->toBe($first->spread)
        ->and((int) $spread->audit_partner_share)->toBe(intdiv((int) $first->spread, 4))
        ->and((int) $spread->rozine_share)->toBe((int) $first->spread - intdiv((int) $first->spread, 4))
        ->and(DB::table('ledger_entries')->where('kind', 'servicing_spread')->where('cause_id', $spread->repayment_id)->count())->toBe(1)
        ->and((int) DB::table('business_repayments')->value('amount'))->toBe((int) $payouts->sum(fn (object $row): int => (int) $row->principal + (int) $row->contractual_return) + (int) $spread->spread);

    $this->actingAs($note['payer'])->get(route('business.repayments.show', $note['business']))
        ->assertInertia(fn (Assert $page): Assert => $page->where('servicing.revision', 2)->where('servicing.progress.payments_made', 1)
            ->where('schedule.0.status', 'paid')->where('schedule.0.paid.total.amount', $first->businessGross)->where('pay.options.0.instalment_indexes', [2])
            ->where('recent.0.allocation', 'allocated')->where('recent.0.investors_paid', 2)->where('recent.0.amount.amount', $first->businessGross));

    // Staff see the fee on earnings in Finance and each payout typed as an investor payout (QA #646).
    $treasury = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($treasury, ['treasury'], 'Finance review.');
    $fees = (string) $payouts->sum(fn (object $row): int => (int) $row->fee);
    $this->actingAs($treasury)->get('/admin/finance')
        ->assertInertia(fn (Assert $page): Assert => $page->where('streams.5.key', 'earnings_fee')->where('streams.5.collected.amount', $fees)
            ->where('figures.investor_fees.amount', $fees)
            // The spread counts, split as its posting was: Rozine's part as revenue, the partner's as owed to them.
            ->where('streams.2.key', 'spread')->where('streams.2.collected.amount', (string) $spread->rozine_share)
            ->where('streams.2.charged', [['unit' => 'points', 'value' => '2', 'listing_fee' => null, 'application_fee' => null,
                'collected' => ['currency' => 'RWF', 'amount' => (string) $spread->rozine_share], 'charged_on' => null]])
            ->where('streams.3.collected.amount', (string) $spread->audit_partner_share)->where('streams.3.charged.0.value', '25%')
            // The partner's share is of the whole spread, and the earnings fee is on what the investors earned.
            ->where('streams.3.charged.0.charged_on.amount', (string) $spread->spread)
            ->where('streams.5.charged.0.charged_on.amount', (string) $payouts->sum(fn (object $row): int => (int) $row->contractual_return))
            ->where('figures.primary.amount', fn (string $amount): bool => (int) $amount === (int) $page->toArray()['props']['streams'][0]['collected']['amount'] + (int) $spread->rozine_share)
            ->where('figures.revenue.amount', fn (string $amount): bool => (int) $amount === (int) $page->toArray()['props']['figures']['primary']['amount'] + (int) $fees)
            ->where('sweep.1.key', 'spread')->where('sweep.1.awaiting.amount', (string) $spread->rozine_share)
            ->where('businesses.0.business_id', $note['business'])->where('businesses.0.spread.amount', (string) $spread->rozine_share)
            ->where('businesses.0.earnings_fee.amount', $fees)
            ->where('partner_pay.0.owed.amount', (string) ((int) DB::table('audit_partner_credits')->sum('amount') + (int) $spread->audit_partner_share))
            ->where('partner_pay.0.credits', 2)
            // Every charge is listed with its own terms, and together they are the page's figures.
            ->where('charges.total', count($page->toArray()['props']['charges']['rows']))
            ->where('charges.rows', function (Collection $rows) use ($spread, $payouts, $page): bool {
                $spreadRow = $rows->firstWhere('stream', 'spread');
                $payout = $payouts->first(fn (object $row): bool => (int) $row->fee > 0);

                return $rows->sum(fn (array $row): int => (int) $row['rozine']['amount']) === (int) $page->toArray()['props']['figures']['revenue']['amount']
                    && $rows->every(fn (array $row): bool => (int) $row['fee']['amount'] === (int) $row['rozine']['amount'] + (int) $row['partner']['amount'])
                    && $spreadRow['fee']['amount'] === (string) $spread->spread && $spreadRow['partner_rate'] === '25%' && $spreadRow['charged_on'] === null
                    && $rows->contains(fn (array $row): bool => $row['stream'] === 'earnings_fee' && $row['charged_on']['amount'] === (string) $payout->contractual_return
                        && $row['fee']['amount'] === (string) $payout->fee && $row['payer'] !== $row['business'] && $row['partner_rate'] === null);
            })->etc());
    // A page of one names where the next starts, and the pages never repeat a charge.
    $kinds = ['platform_fee_revenue', 'spread_revenue', 'earnings_fee_revenue'];
    $one = app(LedgerJournal::class)->charges($kinds, 1);
    $two = app(LedgerJournal::class)->charges($kinds, 1, null, null, $one['next']);
    expect($one['next'])->toBe($one['charges'][0]['id'])->and($two['charges'][0]['id'])->toBeLessThan($one['charges'][0]['id']);
    $entry = DB::table('ledger_entries')->where('kind', 'servicing_payout')->value('id');
    // A payout is found by its Business's name and by the word staff read in its Type column.
    $business = (string) DB::table('business_profiles')->whereIn('id', DB::table('business_repayments')->select('business_id'))->value('profile->name');
    foreach ([$business, 'investor payout'] as $search) {
        $this->actingAs($treasury)->get(route('staff.ledger.index', ['q' => $search]))
            ->assertInertia(fn (Assert $page): Assert => $page->where('entries', fn (Collection $rows): bool => $rows->contains(fn (array $row): bool => $row['id'] === $entry
                && ($search === 'investor payout' || $row['reference'] === $business)))->etc());
    }
    $this->actingAs($treasury)->get(route('staff.ledger.index', ['entry' => $entry]))
        ->assertInertia(fn (Assert $page): Assert => $page->where('entry.kind', 'distribution')->etc());
    // The disbursement's outbound leg is found by the bank it paid, as the Disbursements drawer names it (QA #663).
    $issued = DB::table('ledger_entries')->where('kind', 'disbursement_platform_fee')->value('id');
    foreach (['Bank of Kigali', 'bank of kigali', 'Account ····6789'] as $search) {
        $this->actingAs($treasury)->get(route('staff.ledger.index', ['q' => $search]))
            ->assertInertia(fn (Assert $page): Assert => $page->where('entries', fn (Collection $rows): bool => $rows->contains('id', $issued))->etc());
    }

    // Paid on once, and a stale quote is refused.
    $this->actingAs($note['payer'])->postJson(route('business.repayments.pay', $note['business']),
        ['request_id' => (string) Str::uuid(), 'identity_context_revision' => 1, 'note_id' => $note['campaign'], 'option' => 'next_instalment',
            'expected_servicing_revision' => 1, 'quoted_total' => ['currency' => 'RWF', 'amount' => $first->businessGross]])
        ->assertStatus(409);
    $repaymentId = (string) DB::table('servicing_payouts')->value('repayment_id');
    expect(app(SimulatedServicingPayouts::class)->payOut($repaymentId))->toBe(0)
        ->and(fn () => DB::transaction(fn (): int => app(SimulatedNoteServicing::class)->applyRepayment(strtolower($note['campaign']), $repaymentId,
            'next_instalment', WalletMoney::of($first->businessGross), 2)))->toThrow(CommandRejection::class, 'VERSION_CONFLICT');
});

it('shows a holder the repayment paid on in its wallet, statement, holding page and portfolio', function (): void {
    $note = simulatedIssuedNote();
    $schedule = app(RetainedNoteSchedules::class)->find($note['campaign']);
    $first = $schedule->instalments[0];
    $this->actingAs($note['payer'])->postJson(route('business.repayments.pay', $note['business']),
        ['request_id' => (string) Str::uuid(), 'identity_context_revision' => 1, 'note_id' => $note['campaign'], 'option' => 'next_instalment',
            'expected_servicing_revision' => 1, 'quoted_total' => ['currency' => 'RWF', 'amount' => $first->businessGross]])
        ->assertOk();
    $holding = $schedule->holdings[0];
    $payout = DB::table('servicing_payouts')->where('lot_id', $holding->holdingId)->sole();
    $entry = DB::table('ledger_entries')->where('kind', 'servicing_payout')->where('source_id', $payout->id)->sole();
    $investor = User::query()->where('party_id', $holding->partyId)->sole();
    $title = app(CampaignTitles::class)->title($note['campaign']);

    $this->actingAs($investor)->get(route('investor.wallet'))
        ->assertInertia(fn (Assert $page): Assert => $page->where('history.items.0.id', $entry->id)->where('history.items.0.kind', 'repayment')
            ->where('history.items.0.direction', 'in')->where('history.items.0.amount.amount', (string) $payout->net)
            ->where('history.items.0.counterparty', $title)->etc());
    $this->actingAs($investor)->get(route('investor.wallet', ['receipt' => $entry->id]))
        ->assertInertia(fn (Assert $page): Assert => $page->where('receipt.kind', 'repayment')->where('receipt.receipt.code', 'REPAYMENT_PAID')
            ->where('receipt.receipt.amount.amount', (string) $payout->net)->where('receipt.receipt.reference', 'RZW-'.strtoupper(substr($entry->id, -10)))->etc());
    $statement = app(WalletStore::class)->statement($investor->id, null, null, null);
    expect(collect($statement['rows'])->firstWhere('kind', 'repayment'))->toMatchArray(['movement' => 'external', 'direction' => 'in',
        'counterparty' => $title, 'amount' => ['currency' => 'RWF', 'amount' => (string) $payout->net]])
        ->and(app(WalletStore::class)->statementMonths($investor->id, null))->toContain(now()->setTimezone(config('app.timezone'))->format('Y-m-01'));

    // Reading what was paid needs no simulation; off UAT, published audit seals verify against the test database.
    app()->forgetInstance(EnvironmentIsolation::class);
    config(['app.uat_money_simulation' => false]);
    // The gain is the return that reached the wallet, net of the fee on earnings (QA #1054).
    $return = (int) $payout->net - (int) $payout->principal;
    expect($return)->toBeLessThan((int) $payout->contractual_return);
    $this->actingAs($investor)->get(route('investor.holdings.show', $holding->holdingId))
        ->assertInertia(fn (Assert $page): Assert => $page->where('holding.received.amount', (string) $payout->net)
            ->where('holding.payments_made', 1)->where('holding.payments_total', count($schedule->instalments))
            ->where('holding.gain.amount', (string) $return)->where('holding.on_time', ['made' => 1, 'on_time' => 1, 'late' => 0])
            ->where('holding.next_payment.due_on', fn (string $due): bool => str_starts_with($due, $schedule->instalments[1]->dueDate))
            ->where('holding.months_left', count($schedule->instalments) - 1)
            ->where('holding.schedule.0.paid_on', fn (string $on): bool => $on !== '')->where('holding.schedule.0.net.amount', (string) $payout->net)
            ->where('holding.schedule.0.principal.amount', (string) $payout->principal)->where('holding.schedule.1.paid_on', null)->where('holding.schedule.1.net', null)->etc());
    $this->actingAs($investor)->get(route('investor.portfolio'))
        ->assertInertia(fn (Assert $page): Assert => $page->where('holdings.0.payments_made', 1)->where('holdings.0.gain.amount', (string) $return)
            ->where('totals.gain.amount', (string) $return)->where('totals.this_month.amount', (string) $return)->etc());
});

it('lists, reserves, buys and withdraws resale units from the Market page on UAT', function (): void {
    $buyer = InvestorWalletFixture::funded('2000000')['user'];
    $note = simulatedIssuedNote();
    $schedule = app(RetainedNoteSchedules::class)->find($note['campaign']);
    $holding = $schedule->holdings[0];
    $seller = User::query()->where('party_id', $holding->partyId)->sole();
    $command = fn (array $input): array => ['request_id' => (string) Str::uuid(), 'identity_context_revision' => 1, ...$input];

    $cap = null;
    $this->actingAs($seller)->get(route('investor.market'))
        ->assertInertia(function (Assert $page) use ($holding, &$cap): Assert {
            $cap = $page->toArray()['props']['market']['sellable'][0]['cap']['amount'];

            return $page->component('investor/market')->where('contract_version', 'investor-market-v1')->where('market.open', true)
                ->where('market.sellable.0.lot_id', $holding->holdingId)->where('market.sellable.0.free_units', (string) $holding->units)
                ->where('market.sellable.0.tradable', true)->where('market.listings', [])->where('actions.list.method', 'post')->etc();
        });
    $price = (string) intdiv((int) $cap, 2);
    $listed = $this->actingAs($seller)->postJson(route('investor.market_list'), $command(['lot_id' => $holding->holdingId, 'units' => '10', 'price' => $price]))
        ->assertOk()->assertJsonPath('code', 'SECONDARY_LISTED')->json('data.listing.listing_id');

    $this->actingAs($seller)->get(route('investor.market'))
        ->assertInertia(fn (Assert $page): Assert => $page->where('market.listings.0.mine', true)->where('market.listings.0.actions.reserve', null)
            ->where('market.listings.0.actions.withdraw.method', 'post')->where('market.sellable.0.free_units', (string) ($holding->units - 10))->etc());
    $this->actingAs($buyer)->get(route('investor.market'))
        ->assertInertia(fn (Assert $page): Assert => $page->where('market.listings.0.listing_id', $listed)->where('market.listings.0.deal_name', app(CampaignTitles::class)->title($note['campaign']))
            ->where('market.listings.0.remaining_units', '10')->where('market.listings.0.price.amount', $price)->where('market.listings.0.mine', false)
            ->where('market.listings.0.actions.reserve.url', route('investor.market_reserve', $listed, false))->where('market.listings.0.actions.withdraw', null)
            ->where('market.sellable', [])->where('actions.list', null)->etc());

    $reservation = $this->actingAs($buyer)->postJson(route('investor.market_reserve', $listed), $command(['units' => '10']))
        ->assertOk()->assertJsonPath('code', 'SECONDARY_RESERVED')->json('data.reservation.reservation_id');
    $this->actingAs($buyer)->get(route('investor.market'))
        ->assertInertia(fn (Assert $page): Assert => $page->where('market.listings.0.reservation.reservation_id', $reservation)
            ->where('market.listings.0.actions.settle.method', 'post')->where('market.listings.0.actions.reserve', null)->etc());
    $this->actingAs($seller)->get(route('investor.market'))
        ->assertInertia(fn (Assert $page): Assert => $page->where('market.listings.0.reserved', true)->where('market.listings.0.mine', true)
            ->where('market.listings.0.reserved_units', '10')->where('market.listings.0.actions.settle', null)->etc());
    $this->actingAs($buyer)->postJson(route('investor.market_settle', $listed), $command(['reservation_id' => $reservation]))
        ->assertOk()->assertJsonPath('code', 'SECONDARY_SETTLED');

    $this->actingAs($buyer)->get(route('investor.market'))
        ->assertInertia(fn (Assert $page): Assert => $page->where('market.listings', [])->where('market.trades.0.side', 'buy')->where('market.trades.0.units', '10')
            ->where('market.sellable.0.free_units', '10')->etc());
    $this->actingAs($seller)->get(route('investor.market'))
        ->assertInertia(fn (Assert $page): Assert => $page->where('market.trades.0.side', 'sell')->where('market.sellable.0.units', (string) ($holding->units - 10))->etc());

    $again = $this->actingAs($seller)->postJson(route('investor.market_list'), $command(['lot_id' => $holding->holdingId, 'units' => '5', 'price' => $price]))
        ->assertOk()->json('data.listing.listing_id');
    $this->actingAs($seller)->postJson(route('investor.market_withdraw', $again), $command([]))->assertOk()->assertJsonPath('code', 'SECONDARY_LISTING_CANCELLED');
    // A withdrawn listing stays under Orders → Cancelled (QA #663).
    $this->actingAs($seller)->get(route('investor.market'))
        ->assertInertia(fn (Assert $page): Assert => $page->where('market.closed.0.listing_id', $again)->where('market.closed.0.state', 'cancelled')
            ->where('market.closed.0.cancelled_by', 'seller')->where('market.closed.0.listed_units', '5')->where('market.closed.0.price.amount', $price)->etc());
    $this->actingAs($buyer)->get(route('investor.market'))->assertInertia(fn (Assert $page): Assert => $page->where('market.closed', [])->etc());
    $this->actingAs($seller)->postJson(route('investor.market_list'), $command(['lot_id' => $holding->holdingId, 'units' => '0', 'price' => $price]))
        ->assertUnprocessable();
});

it('shows a resale on both sides: the buyer\'s units in Portfolio and both wallets\' lines with receipts, and the seller\'s holding less what it sold (QA #656)', function (): void {
    $buyer = InvestorWalletFixture::funded('2000000')['user'];
    $note = simulatedIssuedNote();
    $holding = app(RetainedNoteSchedules::class)->find($note['campaign'])->holdings[0];
    $seller = User::query()->where('party_id', $holding->partyId)->sole();
    $command = fn (array $input): array => ['request_id' => (string) Str::uuid(), 'identity_context_revision' => 1, ...$input];
    $title = app(CampaignTitles::class)->title($note['campaign']);
    $cap = null;
    $this->actingAs($seller)->get(route('investor.market'))->assertInertia(function (Assert $page) use (&$cap): Assert {
        $cap = $page->toArray()['props']['market']['sellable'][0]['cap']['amount'];

        return $page;
    });
    $price = (string) intdiv((int) $cap, 2);
    $listed = $this->actingAs($seller)->postJson(route('investor.market_list'), $command(['lot_id' => $holding->holdingId, 'units' => '10', 'price' => $price]))
        ->assertOk()->json('data.listing.listing_id');
    $reservation = $this->actingAs($buyer)->postJson(route('investor.market_reserve', $listed), $command(['units' => '2']))
        ->assertOk()->json('data.reservation.reservation_id');
    $this->actingAs($buyer)->postJson(route('investor.market_settle', $listed), $command(['reservation_id' => $reservation]))->assertOk();
    $transfer = SecondaryTransfer::query()->where('reservation_id', $reservation)->sole();
    $paid = (string) ((int) $price * 2);

    $bought = null;
    $this->actingAs($buyer)->get(route('investor.wallet', ['movement' => 'external']))
        ->assertInertia(function (Assert $page) use ($title, $paid, &$bought): Assert {
            $bought = $page->toArray()['props']['history']['items'][0]['id'];

            return $page->where('history.items.0.kind', 'resale')->where('history.items.0.direction', 'out')->where('history.items.0.amount.amount', $paid)
                ->where('history.items.0.counterparty', $title)->where('history.items.0.units', '2')->etc();
        });
    $this->actingAs($buyer)->get(route('investor.wallet', ['receipt' => $bought]))
        ->assertInertia(fn (Assert $page): Assert => $page->where('receipt.receipt.code', 'SECONDARY_SETTLED')->where('receipt.receipt.amount.amount', $paid)
            ->where('receipt.receipt.units', '2')->where('receipt.kind', 'resale')->etc());
    $this->actingAs($seller)->get(route('investor.wallet', ['movement' => 'external']))
        ->assertInertia(fn (Assert $page): Assert => $page->where('history.items.0.kind', 'resale')->where('history.items.0.direction', 'in')
            ->where('history.items.0.amount.amount', $transfer->seller_receives)->where('history.items.0.counterparty', $title)->etc());

    // Reading what is held needs no simulation; off UAT, published audit seals verify against the test database.
    app()->forgetInstance(EnvironmentIsolation::class);
    config(['app.uat_money_simulation' => false]);
    // Both sides hear that the trade settled (QA #656).
    $this->actingAs($buyer)->getJson(route('investor.notices'))->assertOk()
        ->assertJson(fn (AssertableJson $json): AssertableJson => $json->where('data.notices.0.kind', 'market.units_bought')
            ->where('data.notices.0.facts.units', '2')->where('data.notices.0.facts.amount', $paid)->where('data.notices.0.facts.title', $title)
            ->where('data.notices.0.link.url', route('investor.portfolio', [], false))->etc());
    $this->actingAs($seller)->getJson(route('investor.notices'))->assertOk()
        ->assertJson(fn (AssertableJson $json): AssertableJson => $json->where('data.notices.0.kind', 'market.units_sold')
            ->where('data.notices.0.facts.amount', $transfer->seller_receives)->where('data.notices.0.facts.fee', $transfer->seller_fee)
            ->where('data.notices.0.link.url', route('investor.wallet', [], false))->etc());

    // Staff open the note and see who holds its units now, the buyer's bought lot included (QA #646).
    $analyst = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($analyst, ['analyst'], 'Notes review.');
    $this->actingAs($analyst)->get(route('staff.notes.index', ['note' => $note['campaign']]))
        ->assertInertia(fn (Assert $page): Assert => $page->where('drawer.id', fn (string $id): bool => strtolower($id) === strtolower($note['campaign']))
            ->where('drawer.holders', fn (Collection $holders): bool => $holders->contains(fn (array $row): bool => $row['bought'] && $row['units'] === '2' && $row['name'] === $buyer->name)
                && $holders->contains(fn (array $row): bool => ! $row['bought'] && $row['name'] === $seller->name && $row['units'] === (string) ($holding->units - 2)))
            ->where('drawer.investors', 3)->where('drawer.close.url', route('staff.notes.index', [], false))
            // The list row counts the same holders as its drawer (#663).
            ->where('notes', fn (Collection $rows): bool => $rows->contains(fn (array $row): bool => strtolower($row['id']) === strtolower($note['campaign']) && $row['investors'] === 3))
            ->where('notes.0.link.url', fn (string $url): bool => str_contains($url, 'note='))->etc());
    $this->actingAs($analyst)->get(route('staff.notes.index'))->assertInertia(fn (Assert $page): Assert => $page->where('drawer', null)->etc());

    $this->actingAs($buyer)->get(route('investor.portfolio', ['tab' => 'secondary']))
        ->assertInertia(fn (Assert $page): Assert => $page->where('bought.0.lot_id', $transfer->id)->where('bought.0.units', '2')
            ->where('bought.0.price.amount', $price)->where('bought.0.paid.amount', $paid)->where('bought.0.link.url', route('investor.lots.show', $transfer->id, false))
            ->where('totals.businesses', 1)->where('totals.invested.amount', $paid)->etc());
    $this->actingAs($buyer)->get(route('investor.portfolio'))->assertInertia(fn (Assert $page): Assert => $page->where('bought.0.lot_id', $transfer->id)
        ->where('payouts', fn ($months): bool => count($months) > 0)->where('totals.next_payout', fn ($next): bool => $next !== null)->etc());
    $this->actingAs($buyer)->get(route('investor.portfolio', ['tab' => 'matured']))->assertInertia(fn (Assert $page): Assert => $page->where('bought', [])->etc());

    // The raise page counts who holds the note now, the buyer included (QA #642).
    $this->actingAs($note['payer'])->get(route('business.campaigns.show', ['business' => $note['business'], 'campaign' => $note['campaign']]))
        ->assertInertia(fn (Assert $page): Assert => $page->where('investors.holders', 3)
            ->where('investors.list', fn (Collection $rows): bool => $rows->contains('units', '2') && (int) $rows->sum('units') === array_sum(array_map(fn ($issued): int => $issued->units,
                app(RetainedNoteSchedules::class)->find($note['campaign'])->holdings)))->etc());
    // The bought lot opens its own page: what it cost, its schedule for the units held, and what it is paid (QA #663 item 2).
    $schedule = app(RetainedNoteSchedules::class)->find($note['campaign']);
    $this->actingAs($buyer)->get(route('investor.lots.show', $transfer->id))
        ->assertInertia(fn (Assert $page): Assert => $page->component('investor/lot')->where('contract_version', 'investor-lot-v1')
            ->where('lot.lot_id', $transfer->id)->where('lot.units', '2')->where('lot.paid.amount', $paid)->where('lot.price.amount', $price)
            ->where('lot.received.amount', '0')->where('lot.payments_made', 0)->has('lot.schedule', count($schedule->instalments))
            ->where('lot.schedule.0.status', 'upcoming')->where('lot.next_payment', fn ($next): bool => $next !== null)
            ->where('links.back.url', route('investor.portfolio', ['tab' => 'secondary'], false))->etc());
    $this->actingAs($seller)->get(route('investor.lots.show', $transfer->id))->assertNotFound();
    $this->actingAs($buyer)->get(route('investor.lots.show', strtolower((string) Str::ulid())))->assertNotFound();
    asUatProfile(...config('app.uat_money_simulation_businesses'));
    $this->actingAs($note['payer'])->postJson(route('business.repayments.pay', $note['business']),
        ['request_id' => (string) Str::uuid(), 'identity_context_revision' => 1, 'note_id' => $note['campaign'], 'option' => 'next_instalment',
            'expected_servicing_revision' => 1, 'quoted_total' => ['currency' => 'RWF', 'amount' => $schedule->instalments[0]->businessGross]])->assertOk();
    app()->forgetInstance(EnvironmentIsolation::class);
    config(['app.uat_money_simulation' => false]);
    $lotPayout = DB::table('servicing_payouts')->where('lot_type', 'secondary_transfer')->where('lot_id', $transfer->id)->sole();
    $this->actingAs($buyer)->get(route('investor.lots.show', $transfer->id))
        ->assertInertia(fn (Assert $page): Assert => $page->where('lot.schedule.0.status', 'paid')->where('lot.schedule.0.net.amount', (string) $lotPayout->net)
            ->where('lot.received.amount', (string) $lotPayout->net)->where('lot.payments_made', 1)->etc());

    $this->actingAs($seller)->get(route('investor.holdings.show', $holding->holdingId))
        ->assertInertia(fn (Assert $page): Assert => $page->where('holding.resold_units', '2')->where('holding.issue.units', (string) $holding->units)
            ->where('holding.invested.amount', (string) intdiv((int) $holding->principal * ($holding->units - 2), $holding->units))
            ->where('holding.issue.principal.amount', $holding->principal)->etc());
    $this->actingAs($seller)->get(route('investor.portfolio'))
        ->assertInertia(fn (Assert $page): Assert => $page->where('holdings.0.invested.amount', (string) intdiv((int) $holding->principal * ($holding->units - 2), $holding->units))->etc());

    // The holder register: who holds it now, then every issue, both sides of the resale and each repayment, with dates and RWF (CMA sandbox point 15).
    $register = holderRegister($this, $analyst, $note['campaign']);
    $rows = fn (string $event): array => array_values(array_filter($register, fn (array $row): bool => $row['event'] === $event));
    $unit = intdiv((int) $holding->principal, $holding->units);
    expect(array_column($rows('held'), 'units', 'holder'))->toMatchArray([$buyer->name => '2', $seller->name => (string) ($holding->units - 2)])
        // A held row is the principal its holder is still owed, net of the principal paid to them (QA #1148).
        ->and(collect($rows('held'))->firstWhere('holder', $buyer->name)['amount_rwf'])->toBe((string) (2 * $unit - (int) $lotPayout->principal))
        ->and(array_sum(array_map(intval(...), array_column($rows('held'), 'amount_rwf'))))->toBe((int) DB::table('primary_holdings')
        ->where('business_campaign_id', $note['campaign'])->sum('principal') - (int) DB::table('servicing_payouts')->where('note_id', strtolower($note['campaign']))->sum('principal'))
        ->and($rows('issued'))->toHaveCount(count($schedule->holdings))
        ->and(collect($rows('issued'))->firstWhere('reference', strtoupper($holding->holdingId)))->toMatchArray(['holder' => $seller->name, 'units' => (string) $holding->units,
            'principal_rwf' => $holding->principal, 'amount_rwf' => $holding->principal, 'reference' => strtoupper($holding->holdingId)])
        ->and($rows('sold'))->toHaveCount(1)->and($rows('sold')[0])->toMatchArray(['holder' => $seller->name, 'units' => '2',
            'fee_rwf' => (string) $transfer->seller_fee, 'amount_rwf' => (string) $transfer->seller_receives, 'reference' => strtoupper($transfer->id)])
        ->and($rows('bought'))->toHaveCount(1)->and($rows('bought')[0])->toMatchArray(['holder' => $buyer->name, 'units' => '2', 'amount_rwf' => $paid])
        ->and(collect($rows('repaid'))->firstWhere('reference', strtoupper($lotPayout->id)))->toMatchArray(['holder' => $buyer->name, 'units' => '2',
            'principal_rwf' => (string) $lotPayout->principal, 'return_rwf' => (string) $lotPayout->contractual_return, 'fee_rwf' => (string) $lotPayout->fee,
            'amount_rwf' => (string) $lotPayout->net])
        ->and($rows('repaid'))->toHaveCount(DB::table('servicing_payouts')->where('note_id', strtolower($note['campaign']))->count())
        ->and(array_column($register, 'at'))->each->toMatch('/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/');
    $this->actingAs(User::factory()->withTwoFactor()->create())->get(route('staff.notes.index', ['register' => $note['campaign']]))->assertForbidden();
    $this->actingAs($analyst)->get(route('staff.notes.index', ['register' => 'not-a-note']))->assertSessionHasErrors('register');
    expect(holderRegister($this, $analyst, '01k0000000000000000000aaaa'))->toBe([])
        ->and($rows('issued'))->toBe(array_values(array_filter(holderRegister($this, $analyst, strtolower($note['campaign'])), fn (array $row): bool => $row['event'] === 'issued')));
});

it('shows an instalment paid early before a resale as the seller\'s on the bought lot, and a repaid note as repaid with nothing to sell (QA #663)', function (): void {
    $buyer = InvestorWalletFixture::funded('2000000')['user'];
    $note = simulatedIssuedNote('20000000');
    $schedule = app(RetainedNoteSchedules::class)->find($note['campaign']);
    $holding = $schedule->holdings[0];
    $seller = User::query()->where('party_id', $holding->partyId)->sole();
    $command = fn (array $input): array => ['request_id' => (string) Str::uuid(), 'identity_context_revision' => 1, ...$input];
    $pay = fn (int $offset) => $this->actingAs($note['payer'])->postJson(route('business.repayments.pay', $note['business']),
        ['request_id' => (string) Str::uuid(), 'identity_context_revision' => 1, 'note_id' => $note['campaign'], 'option' => 'next_instalment',
            'expected_servicing_revision' => $offset + 1, 'quoted_total' => ['currency' => 'RWF', 'amount' => $schedule->instalments[$offset]->businessGross]])->assertOk();
    // The first instalment is paid early, before its due date, and only then are units resold.
    $pay(0);
    $cap = null;
    $this->actingAs($seller)->get(route('investor.market'))->assertInertia(function (Assert $page) use (&$cap): Assert {
        $cap = $page->toArray()['props']['market']['sellable'][0]['cap']['amount'];

        return $page;
    });
    $listed = $this->actingAs($seller)->postJson(route('investor.market_list'), $command(['lot_id' => $holding->holdingId, 'units' => '2', 'price' => (string) intdiv((int) $cap, 2)]))
        ->assertOk()->json('data.listing.listing_id');
    $reservation = $this->actingAs($buyer)->postJson(route('investor.market_reserve', $listed), $command(['units' => '2']))->assertOk()->json('data.reservation.reservation_id');
    $this->actingAs($buyer)->postJson(route('investor.market_settle', $listed), $command(['reservation_id' => $reservation]))->assertOk();
    $transfer = SecondaryTransfer::query()->where('reservation_id', $reservation)->sole();
    // Off UAT, published audit seals verify against the test database, so the pages read there.
    $offUat = function (): void {
        app()->forgetInstance(EnvironmentIsolation::class);
        config(['app.uat_money_simulation' => false]);
    };

    $offUat();
    $this->actingAs($buyer)->get(route('investor.lots.show', $transfer->id))
        ->assertInertia(fn (Assert $page): Assert => $page->where('lot.schedule.0.status', 'before_purchase')->where('lot.schedule.1.status', 'upcoming')
            ->where('lot.next_payment.due_on', fn (string $due): bool => str_starts_with($due, $schedule->instalments[1]->dueDate))
            ->where('lot.payments_made', 0)->where('lot.payments_total', count($schedule->instalments))->where('lot.repaid', false)->etc());
    // The Business counts who holds its notes now, the buyer included, as its raise page does.
    $this->actingAs($note['payer'])->get(route('business.show', $note['business']))
        ->assertInertia(fn (Assert $page): Assert => $page->where('capital.investors', 3)->etc());

    asUatProfile($note['business']);
    foreach (array_keys($schedule->instalments) as $offset) {
        if ($offset > 0) {
            $pay($offset);
        }
    }
    $offUat();
    $this->actingAs($buyer)->get(route('investor.lots.show', $transfer->id))
        ->assertInertia(fn (Assert $page): Assert => $page->where('lot.repaid', true)->where('lot.next_payment', null)
            ->where('lot.payments_made', count($schedule->instalments) - 1)->etc());
    // A repaid note has nothing left to sell, for the original holder or the buyer, while the Market stays open.
    asUatProfile($note['business']);
    $this->actingAs($seller)->get(route('investor.market'))->assertInertia(fn (Assert $page): Assert => $page->where('market.open', true)->where('market.sellable', [])->etc());
    $this->actingAs($buyer)->get(route('investor.market'))->assertInertia(fn (Assert $page): Assert => $page->where('market.open', true)->where('market.sellable', [])->etc());
    // Repaid in full, no holder holds principal in it any more: the register lists no held rows, only its history (QA #1148).
    $analyst = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($analyst, ['analyst'], 'Notes review.');
    $register = holderRegister($this, $analyst, $note['campaign']);
    expect(array_filter($register, fn (array $row): bool => $row['event'] === 'held'))->toBe([])
        ->and(array_filter($register, fn (array $row): bool => $row['event'] === 'repaid'))->not->toBe([]);
});

it('reads the Market closed, offering nothing, while resale is off', function (): void {
    $investor = InvestorWalletFixture::ready()['user'];

    $this->actingAs($investor)->get(route('investor.market'))
        ->assertInertia(fn (Assert $page): Assert => $page->where('market', ['open' => false, 'listings' => [], 'sellable' => [], 'trades' => [], 'closed' => []])
            ->where('actions.list', null)->where('links.wallet.url', route('investor.wallet', [], false))->etc());
    $this->actingAs($investor)->postJson(route('investor.market_list'), ['request_id' => (string) Str::uuid(), 'identity_context_revision' => 1,
        'lot_id' => strtolower((string) Str::ulid()), 'units' => '1', 'price' => '100'])->assertStatus(503)->assertJsonPath('code', 'SECONDARY_TRADING_DISABLED');
});

it('reopens resale and drops a paid instalment from the cap once its payouts post', function (): void {
    $note = simulatedIssuedNote();
    $schedule = app(RetainedNoteSchedules::class)->find($note['campaign']);
    $postedThrough = fn (): ?string => DB::transaction(fn (): ?string => app(SecondaryNotes::class)->find($note['campaign'])['posted_through']);
    expect($postedThrough())->toBeNull();
    $this->actingAs($note['payer'])->postJson(route('business.repayments.pay', $note['business']),
        ['request_id' => (string) Str::uuid(), 'identity_context_revision' => 1, 'note_id' => $note['campaign'], 'option' => 'next_instalment',
            'expected_servicing_revision' => 1, 'quoted_total' => ['currency' => 'RWF', 'amount' => $schedule->instalments[0]->businessGross]])->assertOk();

    expect($postedThrough())->toBe($schedule->instalments[0]->dueDate);
});

it('moves the raise on once its payout settles, and Home past a paid instalment', function (): void {
    $note = simulatedIssuedNote();
    $schedule = app(RetainedNoteSchedules::class)->find($note['campaign']);
    $closing = DB::table('disbursement_closings')->where('kind', 'issued')->sole();
    $disbursement = DB::table('disbursements')->where('id', $closing->disbursement_id)->sole();
    $net = (string) ((int) $disbursement->amount - (int) $disbursement->platform_fee);

    $this->actingAs($note['payer'])->get(route('business.campaigns.show', ['business' => $note['business'], 'campaign' => $note['campaign']]))
        ->assertInertia(fn (Assert $page): Assert => $page->where('campaign.lifecycle', 'issued')->where('note.progress.phase', 'disbursed')
            ->where('note.progress.lifecycle', 'issued')
            ->where('note.progress.amount.amount', $net)->where('note.progress.platform_fee.amount', (string) $disbursement->platform_fee)
            ->where('note.progress.receipt.code', 'DISBURSEMENT_ISSUED')->where('note.progress.receipt.reference', 'DSB-'.strtoupper(substr($disbursement->id, -8)))
            ->where('note.progress.receipt.link.url', route('business.campaigns.show', ['business' => $note['business'], 'campaign' => $note['campaign']], false))
            ->where('note.progress.effective_date', $schedule->closing->effectiveDate)->etc());
    $holder = User::query()->where('party_id', $schedule->holdings[0]->partyId)->sole();
    app()->forgetInstance(EnvironmentIsolation::class);
    $this->actingAs($holder)->get(route('investor.deals.show', $note['campaign']))
        ->assertInertia(fn (Assert $page): Assert => $page->where('deal.lifecycle', 'issued')->etc());
    asUatProfile($note['business']);
    $this->actingAs($note['payer'])->get(route('business.show', $note['business']))
        ->assertInertia(fn (Assert $page): Assert => $page->where('today', fn (Collection $today): bool => $today->contains(fn (array $item): bool => $item['kind'] === 'repayment_due'
            && $item['due_on'] === $schedule->instalments[0]->dueDate))->etc());

    $this->actingAs($note['payer'])->postJson(route('business.repayments.pay', $note['business']),
        ['request_id' => (string) Str::uuid(), 'identity_context_revision' => 1, 'note_id' => $note['campaign'], 'option' => 'next_instalment',
            'expected_servicing_revision' => 1, 'quoted_total' => ['currency' => 'RWF', 'amount' => $schedule->instalments[0]->businessGross]])->assertOk();
    $this->actingAs($note['payer'])->get(route('business.show', $note['business']))
        ->assertInertia(fn (Assert $page): Assert => $page->where('today', fn (Collection $today): bool => $today->contains(fn (array $item): bool => $item['kind'] === 'repayment_due'
            && $item['due_on'] === $schedule->instalments[1]->dueDate))->etc());
});

it('does not show a repaid note\'s instalment as upcoming once the servicing statement follows another note (QA #1018)', function (): void {
    $note = simulatedIssuedNote('20000000');
    $schedule = app(RetainedNoteSchedules::class)->find($note['campaign']);
    foreach ($schedule->instalments as $offset => $instalment) {
        $this->actingAs($note['payer'])->postJson(route('business.repayments.pay', $note['business']),
            ['request_id' => (string) Str::uuid(), 'identity_context_revision' => 1, 'note_id' => $note['campaign'], 'option' => 'next_instalment',
                'expected_servicing_revision' => $offset + 1, 'quoted_total' => ['currency' => 'RWF', 'amount' => $instalment->businessGross]])->assertOk();
    }
    // The Business's current statement is for its newer note, so it says nothing about this one.
    $real = app(ServicingStatements::class);
    app()->instance(ServicingStatements::class, new readonly class($real) implements ServicingStatements
    {
        public function __construct(private ServicingStatements $real) {}

        public function current(string $businessId): ?array
        {
            return null;
        }

        public function forNote(string $businessId, string $noteId, DateTimeImmutable $asOf): ?array
        {
            return $this->real->forNote($businessId, $noteId, $asOf);
        }
    });

    $this->actingAs($note['payer'])->get(route('business.show', $note['business']))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('today', fn (Collection $today): bool => ! $today->contains('kind', 'repayment_due')
            && ! $today->contains('kind', 'visit_ready'))->etc());
});

it('opens the repaying note the Business picks, lists each one with its own link, and links Home\'s next payment to its note (QA #1248)', function (): void {
    $note = simulatedIssuedNote('20000000');
    $id = strtolower($note['campaign']);
    $schedule = app(RetainedNoteSchedules::class)->find($note['campaign']);
    // The Business's current statement follows another note, as it does for the older of two repaying notes.
    $real = app(ServicingStatements::class);
    app()->instance(ServicingStatements::class, new readonly class($real) implements ServicingStatements
    {
        public function __construct(private ServicingStatements $real) {}

        public function current(string $businessId): ?array
        {
            return null;
        }

        public function forNote(string $businessId, string $noteId, DateTimeImmutable $asOf): ?array
        {
            return $this->real->forNote($businessId, $noteId, $asOf);
        }
    });
    $link = ['url' => route('business.repayments.show', ['business' => $note['business'], 'note' => $id], false), 'method' => 'get'];

    $this->actingAs($note['payer'])->get(route('business.repayments.show', $note['business']))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('servicing', null)->where('notes.0.id', $id)->where('notes.0.selected', false)
            ->where('notes.0.link', $link)->where('notes.0.next_due_on', substr($schedule->instalments[0]->dueDate, 0, 10))->count('notes', 1)->etc());
    $this->actingAs($note['payer'])->get(route('business.repayments.show', ['business' => $note['business'], 'note' => $id]))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('note.id', $id)->where('servicing.state', 'current')->where('notes.0.selected', true)
            ->where('notes.0.state', 'current')->where('actions.pay.method', 'post')->etc());
    // A note that is not this Business's opens nothing of it: the sheet stays on its current note.
    $this->actingAs($note['payer'])->get(route('business.repayments.show', ['business' => $note['business'], 'note' => strtolower((string) Str::ulid())]))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('servicing', null)->where('notes.0.selected', false)->etc());
    $this->actingAs($note['payer'])->get(route('business.repayments.show', ['business' => $note['business'], 'note' => 'not-a-note']))->assertSessionHasErrors('note');
    $this->actingAs($note['payer'])->get(route('business.show', $note['business']))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('today', fn (Collection $today): bool => $today->contains(fn (array $item): bool => $item['kind'] === 'repayment_due'
            && $item['link'] === $link))->etc());

    // Once repaid, the note leaves the list.
    foreach ($schedule->instalments as $offset => $instalment) {
        $this->actingAs($note['payer'])->postJson(route('business.repayments.pay', $note['business']),
            ['request_id' => (string) Str::uuid(), 'identity_context_revision' => 1, 'note_id' => $note['campaign'], 'option' => 'next_instalment',
                'expected_servicing_revision' => $offset + 1, 'quoted_total' => ['currency' => 'RWF', 'amount' => $instalment->businessGross]])->assertOk();
    }
    $this->actingAs($note['payer'])->get(route('business.repayments.show', ['business' => $note['business'], 'note' => $id]))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('servicing.state', 'repaid')->where('notes', [])->etc());
});

it('lets the Business apply again on the Repayments page once its last instalment is paid early (QA #1024)', function (): void {
    $note = simulatedIssuedNote('20000000');
    $schedule = app(RetainedNoteSchedules::class)->find($note['campaign']);
    foreach ($schedule->instalments as $offset => $instalment) {
        $this->actingAs($note['payer'])->postJson(route('business.repayments.pay', $note['business']),
            ['request_id' => (string) Str::uuid(), 'identity_context_revision' => 1, 'note_id' => $note['campaign'], 'option' => 'next_instalment',
                'expected_servicing_revision' => $offset + 1, 'quoted_total' => ['currency' => 'RWF', 'amount' => $instalment->businessGross]])->assertOk();
    }

    $this->actingAs($note['payer'])->get(route('business.repayments.show', $note['business']))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('servicing.state', 'repaid')->where('ladder', null)
            ->where('home.repeat_wait', null)->etc());
});

it('drops a fully repaid note from the Investor\'s open holdings in the staff directory (QA #1023)', function (): void {
    $note = simulatedIssuedNote('20000000');
    $schedule = app(RetainedNoteSchedules::class)->find($note['campaign']);
    $holder = $schedule->holdings[0]->partyId;
    $directory = fn (): array => app(InvestorDirectoryStore::class)->party($holder) ?? throw new LogicException('The holder is not listed.');
    expect($directory()['row']['holdings'])->toBe(1)->and($directory()['holdings'])->toHaveCount(1)
        ->and($directory()['row']['portfolio'])->not->toBe('0');

    foreach ($schedule->instalments as $offset => $instalment) {
        $this->actingAs($note['payer'])->postJson(route('business.repayments.pay', $note['business']),
            ['request_id' => (string) Str::uuid(), 'identity_context_revision' => 1, 'note_id' => $note['campaign'], 'option' => 'next_instalment',
                'expected_servicing_revision' => $offset + 1, 'quoted_total' => ['currency' => 'RWF', 'amount' => $instalment->businessGross]])->assertOk();
    }

    $party = $directory();
    expect($party['row']['holdings'])->toBe(0)->and($party['row']['businesses'])->toBe(0)
        ->and($party['row']['portfolio'])->toBe((string) $party['committed'])->and($party['holdings'])->toBe([]);
    $listed = collect(app(InvestorDirectoryStore::class)->directory('all', 'portfolio', '', 100)['rows'])->firstWhere('party_id', $holder);
    expect($listed['holdings'])->toBe(0);
});

it('moves a fully repaid note to the Investor\'s Matured tab with the return that reached the wallet (QA #1054)', function (): void {
    $note = simulatedIssuedNote('20000000');
    $schedule = app(RetainedNoteSchedules::class)->find($note['campaign']);
    $investor = User::query()->where('party_id', $schedule->holdings[0]->partyId)->orderBy('id')->firstOrFail();
    $portfolio = fn (string $tab): array => $this->actingAs($investor)->get(route('investor.portfolio', ['tab' => $tab]))->assertOk()->viewData('page')['props'];

    foreach ($schedule->instalments as $offset => $instalment) {
        $this->actingAs($note['payer'])->postJson(route('business.repayments.pay', $note['business']),
            ['request_id' => (string) Str::uuid(), 'identity_context_revision' => 1, 'note_id' => $note['campaign'], 'option' => 'next_instalment',
                'expected_servicing_revision' => $offset + 1, 'quoted_total' => ['currency' => 'RWF', 'amount' => $instalment->businessGross]])->assertOk();
    }

    $paid = DB::table('servicing_payouts')->where('lot_type', 'primary_holding')->where('lot_id', $schedule->holdings[0]->holdingId)
        ->selectRaw('sum(principal) AS principal, sum(net) AS net')->first();
    $gain = (string) ((int) $paid->net - (int) $paid->principal);
    // Reading what was paid needs no simulation; off UAT, published audit seals verify against the test database.
    app()->forgetInstance(EnvironmentIsolation::class);
    config(['app.uat_money_simulation' => false]);
    $active = $portfolio('active');
    $matured = $portfolio('matured');
    expect($active['holdings'])->toBe([])->and($active['totals']['invested']['amount'])->toBe('0')
        ->and($active['industries'])->toBe([])->and($active['concentration'])->toBeNull()
        ->and($active['totals']['gain']['amount'])->toBe($gain)
        ->and($matured['holdings'])->toHaveCount(1)->and($matured['holdings'][0]['health'])->toBe('matured')
        ->and($matured['holdings'][0]['gain']['amount'])->toBe($gain)
        ->and($matured['holdings'][0]['payments_made'])->toBe(count($schedule->instalments));
});

it('lists a repayment in the Business wallet with its receipt, opens it from Repayments, and notifies the Business (QA #643)', function (): void {
    $note = simulatedIssuedNote();
    $schedule = app(RetainedNoteSchedules::class)->find($note['campaign']);
    $gross = $schedule->instalments[0]->businessGross;
    $this->actingAs($note['payer'])->postJson(route('business.repayments.pay', $note['business']),
        ['request_id' => (string) Str::uuid(), 'identity_context_revision' => 1, 'note_id' => $note['campaign'], 'option' => 'next_instalment',
            'expected_servicing_revision' => 1, 'quoted_total' => ['currency' => 'RWF', 'amount' => $gross]])->assertOk();
    $repayment = DB::table('business_repayments')->where('note_id', strtolower($note['campaign']))->sole();
    $receipt = route('business.wallet.show', ['business' => $note['business'], 'receipt' => $repayment->id], false);

    $this->actingAs($note['payer'])->get(route('business.wallet.show', ['business' => $note['business'], 'movement' => 'internal']))
        ->assertInertia(fn (Assert $page): Assert => $page->has('history.items', 1)->where('history.items.0.id', $repayment->id)
            ->where('history.items.0.kind', 'repayment')->where('history.items.0.direction', 'out')->where('history.items.0.amount.amount', $gross)
            ->where('history.items.0.instalment_indexes', [1])->where('history.items.0.link.url', $receipt)->etc());
    $all = $this->actingAs($note['payer'])->get(route('business.wallet.show', $note['business']))->viewData('page')['props']['history'];
    $ids = array_column($all['items'], 'id');
    $newestFirst = $ids;
    rsort($newestFirst);
    expect($all['movement'])->toBe('all')->and(array_column($all['filters'], 'key'))->toBe(['all', 'external', 'internal'])
        ->and($ids)->toContain($repayment->id)->and($ids)->toBe($newestFirst);
    $this->actingAs($note['payer'])->get($receipt)
        ->assertInertia(fn (Assert $page): Assert => $page->where('receipt.kind', 'repayment')->where('receipt.receipt.code', 'REPAYMENT_RECEIVED')
            ->where('receipt.receipt.reference', 'RZR-'.strtoupper(substr($repayment->id, -10)))
            ->where('receipt.receipt.policy_version', SimulatedServicingPayouts::POLICY_VERSION)->missing('receipt.rozine_fee')->etc());
    $this->actingAs($note['payer'])->get(route('business.repayments.show', $note['business']))
        ->assertInertia(fn (Assert $page): Assert => $page->where('recent.0.link.url', $receipt)->where('schedule.0.receipt.url', $receipt)
            ->where('schedule.1.receipt', null)->missing('schedule.0.repayment_id')->etc());
    $this->actingAs($note['payer'])->getJson(route('business.notices.index', $note['business']))->assertOk()
        ->assertJson(fn (AssertableJson $json): AssertableJson => $json->where('data.notices.0.kind', 'business.repayment_received')
            ->where('data.notices.0.facts.amount', $gross)->where('data.notices.0.facts.instalments', '1')->where('data.notices.0.link.url', $receipt)->etc());
    $payout = DB::table('servicing_payouts')->where('repayment_id', $repayment->id)->where('party_id', $schedule->holdings[0]->partyId)->sole();
    // An unsold Holding is paid exactly its own scheduled row, the split its schedule shows (QA #645).
    expect([$payout->principal, $payout->contractual_return])
        ->toBe([$schedule->holdings[0]->instalments[0]->principal, $schedule->holdings[0]->instalments[0]->contractualReturn]);
    $holder = User::query()->where('party_id', $schedule->holdings[0]->partyId)->sole();
    app()->forgetInstance(EnvironmentIsolation::class);
    $this->actingAs($holder)->getJson(route('investor.notices'))->assertOk()
        ->assertJson(fn (AssertableJson $json): AssertableJson => $json->where('data.notices.0.kind', 'wallet.payout_received')
            ->where('data.notices.0.facts.amount', $payout->net)->where('data.notices.0.facts.fee', $payout->fee)
            ->where('data.notices.0.facts.gross', (string) ((int) $payout->principal + (int) $payout->contractual_return))
            ->where('data.notices.0.link.url', route('investor.wallet', [], false))->etc());
});

it('refuses a repayment whose payout cannot post, so nothing is collected without paying its holders', function (): void {
    $note = simulatedIssuedNote();
    $schedule = app(RetainedNoteSchedules::class)->find($note['campaign']);
    $holders = $this->createStub(NoteUnitHolders::class);
    $holders->method('lots')->willReturn([['lot_type' => 'primary_holding', 'lot_id' => $schedule->holdings[0]->holdingId,
        'party_id' => $schedule->holdings[0]->partyId, 'units' => '1', 'ordinals' => [['first' => '999999999', 'last' => '999999999']]]]);
    app()->instance(NoteUnitHolders::class, $holders);

    $this->actingAs($note['payer'])->postJson(route('business.repayments.pay', $note['business']),
        ['request_id' => (string) Str::uuid(), 'identity_context_revision' => 1, 'note_id' => $note['campaign'], 'option' => 'next_instalment',
            'expected_servicing_revision' => 1, 'quoted_total' => ['currency' => 'RWF', 'amount' => $schedule->instalments[0]->businessGross]])->assertServerError();
    expect(DB::table('business_repayments')->count())->toBe(0)->and(DB::table('servicing_payouts')->count())->toBe(0);
});

it('shows instalments past their date as due now and overdue with their days past due', function (): void {
    $note = simulatedIssuedNote();
    $schedule = app(RetainedNoteSchedules::class)->find($note['campaign']);
    $this->travelTo(CarbonImmutable::parse(substr($schedule->instalments[1]->dueDate, 0, 10).' 12:00', 'Africa/Kigali'));
    $dueNow = (int) $schedule->instalments[0]->businessGross + (int) $schedule->instalments[1]->businessGross;

    $this->actingAs($note['payer'])->get(route('business.repayments.show', $note['business']))
        ->assertInertia(fn (Assert $page): Assert => $page->where('servicing.state', 'overdue')->where('servicing.dpd', fn (int $dpd): bool => $dpd > 0)
            ->where('schedule.0.status', 'overdue')->where('schedule.1.status', 'due')->where('schedule.1.dpd', 0)
            ->where('servicing.due_now.total.amount', (string) $dueNow)->where('pay.options.0.key', 'due_now')->where('pay.options.0.instalment_indexes', [1, 2])
            ->where('pay.options.1.key', 'next_instalment')->where('pay.options.1.instalment_indexes', [3]));
});

it('reads repaid once every instalment is paid, and offers nothing more', function (): void {
    $note = simulatedIssuedNote('20000000');
    $schedule = app(RetainedNoteSchedules::class)->find($note['campaign']);
    $this->travelTo(CarbonImmutable::parse(substr($schedule->instalments[count($schedule->instalments) - 1]->dueDate, 0, 10).' 12:00', 'Africa/Kigali'));
    $total = array_sum(array_map(fn ($row): int => (int) $row->businessGross, $schedule->instalments));

    $this->actingAs($note['payer'])->postJson(route('business.repayments.pay', $note['business']),
        ['request_id' => (string) Str::uuid(), 'identity_context_revision' => 1, 'note_id' => $note['campaign'], 'option' => 'due_now',
            'expected_servicing_revision' => 1, 'quoted_total' => ['currency' => 'RWF', 'amount' => (string) $total]])->assertOk();

    $this->actingAs($note['payer'])->get(route('business.repayments.show', $note['business']))
        ->assertInertia(fn (Assert $page): Assert => $page->where('servicing.state', 'repaid')->where('servicing.next', null)->where('servicing.progress.repaid_pct', '100.0')
            ->where('allowed_actions', [])->where('actions.pay', null)->where('pay.options', []));
    expect((string) DB::table('servicing_payouts')->sum('principal'))->toBe($schedule->principal);
});

it('files a note repaid in full as repaid on Home and the staff screens, scores it on time, and frees its principal from capacity (QA #672)', function (): void {
    $note = simulatedIssuedNote('20000000');
    $schedule = app(RetainedNoteSchedules::class)->find($note['campaign']);
    $reservation = (string) BusinessCampaign::query()->whereKey($note['campaign'])->value('exposure_reservation_id');
    expect(array_column(app(BusinessExposureStore::class)->current($note['business']), 'id'))->toContain($reservation);

    // Every instalment paid early, one at a time.
    foreach ($schedule->instalments as $offset => $instalment) {
        $this->actingAs($note['payer'])->postJson(route('business.repayments.pay', $note['business']),
            ['request_id' => (string) Str::uuid(), 'identity_context_revision' => 1, 'note_id' => $note['campaign'], 'option' => 'next_instalment',
                'expected_servicing_revision' => $offset + 1, 'quoted_total' => ['currency' => 'RWF', 'amount' => $instalment->businessGross]])->assertOk();
    }
    expect(app(ServicingRecord::class)->forBusiness($note['business']))->toBe(['repaid' => [['campaign_id' => $note['campaign'],
        'exposure_reservation_id' => $reservation, 'principal' => $schedule->principal]],
        'instalments_paid' => count($schedule->instalments), 'paid_on_time' => count($schedule->instalments)]);

    $this->actingAs($note['payer'])->get(route('business.show', $note['business']))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('notes.0.status', 'completed')->where('capital.active_notes', 0)->where('repeat_wait', null)
            ->where('capital.on_time_pct', 100)->where('today', fn (Collection $today): bool => ! $today->contains('kind', 'repayment_due'))->etc());
    // Its principal is no longer owed, so it no longer counts against capacity, while the note itself stays readable.
    expect(array_column(app(BusinessExposureStore::class)->current($note['business']), 'id'))->not->toContain($reservation)
        ->and(DB::transaction(fn (): array => app(PrimaryCampaignSource::class)->lockRetained($note['campaign']))['id'])->toBe($note['campaign']);

    $analyst = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($analyst, ['analyst'], 'Repaid note review.');
    // Staging runs on its own dedicated database. The staff Business view's raise gates (#821) and the register's sealed
    // reports both check that, which the shared test database is not, so stand in for that one check and keep UAT on.
    $isolation = Mockery::mock(EnvironmentIsolation::class.'[profile,assertSafeConfiguration]', [app(), app('config')]);
    $isolation->allows(['profile' => 'uat', 'assertSafeConfiguration' => null]);
    app()->instance(EnvironmentIsolation::class, $isolation);
    $this->actingAs($analyst)->get(route('staff.businesses.index', ['business' => $note['business']]))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('party.stats.0.value.value', 0)->where('party.list.rows.0.detail.value', 'completed')
            ->where('party.list.rows.0.tone', 'grey')
            // Activity lists the payout and every repayment (QA #642).
            ->where('party.history', fn (Collection $history): bool => $history->where('action.code', 'note.repay')->count() === count($schedule->instalments)
                && $history->contains(fn (array $entry): bool => $entry['action']['code'] === 'campaign.disburse' && str_starts_with($entry['action']['label'], 'Note disbursed · ')))->etc());
    // The raise page reads repaid, and shows the platform fee taken at disbursement (QA #642).
    $this->actingAs($note['payer'])->get(route('business.campaigns.show', ['business' => $note['business'], 'campaign' => $note['campaign']]))
        ->assertInertia(fn (Assert $page): Assert => $page->where('campaign.lifecycle', 'repaid')->where('note.progress.phase', 'disbursed')
            ->where('note.progress.lifecycle', 'repaid')
            ->where('note.progress.platform_fee.amount', fn (string $fee): bool => (int) $fee > 0)->has('note.progress.gross')->etc());
    $this->actingAs($analyst)->get(route('staff.notes.index', ['tab' => 'matured']))->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('notes.0.id', $note['campaign'])->where('notes.0.state', 'matured')->etc());
    $this->actingAs($analyst)->get('/admin/dashboard')->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->where('funnel.3', ['stage' => 'repaying', 'count' => 0, 'width_pct' => 0, 'link' => null])
            ->where('funnel.4.stage', 'matured')->where('funnel.4.count', 1)->etc());
    // Repayments still shows the repaid note's schedule beside its repaid statement.
    asUatProfile($note['business']);
    $this->actingAs($note['payer'])->get(route('business.repayments.show', $note['business']))
        ->assertInertia(fn (Assert $page): Assert => $page->where('servicing.state', 'repaid')
            ->where('issued.0.note_id', $note['campaign'])->etc());
});

it('counts an instalment paid after its due date as late', function (): void {
    $note = simulatedIssuedNote('20000000');
    $schedule = app(RetainedNoteSchedules::class)->find($note['campaign']);
    $final = substr($schedule->instalments[count($schedule->instalments) - 1]->dueDate, 0, 10);
    // BRS v4.1 REP-R03: no second raise while the note is repaid, until its final month.
    $this->actingAs($note['payer'])->get(route('business.show', $note['business']))
        ->assertInertia(fn (Assert $page): Assert => $page->where('create_application', null)
            ->where('repeat_wait', ['reason' => 'REPEAT_NOTE_OUTSTANDING', 'until' => CarbonImmutable::parse($final)->subMonthNoOverflow()->toDateString()])->etc());
    $this->travelTo(CarbonImmutable::parse(substr($schedule->instalments[1]->dueDate, 0, 10).' 12:00', 'Africa/Kigali'));
    $this->actingAs($note['payer'])->postJson(route('business.repayments.pay', $note['business']),
        ['request_id' => (string) Str::uuid(), 'identity_context_revision' => 1, 'note_id' => $note['campaign'], 'option' => 'due_now',
            'expected_servicing_revision' => 1, 'quoted_total' => ['currency' => 'RWF', 'amount' => (string) ((int) $schedule->instalments[0]->businessGross + (int) $schedule->instalments[1]->businessGross)]])
        ->assertOk();

    expect(app(ServicingRecord::class)->forBusiness($note['business']))->toBe(['repaid' => [], 'instalments_paid' => 2, 'paid_on_time' => 1])
        ->and(app(RepeatRaiseHistory::class)->forBusiness($note['business'])['notes'][0])->toMatchArray(['campaign_id' => $note['campaign'],
            'paid_on' => [1 => substr($schedule->instalments[1]->dueDate, 0, 10), 2 => substr($schedule->instalments[1]->dueDate, 0, 10)]]);
    // A late instalment keeps the next raise closed until the note is repaid (no final-month raise).
    $this->actingAs($note['payer'])->get(route('business.show', $note['business']))
        ->assertInertia(fn (Assert $page): Assert => $page->where('notes.0.status', 'repaying')->where('capital.on_time_pct', 50)
            ->where('repeat_wait', ['reason' => 'REPEAT_NOTE_OUTSTANDING', 'until' => null])->etc());
    // Outside the simulation nothing has been repaid or paid.
    app()->forgetInstance(EnvironmentIsolation::class);
    expect(app(ServicingRecord::class)->forBusiness($note['business']))->toBe(['repaid' => [], 'instalments_paid' => 0, 'paid_on_time' => 0]);
});

it('pays a sold unit\'s share to whoever holds it at collection, and a later resale moves nothing already paid', function (): void {
    $note = simulatedIssuedNote();
    $buyer = InvestorWalletFixture::ready()['user']->party_id;
    $schedule = app(RetainedNoteSchedules::class)->find($note['campaign']);
    $holders = $this->createStub(NoteUnitHolders::class);
    $seller = $schedule->holdings[0];
    $holders->method('lots')->willReturn([
        ['lot_type' => 'primary_holding', 'lot_id' => $seller->holdingId, 'party_id' => $seller->partyId, 'units' => '1000',
            'ordinals' => [['first' => (string) ($seller->ordinals[0]['first'] + 80), 'last' => (string) $seller->ordinals[0]['last']]]],
        ['lot_type' => 'secondary_transfer', 'lot_id' => strtolower((string) Str::ulid()), 'party_id' => $buyer, 'units' => '80',
            'ordinals' => [['first' => (string) $seller->ordinals[0]['first'], 'last' => (string) ($seller->ordinals[0]['first'] + 79)]]],
        ['lot_type' => 'primary_holding', 'lot_id' => $schedule->holdings[1]->holdingId, 'party_id' => $schedule->holdings[1]->partyId, 'units' => '1080',
            'ordinals' => [['first' => (string) $schedule->holdings[1]->ordinals[0]['first'], 'last' => (string) $schedule->holdings[1]->ordinals[0]['last']]]],
    ]);
    app()->instance(NoteUnitHolders::class, $holders);

    $this->actingAs($note['payer'])->postJson(route('business.repayments.pay', $note['business']),
        ['request_id' => (string) Str::uuid(), 'identity_context_revision' => 1, 'note_id' => $note['campaign'], 'option' => 'next_instalment',
            'expected_servicing_revision' => 1, 'quoted_total' => ['currency' => 'RWF', 'amount' => $schedule->instalments[0]->businessGross]])->assertOk();
    $bought = DB::table('servicing_payouts')->where('party_id', $buyer)->sole();
    expect(DB::table('servicing_payouts')->count())->toBe(3)->and($bought->lot_type)->toBe('secondary_transfer')->and((int) $bought->units)->toBe(80)
        ->and($bought->rate_bps)->toBe($seller->terms['earnings_fee']['rate_bps'])
        ->and((string) DB::table('servicing_payouts')->sum('principal'))->toBe($schedule->instalments[0]->principal)
        ->and(investorAvailable($buyer))->toBe((string) $bought->net);
    // The resold Holding's own row is shared 1000:80 between seller and buyer, the unsold one is paid its row exactly,
    // and together they reconcile to the repayment (QA #645).
    $kept = DB::table('servicing_payouts')->where('lot_id', $seller->holdingId)->sole();
    $other = DB::table('servicing_payouts')->where('lot_id', $schedule->holdings[1]->holdingId)->sole();
    $row = $seller->instalments[0];
    expect((int) $kept->principal + (int) $bought->principal)->toBe((int) $row->principal)
        ->and((int) $kept->contractual_return + (int) $bought->contractual_return)->toBe((int) $row->contractualReturn)
        ->and((int) $bought->principal)->toBe(intdiv((int) $row->principal * 80, 1080) + ((int) $row->principal * 80 % 1080 * 2 > 1080 ? 1 : 0))
        ->and([$other->principal, $other->contractual_return])->toBe([$schedule->holdings[1]->instalments[0]->principal, $schedule->holdings[1]->instalments[0]->contractualReturn])
        ->and((int) DB::table('servicing_payouts')->sum(DB::raw('principal + contractual_return')) + (int) DB::table('servicing_spreads')->sum('spread'))->toBe((int) DB::table('business_repayments')->value('amount'));

    // The buyer resells all 80 units after collection: the repayment already paid stays with the holder at collection.
    $later = $this->createStub(NoteUnitHolders::class);
    $later->method('lots')->willReturn([['lot_type' => 'primary_holding', 'lot_id' => $seller->holdingId, 'party_id' => $seller->partyId, 'units' => '1080',
        'ordinals' => [['first' => (string) $seller->ordinals[0]['first'], 'last' => (string) $seller->ordinals[0]['last']]]]]);
    app()->instance(NoteUnitHolders::class, $later);
    $repaymentId = (string) DB::table('business_repayments')->value('id');
    expect(app(SimulatedServicingPayouts::class)->payOut($repaymentId))->toBe(0)
        ->and(DB::table('servicing_payouts')->count())->toBe(3)->and(investorAvailable($buyer))->toBe((string) $bought->net);
});

it('refuses simulated servicing and payouts outside the simulation, and finds nothing to pay on where none runs', function (): void {
    expect(fn () => app(SimulatedNoteServicing::class)->current('x'))->toThrow(LogicException::class, 'UAT_SIMULATION_ONLY')
        ->and(fn () => app(SimulatedServicingPayouts::class)->payOut('x'))->toThrow(LogicException::class, 'UAT_SIMULATION_ONLY')
        ->and(app(ServicingStatements::class)->current('x'))->toBeNull()
        ->and(app(ServicingPayouts::class)->payOut('x'))->toBe(0);

    $namedBusiness = strtolower((string) Str::ulid());
    asUatProfile($namedBusiness);
    expect(app(SimulatedServicingPayouts::class)->payOut(strtolower((string) Str::ulid())))->toBe(0)
        ->and(app(SimulatedNoteServicing::class)->lockForPayment($namedBusiness, strtolower((string) Str::ulid())))->toBeNull()
        ->and(app(SimulatedNoteServicing::class)->current($namedBusiness))->toBeNull();
});

it('collects a repayment under the same note lock resale settles under, so neither sees the holders change mid-way', function (): void {
    $note = simulatedIssuedNote();
    config(['database.connections.resale_watcher' => config('database.connections.pgsql')]);
    $resale = DB::connection('resale_watcher');
    $noteLocked = fn (): bool => ! $resale->transaction(fn (): bool => (bool) $resale->scalar('SELECT pg_try_advisory_xact_lock(hashtextextended(?, 0))',
        ['secondary-note:'.$note['campaign']]));
    try {
        // Collection holds the note: resale settlement on the same note must wait.
        expect($noteLocked())->toBeFalse();
        DB::beginTransaction();
        expect(app(SimulatedNoteServicing::class)->lockForPayment($note['business'], strtolower($note['campaign'])))->not->toBeNull()
            ->and($noteLocked())->toBeTrue();
        DB::rollBack();
        expect($noteLocked())->toBeFalse();

        // Resale settlement holds the note: collection waits for it rather than reading the holders mid-transfer.
        $resale->beginTransaction();
        $resale->select('SELECT pg_advisory_xact_lock_shared(hashtextextended(?, 0))', ['secondary-market']);
        $resale->select('SELECT pg_advisory_xact_lock(hashtextextended(?, 0))', ['secondary-note:'.$note['campaign']]);
        DB::beginTransaction();
        DB::statement("SET LOCAL lock_timeout = '200ms'");
        expect(fn () => app(SimulatedNoteServicing::class)->lockForPayment($note['business'], strtolower($note['campaign'])))
            ->toThrow(QueryException::class, 'lock timeout');
    } finally {
        while (DB::transactionLevel() > 0) {
            DB::rollBack();
        }
        if ($resale->transactionLevel() > 0) {
            $resale->rollBack();
        }
        DB::purge('resale_watcher');
    }
});

it('acts only on the synthetic test Businesses staging names', function (): void {
    asUatProfile(' 01ABC ', '01def');
    $simulation = app(UatMoneySimulation::class);
    expect($simulation->covers('01abc'))->toBeTrue()->and($simulation->covers('01DEF'))->toBeTrue()->and($simulation->covers('01xyz'))->toBeFalse()
        // A Business staging does not name has repaid nothing, even while the simulation runs.
        ->and(app(SimulatedServicingRecord::class)->forBusiness('01xyz'))->toBe(['repaid' => [], 'instalments_paid' => 0, 'paid_on_time' => 0]);
    config(['app.uat_money_simulation_businesses' => null]);
    expect($simulation->covers('01abc'))->toBeFalse();
    config(['app.uat_money_simulation' => false, 'app.uat_money_simulation_businesses' => ['01abc']]);
    expect($simulation->covers('01abc'))->toBeFalse();
});

it('leaves an unnamed Business\'s funded raise, repayments and resale untouched', function (): void {
    ['campaign' => $publication] = PrimaryHoldingFixture::committed(units: ['1080', '1080'], requoted: [0]);
    $businessId = (string) BusinessCampaign::query()->whereKey($publication->id)->value('business_id');
    asUatProfile(strtolower((string) Str::ulid()));

    expect(Artisan::call('disbursements:reconcile'))->toBe(0)
        ->and(Disbursement::query()->where('business_campaign_id', $publication->id)->exists())->toBeFalse()
        ->and(app(ServicingStatements::class)->current($businessId))->toBeNull()
        ->and(app(SimulatedNoteServicing::class)->lockForPayment($businessId, strtolower($publication->id)))->toBeNull();
});

it('lists for resale only notes of a named Business, and passes every other market command through', function (): void {
    $note = simulatedIssuedNote();
    $holdingId = (string) DB::table('primary_holdings')->where('business_campaign_id', $note['campaign'])->value('id');
    $market = $this->createMock(SecondaryMarket::class);
    $market->expects($this->exactly(2))->method('list')->willReturnCallback(fn (int $userId, int $revision, string $holding): array => ['code' => 'SECONDARY_LISTED', 'holding' => $holding]);
    $market->expects($this->once())->method('reserve')->with(1, 1, 'l', '4', 'r2')->willReturn(['code' => 'reserve']);
    $market->expects($this->once())->method('settle')->with(1, 1, 'l', 'v', 'r3')->willReturn(['code' => 'settle']);
    $market->expects($this->once())->method('amend')->with(1, 1, 'l', '2800', 'r4')->willReturn(['code' => 'amend']);
    $market->expects($this->once())->method('halt')->with(2, null, 'why', 'r5')->willReturn(['code' => 'halt']);
    $market->expects($this->once())->method('lift')->with(2, 'n', 'why', 'r6')->willReturn(['code' => 'lift']);
    $market->expects($this->once())->method('cancelListing')->with(2, 'l', 'why', 'r7')->willReturn(['code' => 'cancel']);
    $simulated = new SimulatedSecondaryMarket($market, app(UatMoneySimulation::class));

    // A lot the market does not know is left to the market itself to refuse.
    expect($simulated->list(1, 1, $holdingId, '4', '2700', 'r1'))->toBe(['code' => 'SECONDARY_LISTED', 'holding' => $holdingId])
        ->and($simulated->list(1, 1, 'unknown-lot', '4', '2700', 'r0'))->toBe(['code' => 'SECONDARY_LISTED', 'holding' => 'unknown-lot'])
        ->and($simulated->reserve(1, 1, 'l', '4', 'r2'))->toBe(['code' => 'reserve'])
        ->and($simulated->settle(1, 1, 'l', 'v', 'r3'))->toBe(['code' => 'settle'])
        ->and($simulated->amend(1, 1, 'l', '2800', 'r4'))->toBe(['code' => 'amend'])
        ->and($simulated->halt(2, null, 'why', 'r5'))->toBe(['code' => 'halt'])
        ->and($simulated->lift(2, 'n', 'why', 'r6'))->toBe(['code' => 'lift'])
        ->and($simulated->cancelListing(2, 'l', 'why', 'r7'))->toBe(['code' => 'cancel']);

    config(['app.uat_money_simulation_businesses' => []]);
    expect(fn () => $simulated->list(1, 1, $holdingId, '4', '2700', 'r8'))->toThrow(CommandRejection::class, 'SECONDARY_TRADING_DISABLED');
});

it('names its Businesses before limiting, so unnamed funded raises cannot crowd out named ones', function (): void {
    asUatProfile('01NAMED1', '01named2');
    $ref = fn (string $campaign, string $business): FundedCampaignRef => new FundedCampaignRef($campaign, $business, '2026-11-15T00:00:00Z');
    $pages = [
        '' => [$ref('09', '01other'), $ref('08', '01other')],
        '08' => [$ref('07', '01other'), $ref('06', '01named1')],
        '06' => [$ref('05', '01named2'), $ref('04', '01named1')],
    ];
    $retained = $this->createMock(FundedCampaigns::class);
    $retained->expects($this->exactly(3))->method('funded')
        ->willReturnCallback(fn (?string $before, int $limit): array => $limit === 2 ? $pages[$before ?? ''] : []);
    $simulated = new SimulatedFundedCampaigns($retained, app(UatMoneySimulation::class));

    expect(array_map(fn (FundedCampaignRef $campaign): string => $campaign->campaignId, $simulated->funded(null, 2)))->toBe(['06', '05']);

    $short = $this->createMock(FundedCampaigns::class);
    $short->expects($this->once())->method('funded')->willReturn([$ref('03', '01other')]);
    expect((new SimulatedFundedCampaigns($short, app(UatMoneySimulation::class)))->funded(null, 2))->toBe([])
        ->and($simulated->funded(null, 0))->toBe([]);
});

it('stops a disbursement already under way once its Business is taken off the list, and finishes it once named again', function (): void {
    ['campaign' => $publication] = PrimaryHoldingFixture::committed(units: ['1080', '1080'], requoted: [0]);
    $businessId = (string) BusinessCampaign::query()->whereKey($publication->id)->value('business_id');
    asUatProfile($businessId);
    expect(Artisan::call('disbursements:reconcile'))->toBe(0)
        ->and(Disbursement::query()->where('business_campaign_id', $publication->id)->exists())->toBeTrue();

    // Taken off the list while its disbursement waits: it can no longer be locked to advance, so linking an account sends nothing.
    config(['app.uat_money_simulation_businesses' => []]);
    expect(fn () => DB::transaction(fn () => app(FundedCampaigns::class)->lockFunded($publication->id)))
        ->toThrow(CommandRejection::class, 'FUNDING_SOURCE_UNAVAILABLE');
    BusinessFundingMethod::factory()->create(['business_id' => $businessId, 'kind' => 'bank', 'label' => 'Bank of Kigali',
        'masked' => 'Account ····6789', 'reference' => 'bk:000123456789', 'verified_at' => now('UTC')->subMinute()]);
    Artisan::call('disbursements:reconcile');
    expect(DisbursementIntent::query()->exists())->toBeFalse()->and(DisbursementClosing::query()->exists())->toBeFalse();

    config(['app.uat_money_simulation_businesses' => [$businessId]]);
    Artisan::call('disbursements:reconcile');
    Artisan::call('disbursements:reconcile');
    expect(DisbursementClosing::query()->where('intent_id', DisbursementIntent::query()->sole()->id)->sole()->kind)->toBe('issued');
});

it('refuses to reserve, settle or reprice an existing listing once its Business is taken off the list, but lets it be withdrawn', function (): void {
    $note = simulatedIssuedNote();
    $holding = DB::table('primary_holdings')->where('business_campaign_id', $note['campaign'])->orderBy('id')->first();
    $seller = User::query()->where('party_id', $holding->party_id)->sole();
    $listingId = app(EloquentSecondaryMarket::class)->list($seller->id, 1, (string) $holding->id, '4', '1000', (string) Str::uuid())['data']['listing']['listing_id'];
    $market = $this->createMock(SecondaryMarket::class);
    $market->expects($this->once())->method('reserve')->willReturn(['code' => 'reserve']);
    $market->expects($this->once())->method('amend')->with(1, 1, $listingId, null, 'withdraw')->willReturn(['code' => 'withdrawn']);
    $market->expects($this->never())->method('settle');
    $simulated = new SimulatedSecondaryMarket($market, app(UatMoneySimulation::class));
    expect($simulated->reserve(1, 1, $listingId, '4', 'named'))->toBe(['code' => 'reserve']);

    config(['app.uat_money_simulation_businesses' => []]);
    expect(fn () => $simulated->reserve(1, 1, $listingId, '4', 'r1'))->toThrow(CommandRejection::class, 'SECONDARY_TRADING_DISABLED')
        ->and(fn () => $simulated->settle(1, 1, $listingId, 'v', 'r2'))->toThrow(CommandRejection::class, 'SECONDARY_TRADING_DISABLED')
        ->and(fn () => $simulated->amend(1, 1, $listingId, '1200', 'r3'))->toThrow(CommandRejection::class, 'SECONDARY_TRADING_DISABLED')
        ->and($simulated->amend(1, 1, $listingId, null, 'withdraw'))->toBe(['code' => 'withdrawn']);
});

it('records a named Business\'s fully committed raise as funded on UAT once its cooling-off ends, so its disbursement opens on the same run, once', function (): void {
    ['campaign' => $publication] = PrimaryHoldingFixture::committed(units: ['1080', '1080'], fund: false);
    $businessId = (string) BusinessCampaign::query()->whereKey($publication->id)->value('business_id');
    asUatProfile(strtoupper($businessId));
    expect(app(CampaignFundingEvidence::class)->find($publication->id))->toBeNull();

    // Every commitment is inside its 12-hour cooling-off (INV-R08): nothing reaches the Business yet.
    expect(Artisan::call('disbursements:reconcile'))->toBe(0)
        ->and(app(CampaignFundingEvidence::class)->find($publication->id))->toBeNull();
    $this->travel(12)->hours();
    $this->travel(1)->seconds();

    expect(Artisan::call('disbursements:reconcile'))->toBe(0)
        ->and(Artisan::output())->toContain('recorded 1 fully committed raises as funded');
    $funding = app(CampaignFundingEvidence::class)->find($publication->id);
    expect($funding)->not->toBeNull()
        ->and($funding['admission']['policy']['evidence']['policy_version'])->toBe(SimulatedCommittedRaiseFunding::POLICY_VERSION)
        ->and(count($funding['commitments']))->toBe(2)
        ->and(Disbursement::query()->where('business_campaign_id', $publication->id)->count())->toBe(1);

    expect(Artisan::call('disbursements:reconcile'))->toBe(0)
        ->and(DB::table('primary_campaign_fundings')->where('business_campaign_id', $publication->id)->count())->toBe(1)
        ->and(Disbursement::query()->where('business_campaign_id', $publication->id)->count())->toBe(1);
});

it('holds a repeat raise\'s money while the Business\'s current note is still being repaid (REP-R03)', function (): void {
    ['campaign' => $publication] = PrimaryHoldingFixture::committed(units: ['1080', '1080'], fund: false);
    $businessId = (string) BusinessCampaign::query()->whereKey($publication->id)->value('business_id');
    asUatProfile($businessId);
    $this->travel(12)->hours();
    $this->travel(1)->seconds();
    $final = now('Africa/Kigali')->addDays(10)->toDateString();
    $notes = [['campaign_id' => 'current-note', 'due_dates' => [now('Africa/Kigali')->subMonth()->toDateString(), $final], 'paid_on' => [1 => now('Africa/Kigali')->subMonth()->toDateString()]],
        ['campaign_id' => $publication->id, 'due_dates' => [], 'paid_on' => []]];
    app()->instance(RepeatRaiseHistory::class, Mockery::mock(RepeatRaiseHistory::class, function ($history) use (&$notes): void {
        $history->shouldReceive('forBusiness')->andReturnUsing(function () use (&$notes): array {
            return ['notes' => $notes, 'failed_raises' => []];
        });
    }));

    // The raise is full and past its cooling-off, but the current note's final instalment is still to come.
    expect(app(SimulatedRaiseFunding::class)->fundCommitted(25))->toBe(['funded' => 0, 'waiting' => 1])
        ->and(app(CampaignFundingEvidence::class)->find($publication->id))->toBeNull();
    // Once that final instalment is paid, the money is released.
    $notes[0]['paid_on'][2] = now('Africa/Kigali')->toDateString();
    expect(app(SimulatedRaiseFunding::class)->fundCommitted(25))->toBe(['funded' => 1, 'waiting' => 0])
        ->and(app(CampaignFundingEvidence::class)->find($publication->id))->not->toBeNull();
});

it('leaves a raise that is not fully committed, or belongs to an unnamed Business, unfunded', function (): void {
    ['campaign' => $partial] = PrimaryHoldingFixture::committed(units: ['1080'], fund: false);
    $businessId = (string) BusinessCampaign::query()->whereKey($partial->id)->value('business_id');
    asUatProfile($businessId);

    expect(app(SimulatedRaiseFunding::class)->fundCommitted(25))->toBe(['funded' => 0, 'waiting' => 1])
        ->and(app(CampaignFundingEvidence::class)->find($partial->id))->toBeNull();

    asUatProfile(strtolower((string) Str::ulid()));
    expect(app(SimulatedRaiseFunding::class)->fundCommitted(25))->toBe(['funded' => 0, 'waiting' => 0]);
});

it('records no funding outside the simulation or with no room to', function (): void {
    ['campaign' => $publication] = PrimaryHoldingFixture::committed(units: ['1080', '1080'], fund: false);
    $businessId = (string) BusinessCampaign::query()->whereKey($publication->id)->value('business_id');
    config(['app.uat_money_simulation' => false, 'app.uat_money_simulation_businesses' => [$businessId]]);

    expect(app(SimulatedRaiseFunding::class)->fundCommitted(25))->toBe(['funded' => 0, 'waiting' => 0]);
    asUatProfile($businessId);
    expect(app(SimulatedRaiseFunding::class)->fundCommitted(0))->toBe(['funded' => 0, 'waiting' => 0])
        ->and(app(CampaignFundingEvidence::class)->find($publication->id))->toBeNull();
});

it('leaves a committed raise waiting when the funding lock refuses it after its cooling-off', function (string $refusal): void {
    ['campaign' => $publication] = PrimaryHoldingFixture::committed(units: ['1080', '1080'], fund: false);
    asUatProfile((string) BusinessCampaign::query()->whereKey($publication->id)->value('business_id'));
    $this->travel(12)->hours();
    $this->travel(1)->seconds();
    app()->instance(PrimaryFunding::class, Mockery::mock(PrimaryFunding::class, function ($funding) use ($refusal): void {
        $funding->shouldReceive('lock')->once()->andThrow($refusal === 'command' ? new CommandRejection('CAMPAIGN_NOT_FULLY_COMMITTED') : new WalletViolation('LEDGER_BALANCE_MISMATCH'));
    }));

    expect(app(SimulatedRaiseFunding::class)->fundCommitted(25))->toBe(['funded' => 0, 'waiting' => 1])
        ->and(app(CampaignFundingEvidence::class)->find($publication->id))->toBeNull();
})->with(['command', 'wallet']);
