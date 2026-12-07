<?php

declare(strict_types=1);

use App\Application\Wallet\MoveSaleProceeds;
use App\Application\Wallet\RecordWithdrawal;
use App\Infrastructure\Secondary\EloquentSecondaryMarket;
use App\Models\Party;
use App\Models\PrimaryHolding;
use App\Models\User;
use App\Models\WalletWithdrawal;
use Carbon\CarbonImmutable;
use Illuminate\Database\QueryException;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia;
use Tests\Support\InvestorWalletFixture;
use Tests\Support\PrimaryHoldingFixture;
use Tests\Support\PrimaryIssuanceFixture;

/*
 * BRS v4.1 LED-R07: a resale settlement pays the seller into their Sale proceeds wallet. Its money
 * moves one way only, to the main wallet at the Investor's request, or is withdrawn straight to the
 * Investor's own account; nothing can be paid into it from the main wallet.
 */
beforeEach(function (): void {
    $this->withoutVite();
    Carbon::setTestNow(CarbonImmutable::parse('2026-10-10 10:00:00', 'Africa/Kigali'));
    PrimaryIssuanceFixture::close('2026-10-09T22:30:00+00:00');
    $holding = PrimaryHolding::query()->orderBy('id')->firstOrFail();
    $this->seller = User::query()->where('party_id', $holding->party_id)->sole();
    $this->sellerMethod = InvestorWalletFixture::method(Party::query()->whereKey($holding->party_id)->sole());
    $buyer = InvestorWalletFixture::funded('1000000');
    $market = app(EloquentSecondaryMarket::class);
    $listing = $market->list($this->seller->id, 1, $holding->id, '10', '2700', (string) Str::uuid())['data']['listing'];
    PrimaryHoldingFixture::flushDeferredChecks();
    $reservation = $market->reserve($buyer['user']->id, 1, $listing['listing_id'], '4', (string) Str::uuid())['data']['reservation'];
    PrimaryHoldingFixture::flushDeferredChecks();
    $market->settle($buyer['user']->id, 1, $listing['listing_id'], $reservation['reservation_id'], (string) Str::uuid());
    PrimaryHoldingFixture::flushDeferredChecks();
    $this->walletId = (string) DB::table('investor_wallets')->where('party_id', $holding->party_id)->value('id');
    $this->bucket = fn (string $kind): string => (string) DB::table('ledger_lines')
        ->join('ledger_accounts', 'ledger_accounts.id', '=', 'ledger_lines.account_id')
        ->where('ledger_accounts.wallet_id', $this->walletId)->where('ledger_accounts.kind', $kind)
        ->selectRaw("coalesce(sum(CASE WHEN direction = 'credit' THEN amount ELSE -amount END), 0)::text AS balance")->value('balance');
    $this->move = fn (string $amount, ?string $requestId = null): array => app(MoveSaleProceeds::class)
        ->handle($this->seller->id, 1, $requestId ?? (string) Str::uuid(), ['currency' => 'RWF', 'amount' => $amount]);
    $this->withdraw = function (string $amount, string $source = 'sale_proceeds'): array {
        $result = app(RecordWithdrawal::class)->handle($this->seller->id, 1, (string) Str::uuid(), ['currency' => 'RWF', 'amount' => $amount],
            $this->sellerMethod->id, $source);
        PrimaryHoldingFixture::flushDeferredChecks();

        return $result;
    };
});

it('keeps resale money apart and shows it on the wallet page with its move action', function (): void {
    expect(($this->bucket)('investor_sale_proceeds'))->toBe('10584');

    $this->actingAs($this->seller)->get(route('investor.wallet'))->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page->component('investor/wallet')
            ->where('wallet.sale_proceeds', ['currency' => 'RWF', 'amount' => '10584'])
            ->where('allowed_actions', fn ($actions): bool => in_array('wallet.move_sale_proceeds', $actions->all(), true))
            ->where('actions.move_sale_proceeds.url', '/investor/wallet/sale-proceeds/transfers')
            ->where('links.withdraw_sale_proceeds.url', fn (string $url): bool => str_contains($url, 'source=sale_proceeds')));
});

it('moves Sale proceeds to the main wallet, never more than it holds, and replays a repeated request', function (): void {
    $before = ($this->bucket)('investor_available');
    $requestId = (string) Str::uuid();

    expect(($this->move)('20000'))->toMatchArray(['status' => 'rejected', 'code' => 'INSUFFICIENT_AVAILABLE_FUNDS'])
        ->and(app(MoveSaleProceeds::class)->handle($this->seller->id, 1, (string) Str::uuid(), ['currency' => 'USD', 'amount' => '10']))
        ->toMatchArray(['status' => 'rejected', 'code' => 'VALIDATION_FAILED'])
        ->and(($this->move)('4000', $requestId))->toMatchArray(['status' => 'completed', 'code' => 'SALE_PROCEEDS_MOVED']);
    PrimaryHoldingFixture::flushDeferredChecks();
    expect(($this->move)('4000', $requestId)['data']['transfer_id'])->toBe(DB::table('sale_proceeds_transfers')->value('id'))
        ->and(DB::table('sale_proceeds_transfers')->count())->toBe(1)
        ->and(($this->bucket)('investor_sale_proceeds'))->toBe('6584')
        ->and(($this->bucket)('investor_available'))->toBe((string) ((int) $before + 4000));

    $moveId = (string) Str::uuid();
    $this->actingAs($this->seller)->postJson(route('investor.wallet.sale_proceeds.move'), ['request_id' => $moveId,
        'identity_context_revision' => 1, 'amount' => ['currency' => 'RWF', 'amount' => '6584']])->assertOk()
        ->assertJsonPath('code', 'SALE_PROCEEDS_MOVED')->assertJsonPath('data.receipt.amount.amount', '6584');
    // A lost answer is read back by the same request id, and a move is never found as a withdrawal.
    $this->getJson(route('investor.wallet.operations.show', ['request_id' => $moveId, 'command' => 'wallet.move_sale_proceeds', 'identity_context_revision' => 1]))
        ->assertOk()->assertJsonPath('code', 'SALE_PROCEEDS_MOVED');
    $this->getJson(route('investor.wallet.operations.show', ['request_id' => $moveId, 'command' => 'wallet.withdraw', 'identity_context_revision' => 1]))
        ->assertNotFound();
    expect(($this->bucket)('investor_sale_proceeds'))->toBe('0');
    $this->get(route('investor.wallet'))->assertInertia(fn (AssertableInertia $page) => $page
        ->where('allowed_actions', fn ($actions): bool => ! in_array('wallet.move_sale_proceeds', $actions->all(), true)));
});

