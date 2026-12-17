<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * The founders' platform fee rates (Erastus, 14 Dec 2026): once both founders change the platform fee
 * or the Audit Partner's share of it, a new disbursement carries `policy-fee-{fee bps}-{share bps}`
 * and its fee and share must be exactly those rates of its principal, rounded half up to a whole franc.
 * A disbursement already opened keeps the version, and so the rates, it was opened under.
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::transaction(function (): void {
            DB::unprepared(<<<'SQL'
                LOCK TABLE disbursements, audit_partner_credits IN ACCESS EXCLUSIVE MODE;

                ALTER TABLE disbursements DROP CONSTRAINT disbursement_platform_fee;
                ALTER TABLE disbursements ADD CONSTRAINT disbursement_platform_fee CHECK (
                    (fee_version IS NULL AND platform_fee = 0 AND audit_partner_fee = 0)
                    OR (COALESCE(fee_version = 'brs-2.0-fee-r01', false) AND platform_fee = round(amount * 0.03) AND audit_partner_fee = round(platform_fee * 0.4))
                    OR (COALESCE(fee_version = 'brs-4.1-fee-r01-r02', false) AND platform_fee = amount * 0.02 AND audit_partner_fee = platform_fee * 0.4)
                    OR (COALESCE(fee_version = 'cma-sandbox-fee-waived', false) AND platform_fee = 0 AND audit_partner_fee = 0)
                    OR (COALESCE(fee_version ~ '^policy-fee-[1-9][0-9]{0,3}-[1-9][0-9]{0,3}$', false)
                        AND platform_fee = round(amount * split_part(fee_version, '-', 3)::numeric / 10000)
                        AND audit_partner_fee = round(platform_fee * split_part(fee_version, '-', 4)::numeric / 10000)));

                ALTER TABLE audit_partner_credits DROP CONSTRAINT audit_partner_credit_facts;
                ALTER TABLE audit_partner_credits ADD CONSTRAINT audit_partner_credit_facts CHECK (kind = 'platform_fee_share' AND amount > 0
                    AND (fee_version IN ('brs-2.0-fee-r01', 'brs-4.1-fee-r01-r02') OR fee_version ~ '^policy-fee-[1-9][0-9]{0,3}-[1-9][0-9]{0,3}$')
                    AND (audit_report_id IS NULL) = (auditor_party_id IS NULL));
                SQL);
        });
    }

    public function down(): void
    {
        DB::transaction(function (): void {
            DB::unprepared(<<<'SQL'
                LOCK TABLE disbursements, audit_partner_credits IN ACCESS EXCLUSIVE MODE;
                DO $$
                BEGIN
                    IF EXISTS (SELECT 1 FROM disbursements WHERE fee_version LIKE 'policy-fee-%') THEN
                        RAISE EXCEPTION 'Disbursements opened under the founders'' fee rates require a forward migration; rollback is refused' USING ERRCODE = '23514';
                    END IF;
                END;
                $$;

                ALTER TABLE audit_partner_credits DROP CONSTRAINT audit_partner_credit_facts;
                ALTER TABLE audit_partner_credits ADD CONSTRAINT audit_partner_credit_facts CHECK (kind = 'platform_fee_share' AND amount > 0
                    AND fee_version IN ('brs-2.0-fee-r01', 'brs-4.1-fee-r01-r02') AND (audit_report_id IS NULL) = (auditor_party_id IS NULL));

                ALTER TABLE disbursements DROP CONSTRAINT disbursement_platform_fee;
                ALTER TABLE disbursements ADD CONSTRAINT disbursement_platform_fee CHECK (
                    (fee_version IS NULL AND platform_fee = 0 AND audit_partner_fee = 0)
                    OR (COALESCE(fee_version = 'brs-2.0-fee-r01', false) AND platform_fee = round(amount * 0.03) AND audit_partner_fee = round(platform_fee * 0.4))
                    OR (COALESCE(fee_version = 'brs-4.1-fee-r01-r02', false) AND platform_fee = amount * 0.02 AND audit_partner_fee = platform_fee * 0.4)
                    OR (COALESCE(fee_version = 'cma-sandbox-fee-waived', false) AND platform_fee = 0 AND audit_partner_fee = 0));
                SQL);
        });
    }
};
