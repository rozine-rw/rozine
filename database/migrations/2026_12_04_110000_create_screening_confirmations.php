<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Compliance's confirmation of a sanctions or PEP match (#817 QA; BRS KYC-R04). Clearing a false
 * positive and confirming a true match are separate decisions: a confirmation is written once, keeps
 * holding the person's identity approval and freezes the account. Never changed or removed.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('screening_confirmations', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->foreignUlid('case_id')->unique()->constrained('screening_cases')->restrictOnDelete();
            $table->text('reason');
            $table->foreignId('actor_user_id')->constrained('users')->restrictOnDelete();
            $table->timestampTz('created_at');
        });
        DB::unprepared(<<<'SQL'
            ALTER TABLE screening_confirmations ADD CONSTRAINT screening_confirmation_reason CHECK (length(btrim(reason)) > 0);
            CREATE OR REPLACE FUNCTION reject_screening_confirmation_mutation() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                RAISE EXCEPTION 'Screening confirmations are append-only' USING ERRCODE = '23514';
            END;
            $$;
            CREATE TRIGGER screening_confirmations_append_only BEFORE UPDATE OR DELETE ON screening_confirmations
                FOR EACH ROW EXECUTE FUNCTION reject_screening_confirmation_mutation();
            SQL);
    }

    /** A confirmation is a compliance record, so rollback is refused once any is on record. */
    public function down(): void
    {
        DB::unprepared(<<<'SQL'
            DO $$
            BEGIN
                IF EXISTS (SELECT 1 FROM screening_confirmations) THEN
                    RAISE EXCEPTION 'Screening confirmations are on record; rollback is refused' USING ERRCODE = '23514';
                END IF;
            END;
            $$;
            DROP TABLE screening_confirmations;
            DROP FUNCTION reject_screening_confirmation_mutation();
            SQL);
    }
};