it('withdraws Sale proceeds straight to the investor account and returns a failed one to Sale proceeds', function (): void {
    $available = ($this->bucket)('investor_available');
    $first = ($this->withdraw)('5000');
    expect($first)->toMatchArray(['status' => 'completed', 'code' => 'WITHDRAWAL_RECORDED'])
        ->and(WalletWithdrawal::query()->whereKey($first['data']['withdrawal_id'])->value('source_bucket'))->toBe('investor_sale_proceeds')
        ->and(($this->bucket)('investor_sale_proceeds'))->toBe('5584')
        ->and(($this->bucket)('investor_available'))->toBe($available);

    InvestorWalletFixture::settleWithdrawal((string) $first['data']['withdrawal_id'], 'failed');
    PrimaryHoldingFixture::flushDeferredChecks();
    expect(($this->bucket)('investor_sale_proceeds'))->toBe('10584')->and(($this->bucket)('investor_available'))->toBe($available);

    $second = ($this->withdraw)('10584');
    InvestorWalletFixture::settleWithdrawal((string) $second['data']['withdrawal_id']);
    PrimaryHoldingFixture::flushDeferredChecks();
    expect(($this->bucket)('investor_sale_proceeds'))->toBe('0')
        ->and(($this->withdraw)('1000')['code'])->toBe('VALIDATION_FAILED');
});

it('quotes a Sale proceeds withdrawal against Sale proceeds only', function (): void {
    $this->actingAs($this->seller)->get(route('investor.wallet', ['kind' => 'withdraw', 'source' => 'sale_proceeds', 'amount' => '20000']))->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page->where('funding.withdrawal.source', 'sale_proceeds')
            ->where('funding.withdrawal.quote.refusal', 'INSUFFICIENT_AVAILABLE_FUNDS'));
    $this->get(route('investor.wallet', ['kind' => 'withdraw', 'source' => 'sale_proceeds', 'amount' => '10000']))
        ->assertInertia(fn (AssertableInertia $page) => $page->where('funding.withdrawal.quote.refusal', null));
});

it('refuses any posting that pays into Sale proceeds from the main wallet', function (): void {
    $entry = strtolower((string) Str::ulid());
    $available = (string) DB::table('ledger_accounts')->where('wallet_id', $this->walletId)->where('kind', 'investor_available')->value('id');
    $proceeds = (string) DB::table('ledger_accounts')->where('wallet_id', $this->walletId)->where('kind', 'investor_sale_proceeds')->value('id');

    expect(fn () => DB::transaction(function () use ($entry, $available, $proceeds): void {
        $transfer = strtolower((string) Str::ulid());
        $operation = strtolower((string) Str::ulid());
        DB::table('sale_proceeds_transfers')->insert(['id' => $transfer, 'wallet_id' => $this->walletId, 'party_id' => $this->seller->party_id,
            'amount' => '100', 'operation_id' => $operation, 'request_id' => (string) Str::uuid(), 'actor_user_id' => $this->seller->id,
            'created_at' => now()]);
        DB::table('ledger_entries')->insert(['id' => $entry, 'wallet_id' => $this->walletId, 'kind' => 'sale_proceeds_transfer', 'source_type' => 'sale_proceeds_transfer',
            'source_id' => $transfer, 'origin_operation_id' => $operation,
            'currency' => 'RWF', 'payload' => '{}', 'sha256' => str_repeat('0', 64), 'created_at' => now()]);
        DB::table('ledger_lines')->insert([
            ['id' => strtolower((string) Str::ulid()), 'entry_id' => $entry, 'account_id' => $available, 'direction' => 'debit', 'amount' => '100', 'created_at' => now()],
            ['id' => strtolower((string) Str::ulid()), 'entry_id' => $entry, 'account_id' => $proceeds, 'direction' => 'credit', 'amount' => '100', 'created_at' => now()],
        ]);
        DB::statement('SET CONSTRAINTS ALL IMMEDIATE');
    }))->toThrow(QueryException::class, 'Sale proceeds');
    expect(DB::table('sale_proceeds_transfers')->count())->toBe(0);
});

it('keeps every recorded transfer immutable', function (): void {
    ($this->move)('100');
    PrimaryHoldingFixture::flushDeferredChecks();

    expect(fn () => DB::transaction(fn () => DB::table('sale_proceeds_transfers')->update(['amount' => '1'])))->toThrow(QueryException::class, 'immutable')
        ->and(fn () => DB::transaction(fn () => DB::table('sale_proceeds_transfers')->delete()))->toThrow(QueryException::class, 'immutable');
});
