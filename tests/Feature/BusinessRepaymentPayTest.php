<?php

declare(strict_types=1);

use App\Application\Business\Contracts\NoteServicing;
use App\Application\Business\ServicingQuote;
use App\Application\Operations\BrowseLedger;
use App\Application\Wallet\ApplyBusinessProviderOutcome;
use App\Application\Wallet\Contracts\SyntheticEventSigner;
use App\Application\Wallet\RecordBusinessDeposit;
use App\Domain\Operations\CommandRejection;
use App\Domain\Wallet\WalletMoney;
use App\Infrastructure\Business\UnavailableNoteServicing;
use App\Models\BusinessDepositIntent;
use App\Models\BusinessFundingMethod;
use App\Models\BusinessProfile;
use App\Models\BusinessRepayment;
use App\Models\CommandOperation;
use App\Models\DepositPolicy;
use App\Models\LedgerEntry;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;
use Tests\Support\BusinessAuthorityFixture;
use Tests\Support\StaffFixture;

/** A test-only servicing note: one quote, and every applied repayment recorded. */
final class FakeNoteServicing implements NoteServicing
{
    /** @var list<array{note: string, repayment: string, option: string, amount: string, revision: int}> */
    public array $applied = [];

    public function __construct(public ?ServicingQuote $quote) {}

    /** @var list<string>|null The statements this transaction had run when servicing was asked for its note lock. */
    public ?array $statementsBeforeNoteLock = null;

    public function lockForPayment(string $businessId, string $noteId): ?ServicingQuote
    {
        $this->statementsBeforeNoteLock = array_column(DB::getQueryLog(), 'query');

        return $this->quote !== null && $this->quote->noteId === $noteId ? $this->quote : null;
    }

    public function applyRepayment(string $noteId, string $repaymentId, string $option, WalletMoney $amount, int $expectedRevision): int
    {
        $this->applied[] = ['note' => $noteId, 'repayment' => $repaymentId, 'option' => $option, 'amount' => $amount->amount(), 'revision' => $expectedRevision];

        return $expectedRevision + 1;
    }
}

/**
 * A Business whose first mandate holder may pay and whose second may only view, with a funded wallet.
 *
 * @return array{business: BusinessProfile, payer: User, viewer: User, payer_party: string, note: string}
 */
function repaymentPayFixture(string $funded = '200000'): array
{
    $authority = BusinessAuthorityFixture::make('organization', 2, 'COMPANY-'.Str::ulid(), 1);
    $viewer = $authority['people'][1]->id;
    $authority['terms']['people'] = array_map(fn (array $person): array => $person['party_id'] === $viewer ? [...$person, 'permissions' => ['business.view']] : $person,
        $authority['terms']['people']);
    BusinessAuthorityFixture::configure($authority);
    $business = BusinessProfile::query()->where('entity_party_id', $authority['entity'])->firstOrFail();
    DepositPolicy::factory()->create(['fee' => '0', 'minimum' => '1000', 'maximum' => '1000000']);
    $method = BusinessFundingMethod::factory()->create(['business_id' => $business->id]);
    $result = app(RecordBusinessDeposit::class)->handle($authority['users'][0]->id, 1, $business->id, (string) Str::uuid(),
        ['currency' => 'RWF', 'amount' => $funded], $method->id);
    $intent = BusinessDepositIntent::query()->whereKey((string) $result['data']['intent_id'])->sole();
    app(ApplyBusinessProviderOutcome::class)->handle(app(SyntheticEventSigner::class)->sign(['provider' => 'synthetic',
        'event_id' => 'synthetic-event-'.Str::lower(Str::random(12)), 'reference' => $intent->provider_reference, 'state' => 'succeeded',
        'amount' => $funded, 'currency' => 'RWF', 'environment' => 'testing', 'observed_at' => now('UTC')->startOfSecond()->format(DATE_ATOM)]));

    return ['business' => $business, 'payer' => $authority['users'][0], 'viewer' => $authority['users'][1], 'payer_party' => $authority['people'][0]->id,
        'note' => strtolower((string) Str::ulid())];
}

function repaymentPayServicing(string $note, string $dueNow = '112500', int $revision = 3, ?string $fee = null, ?int $feeBps = 100): FakeNoteServicing
{
    $option = ['total' => WalletMoney::of($dueNow), 'instalment_indexes' => [2]];
    if ($fee !== null) {
        $option['fee'] = WalletMoney::of($fee);
        if ($feeBps !== null) {
            $option['fee_bps'] = $feeBps;
        }
    }
    $fake = new FakeNoteServicing(new ServicingQuote($note, 'Synthetic equipment purchase', $revision,
        ['due_now' => $option]));
    app()->instance(NoteServicing::class, $fake);

    return $fake;
}

