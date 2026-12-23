<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Rozine's withdrawal fee (Erastus, 16 Dec 2026: "Build them as real charges"), a founder-approved
 * flat RWF amount that starts at zero (LED-R04: no Rozine fee until the BRS changes). Each withdrawal
 * keeps the fee in force when it was requested (`rozine_fee`), and what reaches the account is the
 * amount less the provider's charge and that fee. A paid withdrawal posts the fee to its own revenue
 * account, `withdrawal_fee_revenue`, in the same balanced entry; a zero fee posts no fee line, and a
 * failed withdrawal returns the whole amount, fee included.
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::transaction(function (): void {
            DB::unprepared(<<<'SQL'
                LOCK TABLE wallet_withdrawals, business_withdrawals, ledger_entries, ledger_accounts, ledger_lines IN ACCESS EXCLUSIVE MODE;

                ALTER TABLE wallet_withdrawals ADD COLUMN rozine_fee numeric(12, 0) NOT NULL DEFAULT 0;
                ALTER TABLE business_withdrawals ADD COLUMN rozine_fee numeric(12, 0) NOT NULL DEFAULT 0;
                ALTER TABLE wallet_withdrawals DROP CONSTRAINT wallet_withdrawal_amounts;
                ALTER TABLE wallet_withdrawals ADD CONSTRAINT wallet_withdrawal_amounts CHECK (currency = 'RWF' AND amount > 0 AND provider_charge >= 0 AND received > 0
                    AND amount = provider_charge + rozine_fee + received AND rozine_fee >= 0);
                ALTER TABLE business_withdrawals DROP CONSTRAINT business_withdrawal_amounts;
                ALTER TABLE business_withdrawals ADD CONSTRAINT business_withdrawal_amounts CHECK (currency = 'RWF' AND amount > 0 AND provider_charge >= 0 AND received > 0
                    AND amount = provider_charge + rozine_fee + received AND rozine_fee >= 0);
                ALTER TABLE ledger_accounts DROP CONSTRAINT ledger_account_owner;
                ALTER TABLE ledger_accounts ADD CONSTRAINT ledger_account_owner CHECK (
                    (kind IN ('investor_available', 'investor_held', 'investor_committed', 'investor_withdrawing', 'investor_sale_proceeds') AND wallet_id IS NOT NULL)
                    OR (kind IN ('business_available', 'business_withdrawing') AND wallet_id IS NOT NULL)
                    OR (kind IN ('deposit_clearing', 'deposit_fee_revenue', 'disbursement_settlement', 'repayment_clearing', 'withdrawal_clearing',
                        'platform_fee_revenue', 'audit_partner_fee_payable', 'secondary_settlement', 'secondary_fee_revenue',
                        'earnings_fee_revenue', 'error_compensation', 'spread_revenue', 'withdrawal_fee_revenue') AND wallet_id IS NULL));

                CREATE OR REPLACE FUNCTION wallet_withdrawal_entry_check(checked_entry varchar) RETURNS void LANGUAGE plpgsql AS $$
                DECLARE
                    entry ledger_entries%ROWTYPE;
                    withdrawal wallet_withdrawals%ROWTYPE;
                    source_kind varchar;
                    destination_kind varchar;
                    line_count integer;
                    debit_lines integer;
                    credit_lines integer;
                    debited numeric;
                    credited numeric;
                    fee numeric;
                    fee_lines integer;
                    fee_credited numeric;
                    fee_count integer;
                BEGIN
                    SELECT * INTO entry FROM ledger_entries WHERE id = checked_entry;
                    IF entry.kind IS NULL OR entry.kind NOT IN ('withdrawal_hold', 'withdrawal_payout', 'withdrawal_return') THEN
                        RETURN;
                    END IF;
                    SELECT * INTO withdrawal FROM wallet_withdrawals WHERE id = entry.source_id;
                    IF withdrawal.id IS NULL OR withdrawal.wallet_id IS DISTINCT FROM entry.wallet_id
                        OR withdrawal.operation_id IS DISTINCT FROM entry.origin_operation_id THEN
                        RAISE EXCEPTION 'Withdrawal posting % must settle a recorded withdrawal of its wallet and operation', checked_entry USING ERRCODE = '23514';
                    END IF;
                    source_kind := CASE entry.kind WHEN 'withdrawal_hold' THEN withdrawal.source_bucket ELSE 'investor_withdrawing' END;
                    destination_kind := CASE entry.kind WHEN 'withdrawal_hold' THEN 'investor_withdrawing'
                        WHEN 'withdrawal_payout' THEN 'withdrawal_clearing' ELSE withdrawal.source_bucket END;
                    SELECT count(*),
                            count(*) FILTER (WHERE account.kind = source_kind AND account.wallet_id = entry.wallet_id AND line.direction = 'debit'),
                            count(*) FILTER (WHERE account.kind = destination_kind AND line.direction = 'credit'
                                AND CASE destination_kind WHEN 'withdrawal_clearing' THEN account.wallet_id IS NULL ELSE account.wallet_id = entry.wallet_id END),
                            coalesce(sum(line.amount) FILTER (WHERE line.direction = 'debit'), 0),
                            coalesce(sum(line.amount) FILTER (WHERE account.kind = destination_kind AND line.direction = 'credit'), 0),
                            count(*) FILTER (WHERE account.kind = 'withdrawal_fee_revenue' AND account.wallet_id IS NULL AND line.direction = 'credit'),
                            coalesce(sum(line.amount) FILTER (WHERE account.kind = 'withdrawal_fee_revenue' AND line.direction = 'credit'), 0)
                        INTO line_count, debit_lines, credit_lines, debited, credited, fee_lines, fee_credited
                        FROM ledger_lines line JOIN ledger_accounts account ON account.id = line.account_id WHERE line.entry_id = checked_entry;
                    -- A paid withdrawal sends the amount less Rozine's withdrawal fee out, and the fee to fee revenue.
                    fee := CASE entry.kind WHEN 'withdrawal_payout' THEN withdrawal.rozine_fee ELSE 0 END;
                    fee_count := CASE WHEN fee > 0 THEN 1 ELSE 0 END;
                    IF line_count <> 2 + fee_count OR debit_lines <> 1 OR credit_lines <> 1
                        OR fee_lines <> fee_count OR debited <> withdrawal.amount
                        OR credited <> withdrawal.amount - fee OR fee_credited <> fee THEN
                        RAISE EXCEPTION 'Withdrawal posting % must move exactly its withdrawal amount between its own buckets', checked_entry USING ERRCODE = '23514';
                    END IF;
                    IF entry.kind = 'withdrawal_hold' THEN
                        RETURN;
                    END IF;
                    IF NOT EXISTS (SELECT 1 FROM ledger_entries WHERE kind = 'withdrawal_hold' AND source_type = 'wallet_withdrawal' AND source_id = withdrawal.id)
                        OR EXISTS (SELECT 1 FROM ledger_entries WHERE kind IN ('withdrawal_payout', 'withdrawal_return') AND source_type = 'wallet_withdrawal'
                            AND source_id = withdrawal.id AND id <> entry.id) THEN
                        RAISE EXCEPTION 'Withdrawal posting % must end its held withdrawal once: paid out or returned, never both', checked_entry USING ERRCODE = '23514';
                    END IF;
                    IF NOT EXISTS (SELECT 1 FROM wallet_withdrawal_events WHERE withdrawal_id = withdrawal.id AND disposition = 'applied'
                            AND state = CASE entry.kind WHEN 'withdrawal_payout' THEN 'succeeded' ELSE 'failed' END) THEN
                        RAISE EXCEPTION 'Withdrawal posting % must follow its applied provider outcome', checked_entry USING ERRCODE = '23514';
                    END IF;
                END;
                $$;

                CREATE OR REPLACE FUNCTION business_withdrawal_entry_check(checked_entry varchar) RETURNS void LANGUAGE plpgsql AS $$
                DECLARE
                    entry ledger_entries%ROWTYPE;
                    withdrawal business_withdrawals%ROWTYPE;
                    source_kind varchar;
                    destination_kind varchar;
                    line_count integer;
                    debit_lines integer;
                    credit_lines integer;
                    debited numeric;
                    credited numeric;
                    fee numeric;
                    fee_lines integer;
                    fee_credited numeric;
                    fee_count integer;
                BEGIN
                    SELECT * INTO entry FROM ledger_entries WHERE id = checked_entry;
                    IF entry.kind IS NULL OR entry.kind NOT IN ('business_withdrawal_hold', 'business_withdrawal_payout', 'business_withdrawal_return') THEN
                        RETURN;
                    END IF;
                    SELECT * INTO withdrawal FROM business_withdrawals WHERE id = entry.source_id;
                    IF withdrawal.id IS NULL OR withdrawal.wallet_id IS DISTINCT FROM entry.wallet_id
                        OR withdrawal.operation_id IS DISTINCT FROM entry.origin_operation_id THEN
                        RAISE EXCEPTION 'Withdrawal posting % must settle a recorded withdrawal of its wallet and operation', checked_entry USING ERRCODE = '23514';
                    END IF;
                    source_kind := CASE entry.kind WHEN 'business_withdrawal_hold' THEN 'business_available' ELSE 'business_withdrawing' END;
                    destination_kind := CASE entry.kind WHEN 'business_withdrawal_hold' THEN 'business_withdrawing'
                        WHEN 'business_withdrawal_payout' THEN 'withdrawal_clearing' ELSE 'business_available' END;
                    SELECT count(*),
                            count(*) FILTER (WHERE account.kind = source_kind AND account.wallet_id = entry.wallet_id AND line.direction = 'debit'),
                            count(*) FILTER (WHERE account.kind = destination_kind AND line.direction = 'credit'
                                AND CASE destination_kind WHEN 'withdrawal_clearing' THEN account.wallet_id IS NULL ELSE account.wallet_id = entry.wallet_id END),
                            coalesce(sum(line.amount) FILTER (WHERE line.direction = 'debit'), 0),
                            coalesce(sum(line.amount) FILTER (WHERE account.kind = destination_kind AND line.direction = 'credit'), 0),
                            count(*) FILTER (WHERE account.kind = 'withdrawal_fee_revenue' AND account.wallet_id IS NULL AND line.direction = 'credit'),
                            coalesce(sum(line.amount) FILTER (WHERE account.kind = 'withdrawal_fee_revenue' AND line.direction = 'credit'), 0)
                        INTO line_count, debit_lines, credit_lines, debited, credited, fee_lines, fee_credited
                        FROM ledger_lines line JOIN ledger_accounts account ON account.id = line.account_id WHERE line.entry_id = checked_entry;
                    -- A paid withdrawal sends the amount less Rozine's withdrawal fee out, and the fee to fee revenue.
                    fee := CASE entry.kind WHEN 'business_withdrawal_payout' THEN withdrawal.rozine_fee ELSE 0 END;
                    fee_count := CASE WHEN fee > 0 THEN 1 ELSE 0 END;
                    IF line_count <> 2 + fee_count OR debit_lines <> 1 OR credit_lines <> 1
                        OR fee_lines <> fee_count OR debited <> withdrawal.amount
                        OR credited <> withdrawal.amount - fee OR fee_credited <> fee THEN
                        RAISE EXCEPTION 'Withdrawal posting % must move exactly its withdrawal amount between its own buckets', checked_entry USING ERRCODE = '23514';
                    END IF;
                    IF entry.kind = 'business_withdrawal_hold' THEN
                        RETURN;
                    END IF;
                    IF NOT EXISTS (SELECT 1 FROM ledger_entries WHERE kind = 'business_withdrawal_hold' AND source_type = 'business_withdrawal'
                            AND source_id = withdrawal.id)
                        OR EXISTS (SELECT 1 FROM ledger_entries WHERE kind IN ('business_withdrawal_payout', 'business_withdrawal_return')
                            AND source_type = 'business_withdrawal' AND source_id = withdrawal.id AND id <> entry.id) THEN
                        RAISE EXCEPTION 'Withdrawal posting % must end its held withdrawal once: paid out or returned, never both', checked_entry USING ERRCODE = '23514';
                    END IF;
                    IF NOT EXISTS (SELECT 1 FROM business_withdrawal_events WHERE withdrawal_id = withdrawal.id AND disposition = 'applied'
                            AND state = CASE entry.kind WHEN 'business_withdrawal_payout' THEN 'succeeded' ELSE 'failed' END) THEN
                        RAISE EXCEPTION 'Withdrawal posting % must follow its applied provider outcome', checked_entry USING ERRCODE = '23514';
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
                LOCK TABLE wallet_withdrawals, business_withdrawals, ledger_entries, ledger_accounts, ledger_lines IN ACCESS EXCLUSIVE MODE;

                CREATE OR REPLACE FUNCTION wallet_withdrawal_entry_check(checked_entry varchar) RETURNS void LANGUAGE plpgsql AS $$
                DECLARE
                    entry ledger_entries%ROWTYPE;
                    withdrawal wallet_withdrawals%ROWTYPE;
                    source_kind varchar;
                    destination_kind varchar;
                    line_count integer;
                    debit_lines integer;
                    credit_lines integer;
                    debited numeric;
                    credited numeric;
                BEGIN
                    SELECT * INTO entry FROM ledger_entries WHERE id = checked_entry;
                    IF entry.kind IS NULL OR entry.kind NOT IN ('withdrawal_hold', 'withdrawal_payout', 'withdrawal_return') THEN
                        RETURN;
                    END IF;
                    SELECT * INTO withdrawal FROM wallet_withdrawals WHERE id = entry.source_id;
                    IF withdrawal.id IS NULL OR withdrawal.wallet_id IS DISTINCT FROM entry.wallet_id
                        OR withdrawal.operation_id IS DISTINCT FROM entry.origin_operation_id THEN
                        RAISE EXCEPTION 'Withdrawal posting % must settle a recorded withdrawal of its wallet and operation', checked_entry USING ERRCODE = '23514';
                    END IF;
                    source_kind := CASE entry.kind WHEN 'withdrawal_hold' THEN withdrawal.source_bucket ELSE 'investor_withdrawing' END;
                    destination_kind := CASE entry.kind WHEN 'withdrawal_hold' THEN 'investor_withdrawing'
                        WHEN 'withdrawal_payout' THEN 'withdrawal_clearing' ELSE withdrawal.source_bucket END;
                    SELECT count(*),
                            count(*) FILTER (WHERE account.kind = source_kind AND account.wallet_id = entry.wallet_id AND line.direction = 'debit'),
                            count(*) FILTER (WHERE account.kind = destination_kind AND line.direction = 'credit'
                                AND CASE destination_kind WHEN 'withdrawal_clearing' THEN account.wallet_id IS NULL ELSE account.wallet_id = entry.wallet_id END),
                            coalesce(sum(line.amount) FILTER (WHERE line.direction = 'debit'), 0),
                            coalesce(sum(line.amount) FILTER (WHERE line.direction = 'credit'), 0)
                        INTO line_count, debit_lines, credit_lines, debited, credited
                        FROM ledger_lines line JOIN ledger_accounts account ON account.id = line.account_id WHERE line.entry_id = checked_entry;
                    IF line_count <> 2 OR debit_lines <> 1 OR credit_lines <> 1 OR debited <> withdrawal.amount OR credited <> withdrawal.amount THEN
                        RAISE EXCEPTION 'Withdrawal posting % must move exactly its withdrawal amount between its own buckets', checked_entry USING ERRCODE = '23514';
                    END IF;
                    IF entry.kind = 'withdrawal_hold' THEN
                        RETURN;
                    END IF;
                    IF NOT EXISTS (SELECT 1 FROM ledger_entries WHERE kind = 'withdrawal_hold' AND source_type = 'wallet_withdrawal' AND source_id = withdrawal.id)
                        OR EXISTS (SELECT 1 FROM ledger_entries WHERE kind IN ('withdrawal_payout', 'withdrawal_return') AND source_type = 'wallet_withdrawal'
                            AND source_id = withdrawal.id AND id <> entry.id) THEN
                        RAISE EXCEPTION 'Withdrawal posting % must end its held withdrawal once: paid out or returned, never both', checked_entry USING ERRCODE = '23514';
                    END IF;
                    IF NOT EXISTS (SELECT 1 FROM wallet_withdrawal_events WHERE withdrawal_id = withdrawal.id AND disposition = 'applied'
                            AND state = CASE entry.kind WHEN 'withdrawal_payout' THEN 'succeeded' ELSE 'failed' END) THEN
                        RAISE EXCEPTION 'Withdrawal posting % must follow its applied provider outcome', checked_entry USING ERRCODE = '23514';
                    END IF;
                END;
                $$;

                CREATE OR REPLACE FUNCTION business_withdrawal_entry_check(checked_entry varchar) RETURNS void LANGUAGE plpgsql AS $$
                DECLARE
                    entry ledger_entries%ROWTYPE;
                    withdrawal business_withdrawals%ROWTYPE;
                    source_kind varchar;
                    destination_kind varchar;
                    line_count integer;
                    debit_lines integer;
                    credit_lines integer;
                    debited numeric;
                    credited numeric;
                BEGIN
                    SELECT * INTO entry FROM ledger_entries WHERE id = checked_entry;
                    IF entry.kind IS NULL OR entry.kind NOT IN ('business_withdrawal_hold', 'business_withdrawal_payout', 'business_withdrawal_return') THEN
                        RETURN;
                    END IF;
                    SELECT * INTO withdrawal FROM business_withdrawals WHERE id = entry.source_id;
                    IF withdrawal.id IS NULL OR withdrawal.wallet_id IS DISTINCT FROM entry.wallet_id
                        OR withdrawal.operation_id IS DISTINCT FROM entry.origin_operation_id THEN
                        RAISE EXCEPTION 'Withdrawal posting % must settle a recorded withdrawal of its wallet and operation', checked_entry USING ERRCODE = '23514';
                    END IF;
                    source_kind := CASE entry.kind WHEN 'business_withdrawal_hold' THEN 'business_available' ELSE 'business_withdrawing' END;
                    destination_kind := CASE entry.kind WHEN 'business_withdrawal_hold' THEN 'business_withdrawing'
                        WHEN 'business_withdrawal_payout' THEN 'withdrawal_clearing' ELSE 'business_available' END;
                    SELECT count(*),
                            count(*) FILTER (WHERE account.kind = source_kind AND account.wallet_id = entry.wallet_id AND line.direction = 'debit'),
                            count(*) FILTER (WHERE account.kind = destination_kind AND line.direction = 'credit'
                                AND CASE destination_kind WHEN 'withdrawal_clearing' THEN account.wallet_id IS NULL ELSE account.wallet_id = entry.wallet_id END),
                            coalesce(sum(line.amount) FILTER (WHERE line.direction = 'debit'), 0),
                            coalesce(sum(line.amount) FILTER (WHERE line.direction = 'credit'), 0)
                        INTO line_count, debit_lines, credit_lines, debited, credited
                        FROM ledger_lines line JOIN ledger_accounts account ON account.id = line.account_id WHERE line.entry_id = checked_entry;
                    IF line_count <> 2 OR debit_lines <> 1 OR credit_lines <> 1 OR debited <> withdrawal.amount OR credited <> withdrawal.amount THEN
                        RAISE EXCEPTION 'Withdrawal posting % must move exactly its withdrawal amount between its own buckets', checked_entry USING ERRCODE = '23514';
                    END IF;
                    IF entry.kind = 'business_withdrawal_hold' THEN
                        RETURN;
                    END IF;
                    IF NOT EXISTS (SELECT 1 FROM ledger_entries WHERE kind = 'business_withdrawal_hold' AND source_type = 'business_withdrawal'
                            AND source_id = withdrawal.id)
                        OR EXISTS (SELECT 1 FROM ledger_entries WHERE kind IN ('business_withdrawal_payout', 'business_withdrawal_return')
                            AND source_type = 'business_withdrawal' AND source_id = withdrawal.id AND id <> entry.id) THEN
                        RAISE EXCEPTION 'Withdrawal posting % must end its held withdrawal once: paid out or returned, never both', checked_entry USING ERRCODE = '23514';
                    END IF;
                    IF NOT EXISTS (SELECT 1 FROM business_withdrawal_events WHERE withdrawal_id = withdrawal.id AND disposition = 'applied'
                            AND state = CASE entry.kind WHEN 'business_withdrawal_payout' THEN 'succeeded' ELSE 'failed' END) THEN
                        RAISE EXCEPTION 'Withdrawal posting % must follow its applied provider outcome', checked_entry USING ERRCODE = '23514';
                    END IF;
                END;
                $$;

                ALTER TABLE ledger_accounts DROP CONSTRAINT ledger_account_owner;
                ALTER TABLE ledger_accounts ADD CONSTRAINT ledger_account_owner CHECK (
                    (kind IN ('investor_available', 'investor_held', 'investor_committed', 'investor_withdrawing', 'investor_sale_proceeds') AND wallet_id IS NOT NULL)
                    OR (kind IN ('business_available', 'business_withdrawing') AND wallet_id IS NOT NULL)
                    OR (kind IN ('deposit_clearing', 'deposit_fee_revenue', 'disbursement_settlement', 'repayment_clearing', 'withdrawal_clearing',
                        'platform_fee_revenue', 'audit_partner_fee_payable', 'secondary_settlement', 'secondary_fee_revenue',
                        'earnings_fee_revenue', 'error_compensation', 'spread_revenue') AND wallet_id IS NULL));
                ALTER TABLE wallet_withdrawals DROP CONSTRAINT wallet_withdrawal_amounts;
                ALTER TABLE wallet_withdrawals ADD CONSTRAINT wallet_withdrawal_amounts CHECK (currency = 'RWF' AND amount > 0 AND provider_charge >= 0 AND received > 0
                    AND amount = provider_charge + received);
                ALTER TABLE business_withdrawals DROP CONSTRAINT business_withdrawal_amounts;
                ALTER TABLE business_withdrawals ADD CONSTRAINT business_withdrawal_amounts CHECK (currency = 'RWF' AND amount > 0 AND provider_charge >= 0 AND received > 0
                    AND amount = provider_charge + received);
                ALTER TABLE wallet_withdrawals DROP COLUMN rozine_fee;
                ALTER TABLE business_withdrawals DROP COLUMN rozine_fee;
                SQL);
        });
    }
};
