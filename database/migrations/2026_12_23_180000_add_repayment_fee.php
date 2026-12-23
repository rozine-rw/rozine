<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Rozine's repayment fee (Erastus, 16 Dec 2026: "Build them as real charges"), a founder-approved
 * rate in basis points on each repayment that starts at zero (FEE-R01 lists no such fee until the BRS
 * changes). Each repayment keeps the fee charged on it (`rozine_fee`); its `amount` is what left the
 * Business wallet, the instalments plus that fee. The one debit sends the instalments to repayment
 * clearing, as before, and the fee to its own revenue account, `repayment_fee_revenue`, in the same
 * balanced entry; a zero fee posts no fee line, so earlier repayments read as they always did.
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::transaction(function (): void {
            DB::unprepared(<<<'SQL'
                LOCK TABLE business_repayments, ledger_entries, ledger_accounts, ledger_lines IN ACCESS EXCLUSIVE MODE;

                ALTER TABLE business_repayments ADD COLUMN rozine_fee numeric(12, 0) NOT NULL DEFAULT 0;
                ALTER TABLE business_repayments ADD CONSTRAINT business_repayment_fee CHECK (rozine_fee >= 0 AND rozine_fee < amount);
                ALTER TABLE ledger_accounts DROP CONSTRAINT ledger_account_owner;
                ALTER TABLE ledger_accounts ADD CONSTRAINT ledger_account_owner CHECK (
                    (kind IN ('investor_available', 'investor_held', 'investor_committed', 'investor_withdrawing', 'investor_sale_proceeds') AND wallet_id IS NOT NULL)
                    OR (kind IN ('business_available', 'business_withdrawing') AND wallet_id IS NOT NULL)
                    OR (kind IN ('deposit_clearing', 'deposit_fee_revenue', 'disbursement_settlement', 'repayment_clearing', 'withdrawal_clearing',
                        'platform_fee_revenue', 'audit_partner_fee_payable', 'secondary_settlement', 'secondary_fee_revenue',
                        'earnings_fee_revenue', 'error_compensation', 'spread_revenue', 'withdrawal_fee_revenue', 'repayment_fee_revenue') AND wallet_id IS NULL));

                CREATE OR REPLACE FUNCTION business_repayment_debit_entry_check(checked_entry varchar) RETURNS void LANGUAGE plpgsql AS $$
                DECLARE
                    entry ledger_entries%ROWTYPE;
                    repayment business_repayments%ROWTYPE;
                    line_count integer;
                    debit_lines integer;
                    credit_lines integer;
                    debited numeric;
                    credited numeric;
                    fee_lines integer;
                    fee_credited numeric;
                    fee_count integer;
                BEGIN
                    SELECT * INTO entry FROM ledger_entries WHERE id = checked_entry;
                    IF entry.kind IS DISTINCT FROM 'business_repayment_debit' THEN
                        RETURN;
                    END IF;
                    SELECT * INTO repayment FROM business_repayments WHERE id = entry.source_id;
                    IF repayment.id IS NULL OR repayment.wallet_id IS DISTINCT FROM entry.wallet_id
                        OR repayment.operation_id IS DISTINCT FROM entry.origin_operation_id THEN
                        RAISE EXCEPTION 'Business repayment debit % must settle a recorded repayment of its wallet and operation', checked_entry USING ERRCODE = '23514';
                    END IF;
                    SELECT count(*),
                            count(*) FILTER (WHERE account.kind = 'business_available' AND account.wallet_id = entry.wallet_id AND line.direction = 'debit'),
                            count(*) FILTER (WHERE account.kind = 'repayment_clearing' AND line.direction = 'credit'),
                            coalesce(sum(line.amount) FILTER (WHERE account.kind = 'business_available' AND line.direction = 'debit'), 0),
                            coalesce(sum(line.amount) FILTER (WHERE account.kind = 'repayment_clearing' AND line.direction = 'credit'), 0),
                            count(*) FILTER (WHERE account.kind = 'repayment_fee_revenue' AND account.wallet_id IS NULL AND line.direction = 'credit'),
                            coalesce(sum(line.amount) FILTER (WHERE account.kind = 'repayment_fee_revenue' AND line.direction = 'credit'), 0)
                        INTO line_count, debit_lines, credit_lines, debited, credited, fee_lines, fee_credited
                        FROM ledger_lines line JOIN ledger_accounts account ON account.id = line.account_id WHERE line.entry_id = checked_entry;
                    -- The instalments go to repayment clearing and Rozine's repayment fee, when there is one, to fee revenue.
                    fee_count := CASE WHEN repayment.rozine_fee > 0 THEN 1 ELSE 0 END;
                    IF line_count <> 2 + fee_count OR debit_lines <> 1 OR credit_lines <> 1 OR fee_lines <> fee_count OR debited <> repayment.amount
                        OR credited <> repayment.amount - repayment.rozine_fee OR fee_credited <> repayment.rozine_fee THEN
                        RAISE EXCEPTION 'Business repayment debit % must move exactly its repayment amount from available to repayment clearing and its fee to fee revenue', checked_entry
                            USING ERRCODE = '23514';
                    END IF;
                END;
                $$;
                SQL);
        });
    }

    public function down(): void
    {
        DB::transaction(function (): void {
            DB::unprepared(<<<'SQL'
                LOCK TABLE business_repayments, ledger_entries, ledger_accounts, ledger_lines IN ACCESS EXCLUSIVE MODE;
                DO $$ BEGIN
                    IF EXISTS (SELECT 1 FROM business_repayments WHERE rozine_fee > 0) OR EXISTS (SELECT 1 FROM ledger_accounts WHERE kind = 'repayment_fee_revenue') THEN
                        RAISE EXCEPTION 'Repayments charged a Rozine fee require a forward migration; rollback is refused' USING ERRCODE = '23514';
                    END IF;
                END $$;

                CREATE OR REPLACE FUNCTION business_repayment_debit_entry_check(checked_entry varchar) RETURNS void LANGUAGE plpgsql AS $$
                DECLARE
                    entry ledger_entries%ROWTYPE;
                    repayment business_repayments%ROWTYPE;
                    line_count integer;
                    debit_lines integer;
                    credit_lines integer;
                    debited numeric;
                    credited numeric;
                BEGIN
                    SELECT * INTO entry FROM ledger_entries WHERE id = checked_entry;
                    IF entry.kind IS DISTINCT FROM 'business_repayment_debit' THEN
                        RETURN;
                    END IF;
                    SELECT * INTO repayment FROM business_repayments WHERE id = entry.source_id;
                    IF repayment.id IS NULL OR repayment.wallet_id IS DISTINCT FROM entry.wallet_id
                        OR repayment.operation_id IS DISTINCT FROM entry.origin_operation_id THEN
                        RAISE EXCEPTION 'Business repayment debit % must settle a recorded repayment of its wallet and operation', checked_entry USING ERRCODE = '23514';
                    END IF;
                    SELECT count(*),
                            count(*) FILTER (WHERE account.kind = 'business_available' AND account.wallet_id = entry.wallet_id AND line.direction = 'debit'),
                            count(*) FILTER (WHERE account.kind = 'repayment_clearing' AND line.direction = 'credit'),
                            coalesce(sum(line.amount) FILTER (WHERE account.kind = 'business_available' AND line.direction = 'debit'), 0),
                            coalesce(sum(line.amount) FILTER (WHERE account.kind = 'repayment_clearing' AND line.direction = 'credit'), 0)
                        INTO line_count, debit_lines, credit_lines, debited, credited
                        FROM ledger_lines line JOIN ledger_accounts account ON account.id = line.account_id WHERE line.entry_id = checked_entry;
                    IF line_count <> 2 OR debit_lines <> 1 OR credit_lines <> 1 OR debited <> repayment.amount OR credited <> repayment.amount THEN
                        RAISE EXCEPTION 'Business repayment debit % must move exactly its repayment amount from available to repayment clearing', checked_entry
                            USING ERRCODE = '23514';
                    END IF;
                END;
                $$;

                ALTER TABLE ledger_accounts DROP CONSTRAINT ledger_account_owner;
                ALTER TABLE ledger_accounts ADD CONSTRAINT ledger_account_owner CHECK (
                    (kind IN ('investor_available', 'investor_held', 'investor_committed', 'investor_withdrawing', 'investor_sale_proceeds') AND wallet_id IS NOT NULL)
                    OR (kind IN ('business_available', 'business_withdrawing') AND wallet_id IS NOT NULL)
                    OR (kind IN ('deposit_clearing', 'deposit_fee_revenue', 'disbursement_settlement', 'repayment_clearing', 'withdrawal_clearing',
                        'platform_fee_revenue', 'audit_partner_fee_payable', 'secondary_settlement', 'secondary_fee_revenue',
                        'earnings_fee_revenue', 'error_compensation', 'spread_revenue', 'withdrawal_fee_revenue') AND wallet_id IS NULL));
                ALTER TABLE business_repayments DROP CONSTRAINT business_repayment_fee;
                ALTER TABLE business_repayments DROP COLUMN rozine_fee;
                SQL);
        });
    }
};