/** @return array<string, mixed> */
function repaymentPayBody(string $note, string $total = '112500', int $revision = 3, string $option = 'due_now', ?string $requestId = null): array
{
    return ['request_id' => $requestId ?? (string) Str::uuid(), 'identity_context_revision' => 1, 'note_id' => $note, 'option' => $option,
        'expected_servicing_revision' => $revision, 'quoted_total' => ['currency' => 'RWF', 'amount' => $total]];
}

function repaymentPayAvailable(string $businessId): string
{
    return (string) DB::scalar("SELECT coalesce(sum(CASE WHEN line.direction = 'credit' THEN line.amount ELSE -line.amount END), 0)::text FROM ledger_lines line
        JOIN ledger_accounts account ON account.id = line.account_id JOIN business_wallets wallet ON wallet.id = account.wallet_id
        WHERE wallet.business_id = ? AND account.kind = 'business_available'", [$businessId]);
}

it('refuses every payment while no servicing domain is bound, debiting nothing', function (): void {
    $fixture = repaymentPayFixture();

    $this->actingAs($fixture['payer'])->postJson(route('business.repayments.pay', $fixture['business']->id), repaymentPayBody($fixture['note']))
        ->assertNotFound()->assertJsonPath('code', 'NOTE_NOT_SERVICING');
    expect(BusinessRepayment::query()->count())->toBe(0)->and(repaymentPayAvailable($fixture['business']->id))->toBe('200000');
});

it('pays the quoted option once from the wallet under the acting Party and hands the repayment to servicing', function (array $untrustedPolicy): void {
    $fixture = repaymentPayFixture();
    $servicing = repaymentPayServicing($fixture['note']);
    $body = [...repaymentPayBody($fixture['note']), ...$untrustedPolicy];
    $response = $this->actingAs($fixture['payer'])->postJson(route('business.repayments.pay', $fixture['business']->id), $body)->assertOk();
    $repayment = BusinessRepayment::query()->sole();
    $operation = CommandOperation::query()->where('command', 'repayment.pay')->sole();

    expect($response->json('code'))->toBe('REPAYMENT_RECEIVED')->and($response->json('data.receipt.revision'))->toBe(4)
        ->and($response->json('data.receipt.amount'))->toEqual(['currency' => 'RWF', 'amount' => '112500'])
        ->and([$repayment->note_id, $repayment->option, $repayment->amount, $repayment->servicing_revision, $repayment->party_id])
        ->toBe([$fixture['note'], 'due_now', '112500', 3, $fixture['payer_party']])
        ->and([$operation->actor_key, $operation->target_type])->toBe(['party:'.$fixture['payer_party'], 'business_wallet'])
        ->and(LedgerEntry::query()->where('kind', 'business_repayment_debit')->sole()->source_id)->toBe($repayment->id)
        ->and($servicing->applied)->toBe([['note' => $fixture['note'], 'repayment' => $repayment->id, 'option' => 'due_now', 'amount' => '112500', 'revision' => 3]])
        ->and(repaymentPayAvailable($fixture['business']->id))->toBe('87500');

    $this->actingAs($fixture['payer'])->postJson(route('business.repayments.pay', $fixture['business']->id), $body)->assertOk()
        ->assertJsonPath('data.receipt.receipt_id', $repayment->id);
    expect(BusinessRepayment::query()->count())->toBe(1)->and($servicing->applied)->toHaveCount(1)->and(repaymentPayAvailable($fixture['business']->id))->toBe('87500');
})->with([
    'ordinary legacy request' => [[]],
    'client cannot select disconnected v4.1 allocation' => [[
        'money_model' => 'brs-4.1', 'policy_version' => 'brs-4.1-note-r05-col-r01-od11',
        'platform_fee_percent' => '2', 'investor_earnings_fee_percent' => '0',
        'allocation' => ['holders' => '0', 'spread' => '112500'],
    ]],
]);

it('debits the instalments and Rozine\'s repayment fee, sending the instalments to repayment clearing and the fee to fee revenue', function (): void {
    $fixture = repaymentPayFixture();
    repaymentPayServicing($fixture['note'], '113625', 3, '1125');
    $this->actingAs($fixture['payer'])->postJson(route('business.repayments.pay', $fixture['business']->id), repaymentPayBody($fixture['note'], '113625'))
        ->assertOk()->assertJsonPath('data.receipt.amount.amount', '113625');
    $repayment = BusinessRepayment::query()->sole();
    $lines = DB::table('ledger_lines')->join('ledger_accounts', 'ledger_accounts.id', '=', 'ledger_lines.account_id')
        ->where('ledger_lines.entry_id', LedgerEntry::query()->where('kind', 'business_repayment_debit')->sole()->id)
        ->orderBy('ledger_accounts.kind')->get(['ledger_accounts.kind', 'ledger_lines.direction', 'ledger_lines.amount'])
        ->map(fn (object $line): array => [(string) $line->kind, (string) $line->direction, (string) $line->amount])->all();

    expect([$repayment->amount, $repayment->rozine_fee, $repayment->rozine_fee_bps, $repayment->payload['rozine_fee'], $repayment->payload['rozine_fee_bps']])
        ->toBe(['113625', '1125', 100, '1125', 100])
        ->and($lines)->toBe([['business_available', 'debit', '113625'], ['repayment_clearing', 'credit', '112500'], ['repayment_fee_revenue', 'credit', '1125']])
        ->and(repaymentPayAvailable($fixture['business']->id))->toBe('86375');
});

it('keeps the exact rate of a repayment fee rounded to the franc, whatever the founders set later', function (): void {
    $fixture = repaymentPayFixture();
    // 1% of RWF 3,333 rounds to RWF 33, which read back as a rate would be 0.99%.
    repaymentPayServicing($fixture['note'], '3366', 3, '33');
    $this->actingAs($fixture['payer'])->postJson(route('business.repayments.pay', $fixture['business']->id), repaymentPayBody($fixture['note'], '3366'))->assertOk();
    DB::table('policy_settings')->upsert([['key' => 'repayment_fee', 'value' => 300, 'revision' => 2, 'updated_at' => now()]], ['key'], ['value', 'revision']);
    $treasury = User::factory()->withTwoFactor()->create();
    StaffFixture::provision($treasury, ['treasury'], 'Finance review.');
    $rate = ['unit' => 'percent', 'value' => '1%', 'listing_fee' => null, 'application_fee' => null];

    expect(app(BrowseLedger::class)->revenue($treasury->id)['charged']['repayment_fee'])->toBe([[...$rate, 'amount' => '33', 'charged_on' => '3333']])
        ->and(app(BrowseLedger::class)->charges($treasury->id)['charges'])->toHaveCount(1)
        ->and(app(BrowseLedger::class)->charges($treasury->id)['charges'][0])->toMatchArray(['stream' => 'repayment_fee', 'charged_on' => '3333', 'rate' => $rate, 'fee' => '33']);
});

it('refuses a repayment fee without the rate it was charged at, and a rollback once a rate is kept', function (): void {
    $fixture = repaymentPayFixture();
    $migration = require database_path('migrations/2026_12_26_090000_keep_each_repayment_fee_rate.php');
    $migration->down();
    expect(Schema::hasColumn('business_repayments', 'rozine_fee_bps'))->toBeFalse();
    $migration->up();

    repaymentPayServicing($fixture['note'], '3366', 3, '33', null);
    $pay = fn () => $this->withoutExceptionHandling()->actingAs($fixture['payer'])
        ->postJson(route('business.repayments.pay', $fixture['business']->id), repaymentPayBody($fixture['note'], '3366'));
    expect(fn () => DB::transaction($pay))->toThrow(QueryException::class, 'business_repayment_fee_rate')
        ->and(BusinessRepayment::query()->count())->toBe(0);

    repaymentPayServicing($fixture['note'], '3366', 3, '33');
    $pay()->assertOk();
    DB::statement('SET CONSTRAINTS ALL IMMEDIATE');
    expect(fn () => DB::transaction(fn () => $migration->down()))->toThrow(QueryException::class, 'Repayments with a recorded fee rate require a forward migration');
});

it('keeps an unpaid repayment fee off the payload and posts no fee line', function (): void {
    $fixture = repaymentPayFixture();
    repaymentPayServicing($fixture['note'], '112500', 3, '0');
    $this->actingAs($fixture['payer'])->postJson(route('business.repayments.pay', $fixture['business']->id), repaymentPayBody($fixture['note']))->assertOk();
    $repayment = BusinessRepayment::query()->sole();

    expect($repayment->rozine_fee)->toBe('0')->and($repayment->payload)->not->toHaveKey('rozine_fee')
        ->and(DB::table('ledger_lines')->where('entry_id', LedgerEntry::query()->where('kind', 'business_repayment_debit')->sole()->id)->count())->toBe(2);
});

it('refuses a stale revision, a changed total, an option not offered and a shortfall, charging nothing', function (array $body, int $status, string $code): void {
    $fixture = repaymentPayFixture('100000');
    $servicing = repaymentPayServicing($fixture['note']);

    $this->actingAs($fixture['payer'])->postJson(route('business.repayments.pay', $fixture['business']->id), [...repaymentPayBody($fixture['note']), ...$body])
        ->assertStatus($status)->assertJsonPath('code', $code);
    expect(BusinessRepayment::query()->count())->toBe(0)->and($servicing->applied)->toBe([])->and(repaymentPayAvailable($fixture['business']->id))->toBe('100000');
})->with([
    'stale revision' => [['expected_servicing_revision' => 2], 409, 'VERSION_CONFLICT'],
    'changed total' => [['quoted_total' => ['currency' => 'RWF', 'amount' => '112499']], 409, 'VERSION_CONFLICT'],
    'not offered' => [['option' => 'next_instalment'], 409, 'NOTHING_DUE'],
    'shortfall' => [[], 422, 'INSUFFICIENT_AVAILABLE_FUNDS'],
]);

it('requires the repayment permission, scopes the lookup to the payer and honours API abilities', function (): void {
    $fixture = repaymentPayFixture();
    repaymentPayServicing($fixture['note']);
    $business = $fixture['business']->id;
    $body = repaymentPayBody($fixture['note']);

    $this->actingAs($fixture['viewer'])->postJson(route('business.repayments.pay', $business), $body)->assertForbidden()->assertJsonPath('code', 'ACTION_FORBIDDEN');
    $this->actingAs($fixture['payer'])->postJson(route('business.repayments.pay', $business), $body)->assertOk();
    $lookup = route('business.repayments.operations.show', ['business' => $business, 'request_id' => $body['request_id'], 'command' => 'repayment.pay',
        'identity_context_revision' => 1]);
    $this->actingAs($fixture['payer'])->getJson($lookup)->assertOk()->assertJsonPath('code', 'REPAYMENT_RECEIVED');
    $this->actingAs($fixture['viewer'])->getJson($lookup)->assertNotFound()->assertJsonPath('code', 'OPERATION_NOT_FOUND');
    Sanctum::actingAs($fixture['payer'], ['business:read']);
    $this->postJson(route('api.v1.business.repayments.pay', $business), repaymentPayBody($fixture['note']))->assertForbidden();
});

it('finds no operation for another command and refuses to apply a repayment while no servicing domain is bound', function (): void {
    $fixture = repaymentPayFixture();
    $lookup = route('business.repayments.operations.show', ['business' => $fixture['business']->id, 'request_id' => (string) Str::uuid(),
        'command' => 'business.wallet.deposit', 'identity_context_revision' => 1]);

    $this->actingAs($fixture['payer'])->getJson($lookup)->assertNotFound()->assertJsonPath('code', 'OPERATION_NOT_FOUND');
    expect(fn () => app(UnavailableNoteServicing::class)->applyRepayment($fixture['note'], (string) Str::ulid(), 'due_now', WalletMoney::of('1'), 1))
        ->toThrow(CommandRejection::class, 'NOTE_NOT_SERVICING');
});

it('takes the servicing note lock before the wallet row lock', function (): void {
    $fixture = repaymentPayFixture();
    $servicing = repaymentPayServicing($fixture['note']);
    DB::flushQueryLog();
    DB::enableQueryLog();

    $this->actingAs($fixture['payer'])->postJson(route('business.repayments.pay', $fixture['business']->id), repaymentPayBody($fixture['note']))->assertOk();
    $walletLock = fn (string $sql): bool => str_contains($sql, '"business_wallets"') && str_contains($sql, 'for update');
    expect($servicing->statementsBeforeNoteLock)->not->toBeNull()
        ->and(array_filter($servicing->statementsBeforeNoteLock ?? [], $walletLock))->toBe([])
        ->and(array_filter(array_column(DB::getQueryLog(), 'query'), $walletLock))->not->toBe([]);
});

it('refuses a Business with no wallet before asking servicing for its note', function (): void {
    $authority = BusinessAuthorityFixture::make();
    BusinessAuthorityFixture::configure($authority);
    $business = BusinessProfile::query()->where('entity_party_id', $authority['entity'])->firstOrFail();
    $note = strtolower((string) Str::ulid());
    $servicing = repaymentPayServicing($note);

    $this->actingAs($authority['users'][0])->postJson(route('business.repayments.pay', $business->id), repaymentPayBody($note))
        ->assertStatus(422)->assertJsonPath('code', 'INSUFFICIENT_AVAILABLE_FUNDS');
    expect($servicing->statementsBeforeNoteLock)->toBeNull()->and(BusinessRepayment::query()->count())->toBe(0);
});

it('lists a repayment paid from the wallet on the Business wallet statement', function (): void {
    $fixture = repaymentPayFixture();
    repaymentPayServicing($fixture['note']);
    $this->actingAs($fixture['payer'])->postJson(route('business.repayments.pay', $fixture['business']->id), repaymentPayBody($fixture['note']))->assertOk();
    $repayment = BusinessRepayment::query()->sole();

    $csv = (string) $this->get(route('business.wallet.statement', ['business' => $fixture['business']->id, 'format' => 'csv']))->assertOk()->getContent();
    expect($csv)->toContain('"Note repayment","Internal","112500","out","RZR-'.strtoupper(substr($repayment->id, -10)).'"')
        ->and(substr_count($csv, "\r\n"))->toBe(3);
});
