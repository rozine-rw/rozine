<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * The founders' smallest note (Erastus, 14 Dec 2026): UW-R03's RWF 3,000,000 is a Policies setting both
 * founders change, from RWF 1,000,000. Each quote keeps the smallest note it was sized under, so a
 * Business's exposure and its raise may now be as small as the lowest value the founders may set. The
 * largest stays RWF 100,000,000, the most a raise's 20,000 numbered units hold.
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::unprepared(<<<'SQL'
            ALTER TABLE business_exposure_reservations DROP CONSTRAINT exposure_principal_grid;
            ALTER TABLE business_exposure_reservations ADD CONSTRAINT exposure_principal_grid
                CHECK (principal >= 1000000 AND principal <= 100000000 AND mod(principal, 5000) = 0);
            ALTER TABLE business_campaigns DROP CONSTRAINT campaign_principal_grid;
            ALTER TABLE business_campaigns ADD CONSTRAINT campaign_principal_grid
                CHECK (principal >= 1000000 AND principal <= 100000000 AND mod(principal, 5000) = 0);
            SQL);
    }

    public function down(): void
    {
        DB::unprepared(<<<'SQL'
            DO $$
            BEGIN
                IF EXISTS (SELECT 1 FROM business_exposure_reservations WHERE principal < 3000000)
                    OR EXISTS (SELECT 1 FROM business_campaigns WHERE principal < 3000000) THEN
                    RAISE EXCEPTION 'Notes below RWF 3,000,000 require a forward migration; rollback is refused' USING ERRCODE = '23514';
                END IF;
            END;
            $$;
            ALTER TABLE business_exposure_reservations DROP CONSTRAINT exposure_principal_grid;
            ALTER TABLE business_exposure_reservations ADD CONSTRAINT exposure_principal_grid
                CHECK (principal >= 3000000 AND principal <= 100000000 AND mod(principal, 5000) = 0);
            ALTER TABLE business_campaigns DROP CONSTRAINT campaign_principal_grid;
            ALTER TABLE business_campaigns ADD CONSTRAINT campaign_principal_grid
                CHECK (principal >= 3000000 AND principal <= 100000000 AND mod(principal, 5000) = 0);
            SQL);
    }
};
