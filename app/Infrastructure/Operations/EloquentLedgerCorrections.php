<?php

declare(strict_types=1);

namespace App\Infrastructure\Operations;

use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Operations\Contracts\CanonicalJson;
use App\Application\Operations\Contracts\LedgerCorrections;
use App\Application\Operations\Contracts\OperationJournal;
use App\Domain\Operations\CommandRejection;
use App\Domain\Operations\OperationResult;
use App\Domain\Wallet\JournalEntry;
use App\Domain\Wallet\WalletBalance;
use App\Domain\Wallet\WalletMoney;
use App\Models\LedgerCorrection;
use App\Models\LedgerEntry;
use App\Models\LedgerLine;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Corrections as `investor_correction` and `business_correction` entries on the corrected entry's
 * wallet, sourced from that entry, with their `ledger_corrections` row, journalled as
 * `ledger.correct` on the entry so a replay of one request id sees one correction. The wallet's
 * subtype row is locked before its balance is read, as every posting does; the database checks the
 * entry, its lines and its row again at commit.
 *
 * @phpstan-import-type CorrectionResult from LedgerCorrections
 * @phpstan-import-type CorrectionLinks from LedgerCorrections
 */
final readonly class EloquentLedgerCorrections implements LedgerCorrections
{
    private const array KINDS = ['investor_correction', 'business_correction'];

    public function __construct(private AuthorizeStaffPermission $staff, private OperationJournal $journal, private CanonicalJson $json) {}

    public function correct(int $staffUserId, string $entryId, string $direction, string $amount, string $reason, string $requestId): array
    {
        $entryId = strtolower($entryId);

        return DB::transaction(fn (): array => $this->staff->handle($staffUserId, 'ledger.correct', function () use ($staffUserId, $entryId, $direction, $amount, $reason, $requestId): array {
            $recorded = $this->journal->execute('staff:'.$staffUserId, $staffUserId, 'ledger.correct', $requestId, 'ledger_entry', $entryId,
                ['direction' => $direction, 'amount' => $amount, 'reason' => $reason], function (): void {},
                fn (string $operationId): OperationResult => $this->record($staffUserId, $entryId, $direction, $amount, $reason, $operationId));

            return ['status' => (string) $recorded['status'], 'code' => (string) $recorded['code'], 'data' => (array) $recorded['data']];
        }), 3);
    }

    public function links(string $entryId): array
    {
        $entryId = strtolower($entryId);
        $posted = DB::table('ledger_corrections')->leftJoin('users', 'users.id', '=', 'ledger_corrections.actor_user_id')
            ->where('ledger_corrections.entry_id', $entryId)
            ->first(['ledger_corrections.corrects_entry_id', 'ledger_corrections.created_at', 'ledger_corrections.reason', 'ledger_corrections.direction',
                'ledger_corrections.amount', 'users.name']);
        $correctedBy = DB::table('ledger_entries')->whereIn('kind', self::KINDS)->where('source_type', 'ledger_entry')->where('source_id', $entryId)->value('id');

        return ['corrects' => $posted === null ? null : (string) $posted->corrects_entry_id,
            'corrected_by' => $correctedBy === null ? null : (string) $correctedBy,
            'posted' => $posted === null ? null : ['actor' => (string) ($posted->name ?? ''), 'at' => CarbonImmutable::parse((string) $posted->created_at)->utc()->toIso8601String(),
                'reason' => (string) $posted->reason, 'direction' => $posted->direction === 'debit' ? 'debit' : 'credit', 'amount' => (string) $posted->amount]];
    }

    public function correctable(string $entryId): bool
    {
        $entryId = strtolower($entryId);

        return DB::table('ledger_entries')->where('id', $entryId)->exists()
            && ! DB::table('ledger_entries')->whereIn('kind', self::KINDS)->where('source_type', 'ledger_entry')->where('source_id', $entryId)->exists();
    }

    private function record(int $staffUserId, string $entryId, string $direction, string $amount, string $reason, string $operationId): OperationResult
    {
        if (trim($reason) === '') {
            throw new CommandRejection('REASON_REQUIRED', 422);
        }
        if (! in_array($direction, ['credit', 'debit'], true)) {
            throw new CommandRejection('DIRECTION_INVALID', 422);
        }
        $money = WalletMoney::fromInput($amount) ?? throw new CommandRejection('AMOUNT_INVALID', 422);
        $corrected = LedgerEntry::query()->find($entryId) ?? throw new CommandRejection('LEDGER_ENTRY_NOT_FOUND', 404);
        $owner = (string) DB::table('wallets')->where('id', $corrected->wallet_id)->value('owner');
        DB::table($owner === 'business' ? 'business_wallets' : 'investor_wallets')->where('id', $corrected->wallet_id)->lockForUpdate()->sole();
        if (! $this->correctable($entryId)) {
            throw new CommandRejection('ENTRY_ALREADY_CORRECTED');
        }
        $bucket = $owner.'_available';
        if ($direction === 'debit' && $this->balance($corrected->wallet_id, $bucket)->compareTo($money) < 0) {
            throw new CommandRejection('BALANCE_TOO_LOW');
        }

        $journal = JournalEntry::correction($owner, $direction, $money);
        $recordedAt = now('UTC')->toImmutable()->startOfSecond();
        $entry = new LedgerEntry;
        $entry->id = strtolower((string) Str::ulid());
        $lines = array_map(fn ($line): array => ['account' => $line->account, 'direction' => $line->direction, 'amount' => $line->amount->amount()], $journal->lines);
        $payload = ['entry_id' => $entry->id, 'wallet_id' => $corrected->wallet_id, 'kind' => $journal->kind, 'source_type' => 'ledger_entry', 'source_id' => $entryId,
            'origin_operation_id' => $operationId, 'lines' => $lines, 'reason' => trim($reason), 'actor_user_id' => $staffUserId,
            'recorded_at' => $recordedAt->toIso8601String()];
        $entry->forceFill(['wallet_id' => $corrected->wallet_id, 'kind' => $journal->kind, 'source_type' => 'ledger_entry', 'source_id' => $entryId,
            'origin_operation_id' => $operationId, 'cause_type' => null, 'cause_id' => null, 'currency' => 'RWF', 'payload' => $payload,
            'sha256' => hash('sha256', $this->json->encode($payload)), 'created_at' => $recordedAt])->save();
        foreach ($journal->lines as $line) {
            (new LedgerLine)->forceFill(['entry_id' => $entry->id, 'account_id' => $this->account($line->account, $corrected->wallet_id),
                'direction' => $line->direction, 'amount' => $line->amount->amount(), 'created_at' => $recordedAt])->save();
        }
        (new LedgerCorrection)->forceFill(['entry_id' => $entry->id, 'corrects_entry_id' => $entryId, 'direction' => $direction, 'amount' => $money->amount(),
            'reason' => trim($reason), 'actor_user_id' => $staffUserId, 'operation_id' => $operationId, 'created_at' => $recordedAt])->save();
        DB::statement('SET CONSTRAINTS ledger_entries_balanced, ledger_lines_entry_balanced, ledger_entries_correction_bound, ledger_lines_entry_correction_bound, ledger_corrections_bound IMMEDIATE');
        DB::statement('SET CONSTRAINTS ledger_entries_balanced, ledger_lines_entry_balanced, ledger_entries_correction_bound, ledger_lines_entry_correction_bound, ledger_corrections_bound DEFERRED');

        return new OperationResult('LEDGER_ENTRY_CORRECTED', ['entry_id' => $entryId, 'correction_entry_id' => $entry->id], 1);
    }

    /** A wallet bucket's balance, read under the wallet's lock. */
    private function balance(string $walletId, string $bucket): WalletMoney
    {
        $sums = DB::table('ledger_lines')->join('ledger_accounts', 'ledger_accounts.id', '=', 'ledger_lines.account_id')
            ->where('ledger_accounts.wallet_id', $walletId)->where('ledger_accounts.kind', $bucket)->groupBy('ledger_lines.direction')
            ->selectRaw('ledger_lines.direction AS direction, sum(ledger_lines.amount)::text AS total')->get()
            ->mapWithKeys(fn (object $row): array => [(string) $row->direction => (string) $row->total]);

        return WalletBalance::bucket(WalletMoney::of($sums['credit'] ?? '0'), WalletMoney::of($sums['debit'] ?? '0'));
    }

    /** A ledger account's id, created on first use: the wallet's own bucket, or Rozine's compensation account. */
    private function account(string $kind, string $walletId): string
    {
        $owned = $kind !== 'rozine_compensation';
        DB::insert('INSERT INTO ledger_accounts (id, wallet_id, kind, currency, created_at) VALUES (?, ?, ?, \'RWF\', now())
            ON CONFLICT '.($owned ? '(wallet_id, kind) WHERE wallet_id IS NOT NULL' : '(kind) WHERE wallet_id IS NULL').' DO NOTHING',
            [strtolower((string) Str::ulid()), $owned ? $walletId : null, $kind]);

        return (string) DB::table('ledger_accounts')->where('kind', $kind)
            ->when($owned, fn ($query) => $query->where('wallet_id', $walletId), fn ($query) => $query->whereNull('wallet_id'))->value('id');
    }
}
