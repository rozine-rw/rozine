<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Each disbursement keeps the unit price of the raise it pays (Erastus, 24 Dec 2026: "Make it editable
 * as well"). A synthetic source pays a campaign kept elsewhere, so a disbursement has no key to its
 * campaign's price; its own check holds the price to RWF 1,000 to 100,000 in whole thousands and its
 * amount to whole units, at most 20,000 of them. Every disbursement made before this migration was
 * made at RWF 5,000 and keeps it.
 *
 * It is apart from the raise's own unit price because the platform fee and BRS v4.1 money model
 * migrations rebuild these disbursement columns, so it comes off before them and goes back after.
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::transaction(function (): void {
            DB::unprepared(<<<'SQL'
                LOCK TABLE disbursements IN ACCESS EXCLUSIVE MODE;
                ALTER TABLE disbursements ADD COLUMN unit_price numeric(12, 0) NOT NULL DEFAULT 5000;
                ALTER TABLE disbursements DROP CONSTRAINT disbursement_facts;
                ALTER TABLE disbursements ADD CONSTRAINT disbursement_facts CHECK (
                    currency = 'RWF' AND amount > 0 AND unit_price BETWEEN 1000 AND 100000 AND mod(unit_price, 1000) = 0
                    AND amount % unit_price = 0 AND amount <= unit_price * 20000 AND commitment_count > 0 AND term_months BETWEEN 1 AND 120
                    AND commitments_digest ~ '^[0-9a-f]{64}$' AND sha256 ~ '^[0-9a-f]{64}$');
                SQL);
        });
    }

    public function down(): void
    {
        DB::transaction(function (): void {
            DB::unprepared(<<<'SQL'
                LOCK TABLE disbursements IN ACCESS EXCLUSIVE MODE;
                DO $$
                BEGIN
                    IF EXISTS (SELECT 1 FROM disbursements WHERE unit_price <> 5000) THEN
                        RAISE EXCEPTION 'Payouts priced at another unit price require a forward migration; rollback is refused' USING ERRCODE = '23514';
                    END IF;
                END;
                $$;
                ALTER TABLE disbursements DROP CONSTRAINT disbursement_facts;
                ALTER TABLE disbursements DROP COLUMN unit_price;
                ALTER TABLE disbursements ADD CONSTRAINT disbursement_facts CHECK (
                    currency = 'RWF' AND amount > 0 AND amount % 5000 = 0 AND commitment_count > 0 AND term_months BETWEEN 1 AND 120
                    AND commitments_digest ~ '^[0-9a-f]{64}$' AND sha256 ~ '^[0-9a-f]{64}$');
                SQL);
        });
    }
};
