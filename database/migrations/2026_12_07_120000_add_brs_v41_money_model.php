<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * The BRS v4.1 money model (SVC-R01, SVC-R03, FEE-R01, FEE-R02).
 *
 * - A disbursement opened from now on carries the 2% platform fee (`brs-4.1-fee-r01-r02`), of which the
 *   Audit Partner keeps 40%. Disbursements opened under the 3% rule keep it.
 * - Rozine earns a 2-point spread on each note. When a Business repayment has been paid on to the
 *   holders, its spread leaves repayment clearing in one `servicing_spread` entry on the Business
 *   wallet: 25% to the Audit Partner (`audit_partner_fee_payable`) and 75% to Rozine (`spread_revenue`).
 *   Each entry is bound to one immutable `servicing_spreads` row and posts exactly its split.
 *
 * Rollback refuses once a v4.1 fee or a spread has been recorded.
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::transaction(function (): void {
            DB::unprepared(<<<'SQL'
                LOCK TABLE disbursements, audit_partner_credits, ledger_entries, ledger_accounts, ledger_lines IN ACCESS EXCLUSIVE MODE;

                ALTER TABLE disbursements DROP CONSTRAINT disbursement_platform_fee;
                ALTER TABLE disbursements ADD CONSTRAINT disbursement_platform_fee CHECK (
                    (fee_version IS NULL AND platform_fee = 0 AND audit_partner_fee = 0)
                    OR (COALESCE(fee_version = 'brs-2.0-fee-r01', false) AND platform_fee = round(amount * 0.03) AND audit_partner_fee = round(platform_fee * 0.4))
                    OR (COALESCE(fee_version = 'brs-4.1-fee-r01-r02', false) AND platform_fee = amount * 0.02 AND audit_partner_fee = platform_fee * 0.4));

                ALTER TABLE audit_partner_credits DROP CONSTRAINT audit_partner_credit_facts;
                ALTER TABLE audit_partner_credits ADD CONSTRAINT audit_partner_credit_facts CHECK (kind = 'platform_fee_share' AND amount > 0
                    AND fee_version IN ('brs-2.0-fee-r01', 'brs-4.1-fee-r01-r02') AND (audit_report_id IS NULL) = (auditor_party_id IS NULL));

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
                        WHEN 'disbursement_payout' THEN 'business' WHEN 'servicing_spread' THEN 'business'
                        WHEN 'investor_correction' THEN 'investor' WHEN 'sale_proceeds_transfer' THEN 'investor' WHEN 'business_correction' THEN 'business'
                    END
                $$;

                ALTER TABLE ledger_accounts DROP CONSTRAINT ledger_account_owner;
                ALTER TABLE ledger_accounts ADD CONSTRAINT ledger_account_owner CHECK (
                    (kind IN ('investor_available', 'investor_held', 'investor_committed', 'investor_withdrawing', 'investor_sale_proceeds') AND wallet_id IS NOT NULL)
                    OR (kind IN ('business_available', 'business_withdrawing') AND wallet_id IS NOT NULL)
                    OR (kind IN ('deposit_clearing', 'deposit_fee_revenue', 'disbursement_settlement', 'repayment_clearing', 'withdrawal_clearing',
                        'platform_fee_revenue', 'audit_partner_fee_payable', 'secondary_settlement', 'secondary_fee_revenue',
                        'earnings_fee_revenue', 'error_compensation', 'spread_revenue') AND wallet_id IS NULL));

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
                    OR (kind = 'servicing_spread' AND source_type = 'servicing_spread' AND origin_operation_id IS NOT NULL
                        AND cause_type = 'business_repayment' AND cause_id ~ '^[0-9a-hjkmnp-tv-z]{26}$')
                    OR (kind = 'disbursement_payout' AND source_type = 'disbursement_closing' AND origin_operation_id IS NOT NULL
                        AND cause_type IS NULL AND cause_id IS NULL)
                    OR (kind IN ('investor_correction', 'business_correction') AND source_type = 'ledger_entry' AND origin_operation_id IS NOT NULL
                        AND cause_type IS NULL AND cause_id IS NULL)
                    OR (kind = 'sale_proceeds_transfer' AND source_type = 'sale_proceeds_transfer' AND origin_operation_id IS NOT NULL
                        AND cause_type IS NULL AND cause_id IS NULL));

                CREATE TABLE servicing_spreads (
                    id char(26) PRIMARY KEY,
                    repayment_id char(26) NOT NULL CONSTRAINT servicing_spreads_once UNIQUE REFERENCES business_repayments (id) ON DELETE RESTRICT,
                    note_id char(26) NOT NULL,
                    wallet_id char(26) NOT NULL REFERENCES business_wallets (id) ON DELETE RESTRICT,
                    audit_report_id char(26) REFERENCES audit_reports (id) ON DELETE RESTRICT,
                    auditor_party_id char(26) REFERENCES parties (id) ON DELETE RESTRICT,
                    instalment_indexes jsonb NOT NULL,
                    spread numeric(12, 0) NOT NULL CONSTRAINT servicing_spread_amount CHECK (spread > 0),
                    audit_partner_share numeric(12, 0) NOT NULL CONSTRAINT servicing_spread_audit_partner CHECK (audit_partner_share >= 0),
                    rozine_share numeric(12, 0) NOT NULL CONSTRAINT servicing_spread_rozine CHECK (rozine_share >= 0),
                    policy_version varchar(40) NOT NULL,
                    created_at timestamptz NOT NULL,
                    CONSTRAINT servicing_spread_split CHECK (spread = audit_partner_share + rozine_share),
                    CONSTRAINT servicing_spread_auditor CHECK ((audit_report_id IS NULL) = (auditor_party_id IS NULL))
                );
                CREATE INDEX servicing_spreads_note ON servicing_spreads (note_id, id);
                CREATE INDEX servicing_spreads_auditor ON servicing_spreads (auditor_party_id, created_at);
                CREATE TRIGGER servicing_spreads_immutable BEFORE UPDATE OR DELETE ON servicing_spreads
                    FOR EACH ROW EXECUTE FUNCTION reject_wallet_ledger_mutation();

                CREATE OR REPLACE FUNCTION servicing_spread_entry_check(checked_entry varchar) RETURNS void LANGUAGE plpgsql AS $$
                DECLARE
                    entry ledger_entries%ROWTYPE;
                    posting servicing_spreads%ROWTYPE;
                    matched integer;
                    line_count integer;
                BEGIN
                    SELECT * INTO entry FROM ledger_entries WHERE id = checked_entry;
                    IF entry.kind IS DISTINCT FROM 'servicing_spread' THEN
                        RETURN;
                    END IF;
                    SELECT * INTO posting FROM servicing_spreads WHERE id = entry.source_id;
                    IF posting.id IS NULL OR posting.wallet_id IS DISTINCT FROM entry.wallet_id OR posting.repayment_id IS DISTINCT FROM entry.cause_id THEN
                        RAISE EXCEPTION 'Servicing spread entry % must post a recorded spread to its Business wallet', checked_entry USING ERRCODE = '23514';
                    END IF;
                    SELECT count(*),
                            count(*) FILTER (WHERE
                                (line.direction = 'debit' AND account.kind = 'repayment_clearing' AND account.wallet_id IS NULL AND line.amount = posting.spread)
                                OR (line.direction = 'credit' AND account.kind = 'audit_partner_fee_payable' AND account.wallet_id IS NULL
                                    AND line.amount = posting.audit_partner_share)
                                OR (line.direction = 'credit' AND account.kind = 'spread_revenue' AND account.wallet_id IS NULL
                                    AND line.amount = posting.rozine_share))
                        INTO line_count, matched
                        FROM ledger_lines line JOIN ledger_accounts account ON account.id = line.account_id WHERE line.entry_id = checked_entry;
                    IF matched <> line_count OR line_count <> 1 + (CASE WHEN posting.audit_partner_share > 0 THEN 1 ELSE 0 END)
                        + (CASE WHEN posting.rozine_share > 0 THEN 1 ELSE 0 END) THEN
                        RAISE EXCEPTION 'Servicing spread entry % must move exactly its spread from repayment clearing', checked_entry USING ERRCODE = '23514';
                    END IF;
                    IF (SELECT count(*) FROM ledger_entries WHERE kind = 'servicing_spread' AND source_type = 'servicing_spread' AND source_id = posting.id) <> 1 THEN
                        RAISE EXCEPTION 'Servicing spread % must be posted exactly once', posting.id USING ERRCODE = '23514';
                    END IF;
                END;
                $$;
                CREATE OR REPLACE FUNCTION assert_servicing_spread_entry_bound() RETURNS trigger LANGUAGE plpgsql AS $$
                BEGIN
                    PERFORM servicing_spread_entry_check(NEW.id);
                    RETURN NULL;
                END;
                $$;
                CREATE OR REPLACE FUNCTION assert_servicing_spread_line_entry_bound() RETURNS trigger LANGUAGE plpgsql AS $$
                BEGIN
                    PERFORM servicing_spread_entry_check(NEW.entry_id);
                    RETURN NULL;
                END;
                $$;
                CREATE OR REPLACE FUNCTION require_servicing_spread_posting() RETURNS trigger LANGUAGE plpgsql AS $$
                BEGIN
                    IF (SELECT count(*) FROM ledger_entries WHERE kind = 'servicing_spread' AND source_type = 'servicing_spread' AND source_id = NEW.id) <> 1 THEN
                        RAISE EXCEPTION 'Servicing spread % must be posted exactly once', NEW.id USING ERRCODE = '23514';
                    END IF;
                    RETURN NULL;
                END;
                $$;
                CREATE CONSTRAINT TRIGGER ledger_entries_servicing_spread_bound AFTER INSERT ON ledger_entries
                    DEFERRABLE INITIALLY DEFERRED FOR EACH ROW WHEN (NEW.kind = 'servicing_spread')
                    EXECUTE FUNCTION assert_servicing_spread_entry_bound();
                CREATE CONSTRAINT TRIGGER ledger_lines_entry_servicing_spread_bound AFTER INSERT ON ledger_lines
                    DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION assert_servicing_spread_line_entry_bound();
                CREATE CONSTRAINT TRIGGER servicing_spreads_posted AFTER INSERT ON servicing_spreads
                    DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION require_servicing_spread_posting();
                SQL);
        });
    }

    public function down(): void
    {
        DB::transaction(function (): void {
            DB::unprepared(<<<'SQL'
                LOCK TABLE disbursements, audit_partner_credits, servicing_spreads, ledger_entries, ledger_accounts, ledger_lines IN ACCESS EXCLUSIVE MODE;
                DO $$ BEGIN
                    IF EXISTS (SELECT 1 FROM servicing_spreads) OR EXISTS (SELECT 1 FROM ledger_entries WHERE kind = 'servicing_spread')
                        OR EXISTS (SELECT 1 FROM ledger_accounts WHERE kind = 'spread_revenue')
                        OR EXISTS (SELECT 1 FROM disbursements WHERE fee_version = 'brs-4.1-fee-r01-r02') THEN
                        RAISE EXCEPTION 'Recorded BRS v4.1 fees or spreads require a forward migration; rollback is refused' USING ERRCODE = '23514';
                    END IF;
                END; $$;

                DROP TRIGGER ledger_lines_entry_servicing_spread_bound ON ledger_lines;
                DROP TRIGGER ledger_entries_servicing_spread_bound ON ledger_entries;
                DROP TABLE servicing_spreads;
                DROP FUNCTION require_servicing_spread_posting();
                DROP FUNCTION assert_servicing_spread_line_entry_bound();
                DROP FUNCTION assert_servicing_spread_entry_bound();
                DROP FUNCTION servicing_spread_entry_check(varchar);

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
                        AND cause_type IS NULL AND cause_id IS NULL)
                    OR (kind = 'sale_proceeds_transfer' AND source_type = 'sale_proceeds_transfer' AND origin_operation_id IS NOT NULL
                        AND cause_type IS NULL AND cause_id IS NULL));

                ALTER TABLE ledger_accounts DROP CONSTRAINT ledger_account_owner;
                ALTER TABLE ledger_accounts ADD CONSTRAINT ledger_account_owner CHECK (
                    (kind IN ('investor_available', 'investor_held', 'investor_committed', 'investor_withdrawing', 'investor_sale_proceeds') AND wallet_id IS NOT NULL)
                    OR (kind IN ('business_available', 'business_withdrawing') AND wallet_id IS NOT NULL)
                    OR (kind IN ('deposit_clearing', 'deposit_fee_revenue', 'disbursement_settlement', 'repayment_clearing', 'withdrawal_clearing',
                        'platform_fee_revenue', 'audit_partner_fee_payable', 'secondary_settlement', 'secondary_fee_revenue',
                        'earnings_fee_revenue', 'error_compensation') AND wallet_id IS NULL));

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
                        WHEN 'investor_correction' THEN 'investor' WHEN 'sale_proceeds_transfer' THEN 'investor' WHEN 'business_correction' THEN 'business'
                    END
                $$;

                ALTER TABLE audit_partner_credits DROP CONSTRAINT audit_partner_credit_facts;
                ALTER TABLE audit_partner_credits ADD CONSTRAINT audit_partner_credit_facts CHECK (kind = 'platform_fee_share' AND amount > 0
                    AND fee_version = 'brs-2.0-fee-r01' AND (audit_report_id IS NULL) = (auditor_party_id IS NULL));

                ALTER TABLE disbursements DROP CONSTRAINT disbursement_platform_fee;
                ALTER TABLE disbursements ADD CONSTRAINT disbursement_platform_fee CHECK (
                    (fee_version IS NULL AND platform_fee = 0 AND audit_partner_fee = 0)
                    OR (COALESCE(fee_version = 'brs-2.0-fee-r01', false) AND platform_fee = round(amount * 0.03) AND audit_partner_fee = round(platform_fee * 0.4)));
                SQL);
        });
    }
};
