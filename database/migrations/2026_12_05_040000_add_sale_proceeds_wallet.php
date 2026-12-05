<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * The Sale proceeds wallet (BRS v4.1 LED-R07): money from selling units on resale is kept apart, so
 * it is never reinvested without the investor choosing to.
 *
 * - `investor_sale_proceeds` is a new bucket of the Investor wallet. Every resale settlement
 *   (`secondary_sale`) now pays the seller's proceeds into it instead of `investor_available`.
 * - `sale_proceeds_transfer` moves money one way only, from Sale proceeds to the main wallet, at the
 *   investor's request; each is bound to one immutable `sale_proceeds_transfers` row and may not take
 *   the bucket below zero.
 * - A withdrawal records its `source_bucket`: the main wallet, or Sale proceeds paid out directly
 *   to the investor's own account (LED-R04). A failed withdrawal returns to the bucket it left.
 * - Nothing else can pay into Sale proceeds: only a resale settlement or a returned withdrawal may
 *   credit it, so a transfer from the main wallet is impossible.
 *
 * Earlier resale settlements, already paid to the main wallet, stay where they are.
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::transaction(function (): void {
            DB::unprepared(<<<'SQL'
                LOCK TABLE ledger_entries, ledger_accounts, ledger_lines, wallet_withdrawals IN ACCESS EXCLUSIVE MODE;

                CREATE OR REPLACE FUNCTION ledger_account_wallet_owner(kind text) RETURNS varchar LANGUAGE sql IMMUTABLE PARALLEL SAFE AS $$
                    SELECT CASE kind
                        WHEN 'investor_available' THEN 'investor' WHEN 'investor_held' THEN 'investor' WHEN 'investor_committed' THEN 'investor'
                        WHEN 'investor_withdrawing' THEN 'investor' WHEN 'investor_sale_proceeds' THEN 'investor'
                        WHEN 'business_available' THEN 'business' WHEN 'business_withdrawing' THEN 'business'
                    END
                $$;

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

                ALTER TABLE ledger_accounts DROP CONSTRAINT ledger_account_owner;
                ALTER TABLE ledger_accounts ADD CONSTRAINT ledger_account_owner CHECK (
                    (kind IN ('investor_available', 'investor_held', 'investor_committed', 'investor_withdrawing', 'investor_sale_proceeds') AND wallet_id IS NOT NULL)
                    OR (kind IN ('business_available', 'business_withdrawing') AND wallet_id IS NOT NULL)
                    OR (kind IN ('deposit_clearing', 'deposit_fee_revenue', 'disbursement_settlement', 'repayment_clearing', 'withdrawal_clearing',
                        'platform_fee_revenue', 'audit_partner_fee_payable', 'secondary_settlement', 'secondary_fee_revenue',
                        'earnings_fee_revenue', 'error_compensation') AND wallet_id IS NULL));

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

                ALTER TABLE wallet_withdrawals ADD COLUMN source_bucket varchar(30) NOT NULL DEFAULT 'investor_available'
                    CONSTRAINT wallet_withdrawal_source_bucket CHECK (source_bucket IN ('investor_available', 'investor_sale_proceeds'));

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

                CREATE OR REPLACE FUNCTION secondary_entry_check(checked_entry varchar) RETURNS void LANGUAGE plpgsql AS $$
                DECLARE
                    entry ledger_entries%ROWTYPE;
                    reservation secondary_reservations%ROWTYPE;
                    transfer secondary_transfers%ROWTYPE;
                    owner_party varchar;
                    line_count integer;
                    matched integer;
                BEGIN
                    SELECT * INTO entry FROM ledger_entries WHERE id = checked_entry;
                    IF entry.kind IS NULL OR entry.kind NOT IN ('secondary_hold', 'secondary_release', 'secondary_purchase', 'secondary_sale') THEN
                        RETURN;
                    END IF;
                    SELECT * INTO reservation FROM secondary_reservations WHERE id = entry.source_id;
                    SELECT party_id INTO owner_party FROM investor_wallets WHERE id = entry.wallet_id;
                    IF reservation.id IS NULL OR entry.origin_operation_id IS DISTINCT FROM reservation.operation_id
                        OR owner_party IS DISTINCT FROM (CASE entry.kind WHEN 'secondary_sale'
                            THEN (SELECT seller_party_id FROM secondary_listings WHERE id = reservation.listing_id) ELSE reservation.buyer_party_id END) THEN
                        RAISE EXCEPTION 'Resale posting % must belong to its reservation''s operation and the right party''s wallet', checked_entry USING ERRCODE = '23514';
                    END IF;
                    SELECT count(*) INTO line_count FROM ledger_lines WHERE entry_id = checked_entry;
                    IF entry.kind = 'secondary_sale' THEN
                        SELECT * INTO transfer FROM secondary_transfers WHERE reservation_id = reservation.id;
                        SELECT count(*) INTO matched FROM ledger_lines line JOIN ledger_accounts account ON account.id = line.account_id
                            WHERE line.entry_id = checked_entry AND (
                                (line.direction = 'debit' AND account.kind = 'secondary_settlement' AND account.wallet_id IS NULL AND line.amount = transfer.gross)
                                OR (line.direction = 'credit' AND account.kind = 'investor_sale_proceeds' AND account.wallet_id = entry.wallet_id
                                    AND line.amount = transfer.seller_receives)
                                OR (line.direction = 'credit' AND account.kind = 'secondary_fee_revenue' AND account.wallet_id IS NULL
                                    AND line.amount = transfer.seller_fee));
                        IF transfer.id IS NULL OR matched <> line_count OR line_count <> (CASE WHEN transfer.seller_fee > 0 THEN 3 ELSE 2 END)
                            OR NOT EXISTS (SELECT 1 FROM ledger_entries WHERE kind = 'secondary_purchase' AND source_type = 'secondary_reservation'
                                AND source_id = reservation.id) THEN
                            RAISE EXCEPTION 'Resale sale % must pay the seller''s Sale proceeds wallet its transfer''s proceeds and the fee, after the purchase', checked_entry USING ERRCODE = '23514';
                        END IF;
                    ELSE
                        SELECT count(*) INTO matched FROM ledger_lines line JOIN ledger_accounts account ON account.id = line.account_id
                            WHERE line.entry_id = checked_entry AND line.amount = reservation.gross AND (
                                (line.direction = 'debit' AND account.wallet_id = entry.wallet_id
                                    AND account.kind = CASE entry.kind WHEN 'secondary_hold' THEN 'investor_available' ELSE 'investor_held' END)
                                OR (line.direction = 'credit' AND CASE entry.kind
                                    WHEN 'secondary_purchase' THEN account.wallet_id IS NULL AND account.kind = 'secondary_settlement'
                                    ELSE account.wallet_id = entry.wallet_id
                                        AND account.kind = CASE entry.kind WHEN 'secondary_hold' THEN 'investor_held' ELSE 'investor_available' END END));
                        IF line_count <> 2 OR matched <> 2 THEN
                            RAISE EXCEPTION 'Resale posting % must move exactly its reservation''s price between its buckets', checked_entry USING ERRCODE = '23514';
                        END IF;
                        IF entry.kind <> 'secondary_hold' AND (
                                NOT EXISTS (SELECT 1 FROM ledger_entries WHERE kind = 'secondary_hold' AND source_type = 'secondary_reservation'
                                    AND source_id = reservation.id)
                                OR EXISTS (SELECT 1 FROM ledger_entries WHERE kind IN ('secondary_release', 'secondary_purchase')
                                    AND source_type = 'secondary_reservation' AND source_id = reservation.id AND id <> entry.id)) THEN
                            RAISE EXCEPTION 'Resale posting % must end its held reservation once: released or bought, never both', checked_entry USING ERRCODE = '23514';
                        END IF;
                    END IF;
                    IF EXISTS (SELECT 1 FROM ledger_entries WHERE kind = entry.kind AND source_type = 'secondary_reservation'
                            AND source_id = reservation.id AND id <> entry.id) THEN
                        RAISE EXCEPTION 'Resale posting % repeats its kind for one reservation', checked_entry USING ERRCODE = '23514';
                    END IF;
                END;
                $$;

                CREATE TABLE sale_proceeds_transfers (
                    id char(26) PRIMARY KEY,
                    wallet_id char(26) NOT NULL REFERENCES investor_wallets (id) ON DELETE RESTRICT,
                    party_id char(26) NOT NULL,
                    amount numeric(20, 0) NOT NULL CONSTRAINT sale_proceeds_transfer_amount CHECK (amount > 0),
                    operation_id char(26) NOT NULL CONSTRAINT sale_proceeds_transfers_operation UNIQUE,
                    request_id varchar(64) NOT NULL,
                    actor_user_id bigint NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
                    created_at timestamptz NOT NULL,
                    CONSTRAINT sale_proceeds_transfers_request UNIQUE (wallet_id, request_id),
                    CONSTRAINT sale_proceeds_transfers_wallet_party FOREIGN KEY (wallet_id, party_id) REFERENCES investor_wallets (id, party_id) ON DELETE RESTRICT
                );
                CREATE INDEX sale_proceeds_transfers_wallet_order ON sale_proceeds_transfers (wallet_id, id);
                CREATE OR REPLACE FUNCTION sale_proceeds_transfers_append_only() RETURNS trigger LANGUAGE plpgsql AS $$
                BEGIN
                    RAISE EXCEPTION 'Sale proceeds transfers are immutable' USING ERRCODE = '23514';
                END;
                $$;
                CREATE TRIGGER sale_proceeds_transfers_append_only BEFORE UPDATE OR DELETE ON sale_proceeds_transfers
                    FOR EACH ROW EXECUTE FUNCTION sale_proceeds_transfers_append_only();

                CREATE OR REPLACE FUNCTION sale_proceeds_entry_check(checked_entry varchar) RETURNS void LANGUAGE plpgsql AS $$
                DECLARE
                    entry ledger_entries%ROWTYPE;
                    transfer sale_proceeds_transfers%ROWTYPE;
                    line_count integer;
                    matched integer;
                    proceeds_balance numeric;
                BEGIN
                    SELECT * INTO entry FROM ledger_entries WHERE id = checked_entry;
                    IF entry.kind IS DISTINCT FROM 'sale_proceeds_transfer' THEN
                        RETURN;
                    END IF;
                    SELECT * INTO transfer FROM sale_proceeds_transfers WHERE id = entry.source_id;
                    IF transfer.id IS NULL OR transfer.wallet_id IS DISTINCT FROM entry.wallet_id OR transfer.operation_id IS DISTINCT FROM entry.origin_operation_id
                        OR EXISTS (SELECT 1 FROM ledger_entries WHERE kind = 'sale_proceeds_transfer' AND source_id = transfer.id AND id <> entry.id) THEN
                        RAISE EXCEPTION 'Sale proceeds posting % must settle one recorded transfer of its wallet and operation', checked_entry USING ERRCODE = '23514';
                    END IF;
                    SELECT count(*), count(*) FILTER (WHERE line.amount = transfer.amount AND account.wallet_id = entry.wallet_id AND (
                            (line.direction = 'debit' AND account.kind = 'investor_sale_proceeds')
                            OR (line.direction = 'credit' AND account.kind = 'investor_available')))
                        INTO line_count, matched
                        FROM ledger_lines line JOIN ledger_accounts account ON account.id = line.account_id WHERE line.entry_id = checked_entry;
                    IF line_count <> 2 OR matched <> 2 THEN
                        RAISE EXCEPTION 'Sale proceeds posting % must move exactly its amount from Sale proceeds to the main wallet', checked_entry USING ERRCODE = '23514';
                    END IF;
                    SELECT coalesce(sum(CASE WHEN line.direction = 'credit' THEN line.amount ELSE -line.amount END), 0) INTO proceeds_balance
                        FROM ledger_lines line JOIN ledger_accounts account ON account.id = line.account_id
                        WHERE account.wallet_id = entry.wallet_id AND account.kind = 'investor_sale_proceeds';
                    IF proceeds_balance < 0 THEN
                        RAISE EXCEPTION 'Sale proceeds posting % would leave the Sale proceeds wallet below zero', checked_entry USING ERRCODE = '23514';
                    END IF;
                END;
                $$;
                CREATE OR REPLACE FUNCTION assert_sale_proceeds_entry_bound() RETURNS trigger LANGUAGE plpgsql AS $$
                BEGIN
                    PERFORM sale_proceeds_entry_check(NEW.id);
                    RETURN NULL;
                END;
                $$;
                CREATE OR REPLACE FUNCTION assert_sale_proceeds_line_bound() RETURNS trigger LANGUAGE plpgsql AS $$
                DECLARE
                    entry_kind varchar;
                    account_kind varchar;
                BEGIN
                    PERFORM sale_proceeds_entry_check(NEW.entry_id);
                    SELECT kind INTO account_kind FROM ledger_accounts WHERE id = NEW.account_id;
                    IF account_kind = 'investor_sale_proceeds' AND NEW.direction = 'credit' THEN
                        SELECT kind INTO entry_kind FROM ledger_entries WHERE id = NEW.entry_id;
                        IF entry_kind NOT IN ('secondary_sale', 'withdrawal_return') THEN
                            RAISE EXCEPTION 'Only a resale settlement or a returned withdrawal may pay into the Sale proceeds wallet (LED-R07)' USING ERRCODE = '23514';
                        END IF;
                    END IF;
                    RETURN NULL;
                END;
                $$;
                CREATE CONSTRAINT TRIGGER ledger_entries_sale_proceeds_bound AFTER INSERT ON ledger_entries
                    DEFERRABLE INITIALLY DEFERRED FOR EACH ROW WHEN (NEW.kind = 'sale_proceeds_transfer') EXECUTE FUNCTION assert_sale_proceeds_entry_bound();
                CREATE CONSTRAINT TRIGGER ledger_lines_sale_proceeds_bound AFTER INSERT ON ledger_lines
                    DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION assert_sale_proceeds_line_bound();
                SQL);
        });
    }

    public function down(): void
    {
        DB::transaction(function (): void {
            DB::unprepared(<<<'SQL'
                LOCK TABLE ledger_entries, ledger_accounts, ledger_lines, wallet_withdrawals IN ACCESS EXCLUSIVE MODE;
                DO $$ BEGIN
                    IF EXISTS (SELECT 1 FROM ledger_accounts WHERE kind = 'investor_sale_proceeds')
                        OR EXISTS (SELECT 1 FROM ledger_entries WHERE kind = 'sale_proceeds_transfer') THEN
                        RAISE EXCEPTION 'Recorded Sale proceeds money requires a forward migration; rollback is refused' USING ERRCODE = '23514';
                    END IF;
                END; $$;

                CREATE OR REPLACE FUNCTION ledger_account_wallet_owner(kind text) RETURNS varchar LANGUAGE sql IMMUTABLE PARALLEL SAFE AS $$
                    SELECT CASE kind
                        WHEN 'investor_available' THEN 'investor' WHEN 'investor_held' THEN 'investor' WHEN 'investor_committed' THEN 'investor'
                        WHEN 'investor_withdrawing' THEN 'investor'
                        WHEN 'business_available' THEN 'business' WHEN 'business_withdrawing' THEN 'business'
                    END
                $$;

                DROP TRIGGER ledger_lines_sale_proceeds_bound ON ledger_lines;
                DROP TRIGGER ledger_entries_sale_proceeds_bound ON ledger_entries;
                DROP FUNCTION assert_sale_proceeds_line_bound();
                DROP FUNCTION assert_sale_proceeds_entry_bound();
                DROP FUNCTION sale_proceeds_entry_check(varchar);
                DROP TABLE sale_proceeds_transfers;
                DROP FUNCTION sale_proceeds_transfers_append_only();

                CREATE OR REPLACE FUNCTION secondary_entry_check(checked_entry varchar) RETURNS void LANGUAGE plpgsql AS $$
                DECLARE
                    entry ledger_entries%ROWTYPE;
                    reservation secondary_reservations%ROWTYPE;
                    transfer secondary_transfers%ROWTYPE;
                    owner_party varchar;
                    line_count integer;
                    matched integer;
                BEGIN
                    SELECT * INTO entry FROM ledger_entries WHERE id = checked_entry;
                    IF entry.kind IS NULL OR entry.kind NOT IN ('secondary_hold', 'secondary_release', 'secondary_purchase', 'secondary_sale') THEN
                        RETURN;
                    END IF;
                    SELECT * INTO reservation FROM secondary_reservations WHERE id = entry.source_id;
                    SELECT party_id INTO owner_party FROM investor_wallets WHERE id = entry.wallet_id;
                    IF reservation.id IS NULL OR entry.origin_operation_id IS DISTINCT FROM reservation.operation_id
                        OR owner_party IS DISTINCT FROM (CASE entry.kind WHEN 'secondary_sale'
                            THEN (SELECT seller_party_id FROM secondary_listings WHERE id = reservation.listing_id) ELSE reservation.buyer_party_id END) THEN
                        RAISE EXCEPTION 'Resale posting % must belong to its reservation''s operation and the right party''s wallet', checked_entry USING ERRCODE = '23514';
                    END IF;
                    SELECT count(*) INTO line_count FROM ledger_lines WHERE entry_id = checked_entry;
                    IF entry.kind = 'secondary_sale' THEN
                        SELECT * INTO transfer FROM secondary_transfers WHERE reservation_id = reservation.id;
                        SELECT count(*) INTO matched FROM ledger_lines line JOIN ledger_accounts account ON account.id = line.account_id
                            WHERE line.entry_id = checked_entry AND (
                                (line.direction = 'debit' AND account.kind = 'secondary_settlement' AND account.wallet_id IS NULL AND line.amount = transfer.gross)
                                OR (line.direction = 'credit' AND account.kind = 'investor_available' AND account.wallet_id = entry.wallet_id
                                    AND line.amount = transfer.seller_receives)
                                OR (line.direction = 'credit' AND account.kind = 'secondary_fee_revenue' AND account.wallet_id IS NULL
                                    AND line.amount = transfer.seller_fee));
                        IF transfer.id IS NULL OR matched <> line_count OR line_count <> (CASE WHEN transfer.seller_fee > 0 THEN 3 ELSE 2 END)
                            OR NOT EXISTS (SELECT 1 FROM ledger_entries WHERE kind = 'secondary_purchase' AND source_type = 'secondary_reservation'
                                AND source_id = reservation.id) THEN
                            RAISE EXCEPTION 'Resale sale % must pay the seller its transfer''s proceeds and the fee, after the purchase', checked_entry USING ERRCODE = '23514';
                        END IF;
                    ELSE
                        SELECT count(*) INTO matched FROM ledger_lines line JOIN ledger_accounts account ON account.id = line.account_id
                            WHERE line.entry_id = checked_entry AND line.amount = reservation.gross AND (
                                (line.direction = 'debit' AND account.wallet_id = entry.wallet_id
                                    AND account.kind = CASE entry.kind WHEN 'secondary_hold' THEN 'investor_available' ELSE 'investor_held' END)
                                OR (line.direction = 'credit' AND CASE entry.kind
                                    WHEN 'secondary_purchase' THEN account.wallet_id IS NULL AND account.kind = 'secondary_settlement'
                                    ELSE account.wallet_id = entry.wallet_id
                                        AND account.kind = CASE entry.kind WHEN 'secondary_hold' THEN 'investor_held' ELSE 'investor_available' END END));
                        IF line_count <> 2 OR matched <> 2 THEN
                            RAISE EXCEPTION 'Resale posting % must move exactly its reservation''s price between its buckets', checked_entry USING ERRCODE = '23514';
                        END IF;
                        IF entry.kind <> 'secondary_hold' AND (
                                NOT EXISTS (SELECT 1 FROM ledger_entries WHERE kind = 'secondary_hold' AND source_type = 'secondary_reservation'
                                    AND source_id = reservation.id)
                                OR EXISTS (SELECT 1 FROM ledger_entries WHERE kind IN ('secondary_release', 'secondary_purchase')
                                    AND source_type = 'secondary_reservation' AND source_id = reservation.id AND id <> entry.id)) THEN
                            RAISE EXCEPTION 'Resale posting % must end its held reservation once: released or bought, never both', checked_entry USING ERRCODE = '23514';
                        END IF;
                    END IF;
                    IF EXISTS (SELECT 1 FROM ledger_entries WHERE kind = entry.kind AND source_type = 'secondary_reservation'
                            AND source_id = reservation.id AND id <> entry.id) THEN
                        RAISE EXCEPTION 'Resale posting % repeats its kind for one reservation', checked_entry USING ERRCODE = '23514';
                    END IF;
                END;
                $$;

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
                    source_kind := CASE entry.kind WHEN 'withdrawal_hold' THEN 'investor_available' ELSE 'investor_withdrawing' END;
                    destination_kind := CASE entry.kind WHEN 'withdrawal_hold' THEN 'investor_withdrawing'
                        WHEN 'withdrawal_payout' THEN 'withdrawal_clearing' ELSE 'investor_available' END;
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

                ALTER TABLE wallet_withdrawals DROP COLUMN source_bucket;

                ALTER TABLE ledger_accounts DROP CONSTRAINT ledger_account_owner;
                ALTER TABLE ledger_accounts ADD CONSTRAINT ledger_account_owner CHECK (
                    (kind IN ('investor_available', 'investor_held', 'investor_committed', 'investor_withdrawing') AND wallet_id IS NOT NULL)
                    OR (kind IN ('business_available', 'business_withdrawing') AND wallet_id IS NOT NULL)
                    OR (kind IN ('deposit_clearing', 'deposit_fee_revenue', 'disbursement_settlement', 'repayment_clearing', 'withdrawal_clearing',
                        'platform_fee_revenue', 'audit_partner_fee_payable', 'secondary_settlement', 'secondary_fee_revenue',
                        'earnings_fee_revenue', 'error_compensation') AND wallet_id IS NULL));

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
                SQL);
        });
    }
};
