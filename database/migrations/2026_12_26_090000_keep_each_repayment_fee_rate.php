<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Each repayment keeps the rate its Rozine fee was charged at (Erastus, 26 Dec 2026: "each revenue
 * should be tied to the fee ... at the point in time when the transaction happened"). A fee rounded to
 * the franc cannot give its rate back, so the rate is stored beside it in basis points. Every new
 * repayment with a fee must carry one; an earlier repayment keeps none, as nothing recorded it.
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::transaction(function (): void {
            DB::unprepared(<<<'SQL'
                LOCK TABLE business_repayments IN ACCESS EXCLUSIVE MODE;
                ALTER TABLE business_repayments ADD COLUMN rozine_fee_bps integer NULL;
                ALTER TABLE business_repayments ADD CONSTRAINT business_repayment_fee_rate CHECK (
                    (rozine_fee_bps IS NULL OR rozine_fee_bps BETWEEN 0 AND 10000)
                    AND (rozine_fee = 0 OR coalesce(rozine_fee_bps, 0) > 0)) NOT VALID;
                SQL);
        });
    }

    public function down(): void
    {
        DB::transaction(function (): void {
            DB::unprepared(<<<'SQL'
                LOCK TABLE business_repayments IN ACCESS EXCLUSIVE MODE;
                DO $$ BEGIN
                    IF EXISTS (SELECT 1 FROM business_repayments WHERE rozine_fee_bps > 0) THEN
                        RAISE EXCEPTION 'Repayments with a recorded fee rate require a forward migration; rollback is refused' USING ERRCODE = '23514';
                    END IF;
                END $$;
                ALTER TABLE business_repayments DROP CONSTRAINT business_repayment_fee_rate;
                ALTER TABLE business_repayments DROP COLUMN rozine_fee_bps;
                SQL);
        });
    }
};
