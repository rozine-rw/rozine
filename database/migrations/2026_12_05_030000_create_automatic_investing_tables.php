<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Automatic investing (BRS v4.1 INV-R04, INV-R07, INV-R09, INV-R10), for retail and institutional
 * investors alike; for an institution it is its Auto-Deploy.
 *
 * - `automatic_investing_settings` keeps every version of a Party's settings: on or off, the monthly
 *   budget, the investing style, "Reinvest balance" and the sectors it excludes. The newest revision is
 *   in force; a change appends a revision, so a past commitment never changes with it.
 * - `automatic_commitments` marks each commitment the engine made, with the share it was made in:
 *   `automatic` inside a raise's first 12 hours (at most 80% of the target, INV-R07), `open` after.
 *
 * Both are append-only. Rollback is refused once anything is on record.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('automatic_investing_settings', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->foreignUlid('party_id')->constrained('parties')->restrictOnDelete();
            $table->integer('revision');
            $table->boolean('enabled');
            $table->decimal('monthly_budget', 14, 0);
            $table->string('style', 12);
            $table->boolean('reinvest');
            $table->jsonb('excluded_sectors');
            $table->foreignId('actor_user_id')->constrained('users')->restrictOnDelete();
            $table->timestampTz('created_at', 6);
            $table->unique(['party_id', 'revision']);
        });
        Schema::create('automatic_commitments', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->foreignUlid('party_id')->constrained('parties')->restrictOnDelete();
            $table->ulid('business_campaign_id');
            $table->foreignUlid('primary_reservation_id')->unique()->constrained('primary_reservations')->restrictOnDelete();
            $table->foreignUlid('settings_id')->constrained('automatic_investing_settings')->restrictOnDelete();
            $table->integer('units');
            $table->string('share', 10);
            $table->timestampTz('created_at', 6);
            $table->index(['business_campaign_id', 'share']);
            $table->index(['party_id', 'created_at']);
        });
        DB::unprepared(<<<'SQL'
            ALTER TABLE automatic_investing_settings ADD CONSTRAINT automatic_investing_style CHECK (style IN ('steady', 'balanced', 'ambitious'));
            ALTER TABLE automatic_investing_settings ADD CONSTRAINT automatic_investing_budget CHECK (monthly_budget >= 0);
            ALTER TABLE automatic_investing_settings ADD CONSTRAINT automatic_investing_revision CHECK (revision > 0);
            ALTER TABLE automatic_investing_settings ADD CONSTRAINT automatic_investing_sectors CHECK (jsonb_typeof(excluded_sectors) = 'array');
            ALTER TABLE automatic_commitments ADD CONSTRAINT automatic_commitment_units CHECK (units > 0);
            ALTER TABLE automatic_commitments ADD CONSTRAINT automatic_commitment_share CHECK (share IN ('automatic', 'open'));
            CREATE OR REPLACE FUNCTION reject_automatic_investing_mutation() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                RAISE EXCEPTION 'Automatic investing records are append-only' USING ERRCODE = '23514';
            END;
            $$;
            CREATE TRIGGER automatic_investing_settings_append_only BEFORE UPDATE OR DELETE ON automatic_investing_settings
                FOR EACH ROW EXECUTE FUNCTION reject_automatic_investing_mutation();
            CREATE TRIGGER automatic_commitments_append_only BEFORE UPDATE OR DELETE ON automatic_commitments
                FOR EACH ROW EXECUTE FUNCTION reject_automatic_investing_mutation();
            SQL);
    }

    /** Settings and the commitments made under them are an investor's record, so rollback is refused once any exist. */
    public function down(): void
    {
        DB::unprepared(<<<'SQL'
            DO $$
            BEGIN
                IF EXISTS (SELECT 1 FROM automatic_investing_settings) OR EXISTS (SELECT 1 FROM automatic_commitments) THEN
                    RAISE EXCEPTION 'Automatic investing records exist; rollback is refused' USING ERRCODE = '23514';
                END IF;
            END;
            $$;
            DROP TABLE automatic_commitments;
            DROP TABLE automatic_investing_settings;
            DROP FUNCTION reject_automatic_investing_mutation();
            SQL);
    }
};
