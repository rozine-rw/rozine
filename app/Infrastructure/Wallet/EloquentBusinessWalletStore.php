<?php

declare(strict_types=1);

namespace App\Infrastructure\Wallet;

use App\Application\Business\Contracts\BusinessNoticeAudience;
use App\Application\Business\Contracts\CampaignTitles;
use App\Application\Business\Contracts\NoteServicing;
use App\Application\Business\WithBusinessAuthority;
use App\Application\Identity\Contracts\PartyNotices;
use App\Application\Operations\Contracts\CanonicalJson;
use App\Application\Operations\Contracts\OperationJournal;
use App\Application\Wallet\Contracts\BusinessWalletStore;
use App\Application\Wallet\Contracts\BusinessWithdrawals;
use App\Application\Wallet\Contracts\DepositProvider;
use App\Application\Wallet\DepositInstruction;
use App\Application\Wallet\SyntheticDepositAdmission;
use App\Application\Wallet\SyntheticWalletGuard;
use App\Application\Wallet\VerifiedDepositEvent;
use App\Domain\Identity\PartyNoticeKind;
use App\Domain\Operations\CommandRejection;
use App\Domain\Operations\OperationResult;
use App\Domain\Wallet\DepositOutcome;
use App\Domain\Wallet\DepositPolicyTerms;
use App\Domain\Wallet\JournalEntry;
use App\Domain\Wallet\WalletBalance;
use App\Domain\Wallet\WalletMoney;
use App\Models\BusinessDepositCredit;
use App\Models\BusinessDepositDispatch;
use App\Models\BusinessDepositIntent;
use App\Models\BusinessFundingMethod;
use App\Models\BusinessProviderEvent;
use App\Models\BusinessRepayment;
use App\Models\BusinessWallet;
use App\Models\BusinessWithdrawal;
use App\Models\DepositPolicy;
use App\Models\LedgerEntry;
use App\Models\LedgerLine;
use Carbon\CarbonImmutable;
use Closure;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use RuntimeException;

/**
 * The Business servicing wallet adapter (S4-A1). Lock order: the Business profile and the actor's
 * current authority, then the Business wallet, then an intent. Every journal entry is keyed by the
 * acting Party, never by the Business, and targets the Business wallet. A deposit writes its intent,
 * queued dispatch row and receipt in one transaction and never touches the ledger.
 *
 * @phpstan-import-type Business from \App\Application\Business\Contracts\BusinessAuthorityStore
 *
 * @phpstan-type Policy array{model: DepositPolicy, terms: DepositPolicyTerms}
 */
final class EloquentBusinessWalletStore implements BusinessWalletStore
{
    public function __construct(private WithBusinessAuthority $authority, private OperationJournal $journal, private CanonicalJson $json,
        private DepositProvider $provider, private SyntheticWalletGuard $guard, private NoteServicing $servicing, private SyntheticDepositAdmission $admission,
        private PartyNotices $notices, private BusinessNoticeAudience $audience, private BusinessWithdrawals $withdrawals,
        private CampaignTitles $titles) {}

