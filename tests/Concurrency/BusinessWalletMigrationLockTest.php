<?php

declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Table modes reproduce each prefix of the wallet posting order: wallet create or row lock, entry, account, line.
 * The installer must wait behind the in-flight posting while holding nothing the posting still writes.
 */
it('installs the wallet supertype behind an in-flight posting without blocking its remaining writes', function (array $written, array $remaining): void {
    $migration = require database_path('migrations/2026_10_03_100000_add_wallet_supertype_and_business_wallets.php');
    $shape = fn (): array => [
        DB::select("SELECT conname, pg_get_constraintdef(oid) AS definition FROM pg_constraint WHERE conrelid IN ('investor_wallets'::regclass,
            'ledger_accounts'::regclass, 'ledger_entries'::regclass) ORDER BY conname"),
        DB::select("SELECT proname, pg_get_functiondef(oid) AS definition FROM pg_proc WHERE pronamespace = current_schema()::regnamespace
            AND proname IN ('protect_ledger_entry', 'ledger_account_wallet_owner', 'ledger_entry_wallet_owner') ORDER BY proname"),
    ];
    $installed = $shape();
    $ownerGuard = require database_path('migrations/2026_10_03_100100_refuse_ownerless_ledger_entries.php');
    $businessDeposits = require database_path('migrations/2026_10_03_120000_create_business_deposit_records.php');
    $businessRepayments = require database_path('migrations/2026_10_04_100000_create_business_repayment_records.php');
    // The platform fee and automatic disbursement migrations rebind the ledger kinds, so they come off first and go back last.
    $businessWithdrawals = require database_path('migrations/2026_10_14_104058_create_business_wallet_withdrawals.php');
    $platformFee = require database_path('migrations/2026_10_16_161905_add_platform_fee_to_disbursements.php');
    $automaticDisbursement = require database_path('migrations/2026_10_16_180415_disburse_funded_campaigns_automatically.php');
    // The secondary market rewrites the ledger's kind constraints, so it comes off first and goes back last.
    // Servicing payouts reference Business repayments and rebind the ledger kinds after the secondary market, so they come off before it and go back after it.
    $servicingPayouts = require database_path('migrations/2026_11_14_120000_create_servicing_payouts.php');
    $disbursementPayouts = require database_path('migrations/2026_11_19_180000_add_disbursement_payout_entries.php');
    $concurrentReservations = require database_path('migrations/2026_11_19_200000_allow_concurrent_secondary_reservations.php');
    // Ledger corrections rebind the ledger kinds last, so they come off first and go back last.
    $ledgerCorrections = require database_path('migrations/2026_12_03_190000_add_ledger_corrections.php');
    // The sale proceeds wallet rebinds the ledger kinds after ledger corrections, so it comes off first and goes back last.
    $saleProceeds = require database_path('migrations/2026_12_05_040000_add_sale_proceeds_wallet.php');
    // The BRS v4.1 money model rebinds the fee and ledger checks last, so it comes off first and goes back last.
    $v41MoneyModel = require database_path('migrations/2026_12_07_120000_add_brs_v41_money_model.php');
    $secondaryMarket = require database_path('migrations/2026_11_11_060000_create_secondary_market_tables.php');
    $restore = function () use ($migration, $ownerGuard, $businessDeposits, $businessRepayments, $businessWithdrawals, $platformFee,
        $automaticDisbursement, $secondaryMarket, $servicingPayouts, $disbursementPayouts, $concurrentReservations, $ledgerCorrections, $saleProceeds, $v41MoneyModel): void {
        if (! Schema::hasTable('business_wallets')) {
            $migration->up();
        }
        $ownerGuard->up();
        $businessDeposits->up();
        $businessRepayments->up();
        $businessWithdrawals->up();
        $platformFee->up();
        $automaticDisbursement->up();
        $secondaryMarket->up();
        $servicingPayouts->up();
        $disbursementPayouts->up();
        $concurrentReservations->up();
        $ledgerCorrections->up();
        $saleProceeds->up();
        $v41MoneyModel->up();
    };
    $v41MoneyModel->down();
    $saleProceeds->down();
    $ledgerCorrections->down();
    $concurrentReservations->down();
    $disbursementPayouts->down();
    $servicingPayouts->down();
    $secondaryMarket->down();
    $automaticDisbursement->down();
    $platformFee->down();
    $businessWithdrawals->down();
    $businessRepayments->down();
    $businessDeposits->down();
    $ownerGuard->down();
    $migration->down();
    $channels = stream_socket_pair(STREAM_PF_UNIX, STREAM_SOCK_STREAM, STREAM_IPPROTO_IP);
    if ($channels === false) {
        $restore();
        throw new RuntimeException('Could not create migration barrier.');
    }
    stream_set_timeout($channels[0], 10);
    stream_set_timeout($channels[1], 10);
    DB::disconnect();
    $pid = pcntl_fork();
    if ($pid === -1) {
        fclose($channels[0]);
        fclose($channels[1]);
        $restore();
        throw new RuntimeException('Could not fork migration installer.');
    }
    if ($pid === 0) {
        fclose($channels[0]);
        DB::purge();
        try {
            DB::statement("SET lock_timeout = '8s'");
            fwrite($channels[1], DB::scalar('SELECT pg_backend_pid()')."\n");
            if (fgets($channels[1]) !== "go\n") {
                exit(3);
            }
            $migration->up();
            exit(0);
        } catch (Throwable $exception) {
            fwrite(STDERR, $exception::class.' '.$exception->getMessage()."\n");
            exit(1);
        }
    }
    fclose($channels[1]);
    try {
        $installer = (int) trim((string) fgets($channels[0]));
        DB::beginTransaction();
        foreach ($written as $table => $mode) {
            DB::statement('LOCK TABLE '.$table.' IN '.$mode.' MODE');
        }
        fwrite($channels[0], "go\n");
        $blocked = false;
        $deadline = hrtime(true) + 4_000_000_000;
        while (hrtime(true) < $deadline && ! $blocked) {
            $blocked = (bool) DB::scalar('SELECT pg_backend_pid() = ANY(pg_blocking_pids(?))', [$installer]);
            if (! $blocked) {
                usleep(10_000);
            }
        }
        expect($blocked)->toBeTrue('Installer must wait for the in-flight posting.');
        foreach ($remaining as $table) {
            DB::statement('LOCK TABLE '.$table.' IN ROW EXCLUSIVE MODE NOWAIT');
        }
        DB::commit();
    } finally {
        if (DB::transactionLevel() > 0) {
            DB::rollBack();
        }
        fclose($channels[0]);
        pcntl_waitpid($pid, $status);
        DB::purge();
        $restore();
    }
    expect(pcntl_wifexited($status))->toBeTrue()->and(pcntl_wexitstatus($status))->toBe(0)
        ->and(Schema::hasTable('business_wallets'))->toBeTrue()
        ->and($shape())->toEqual($installed);
})->with([
    'after wallet row lock' => [['investor_wallets' => 'ROW SHARE'], ['ledger_entries', 'ledger_accounts', 'ledger_lines']],
    'after wallet create' => [['investor_wallets' => 'ROW EXCLUSIVE'], ['ledger_entries', 'ledger_accounts', 'ledger_lines']],
    'after entry' => [['investor_wallets' => 'ROW EXCLUSIVE', 'ledger_entries' => 'ROW EXCLUSIVE'], ['ledger_accounts', 'ledger_lines']],
    'after account' => [['investor_wallets' => 'ROW EXCLUSIVE', 'ledger_entries' => 'ROW EXCLUSIVE', 'ledger_accounts' => 'ROW EXCLUSIVE'], ['ledger_lines']],
]);
