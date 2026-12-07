<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * BRS v4.1 PRK-R01 to PRK-R03: an investor perk is drafted for one raise (its application) in the
 * Listing Builder and confirmed by the Audit Partner with their authenticator code. A draft may be
 * withdrawn; a confirmed perk never changes (no edit, no removal) and only ends, when the location
 * closes or under PRK-R06. Terms are never edited in place: a new draft replaces a withdrawn one.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('investor_perks', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->foreignUlid('business_id')->constrained('business_profiles')->restrictOnDelete();
            $table->foreignUlid('business_application_id')->constrained('business_applications')->restrictOnDelete();
            $table->string('kind', 10);
            $table->unsignedSmallInteger('percent')->nullable();
            $table->decimal('max_per_use', 12, 0)->nullable();
            $table->decimal('fixed_amount', 12, 0)->nullable();
            $table->unsignedSmallInteger('uses_per_month');
            $table->jsonb('items');
            $table->jsonb('affordability');
            $table->foreignId('drafted_by_user_id')->constrained('users')->restrictOnDelete();
            $table->timestampTz('drafted_at');
            $table->uuid('request_id')->unique();
            $table->timestampTz('withdrawn_at')->nullable();
            $table->foreignId('confirmed_by_user_id')->nullable()->constrained('users')->restrictOnDelete();
            $table->foreignUlid('confirmed_assignment_id')->nullable()->constrained('audit_assignments')->restrictOnDelete();
            $table->timestampTz('confirmed_at')->nullable();
            $table->timestampTz('ended_at')->nullable();
            $table->string('end_reason', 20)->nullable();
            $table->index(['business_id', 'confirmed_at']);
        });
        DB::unprepared(<<<'SQL'
            CREATE UNIQUE INDEX investor_perks_one_live ON investor_perks (business_application_id) WHERE withdrawn_at IS NULL;
            ALTER TABLE investor_perks ADD CONSTRAINT investor_perk_terms CHECK (
                uses_per_month IN (1, 2, 4)
                AND jsonb_typeof(items) = 'array' AND jsonb_array_length(items) BETWEEN 1 AND 5
                AND ((kind = 'percent' AND percent BETWEEN 1 AND 100 AND max_per_use > 0 AND fixed_amount IS NULL)
                    OR (kind = 'fixed' AND fixed_amount > 0 AND percent IS NULL AND max_per_use IS NULL)));
            ALTER TABLE investor_perks ADD CONSTRAINT investor_perk_affordable CHECK ((affordability ->> 'passes')::boolean);
            ALTER TABLE investor_perks ADD CONSTRAINT investor_perk_state CHECK (
                (confirmed_at IS NULL AND confirmed_by_user_id IS NULL AND confirmed_assignment_id IS NULL AND ended_at IS NULL)
                OR (confirmed_at IS NOT NULL AND confirmed_by_user_id IS NOT NULL AND confirmed_assignment_id IS NOT NULL AND withdrawn_at IS NULL));
            ALTER TABLE investor_perks ADD CONSTRAINT investor_perk_end
                CHECK ((ended_at IS NULL AND end_reason IS NULL) OR (ended_at IS NOT NULL AND end_reason IN ('closed', 'claims')));

            CREATE OR REPLACE FUNCTION investor_perk_guard() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                IF TG_OP = 'DELETE' THEN
                    RAISE EXCEPTION 'An investor perk is never deleted' USING ERRCODE = '23514';
                END IF;
                IF (to_jsonb(NEW) - 'withdrawn_at' - 'confirmed_by_user_id' - 'confirmed_assignment_id' - 'confirmed_at' - 'ended_at' - 'end_reason')
                    IS DISTINCT FROM (to_jsonb(OLD) - 'withdrawn_at' - 'confirmed_by_user_id' - 'confirmed_assignment_id' - 'confirmed_at' - 'ended_at' - 'end_reason') THEN
                    RAISE EXCEPTION 'A perk''s terms never change; withdraw the draft and draft again' USING ERRCODE = '23514';
                END IF;
                IF OLD.withdrawn_at IS NOT NULL OR OLD.ended_at IS NOT NULL
                    OR (OLD.confirmed_at IS NOT NULL AND (NEW.confirmed_at IS DISTINCT FROM OLD.confirmed_at
                        OR NEW.confirmed_by_user_id IS DISTINCT FROM OLD.confirmed_by_user_id
                        OR NEW.confirmed_assignment_id IS DISTINCT FROM OLD.confirmed_assignment_id))
                    OR (OLD.confirmed_at IS NULL AND NEW.ended_at IS NOT NULL) THEN
                    RAISE EXCEPTION 'A confirmed perk cannot change; it only ends' USING ERRCODE = '23514';
                END IF;
                RETURN NEW;
            END;
            $$;
            CREATE TRIGGER investor_perk_guard BEFORE UPDATE OR DELETE ON investor_perks
                FOR EACH ROW EXECUTE FUNCTION investor_perk_guard();
            SQL);
    }

    public function down(): void
    {
        Schema::dropIfExists('investor_perks');
        DB::unprepared('DROP FUNCTION IF EXISTS investor_perk_guard();');
    }
};