    /**
     * @param  array{kind?: string|null, amount?: string|null, movement?: string|null, before?: string|null, receipt?: string|null, from?: string|null, to?: string|null}  $query
     * @return array<string, mixed>
     */
    public function page(int $userId, int $contextRevision, string $businessId, array $query): array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'business.view', null,
            function (array $business, array $identity) use ($query): array {
                $wallet = BusinessWallet::query()->where('business_id', $business['id'])->first();
                $policy = $this->applicablePolicy();
                $methods = $this->verifiedMethods($business['id']);
                $partyId = (string) ($identity['party']['id'] ?? '');
                $admitted = $methods->isNotEmpty() && $this->admission->admitsBusiness($business['id']);
                $allowed = array_values(array_filter([
                    $policy !== null && $admitted && $this->permits($business, $partyId, 'business.wallet.deposit') ? 'business.wallet.deposit' : null,
                    $admitted && $this->withdrawals->offered() && $this->permits($business, $partyId, 'business.wallet.withdraw') ? 'business.wallet.withdraw' : null,
                ]));
                $kind = in_array($query['kind'] ?? null, ['deposit', 'withdraw'], true) ? $query['kind'] : null;
                $movement = in_array($query['movement'] ?? null, ['external', 'internal'], true) ? $query['movement'] : 'all';
                $range = ['from' => $query['from'] ?? null, 'to' => $query['to'] ?? null];
                $history = match (true) {
                    $wallet === null => ['items' => [], 'next_before' => null],
                    $movement === 'internal' => $this->repaymentHistory($wallet, $query['before'] ?? null, $range['from'], $range['to']),
                    $movement === 'external' => $this->history($wallet, $query['before'] ?? null, $range['from'], $range['to']),
                    default => $this->allHistory($wallet, $query['before'] ?? null, $range['from'], $range['to']),
                };
                $withdrawals = $this->withdrawals->view($wallet?->id, $methods->isNotEmpty(), $kind === 'withdraw', $query['amount'] ?? null, $query['receipt'] ?? null);

                return ['identity_context_revision' => $identity['context_revision'], 'allowed_actions' => $allowed,
                    'business' => ['id' => $business['id'], 'name' => $business['profile']['name']],
                    'wallet' => [...$this->balances($wallet), 'pending_withdrawals' => $withdrawals['pending']],
                    'funding' => ['kind' => $kind, 'policy' => $policy === null ? null : [
                        'version' => $policy['terms']->version, 'synthetic' => $policy['terms']->synthetic, 'fee' => $policy['terms']->fee->money(),
                        'minimum' => $policy['terms']->minimum?->money(), 'maximum' => $policy['terms']->maximum?->money()],
                        'withdrawal' => $withdrawals['withdrawal'],
                        'methods' => $methods->map(fn (BusinessFundingMethod $method): array => $this->method($method))->values()->all(), 'picks' => [],
                        'quote' => $this->quote($policy, $methods->isNotEmpty(), $kind, $query['amount'] ?? null)],
                    'deposits' => $wallet === null ? [] : $this->deposits($wallet), 'withdrawals' => $withdrawals['withdrawals'],
                    'history' => ['movement' => $movement, 'range' => $range, ...$history],
                    'receipt' => $wallet === null ? null : ($this->openedReceipt($wallet, $query['receipt'] ?? null) ?? $withdrawals['receipt'])];
            });
    }

    public function summary(int $userId, int $contextRevision, string $businessId): array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'business.view', null, function (array $business): array {
            $wallet = BusinessWallet::query()->where('business_id', $business['id'])->first();
            $repaid = (string) BusinessRepayment::query()->where('business_id', $business['id'])->selectRaw('coalesce(sum(amount), 0)::text AS repaid')->value('repaid');

            return ['available' => $this->balances($wallet)['available'], 'repaid' => WalletMoney::of($repaid)->money()];
        });
    }

    public function methods(int $userId, int $contextRevision, string $businessId): array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'business.view', null,
            fn (array $business): array => array_values($this->verifiedMethods($business['id'])->map(fn (BusinessFundingMethod $method): array => $this->method($method))->all()));
    }

    public function statement(int $userId, int $contextRevision, string $businessId, ?string $from, ?string $to): array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'business.view', null, function (array $business) use ($from, $to): array {
            $wallet = BusinessWallet::query()->where('business_id', $business['id'])->first();
            $rows = [];
            if ($wallet !== null) {
                foreach ($this->recordedBetween(BusinessDepositCredit::query()->where('wallet_id', $wallet->id), $from, $to)->orderByDesc('id')->get() as $credit) {
                    $entry = $this->historyEntry($credit);
                    $rows[] = ['occurred_at' => (string) $entry['occurred_at'], 'movement' => 'external', 'kind' => 'deposit', 'deal_name' => null,
                        'counterparty' => (string) $entry['counterparty'], 'direction' => 'in', 'amount' => WalletMoney::of($credit->amount)->money(),
                        'reference' => (string) $this->creditReceipt($credit)['reference']];
                }
                $payouts = $this->recordedBetween(LedgerEntry::query()->where('wallet_id', $wallet->id)->where('kind', 'business_withdrawal_payout')
                    ->where('source_type', 'business_withdrawal'), $from, $to)->orderByDesc('id')->get();
                $withdrawals = BusinessWithdrawal::query()->whereIn('id', $payouts->pluck('source_id'))->get()->keyBy('id');
                $methods = BusinessFundingMethod::query()->whereIn('id', $withdrawals->pluck('method_id'))->get()->keyBy('id');
                foreach ($payouts as $payout) {
                    $withdrawal = $withdrawals->get($payout->source_id) ?? throw new RuntimeException('WALLET_WITHDRAWAL_INTEGRITY_FAILED');
                    $method = $methods->get($withdrawal->method_id) ?? throw new RuntimeException('WALLET_WITHDRAWAL_INTEGRITY_FAILED');
                    $rows[] = ['occurred_at' => (string) $payout->payload['recorded_at'], 'movement' => 'external', 'kind' => 'withdrawal', 'deal_name' => null,
                        'counterparty' => $method->label.' '.$method->masked, 'direction' => 'out', 'amount' => WalletMoney::of($withdrawal->amount)->money(),
                        'reference' => 'RZW-'.strtoupper(substr($payout->id, -10))];
                }
                foreach ($this->recordedBetween(BusinessRepayment::query()->where('wallet_id', $wallet->id), $from, $to)->orderByDesc('id')->get() as $repayment) {
                    $rows[] = ['occurred_at' => (string) $repayment->payload['recorded_at'], 'movement' => 'internal', 'kind' => 'repayment', 'deal_name' => null,
                        'counterparty' => null, 'direction' => 'out', 'amount' => WalletMoney::of($repayment->amount)->money(),
                        'reference' => 'RZR-'.strtoupper(substr($repayment->id, -10))];
                }
            }
            usort($rows, fn (array $left, array $right): int => [CarbonImmutable::parse($right['occurred_at']), $right['reference']]
                <=> [CarbonImmutable::parse($left['occurred_at']), $left['reference']]);

            return ['generated_at' => now()->utc()->toIso8601String(), 'from' => $from, 'to' => $to, 'rows' => $rows];
        });
    }

    /**
     * @param  array{currency: string, amount: string}  $amount
     * @return array<string, mixed>
     */
    public function deposit(int $userId, int $contextRevision, string $businessId, string $requestId, array $amount, string $methodId): array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'business.wallet.deposit', null,
            function (array $business, array $identity) use ($userId, $contextRevision, $businessId, $requestId, $amount, $methodId): array {
                $partyId = (string) ($identity['party']['id'] ?? throw new CommandRejection('BUSINESS_NOT_FOUND', 404));
                $wallet = $this->lockWallet($business['id']);
                $input = ['identity_context_revision' => $contextRevision, 'amount' => ['currency' => $amount['currency'], 'amount' => $amount['amount']], 'method_id' => $methodId];

                return $this->journal->execute('party:'.$partyId, $userId, 'business.wallet.deposit', $requestId, 'business_wallet', $wallet->id, $input,
                    function () use ($userId, $contextRevision, $businessId): void {
                        $this->authority->handle($userId, $contextRevision, $businessId, 'business.wallet.deposit', null, fn (): bool => true);
                    },
                    function (string $operationId) use ($wallet, $business, $partyId, $userId, $requestId, $amount, $methodId): OperationResult {
                        $data = ['wallet_id' => $wallet->id];
                        $policy = $this->applicablePolicy() ?? throw new CommandRejection('POLICY_INPUT_REQUIRED', data: $data);
                        if (! $this->admission->admitsBusiness($business['id'])) {
                            throw new CommandRejection('SYNTHETIC_BUSINESS_FUNDING_OFF', 403, data: $data);
                        }
                        $method = $this->verifiedMethods($business['id'])->firstWhere('id', $methodId)
                            ?? throw new CommandRejection('DEPOSIT_METHOD_UNVERIFIED', data: $data);
                        $money = $amount['currency'] === 'RWF' ? WalletMoney::fromInput($amount['amount']) : null;
                        $error = $money === null ? 'Enter a whole RWF amount of at most 12 digits.' : $policy['terms']->boundsError($money);
                        if ($money === null || $error !== null) {
                            throw new CommandRejection('VALIDATION_FAILED', 422, fieldErrors: ['amount' => [(string) $error]], data: $data);
                        }
                        $intent = $this->recordIntent($wallet, $partyId, $method, $policy, $money, $operationId, $requestId, $userId);

                        return new OperationResult('DEPOSIT_INTENT_RECORDED', [...$data, 'intent_id' => $intent->id,
                            'receipt' => $this->intentReceipt($intent)], 1, policyVersion: $policy['terms']->version);
                    });
            });
    }

    /** @return array<string, mixed> */
    public function findDeposit(int $userId, int $contextRevision, string $businessId, string $requestId): array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'business.view', null,
            function (array $business, array $identity) use ($requestId): array {
                $partyId = (string) ($identity['party']['id'] ?? throw new CommandRejection('OPERATION_NOT_FOUND', 404));
                $walletId = BusinessWallet::query()->where('business_id', $business['id'])->value('id');

                return $this->journal->find('party:'.$partyId, 'business.wallet.deposit', $requestId, function (string $type, string $id) use ($walletId): void {
                    ($type === 'business_wallet' && $id === $walletId) || throw new CommandRejection('OPERATION_NOT_FOUND', 404);
                });
            });
    }

    /**
     * Lock order: the Business and the actor's authority, the note's servicing state, then the
     * Business wallet and the ledger. The server's total for the option must equal the quoted total
     * at the quoted servicing revision, and the wallet must cover it; nothing is charged otherwise.
     *
     * @param  array{currency: string, amount: string}  $quotedTotal
     * @return array<string, mixed>
     */
    public function pay(int $userId, int $contextRevision, string $businessId, string $requestId, string $noteId, string $option,
        int $expectedRevision, array $quotedTotal): array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'repayment.pay', null,
            function (array $business, array $identity) use ($userId, $contextRevision, $businessId, $requestId, $noteId, $option, $expectedRevision, $quotedTotal): array {
                $partyId = (string) ($identity['party']['id'] ?? throw new CommandRejection('BUSINESS_NOT_FOUND', 404));
                // Only the wallet's identity here: its row lock waits until servicing holds the note.
                $walletId = BusinessWallet::query()->where('business_id', $business['id'])->value('id')
                    ?? throw new CommandRejection('INSUFFICIENT_AVAILABLE_FUNDS', 422);
                $input = ['identity_context_revision' => $contextRevision, 'note_id' => $noteId, 'option' => $option,
                    'expected_servicing_revision' => $expectedRevision, 'quoted_total' => ['currency' => $quotedTotal['currency'], 'amount' => $quotedTotal['amount']]];

                return $this->journal->execute('party:'.$partyId, $userId, 'repayment.pay', $requestId, 'business_wallet', $walletId, $input,
                    function () use ($userId, $contextRevision, $businessId): void {
                        $this->authority->handle($userId, $contextRevision, $businessId, 'repayment.pay', null, fn (): bool => true);
                    },
                    function (string $operationId) use ($walletId, $business, $partyId, $userId, $requestId, $noteId, $option, $expectedRevision, $quotedTotal): OperationResult {
                        $quote = $this->servicing->lockForPayment($business['id'], $noteId) ?? throw new CommandRejection('NOTE_NOT_SERVICING', 404);
                        $wallet = BusinessWallet::query()->whereKey($walletId)->lockForUpdate()->sole();
                        if ($quote->revision !== $expectedRevision) {
                            throw new CommandRejection('VERSION_CONFLICT', 409, $quote->revision);
                        }
                        $offered = $quote->options[$option] ?? throw new CommandRejection('NOTHING_DUE', 409, $quote->revision);
                        $quoted = $quotedTotal['currency'] === 'RWF' ? WalletMoney::fromInput($quotedTotal['amount']) : null;
                        if ($quoted === null || $quoted->compareTo($offered['total']) !== 0) {
                            throw new CommandRejection('VERSION_CONFLICT', 409, $quote->revision);
                        }
                        if ($this->available($wallet)->compareTo($offered['total']) < 0) {
                            throw new CommandRejection('INSUFFICIENT_AVAILABLE_FUNDS', 422, $quote->revision);
                        }
                        $repayment = $this->recordRepayment($wallet, $partyId, $quote->noteId, $quote->title, $option, $offered['total'], $quote->revision,
                            $operationId, $requestId, $userId, $offered['instalment_indexes'], $offered['fee'] ?? WalletMoney::zero(), $offered['fee_bps'] ?? null);
                        $revision = $this->servicing->applyRepayment($quote->noteId, $repayment->id, $option, $offered['total'], $quote->revision);
                        $this->notices->record($this->audience->entityParty($business['id']), PartyNoticeKind::BusinessRepaymentReceived,
                            ['amount' => $offered['total']->amount(), 'currency' => 'RWF', 'business_id' => $business['id'], 'repayment_id' => $repayment->id,
                                'title' => $quote->title, 'instalments' => implode(', ', $offered['instalment_indexes'])],
                            'business-repayment:'.$repayment->id);

                        return new OperationResult('REPAYMENT_RECEIVED', ['repayment_id' => $repayment->id, 'note_id' => $quote->noteId,
                            'receipt' => $this->repaymentReceipt($repayment, $revision)], $revision);
                    });
            });
    }

    /** @return array<string, mixed> */
    public function findRepayment(int $userId, int $contextRevision, string $businessId, string $requestId): array
    {
        return $this->authority->handle($userId, $contextRevision, $businessId, 'business.view', null,
            function (array $business, array $identity) use ($requestId): array {
                $partyId = (string) ($identity['party']['id'] ?? throw new CommandRejection('OPERATION_NOT_FOUND', 404));
                $walletId = BusinessWallet::query()->where('business_id', $business['id'])->value('id');

                return $this->journal->find('party:'.$partyId, 'repayment.pay', $requestId, function (string $type, string $id) use ($walletId): void {
                    ($type === 'business_wallet' && $id === $walletId) || throw new CommandRejection('OPERATION_NOT_FOUND', 404);
                });
            });
    }

    /** @return list<DepositInstruction> */
    public function claimDispatches(?string $intentId, int $limit, bool $resendInterrupted, string $environment): array
    {
        return DB::transaction(function () use ($intentId, $limit, $resendInterrupted, $environment): array {
            $queued = $this->queuedDispatches($intentId)->orderBy('id')->limit($limit)->lock('FOR UPDATE SKIP LOCKED')->pluck('intent_id')->all();
            $interrupted = $resendInterrupted && count($queued) < $limit ? $this->interruptedDispatches($intentId)
                ->orderBy('id')->limit($limit - count($queued))->lock('FOR UPDATE SKIP LOCKED')->pluck('intent_id')->all() : [];
            foreach ($queued as $queuedIntent) {
                (new BusinessDepositDispatch)->forceFill(['intent_id' => $queuedIntent, 'phase' => 'claimed', 'created_at' => now('UTC')])->save();
            }

            return array_values(BusinessDepositIntent::query()->whereIn('id', [...$queued, ...$interrupted])->orderBy('id')->get()
                ->map(fn (BusinessDepositIntent $intent): DepositInstruction => new DepositInstruction($intent->id, $intent->operation_id,
                    $intent->provider_reference, $this->intentPayload($intent)['amount'], $intent->currency, $environment))->all());
        }, 3);
    }

    public function claimableDispatches(bool $resendInterrupted): int
    {
        return $this->queuedDispatches(null)->count() + ($resendInterrupted ? $this->interruptedDispatches(null)->count() : 0);
    }

    /**
     * Queued dispatches no claim has taken yet.
     *
     * @return Builder<BusinessDepositDispatch>
     */
    private function queuedDispatches(?string $intentId): Builder
    {
        return BusinessDepositDispatch::query()->where('phase', 'queued')
            ->whereNotIn('intent_id', BusinessDepositDispatch::query()->where('phase', 'claimed')->select('intent_id'))
            ->when($intentId !== null, fn (Builder $query) => $query->where('intent_id', $intentId));
    }

    /**
     * Claims still without a send outcome five minutes on: their send was interrupted.
     *
     * @return Builder<BusinessDepositDispatch>
     */
    private function interruptedDispatches(?string $intentId): Builder
    {
        return BusinessDepositDispatch::query()->where('phase', 'claimed')
            ->whereNotIn('intent_id', BusinessDepositDispatch::query()->whereIn('phase', ['acknowledged', 'unacknowledged'])->select('intent_id'))
            ->where('created_at', '<', now()->subMinutes(5))->when($intentId !== null, fn (Builder $query) => $query->where('intent_id', $intentId));
    }

    public function recordDispatch(string $intentId, bool $acknowledged): void
    {
        DB::insert("INSERT INTO business_deposit_dispatches (id, intent_id, phase, created_at) VALUES (?, ?, ?, now())
            ON CONFLICT (intent_id) WHERE phase IN ('acknowledged', 'unacknowledged') DO NOTHING",
            [strtolower((string) Str::ulid()), $intentId, $acknowledged ? 'acknowledged' : 'unacknowledged']);
    }

    /** @return array{disposition: string, state: string, credited: bool, replayed: bool} */
    public function applyOutcome(VerifiedDepositEvent $event, string $environment): array
    {
        return DB::transaction(function () use ($event, $environment): array {
            DB::select('SELECT pg_advisory_xact_lock(hashtextextended(?, 0))', ['wallet-provider-event|'.$event->provider.'|'.$event->eventId]);
            $intentId = DB::table('provider_references')->where('provider', $event->provider)
                ->where('reference_sha256', hash('sha256', $event->providerReference))->where('owner', 'business')->value('intent_id')
                ?? throw new CommandRejection('DEPOSIT_REFERENCE_UNKNOWN', 404);
            $walletId = BusinessDepositIntent::query()->whereKey($intentId)->value('wallet_id') ?? throw new CommandRejection('DEPOSIT_REFERENCE_UNKNOWN', 404);
            BusinessWallet::query()->whereKey($walletId)->lockForUpdate()->sole();
            $intent = BusinessDepositIntent::query()->whereKey($intentId)->lockForUpdate()->sole();
            $this->intentPayload($intent);
            $existing = BusinessProviderEvent::query()->where('provider', $event->provider)->where('provider_event_id', $event->eventId)->get();
            $replay = $existing->firstWhere('content_sha256', $event->contentSha256);
            if ($replay !== null) {
                return ['disposition' => $replay->disposition, 'state' => $this->currentState($intent->id), 'credited' => false, 'replayed' => true];
            }
            // Provider event keys are one namespace across owners: a key the other owner already consumed is a conflict here.
            $consumedElsewhere = DB::table('wallet_provider_events')->where('provider', $event->provider)->where('provider_event_id', $event->eventId)->exists()
                || DB::table('wallet_withdrawal_events')->where('provider', $event->provider)->where('provider_event_id', $event->eventId)->exists()
                || DB::table('business_withdrawal_events')->where('provider', $event->provider)->where('provider_event_id', $event->eventId)->exists();
            $current = $this->currentState($intent->id);
            $outcome = DepositOutcome::transition($current, $event->state);
            $disposition = match (true) {
                $existing->isNotEmpty() || $consumedElsewhere => 'key_conflict',
                $event->environment !== $environment || $event->currency !== $intent->currency || $event->amount !== $intent->amount => 'mismatch',
                default => $outcome->disposition,
            };
            $record = new BusinessProviderEvent;
            $record->forceFill(['provider' => $event->provider, 'provider_event_id' => $event->eventId, 'intent_id' => $intent->id,
                'content_sha256' => $event->contentSha256, 'state' => $event->state, 'amount' => $event->amount, 'currency' => $event->currency,
                'environment' => $event->environment, 'observed_at' => $event->observedAt, 'disposition' => $disposition, 'evidence' => $event->evidence,
                'created_at' => now('UTC')])->save();
            $credited = $disposition === 'applied' && $outcome->credits();
            if ($credited) {
                $this->postCredit($intent, $record);
            }

            return ['disposition' => $disposition, 'state' => $disposition === 'applied' ? $outcome->state : $current, 'credited' => $credited, 'replayed' => false];
        }, 3);
    }

    public function afterCommit(Closure $callback): void
    {
        DB::afterCommit($callback);
    }

    public function transactionOpen(): bool
    {
        return app('db.transactions')->callbackApplicableTransactions()->isNotEmpty();
    }

    /**
     * Whether the actor's current mandate grants a wallet permission. The page never throws on a
     * missing permission: it only withholds the action.
     *
     * @param  Business  $business
     */
    private function permits(array $business, string $partyId, string $permission): bool
    {
        foreach ($business['mandate']['people'] as $person) {
            if ($person['party_id'] === $partyId && in_array($permission, $person['permissions'], true)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Ledger-derived spendable balance. Pending deposits are recorded intents with no final outcome,
     * outside `available` because nothing has been credited for them.
     *
     * @return array<string, mixed>
     */
    private function balances(?BusinessWallet $wallet): array
    {
        $sums = $wallet === null ? collect() : DB::table('ledger_lines')->join('ledger_accounts', 'ledger_accounts.id', '=', 'ledger_lines.account_id')
            ->where('ledger_accounts.wallet_id', $wallet->id)->where('ledger_accounts.kind', 'business_available')->groupBy('ledger_lines.direction')
            ->selectRaw('ledger_lines.direction AS direction, sum(ledger_lines.amount)::text AS total')->get()
            ->mapWithKeys(fn (object $row): array => [(string) $row->direction => (string) $row->total]);
        $available = WalletBalance::bucket(WalletMoney::of($sums['credit'] ?? '0'), WalletMoney::of($sums['debit'] ?? '0'));
        $final = BusinessProviderEvent::query()->where('disposition', 'applied')->whereIn('state', ['succeeded', 'failed'])->select('intent_id');
        $pending = $wallet === null ? '0' : (string) BusinessDepositIntent::query()->where('wallet_id', $wallet->id)->whereNotIn('id', $final)
            ->selectRaw('coalesce(sum(amount), 0)::text AS pending')->value('pending');

        return ['revision' => $wallet === null ? 0 : LedgerEntry::query()->where('wallet_id', $wallet->id)->count(), 'status' => 'active',
            'restriction' => null, 'available' => $available->money(), 'pending_deposits' => WalletMoney::of($pending)->money()];
    }

    /**
     * The server's reading of an entered amount under the applicable policy. No policy, no quote.
     *
     * @param  Policy|null  $policy
     * @return array<string, mixed>|null
     */
    private function quote(?array $policy, bool $hasMethod, ?string $kind, ?string $amount): ?array
    {
        if ($kind !== 'deposit' || $amount === null || $amount === '' || $policy === null) {
            return null;
        }
        $terms = $policy['terms'];
        $money = WalletMoney::fromInput(ltrim($amount, '0'));
        if ($money === null) {
            return ['amount' => WalletMoney::zero()->money(), 'fee' => $terms->fee->money(), 'credited' => WalletMoney::zero()->money(), 'refusal' => 'VALIDATION_FAILED'];
        }
        $refusal = ! $hasMethod ? 'DEPOSIT_METHOD_UNVERIFIED' : ($terms->boundsError($money) === null ? null : 'VALIDATION_FAILED');

        return ['amount' => $money->money(), 'fee' => $terms->fee->money(),
            'credited' => ($money->compareTo($terms->fee) > 0 ? $terms->credited($money) : WalletMoney::zero())->money(), 'refusal' => $refusal];
    }

    /**
     * The latest deposits, pending and unknown first, each with its intent receipt and, only after a
     * verified success, its separate credit receipt.
     *
     * @return list<array<string, mixed>>
     */
    private function deposits(BusinessWallet $wallet, ?string $only = null): array
    {
        $intents = BusinessDepositIntent::query()->where('wallet_id', $wallet->id)->when($only !== null, fn ($query) => $query->whereKey($only))
            ->orderByDesc('id')->limit(20)->get();
        $credits = BusinessDepositCredit::query()->whereIn('intent_id', $intents->pluck('id'))->get()->keyBy('intent_id');
        $methods = BusinessFundingMethod::query()->whereIn('id', $intents->pluck('method_id'))->get()->keyBy('id');
        $deposits = $intents->map(function (BusinessDepositIntent $intent) use ($credits, $methods): array {
            $credit = $credits->get($intent->id);

            return ['id' => $intent->id, 'request_id' => $intent->request_id, 'amount' => WalletMoney::of($intent->amount)->money(),
                'method' => $this->method($methods->get($intent->method_id) ?? throw new RuntimeException('WALLET_DEPOSIT_INTEGRITY_FAILED')),
                'created_at' => $this->intentPayload($intent)['recorded_at'], 'state' => $this->currentState($intent->id),
                'intent_receipt' => $this->intentReceipt($intent), 'credit_receipt' => $credit === null ? null : $this->creditReceipt($credit)];
        });

        return array_values($deposits->sortBy(fn (array $deposit): int => DepositOutcome::isFinal($deposit['state']) ? 1 : 0)->values()->all());
    }

    /**
     * External cash movements: each credited deposit in the range, newest first, twenty to a page.
     *
     * @return array{items: list<array<string, mixed>>, next_before: string|null}
     */
    private function history(BusinessWallet $wallet, ?string $before, ?string $from, ?string $to): array
    {
        $credits = $this->recordedBetween(BusinessDepositCredit::query()->where('wallet_id', $wallet->id), $from, $to)
            ->when($before !== null, fn ($query) => $query->where('id', '<', $before))->orderByDesc('id')->limit(21)->get();
        $page = $credits->take(20);

        return ['items' => array_values($page->map(fn (BusinessDepositCredit $credit): array => $this->historyEntry($credit))->all()),
            'next_before' => $credits->count() > 20 ? $page->last()?->id : null];
    }

    /**
     * Every movement, deposits and repayments together, newest first, twenty to a page (QA #643).
     * Both are ULID-keyed, so one `before` cursor pages through the merged list.
     *
     * @return array{items: list<array<string, mixed>>, next_before: string|null}
     */
    private function allHistory(BusinessWallet $wallet, ?string $before, ?string $from, ?string $to): array
    {
        $deposits = $this->history($wallet, $before, $from, $to)['items'];
        $repayments = $this->repaymentHistory($wallet, $before, $from, $to)['items'];
        $more = $this->recordedBetween(BusinessDepositCredit::query()->where('wallet_id', $wallet->id), $from, $to)
            ->when($before !== null, fn ($query) => $query->where('id', '<', $before))->count()
            + $this->recordedBetween(BusinessRepayment::query()->where('wallet_id', $wallet->id), $from, $to)
                ->when($before !== null, fn ($query) => $query->where('id', '<', $before))->count() > 20;
        $items = [...$deposits, ...$repayments];
        usort($items, fn (array $left, array $right): int => strcmp((string) $right['id'], (string) $left['id']));
        $page = array_slice($items, 0, 20);

        return ['items' => $page, 'next_before' => $more && $page !== [] ? (string) $page[array_key_last($page)]['id'] : null];
    }

    /**
     * Internal movements: each repayment paid from the wallet in the range, newest first, twenty to a page.
     *
     * @return array{items: list<array<string, mixed>>, next_before: string|null}
     */
    private function repaymentHistory(BusinessWallet $wallet, ?string $before, ?string $from, ?string $to): array
    {
        $repayments = $this->recordedBetween(BusinessRepayment::query()->where('wallet_id', $wallet->id), $from, $to)
            ->when($before !== null, fn ($query) => $query->where('id', '<', $before))->orderByDesc('id')->limit(21)->get();
        $page = $repayments->take(20);

        return ['items' => array_values($page->map(fn (BusinessRepayment $repayment): array => $this->repaymentEntry($repayment))->all()),
            'next_before' => $repayments->count() > 20 ? $page->last()?->id : null];
    }

    /** @return array<string, mixed> */
    private function repaymentEntry(BusinessRepayment $repayment): array
    {
        // Repayments recorded before the title was sealed into the payload read it from the campaign.
        $title = (string) ($repayment->payload['note_title'] ?? $this->titles->title(strtoupper($repayment->note_id)));
        /** @var list<int> $indexes */
        $indexes = $repayment->payload['instalment_indexes'];

        $entry = ['id' => $repayment->id, 'movement' => 'internal', 'kind' => 'repayment', 'direction' => 'out', 'amount' => WalletMoney::of($repayment->amount)->money(),
            'note_title' => $title, 'instalment_indexes' => $indexes, 'occurred_at' => (string) $repayment->payload['recorded_at']];

        // A repayment charged Rozine's repayment fee names it, so its receipt explains the amount; one without keeps its shape.
        return WalletMoney::of($repayment->rozine_fee)->isZero() ? $entry : [...$entry, 'rozine_fee' => WalletMoney::of($repayment->rozine_fee)->money()];
    }

    /**
     * Rows recorded on or after `from` and on or before `to`, inclusive calendar days in the app timezone.
     *
     * @template TModel of \Illuminate\Database\Eloquent\Model
     *
     * @param  Builder<TModel>  $query
     * @return Builder<TModel>
     */
    private function recordedBetween(Builder $query, ?string $from, ?string $to): Builder
    {
        // A range names Kigali days; its bounds are sent in UTC, the database session's zone.
        $zone = 'Africa/Kigali';

        return $query->when($from !== null, fn (Builder $query) => $query->where('created_at', '>=', CarbonImmutable::parse((string) $from, $zone)->startOfDay()->utc()))
            ->when($to !== null, fn (Builder $query) => $query->where('created_at', '<', CarbonImmutable::parse((string) $to, $zone)->addDay()->startOfDay()->utc()));
    }

    /** @return array<string, mixed> */
    private function historyEntry(BusinessDepositCredit $credit): array
    {
        $intent = BusinessDepositIntent::query()->whereKey($credit->intent_id)->sole();
        $method = BusinessFundingMethod::query()->whereKey($intent->method_id)->sole();

        return ['id' => $credit->id, 'movement' => 'external', 'kind' => 'deposit', 'direction' => 'in', 'amount' => WalletMoney::of($credit->amount)->money(),
            'psp_fee' => WalletMoney::of($intent->fee)->money(), 'counterparty' => $method->label.' '.$method->masked,
            'occurred_at' => $this->creditReceipt($credit)['recorded_at']];
    }

    /**
     * The receipt the page was asked to open, if it is this wallet's. Anyone else's id opens nothing.
     *
     * @return array<string, mixed>|null
     */
    private function openedReceipt(BusinessWallet $wallet, ?string $id): ?array
    {
        if ($id === null) {
            return null;
        }
        $deposit = $this->deposits($wallet, strtolower($id));
        if ($deposit !== []) {
            return ['type' => 'deposit', 'deposit' => $deposit[0]];
        }
        $credit = BusinessDepositCredit::query()->where('wallet_id', $wallet->id)->whereKey(strtolower($id))->first();
        if ($credit !== null) {
            return ['type' => 'entry', 'entry' => $this->historyEntry($credit), 'receipt' => $this->creditReceipt($credit)];
        }
        $repayment = BusinessRepayment::query()->where('wallet_id', $wallet->id)->whereKey(strtolower($id))->first();

        return $repayment === null ? null : ['type' => 'entry', 'entry' => $this->repaymentEntry($repayment),
            'receipt' => $this->repaymentReceipt($repayment, $repayment->servicing_revision + 1)];
    }

    /** @return array{id: string, kind: string, label: string, masked: string} */
    private function method(BusinessFundingMethod $method): array
    {
        return ['id' => $method->id, 'kind' => $method->kind, 'label' => $method->label, 'masked' => $method->masked];
    }

    /** The Business wallet, created on first use, locked for the rest of the transaction. */
    private function lockWallet(string $businessId): BusinessWallet
    {
        DB::insert("INSERT INTO business_wallets (id, business_id, currency, created_at) VALUES (?, ?, 'RWF', now()) ON CONFLICT (business_id) DO NOTHING",
            [strtolower((string) Str::ulid()), $businessId]);

        return BusinessWallet::query()->where('business_id', $businessId)->lockForUpdate()->sole();
    }

    /**
     * The current applicable deposit policy: the latest version in effect, unless it withdrew deposits.
     * Synthetic versions apply only where the synthetic provider does.
     *
     * @return Policy|null
     */
    private function applicablePolicy(): ?array
    {
        $policy = $this->guard->allowed() ? DepositPolicy::query()->where('effective_at', '<=', now())->orderByDesc('effective_at')->orderByDesc('id')->first() : null;
        if ($policy === null || $policy->status !== 'active') {
            return null;
        }

        return ['model' => $policy, 'terms' => new DepositPolicyTerms($policy->version, $policy->synthetic, WalletMoney::of((string) $policy->fee),
            $policy->minimum === null ? null : WalletMoney::of($policy->minimum), $policy->maximum === null ? null : WalletMoney::of($policy->maximum))];
    }

    /** @return Collection<int, BusinessFundingMethod> */
    private function verifiedMethods(string $businessId): Collection
    {
        return BusinessFundingMethod::query()->where('business_id', $businessId)->whereNotNull('verified_at')->where('verified_at', '<=', now())
            ->whereNull('revoked_at')->orderBy('id')->get();
    }

    /** @param Policy $policy */
    private function recordIntent(BusinessWallet $wallet, string $partyId, BusinessFundingMethod $method, array $policy, WalletMoney $amount,
        string $operationId, string $requestId, int $userId): BusinessDepositIntent
    {
        $terms = $policy['terms'];
        $reference = 'syn_'.bin2hex(random_bytes(20));
        $intent = new BusinessDepositIntent;
        $intent->id = strtolower((string) Str::ulid());
        $recordedAt = now('UTC')->toImmutable()->startOfSecond();
        $payload = ['intent_id' => $intent->id, 'wallet_id' => $wallet->id, 'business_id' => $wallet->business_id, 'party_id' => $partyId,
            'operation_id' => $operationId, 'request_id' => strtolower($requestId), 'method_id' => $method->id, 'policy_id' => $policy['model']->id,
            'policy_version' => $terms->version, 'amount' => $amount->amount(), 'fee' => $terms->fee->amount(), 'credited' => $terms->credited($amount)->amount(),
            'currency' => 'RWF', 'provider' => $this->provider->name(), 'actor_user_id' => $userId, 'recorded_at' => $recordedAt->toIso8601String()];
        $intent->forceFill(['wallet_id' => $wallet->id, 'business_id' => $wallet->business_id, 'party_id' => $partyId, 'operation_id' => $operationId,
            'request_id' => $payload['request_id'], 'method_id' => $method->id, 'policy_id' => $policy['model']->id, 'amount' => $payload['amount'],
            'fee' => $payload['fee'], 'credited' => $payload['credited'], 'currency' => 'RWF', 'provider' => $payload['provider'],
            'provider_reference' => $reference, 'provider_reference_sha256' => hash('sha256', $reference), 'payload' => $payload,
            'sha256' => hash('sha256', $this->json->encode($payload)), 'created_at' => $recordedAt])->save();
        (new BusinessDepositDispatch)->forceFill(['intent_id' => $intent->id, 'phase' => 'queued', 'created_at' => $recordedAt])->save();

        return $intent;
    }

    /**
     * The intent's provider state: its applied final outcome, else its latest applied non-final
     * outcome, else pending.
     */
    private function currentState(string $intentId): string
    {
        $applied = BusinessProviderEvent::query()->where('intent_id', $intentId)->where('disposition', 'applied');

        return (clone $applied)->whereIn('state', ['succeeded', 'failed'])->value('state')
            ?? $applied->orderByDesc('created_at')->orderByDesc('id')->value('state') ?? 'pending';
    }

    /**
     * Posts the one balanced Business credit for an applied success and its separate DEPOSIT_CREDITED
     * receipt. The receipt keeps the originating operation; the entry and event are internal provenance.
     */
    private function postCredit(BusinessDepositIntent $intent, BusinessProviderEvent $event): void
    {
        $payload = $this->intentPayload($intent);
        $journal = JournalEntry::businessDepositCredit(WalletMoney::of($intent->amount), WalletMoney::of($intent->fee));
        $recordedAt = now('UTC')->toImmutable()->startOfSecond();
        $entry = new LedgerEntry;
        $entry->id = strtolower((string) Str::ulid());
        $lines = array_map(fn ($line): array => ['account' => $line->account, 'direction' => $line->direction, 'amount' => $line->amount->amount()], $journal->lines);
        $entryPayload = ['entry_id' => $entry->id, 'wallet_id' => $intent->wallet_id, 'kind' => $journal->kind, 'source_type' => 'business_deposit_intent',
            'source_id' => $intent->id, 'operation_id' => $intent->operation_id, 'request_id' => $intent->request_id, 'provider_event_id' => $event->id,
            'policy_version' => $payload['policy_version'], 'lines' => $lines, 'recorded_at' => $recordedAt->toIso8601String()];
        $entry->forceFill(['wallet_id' => $intent->wallet_id, 'kind' => $journal->kind, 'source_type' => 'business_deposit_intent', 'source_id' => $intent->id,
            'origin_operation_id' => $intent->operation_id, 'currency' => 'RWF', 'payload' => $entryPayload,
            'sha256' => hash('sha256', $this->json->encode($entryPayload)), 'created_at' => $recordedAt])->save();
        foreach ($journal->lines as $line) {
            (new LedgerLine)->forceFill(['entry_id' => $entry->id, 'account_id' => $this->account($line->account, $intent->wallet_id),
                'direction' => $line->direction, 'amount' => $line->amount->amount(), 'created_at' => $recordedAt])->save();
        }
        $credit = new BusinessDepositCredit;
        $credit->id = strtolower((string) Str::ulid());
        $creditPayload = ['receipt_id' => $credit->id, 'intent_id' => $intent->id, 'wallet_id' => $intent->wallet_id, 'ledger_entry_id' => $entry->id,
            'provider_event_id' => $event->id, 'operation_id' => $intent->operation_id, 'request_id' => $intent->request_id, 'amount' => $intent->credited,
            'policy_version' => $payload['policy_version'], 'recorded_at' => $recordedAt->toIso8601String()];
        $credit->forceFill(['intent_id' => $intent->id, 'wallet_id' => $intent->wallet_id, 'ledger_entry_id' => $entry->id, 'provider_event_id' => $event->id,
            'operation_id' => $intent->operation_id, 'request_id' => $intent->request_id, 'amount' => $intent->credited, 'payload' => $creditPayload,
            'sha256' => hash('sha256', $this->json->encode($creditPayload)), 'created_at' => $recordedAt])->save();
        $businessId = (string) BusinessWallet::query()->whereKey($intent->wallet_id)->value('business_id');
        $this->notices->record($this->audience->entityParty($businessId), PartyNoticeKind::BusinessDepositReceived,
            ['amount' => (string) $intent->credited, 'currency' => 'RWF', 'business_id' => $businessId], 'business-deposit:'.$credit->id);
        // Surface an unbalanced or unbound entry here rather than at commit; the balance check seals the entry.
        DB::statement('SET CONSTRAINTS ledger_entries_balanced, ledger_lines_entry_balanced, ledger_entries_business_deposit_credit_bound, ledger_lines_entry_business_deposit_credit_bound IMMEDIATE');
        DB::statement('SET CONSTRAINTS ledger_entries_balanced, ledger_lines_entry_balanced, ledger_entries_business_deposit_credit_bound, ledger_lines_entry_business_deposit_credit_bound DEFERRED');
    }

    /** A ledger account's id, created on first use. The Business bucket belongs to the wallet; the rest are platform accounts. */
    private function account(string $kind, string $walletId): string
    {
        $owned = $kind === 'business_available';
        DB::insert('INSERT INTO ledger_accounts (id, wallet_id, kind, currency, created_at) VALUES (?, ?, ?, \'RWF\', now())
            ON CONFLICT '.($owned ? '(wallet_id, kind) WHERE wallet_id IS NOT NULL' : '(kind) WHERE wallet_id IS NULL').' DO NOTHING',
            [strtolower((string) Str::ulid()), $owned ? $walletId : null, $kind]);

        return (string) DB::table('ledger_accounts')->where('kind', $kind)
            ->when($owned, fn ($query) => $query->where('wallet_id', $walletId), fn ($query) => $query->whereNull('wallet_id'))->value('id');
    }

    /** The wallet's spendable balance, read under its lock. */
    private function available(BusinessWallet $wallet): WalletMoney
    {
        $sums = DB::table('ledger_lines')->join('ledger_accounts', 'ledger_accounts.id', '=', 'ledger_lines.account_id')
            ->where('ledger_accounts.wallet_id', $wallet->id)->where('ledger_accounts.kind', 'business_available')->groupBy('ledger_lines.direction')
            ->selectRaw('ledger_lines.direction AS direction, sum(ledger_lines.amount)::text AS total')->get()
            ->mapWithKeys(fn (object $row): array => [(string) $row->direction => (string) $row->total]);

        return WalletBalance::bucket(WalletMoney::of($sums['credit'] ?? '0'), WalletMoney::of($sums['debit'] ?? '0'));
    }

    /**
     * Records the repayment and its one debit of the Business wallet: the instalments into repayment
     * clearing and Rozine's repayment fee, kept on the repayment with its rate, to fee revenue.
     *
     * @param  list<int>  $instalments
     */
    private function recordRepayment(BusinessWallet $wallet, string $partyId, string $noteId, string $noteTitle, string $option, WalletMoney $amount, int $revision,
        string $operationId, string $requestId, int $userId, array $instalments, WalletMoney $fee, ?int $feeBps): BusinessRepayment
    {
        $recordedAt = now('UTC')->toImmutable()->startOfSecond();
        $repayment = new BusinessRepayment;
        $repayment->id = strtolower((string) Str::ulid());
        $payload = ['repayment_id' => $repayment->id, 'wallet_id' => $wallet->id, 'business_id' => $wallet->business_id, 'party_id' => $partyId,
            'note_id' => $noteId, 'operation_id' => $operationId, 'request_id' => strtolower($requestId), 'option' => $option, 'amount' => $amount->amount(),
            'servicing_revision' => $revision, 'instalment_indexes' => $instalments, 'note_title' => $noteTitle, 'actor_user_id' => $userId, 'recorded_at' => $recordedAt->toIso8601String()];
        if (! $fee->isZero()) {
            $payload['rozine_fee'] = $fee->amount();
            $payload['rozine_fee_bps'] = $feeBps;
        }
        $repayment->forceFill(['wallet_id' => $wallet->id, 'business_id' => $wallet->business_id, 'party_id' => $partyId, 'note_id' => $noteId,
            'operation_id' => $operationId, 'request_id' => $payload['request_id'], 'option' => $option, 'amount' => $amount->amount(), 'rozine_fee' => $fee->amount(), 'rozine_fee_bps' => $feeBps,
            'servicing_revision' => $revision, 'payload' => $payload, 'sha256' => hash('sha256', $this->json->encode($payload)), 'created_at' => $recordedAt])->save();
        $journal = JournalEntry::businessRepaymentDebit($amount, $fee);
        $entry = new LedgerEntry;
        $entry->id = strtolower((string) Str::ulid());
        $lines = array_map(fn ($line): array => ['account' => $line->account, 'direction' => $line->direction, 'amount' => $line->amount->amount()], $journal->lines);
        $entryPayload = ['entry_id' => $entry->id, 'wallet_id' => $wallet->id, 'kind' => $journal->kind, 'source_type' => 'business_repayment',
            'source_id' => $repayment->id, 'operation_id' => $operationId, 'request_id' => $payload['request_id'], 'lines' => $lines,
            'recorded_at' => $recordedAt->toIso8601String()];
        $entry->forceFill(['wallet_id' => $wallet->id, 'kind' => $journal->kind, 'source_type' => 'business_repayment', 'source_id' => $repayment->id,
            'origin_operation_id' => $operationId, 'currency' => 'RWF', 'payload' => $entryPayload,
            'sha256' => hash('sha256', $this->json->encode($entryPayload)), 'created_at' => $recordedAt])->save();
        foreach ($journal->lines as $line) {
            (new LedgerLine)->forceFill(['entry_id' => $entry->id, 'account_id' => $this->account($line->account, $wallet->id),
                'direction' => $line->direction, 'amount' => $line->amount->amount(), 'created_at' => $recordedAt])->save();
        }
        // Surface an unbalanced, overdrawn or unbound debit here rather than at commit.
        DB::statement('SET CONSTRAINTS ledger_entries_balanced, ledger_lines_entry_balanced, ledger_entries_business_repayment_bound, ledger_lines_entry_business_repayment_bound, business_repayments_debited IMMEDIATE');
        DB::statement('SET CONSTRAINTS ledger_entries_balanced, ledger_lines_entry_balanced, ledger_entries_business_repayment_bound, ledger_lines_entry_business_repayment_bound, business_repayments_debited DEFERRED');

        return $repayment;
    }

    /**
     * REPAYMENT_RECEIVED: the Business paid this amount toward the note; allocation follows separately,
     * and the receipt names the servicing policy the holders' payouts were made under once they are.
     *
     * @return array<string, mixed>
     */
    private function repaymentReceipt(BusinessRepayment $repayment, int $revision): array
    {
        return ['receipt_id' => $repayment->id, 'operation_id' => $repayment->operation_id, 'request_id' => $repayment->request_id,
            'code' => 'REPAYMENT_RECEIVED', 'recorded_at' => $repayment->payload['recorded_at'], 'amount' => WalletMoney::of($repayment->amount)->money(),
            'units' => null, 'reference' => 'RZR-'.strtoupper(substr($repayment->id, -10)), 'revision' => $revision,
            // The servicing policy its payouts to holders were made under, once they are (QA #659).
            'policy_version' => DB::table('servicing_payouts')->where('repayment_id', $repayment->id)->value('policy_version'), 'disclosure_version' => null];
    }

    /**
     * The intent's sealed facts. A row whose payload does not match its hash and columns is an
     * integrity failure, never a readable deposit.
     *
     * @return array<string, mixed>
     */
    private function intentPayload(BusinessDepositIntent $intent): array
    {
        $payload = $intent->payload;
        $columns = ['intent_id' => $intent->id, 'wallet_id' => $intent->wallet_id, 'business_id' => $intent->business_id, 'party_id' => $intent->party_id,
            'operation_id' => $intent->operation_id, 'request_id' => $intent->request_id, 'method_id' => $intent->method_id, 'policy_id' => $intent->policy_id,
            'amount' => $intent->amount, 'fee' => $intent->fee, 'credited' => $intent->credited, 'provider' => $intent->provider];
        if (! hash_equals($intent->sha256, hash('sha256', $this->json->encode($payload))) || array_intersect_key($payload, $columns) !== $columns) {
            throw new RuntimeException('WALLET_DEPOSIT_INTEGRITY_FAILED');
        }

        return $payload;
    }

    /**
     * DEPOSIT_CREDITED: its own receipt identity, with the originating command's operation and request.
     *
     * @return array<string, mixed>
     */
    private function creditReceipt(BusinessDepositCredit $credit): array
    {
        $payload = $credit->payload;
        $columns = ['receipt_id' => $credit->id, 'intent_id' => $credit->intent_id, 'wallet_id' => $credit->wallet_id, 'ledger_entry_id' => $credit->ledger_entry_id,
            'provider_event_id' => $credit->provider_event_id, 'operation_id' => $credit->operation_id, 'request_id' => $credit->request_id, 'amount' => $credit->amount];
        if (! hash_equals($credit->sha256, hash('sha256', $this->json->encode($payload))) || array_intersect_key($payload, $columns) !== $columns) {
            throw new RuntimeException('WALLET_CREDIT_INTEGRITY_FAILED');
        }

        return ['receipt_id' => $credit->id, 'operation_id' => $credit->operation_id, 'request_id' => $credit->request_id, 'code' => 'DEPOSIT_CREDITED',
            'recorded_at' => $payload['recorded_at'], 'amount' => WalletMoney::of($credit->amount)->money(), 'units' => null,
            'reference' => 'RZC-'.strtoupper(substr($credit->id, -10)), 'revision' => 1, 'policy_version' => $payload['policy_version'], 'disclosure_version' => null];
    }

    /**
     * DEPOSIT_INTENT_RECORDED: the request was durably recorded, not that any money moved.
     *
     * @return array<string, mixed>
     */
    private function intentReceipt(BusinessDepositIntent $intent): array
    {
        $payload = $this->intentPayload($intent);

        return ['receipt_id' => $intent->id, 'operation_id' => $intent->operation_id, 'request_id' => $intent->request_id,
            'code' => 'DEPOSIT_INTENT_RECORDED', 'recorded_at' => $payload['recorded_at'], 'amount' => ['currency' => 'RWF', 'amount' => $intent->amount],
            'units' => null, 'reference' => 'RZD-'.strtoupper(substr($intent->id, -10)), 'revision' => 1,
            'policy_version' => $payload['policy_version'], 'disclosure_version' => null];
    }
}
