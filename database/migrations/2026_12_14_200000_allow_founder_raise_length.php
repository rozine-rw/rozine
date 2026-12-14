<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * The founders' raise length (Erastus, 14 Dec 2026): NOTE-R03's 30 days is now a Policies setting both
 * founders change, from 7 to 90 days. Each raise keeps the deadline it opened with, so the deadline must
 * fall within that range of its opening rather than exactly 30 days after it.
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::unprepared(<<<'SQL'
            ALTER TABLE business_campaigns DROP CONSTRAINT campaign_exact_deadline;
            ALTER TABLE business_campaigns ADD CONSTRAINT campaign_exact_deadline
                CHECK (expires_at >= live_at + interval '7 days' AND expires_at <= live_at + interval '90 days');
            SQL);
    }

    public function down(): void
    {
        DB::unprepared(<<<'SQL'
            DO $$
            BEGIN
                IF EXISTS (SELECT 1 FROM business_campaigns WHERE expires_at <> live_at + interval '30 days') THEN
                    RAISE EXCEPTION 'Raises opened under another raise length require a forward migration; rollback is refused' USING ERRCODE = '23514';
                END IF;
            END;
            $$;
            ALTER TABLE business_campaigns DROP CONSTRAINT campaign_exact_deadline;
            ALTER TABLE business_campaigns ADD CONSTRAINT campaign_exact_deadline CHECK (expires_at = live_at + interval '30 days');
            SQL);
    }
};
