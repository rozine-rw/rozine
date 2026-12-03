<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Manual ledger correction as a linked entry (#814; BRS ADM-R02, GEN-R05, FEE-R03). A ledger entry is
 * never changed: Treasury or a Super-admin (`ledger.correct`) posts a new entry linked to the one it
 * corrects, with a written reason recorded with their name.
 *
 * - `investor_correction` and `business_correction` are entries on the corrected entry's wallet,
 *   sourced from it (`source_type = 'ledger_entry'`), so the ledger's unique source allows one
 *   correction per entry. A correction can itself be corrected.
 * - Each moves one amount between the wallet's available bucket and `rozine_compensation`, Rozine's
 *   own funds: a credit pays the customer back (FEE-R03), a debit takes back what was credited in
 *   error and can never leave the bucket below zero.
 * - `ledger_corrections` keeps who, why, which way and how much, append-only. A deferred check binds
 *   each correction entry to its row, its wallet and its two lines.
 *
 * Rollback refuses once a correction exists.
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::transaction(function (): void {
            DB::unprepared(<<<'SQL'
                LOCK TABLE ledger_entries, ledger_accounts, ledger_lines IN ACCESS EXCLUSIVE MODE;

                CREATE OR REPLACE FUNCTION ledger_entry_wallet_owner(kind text) RETURNS varchar LANGUAGE sql IMMUTABLE PARALLEL SAFE AS $$
                    SELECT CASE kind
                        WHEN 'deposit_credit' THEN 'investor' WHEN 'primary_hold' THEN 'investor' WHEN 'primary_commit' THEN 'investor'
                        WHEN 'primary_release' THEN 'investor' WHEN 'primary_refund' THEN 'investor' WHEN 'primary_issue' THEN 'investor'
                        WHEN 'withdrawal_hold' THEN 'investor' WHEN 'withdrawal_payout' THEN 'investor' WHEN 'withdrawal_return' THEN 'investor'
                        WHEN 'secondary_hold' THEN 'investor' WHEN 'secondary_release' THEN 'investor'
                        WHEN 'secondary_purchase' THEN 'investor' WHEN 'secondary_sale' THEN 'investor'
                        WHEN 'servicing_payout' THEN 'investor'
                        WHEN 'business_deposit_credit' THEN 'business' WHEN 'business_repayment_debit' THEN 'business'
                        WHEN 'business_withdrawal_hold' THEN 'business' WHEN 'business_withdrawal_payout' THEN 'business'
                        WHEN 'business_withdrawal_return' THEN 'business' WHEN 'disbursement_platform_fee' THEN 'business'
                        WHEN 'disbursement_payout' THEN 'business'
                        WHEN 'investor_correction' THEN 'investor' WHEN 'business_correction' THEN 'business'
                    END
                $$;

                ALTER TABLE ledger_accounts DROP CONSTRAINT ledger_account_owner;
                ALTER TABLE ledger_accounts ADD CONSTRAINT ledger_account_owner CHECK (
                    (kind IN ('investor_available', 'investor_held', 'investor_committed', 'investor_withdrawing') AND wallet_id IS NOT NULL)
                    OR (kind IN ('business_available', 'business_withdrawing') AND wallet_id IS NOT NULL)
                    OR (kind IN ('deposit_clearing', 'deposit_fee_revenue', 'disbursement_settlement', 'repayment_clearing', 'withdrawal_clearing',
                        'platform_fee_revenue', 'audit_partner_fee_payable', 'secondary_settlement', 'secondary_fee_revenue',
                        'earnings_fee_revenue', 'rozine_compensation') AND wallet_id IS NULL));

                ALTER TABLE ledger_entries DROP CONSTRAINT ledger_entry_source;
                ALTER TABLE ledger_entries ADD CONSTRAINT ledger_entry_source CHECK (
                    (kind = 'deposit_credit' AND source_type = 'wallet_deposit_intent' AND cause_type IS NULL AND cause_id IS NULL)
                    OR (kind IN ('primary_hold', 'primary_commit', 'primary_release', 'primary_refund')
                        AND source_type IN ('primary_reservation', 'primary_commitment') AND origin_operation_id IS NOT NULL
                        AND cause_type IS NULL AND cause_id IS NULL)
                    OR (kind = 'primary_issue' AND source_type = 'primary_reservation' AND origin_operation_id IS NOT NULL
                        AND COALESCE(cause_type = 'disbursement_closing' AND cause_id ~ '^[0-9a-hjkmnp-tv-z]{26}$', false))
                    OR (kind = 'business_deposit_credit' AND source_type = 'business_deposit_intent' AND cause_type IS NULL AND cause_id IS NULL)
                    OR (kind = 'business_repayment_debit' AND source_type = 'business_repayment' AND origin_operation_id IS NOT NULL
                        AND cause_type IS NULL AND cause_id IS NULL)
                    OR (kind IN ('withdrawal_hold', 'withdrawal_payout', 'withdrawal_return') AND source_type = 'wallet_withdrawal'
                        AND origin_operation_id IS NOT NULL AND cause_type IS NULL AND cause_id IS NULL)
                    OR (kind IN ('business_withdrawal_hold', 'business_withdrawal_payout', 'business_withdrawal_return') AND source_type = 'business_withdrawal'
                        AND origin_operation_id IS NOT NULL AND cause_type IS NULL AND cause_id IS NULL)
                    OR (kind = 'disbursement_platform_fee' AND source_type = 'disbursement_closing' AND origin_operation_id IS NOT NULL
                        AND cause_type IS NULL AND cause_id IS NULL)
                    OR (kind IN ('secondary_hold', 'secondary_release', 'secondary_purchase', 'secondary_sale') AND source_type = 'secondary_reservation'
                        AND origin_operation_id IS NOT NULL AND cause_type IS NULL AND cause_id IS NULL)
                    OR (kind = 'servicing_payout' AND source_type = 'servicing_payout' AND origin_operation_id IS NOT NULL
                        AND cause_type = 'business_repayment' AND cause_id ~ '^[0-9a-hjkmnp-tv-z]{26}$')
                    OR (kind = 'disbursement_payout' AND source_type = 'disbursement_closing' AND origin_operation_id IS NOT NULL
                        AND cause_type IS NULL AND cause_id IS NULL)
                    OR (kind IN ('investor_correction', 'business_correction') AND source_type = 'ledger_entry' AND origin_operation_id IS NOT NULL
                        AND cause_type IS NULL AND cause_id IS NULL));

                CREATE TABLE ledger_corrections (
                    id char(26) PRIMARY KEY,
                    entry_id char(26) NOT NULL CONSTRAINT ledger_corrections_entry_unique UNIQUE REFERENCES ledger_entries (id) ON DELETE RESTRICT,
                    corrects_entry_id char(26) NOT NULL REFERENCES ledger_entries (id) ON DELETE RESTRICT,
                    direction varchar(6) NOT NULL CONSTRAINT ledger_correction_direction CHECK (direction IN ('credit', 'debit')),
                    amount numeric(20, 0) NOT NULL CONSTRAINT ledger_correction_amount CHECK (amount > 0),
                    reason text NOT NULL CONSTRAINT ledger_correction_reason CHECK (length(btrim(reason)) > 0),
                    actor_user_id bigint NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
                    operation_id char(26) NOT NULL CONSTRAINT ledger_corrections_operation_unique UNIQUE,
                    created_at timestamptz NOT NULL
                );
                CREATE INDEX ledger_corrections_corrects ON ledger_corrections (corrects_entry_id);
                CREATE OR REPLACE FUNCTION ledger_corrections_append_only() RETURNS trigger LANGUAGE plpgsql AS $$
                BEGIN
                    RAISE EXCEPTION 'Ledger corrections are immutable' USING ERRCODE = '23514';
                END;
                $$;
                CREATE TRIGGER ledger_corrections_append_only BEFORE UPDATE OR DELETE ON ledger_corrections
                    FOR EACH ROW EXECUTE FUNCTION ledger_corrections_append_only();

                CREATE OR REPLACE FUNCTION ledger_correction_entry_check(checked_entry varchar) RETURNS void LANGUAGE plpgsql AS $$
                DECLARE
                    entry ledger_entries%ROWTYPE;
                    correction ledger_corrections%ROWTYPE;
                    bucket varchar;
                    line_count integer;
                    bucket_moved numeric;
                    compensation_moved numeric;
                    bucket_balance numeric;
                BEGIN
                    SELECT * INTO entry FROM ledger_entries WHERE id = checked_entry;
                    IF entry.kind IS DISTINCT FROM 'investor_correction' AND entry.kind IS DISTINCT FROM 'business_correction' THEN
                        RETURN;
                    END IF;
                    bucket := CASE entry.kind WHEN 'investor_correction' THEN 'investor_available' ELSE 'business_available' END;
                    SELECT * INTO correction FROM ledger_corrections WHERE entry_id = checked_entry;
                    IF correction.id IS NULL OR correction.corrects_entry_id IS DISTINCT FROM entry.source_id
                        OR correction.operation_id IS DISTINCT FROM entry.origin_operation_id
                        OR NOT EXISTS (SELECT 1 FROM ledger_entries corrected WHERE corrected.id = entry.source_id AND corrected.wallet_id = entry.wallet_id) THEN
                        RAISE EXCEPTION 'Ledger correction % must be recorded against an entry of its own wallet', checked_entry USING ERRCODE = '23514';
                    END IF;
                    SELECT count(*),
                            coalesce(sum(line.amount) FILTER (WHERE line.direction = correction.direction AND account.kind = bucket AND account.wallet_id = entry.wallet_id), 0),
                            coalesce(sum(line.amount) FILTER (WHERE line.direction <> correction.direction AND account.kind = 'rozine_compensation' AND account.wallet_id IS NULL), 0)
                        INTO line_count, bucket_moved, compensation_moved
                        FROM ledger_lines line JOIN ledger_accounts account ON account.id = line.account_id WHERE line.entry_id = checked_entry;
                    IF line_count <> 2 OR bucket_moved <> correction.amount OR compensation_moved <> correction.amount THEN
                        RAISE EXCEPTION 'Ledger correction % must move exactly its amount between the wallet and Rozine compensation', checked_entry USING ERRCODE = '23514';
                    END IF;
                    SELECT coalesce(sum(CASE WHEN line.direction = 'credit' THEN line.amount ELSE -line.amount END), 0) INTO bucket_balance
                        FROM ledger_lines line JOIN ledger_accounts account ON account.id = line.account_id
                        WHERE account.wallet_id = entry.wallet_id AND account.kind = bucket;
                    IF bucket_balance < 0 THEN
                        RAISE EXCEPTION 'Ledger correction % would leave the wallet below zero', checked_entry USING ERRCODE = '23514';
                    END IF;
                END;
                $$;
                CREATE OR REPLACE FUNCTION assert_ledger_correction_entry_bound() RETURNS trigger LANGUAGE plpgsql AS $$
                BEGIN
                    PERFORM ledger_correction_entry_check(NEW.id);
                    RETURN NULL;
                END;
                $$;
                CREATE OR REPLACE FUNCTION assert_ledger_correction_line_entry_bound() RETURNS trigger LANGUAGE plpgsql AS $$
                BEGIN
                    PERFORM ledger_correction_entry_check(NEW.entry_id);
                    RETURN NULL;
                END;
                $$;
                CREATE OR REPLACE FUNCTION assert_ledger_correction_row_bound() RETURNS trigger LANGUAGE plpgsql AS $$
                BEGIN
                    IF NOT EXISTS (SELECT 1 FROM ledger_entries WHERE id = NEW.entry_id AND kind IN ('investor_correction', 'business_correction')) THEN
                        RAISE EXCEPTION 'Ledger correction % must name a correction entry', NEW.id USING ERRCODE = '23514';
                    END IF;
                    PERFORM ledger_correction_entry_check(NEW.entry_id);
                    RETURN NULL;
                END;
                $$;
                CREATE CONSTRAINT TRIGGER ledger_entries_correction_bound AFTER INSERT ON ledger_entries
                    DEFERRABLE INITIALLY DEFERRED FOR EACH ROW WHEN (NEW.kind IN ('investor_correction', 'business_correction'))
                    EXECUTE FUNCTION assert_ledger_correction_entry_bound();
                CREATE CONSTRAINT TRIGGER ledger_lines_entry_correction_bound AFTER INSERT ON ledger_lines
                    DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION assert_ledger_correction_line_entry_bound();
                CREATE CONSTRAINT TRIGGER ledger_corrections_bound AFTER INSERT ON ledger_corrections
                    DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION assert_ledger_correction_row_bound();
                SQL);

            if (DB::getSchemaBuilder()->hasTable('permissions')) {
                $permission = DB::table('permissions')->insertGetId(['name' => 'ledger.correct', 'guard_name' => 'staff', 'created_at' => now(), 'updated_at' => now()]);
                foreach (DB::table('roles')->where('guard_name', 'staff')->whereIn('name', ['treasury', 'superadmin'])->pluck('id') as $role) {
                    DB::table('role_has_permissions')->insert(['role_id' => $role, 'permission_id' => $permission]);
                }
            }
        });
    }

    public function down(): void
    {
        DB::transaction(function (): void {
            DB::unprepared(<<<'SQL'
                LOCK TABLE ledger_entries, ledger_accounts, ledger_lines IN ACCESS EXCLUSIVE MODE;
                DO $$ BEGIN
                    IF EXISTS (SELECT 1 FROM ledger_entries WHERE kind IN ('investor_correction', 'business_correction'))
                        OR EXISTS (SELECT 1 FROM ledger_accounts WHERE kind = 'rozine_compensation') THEN
                        RAISE EXCEPTION 'Recorded ledger corrections require a forward migration; rollback is refused' USING ERRCODE = '23514';
                    END IF;
                END; $$;

                DROP TRIGGER ledger_corrections_bound ON ledger_corrections;
                DROP TRIGGER ledger_lines_entry_correction_bound ON ledger_lines;
                DROP TRIGGER ledger_entries_correction_bound ON ledger_entries;
                DROP TABLE ledger_corrections;
                DROP FUNCTION assert_ledger_correction_row_bound();
                DROP FUNCTION assert_ledger_correction_line_entry_bound();
                DROP FUNCTION assert_ledger_correction_entry_bound();
                DROP FUNCTION ledger_correction_entry_check(varchar);
                DROP FUNCTION ledger_corrections_append_only();

                ALTER TABLE ledger_entries DROP CONSTRAINT ledger_entry_source;
                ALTER TABLE ledger_entries ADD CONSTRAINT ledger_entry_source CHECK (
                    (kind = 'deposit_credit' AND source_type = 'wallet_deposit_intent' AND cause_type IS NULL AND cause_id IS NULL)
                    OR (kind IN ('primary_hold', 'primary_commit', 'primary_release', 'primary_refund')
                        AND source_type IN ('primary_reservation', 'primary_commitment') AND origin_operation_id IS NOT NULL
                        AND cause_type IS NULL AND cause_id IS NULL)
                    OR (kind = 'primary_issue' AND source_type = 'primary_reservation' AND origin_operation_id IS NOT NULL
                        AND COALESCE(cause_type = 'disbursement_closing' AND cause_id ~ '^[0-9a-hjkmnp-tv-z]{26}$', false))
                    OR (kind = 'business_deposit_credit' AND source_type = 'business_deposit_intent' AND cause_type IS NULL AND cause_id IS NULL)
                    OR (kind = 'business_repayment_debit' AND source_type = 'business_repayment' AND origin_operation_id IS NOT NULL
                        AND cause_type IS NULL AND cause_id IS NULL)
                    OR (kind IN ('withdrawal_hold', 'withdrawal_payout', 'withdrawal_return') AND source_type = 'wallet_withdrawal'
                        AND origin_operation_id IS NOT NULL AND cause_type IS NULL AND cause_id IS NULL)
                    OR (kind IN ('business_withdrawal_hold', 'business_withdrawal_payout', 'business_withdrawal_return') AND source_type = 'business_withdrawal'
                        AND origin_operation_id IS NOT NULL AND cause_type IS NULL AND cause_id IS NULL)
                    OR (kind = 'disbursement_platform_fee' AND source_type = 'disbursement_closing' AND origin_operation_id IS NOT NULL
                        AND cause_type IS NULL AND cause_id IS NULL)
                    OR (kind IN ('secondary_hold', 'secondary_release', 'secondary_purchase', 'secondary_sale') AND source_type = 'secondary_reservation'
                        AND origin_operation_id IS NOT NULL AND cause_type IS NULL AND cause_id IS NULL)
                    OR (kind = 'servicing_payout' AND source_type = 'servicing_payout' AND origin_operation_id IS NOT NULL
                        AND cause_type = 'business_repayment' AND cause_id ~ '^[0-9a-hjkmnp-tv-z]{26}$')
                    OR (kind = 'disbursement_payout' AND source_type = 'disbursement_closing' AND origin_operation_id IS NOT NULL
                        AND cause_type IS NULL AND cause_id IS NULL));

                ALTER TABLE ledger_accounts DROP CONSTRAINT ledger_account_owner;
                ALTER TABLE ledger_accounts ADD CONSTRAINT ledger_account_owner CHECK (
                    (kind IN ('investor_available', 'investor_held', 'investor_committed', 'investor_withdrawing') AND wallet_id IS NOT NULL)
                    OR (kind IN ('business_available', 'business_withdrawing') AND wallet_id IS NOT NULL)
                    OR (kind IN ('deposit_clearing', 'deposit_fee_revenue', 'disbursement_settlement', 'repayment_clearing', 'withdrawal_clearing',
                        'platform_fee_revenue', 'audit_partner_fee_payable', 'secondary_settlement', 'secondary_fee_revenue',
                        'earnings_fee_revenue') AND wallet_id IS NULL));

                CREATE OR REPLACE FUNCTION ledger_entry_wallet_owner(kind text) RETURNS varchar LANGUAGE sql IMMUTABLE PARALLEL SAFE AS $$
                    SELECT CASE kind
                        WHEN 'deposit_credit' THEN 'investor' WHEN 'primary_hold' THEN 'investor' WHEN 'primary_commit' THEN 'investor'
                        WHEN 'primary_release' THEN 'investor' WHEN 'primary_refund' THEN 'investor' WHEN 'primary_issue' THEN 'investor'
                        WHEN 'withdrawal_hold' THEN 'investor' WHEN 'withdrawal_payout' THEN 'investor' WHEN 'withdrawal_return' THEN 'investor'
                        WHEN 'secondary_hold' THEN 'investor' WHEN 'secondary_release' THEN 'investor'
                        WHEN 'secondary_purchase' THEN 'investor' WHEN 'secondary_sale' THEN 'investor'
                        WHEN 'servicing_payout' THEN 'investor'
                        WHEN 'business_deposit_credit' THEN 'business' WHEN 'business_repayment_debit' THEN 'business'
                        WHEN 'business_withdrawal_hold' THEN 'business' WHEN 'business_withdrawal_payout' THEN 'business'
                        WHEN 'business_withdrawal_return' THEN 'business' WHEN 'disbursement_platform_fee' THEN 'business'
                        WHEN 'disbursement_payout' THEN 'business'
                    END
                $$;
                SQL);

            if (DB::getSchemaBuilder()->hasTable('permissions')) {
                $permission = DB::table('permissions')->where('guard_name', 'staff')->where('name', 'ledger.correct')->value('id');
                DB::table('role_has_permissions')->where('permission_id', $permission)->delete();
                DB::table('permissions')->where('id', $permission)->delete();
            }
        });
    }
};
