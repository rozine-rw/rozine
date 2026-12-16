<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * The founders' listing and application fees (Erastus, 16 Dec 2026): once both founders set either
 * above zero, a new disbursement carries `policy-fee-{fee}-{share}-l{listing bps}-a{RWF}`. Its
 * platform fee column then holds every fee taken from the raise: the platform fee, the listing fee
 * (that share of the principal) and the flat application fee, each rounded half up to a whole franc,
 * and always below the principal. The Audit Partner's share stays a share of the platform fee alone,
 * so the listing and application fees are Rozine's. A disbursement already opened keeps its version.
 */
return new class extends Migration
{
    private const string BUSINESS_FEES = '^policy-fee-[1-9][0-9]{0,3}-[1-9][0-9]{0,3}-l[0-9]{1,4}-a[0-9]{1,7}$';

    public function up(): void
    {
        DB::transaction(function (): void {
            $pattern = self::BUSINESS_FEES;
            DB::unprepared(<<<SQL
                LOCK TABLE disbursements, audit_partner_credits IN ACCESS EXCLUSIVE MODE;

                ALTER TABLE disbursements DROP CONSTRAINT disbursement_platform_fee;
                ALTER TABLE disbursements ADD CONSTRAINT disbursement_platform_fee CHECK (
                    (fee_version IS NULL AND platform_fee = 0 AND audit_partner_fee = 0)
                    OR (COALESCE(fee_version = 'brs-2.0-fee-r01', false) AND platform_fee = round(amount * 0.03) AND audit_partner_fee = round(platform_fee * 0.4))
                    OR (COALESCE(fee_version = 'brs-4.1-fee-r01-r02', false) AND platform_fee = amount * 0.02 AND audit_partner_fee = platform_fee * 0.4)
                    OR (COALESCE(fee_version = 'cma-sandbox-fee-waived', false) AND platform_fee = 0 AND audit_partner_fee = 0)
                    OR (COALESCE(fee_version ~ '^policy-fee-[1-9][0-9]{0,3}-[1-9][0-9]{0,3}$', false)
                        AND platform_fee = round(amount * split_part(fee_version, '-', 3)::numeric / 10000)
                        AND audit_partner_fee = round(platform_fee * split_part(fee_version, '-', 4)::numeric / 10000))
                    OR (COALESCE(fee_version ~ '{$pattern}', false)
                        AND platform_fee = round(amount * split_part(fee_version, '-', 3)::numeric / 10000)
                            + round(amount * substr(split_part(fee_version, '-', 5), 2)::numeric / 10000)
                            + substr(split_part(fee_version, '-', 6), 2)::numeric
                        AND platform_fee < amount
                        AND audit_partner_fee = round(round(amount * split_part(fee_version, '-', 3)::numeric / 10000)
                            * split_part(fee_version, '-', 4)::numeric / 10000)));

                ALTER TABLE audit_partner_credits DROP CONSTRAINT audit_partner_credit_facts;
                ALTER TABLE audit_partner_credits ADD CONSTRAINT audit_partner_credit_facts CHECK (kind = 'platform_fee_share' AND amount > 0
                    AND (fee_version IN ('brs-2.0-fee-r01', 'brs-4.1-fee-r01-r02') OR fee_version ~ '^policy-fee-[1-9][0-9]{0,3}-[1-9][0-9]{0,3}$'
                        OR fee_version ~ '{$pattern}')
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
                    IF EXISTS (SELECT 1 FROM disbursements WHERE fee_version LIKE 'policy-fee-%-l%') THEN
                        RAISE EXCEPTION 'Disbursements opened under the founders'' listing or application fee require a forward migration; rollback is refused' USING ERRCODE = '23514';
                    END IF;
                END;
                $$;

                ALTER TABLE audit_partner_credits DROP CONSTRAINT audit_partner_credit_facts;
                ALTER TABLE audit_partner_credits ADD CONSTRAINT audit_partner_credit_facts CHECK (kind = 'platform_fee_share' AND amount > 0
                    AND (fee_version IN ('brs-2.0-fee-r01', 'brs-4.1-fee-r01-r02') OR fee_version ~ '^policy-fee-[1-9][0-9]{0,3}-[1-9][0-9]{0,3}$')
                    AND (audit_report_id IS NULL) = (auditor_party_id IS NULL));

                ALTER TABLE disbursements DROP CONSTRAINT disbursement_platform_fee;
                ALTER TABLE disbursements ADD CONSTRAINT disbursement_platform_fee CHECK (
                    (fee_version IS NULL AND platform_fee = 0 AND audit_partner_fee = 0)
                    OR (COALESCE(fee_version = 'brs-2.0-fee-r01', false) AND platform_fee = round(amount * 0.03) AND audit_partner_fee = round(platform_fee * 0.4))
                    OR (COALESCE(fee_version = 'brs-4.1-fee-r01-r02', false) AND platform_fee = amount * 0.02 AND audit_partner_fee = platform_fee * 0.4)
                    OR (COALESCE(fee_version = 'cma-sandbox-fee-waived', false) AND platform_fee = 0 AND audit_partner_fee = 0)
                    OR (COALESCE(fee_version ~ '^policy-fee-[1-9][0-9]{0,3}-[1-9][0-9]{0,3}$', false)
                        AND platform_fee = round(amount * split_part(fee_version, '-', 3)::numeric / 10000)
                        AND audit_partner_fee = round(platform_fee * split_part(fee_version, '-', 4)::numeric / 10000)));
                SQL);
        });
    }
};
