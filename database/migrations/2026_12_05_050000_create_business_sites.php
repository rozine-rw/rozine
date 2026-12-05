<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * BRS v4.1 MAP-R01: every business site is pinned by its Audit Partner on site. A pin's place never
 * changes: a move ends the old pin and a new visit pins the new site; a closed location only ends.
 * The business chooses how much investors see (Exact pin, District only, Hidden); nothing is
 * pre-selected, so the choice stays null until the business makes it.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('business_sites', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->foreignUlid('business_id')->constrained('business_profiles')->restrictOnDelete();
            $table->string('label', 80);
            $table->decimal('latitude', 9, 6);
            $table->decimal('longitude', 9, 6);
            $table->unsignedSmallInteger('accuracy_m');
            $table->string('street', 160);
            $table->string('district', 40);
            $table->boolean('sells_direct');
            $table->foreignUlid('assignment_id')->constrained('audit_assignments')->restrictOnDelete();
            $table->foreignId('pinned_by_user_id')->constrained('users')->restrictOnDelete();
            $table->timestampTz('pinned_at');
            $table->ulid('replaces_id')->nullable()->unique();
            $table->uuid('request_id');
            $table->timestampTz('ended_at')->nullable();
            $table->string('end_reason', 20)->nullable();
            $table->unique(['assignment_id', 'request_id']);
            $table->index(['business_id', 'ended_at']);
        });
        Schema::table('business_sites', function (Blueprint $table): void {
            $table->foreign('replaces_id')->references('id')->on('business_sites')->restrictOnDelete();
        });
        Schema::table('business_profiles', function (Blueprint $table): void {
            $table->string('map_visibility', 20)->nullable();
            $table->timestampTz('map_visibility_set_at')->nullable();
        });
        DB::unprepared(<<<'SQL'
            ALTER TABLE business_sites ADD CONSTRAINT business_site_in_rwanda
                CHECK (latitude BETWEEN -2.9 AND -1.0 AND longitude BETWEEN 28.8 AND 31.0);
            ALTER TABLE business_sites ADD CONSTRAINT business_site_accuracy CHECK (accuracy_m <= 100);
            ALTER TABLE business_sites ADD CONSTRAINT business_site_text
                CHECK (length(btrim(label)) > 0 AND length(btrim(street)) > 0 AND length(btrim(district)) > 0);
            ALTER TABLE business_sites ADD CONSTRAINT business_site_end
                CHECK ((ended_at IS NULL AND end_reason IS NULL) OR (ended_at IS NOT NULL AND end_reason IN ('moved', 'closed')));
            ALTER TABLE business_profiles ADD CONSTRAINT business_map_visibility
                CHECK ((map_visibility IS NULL AND map_visibility_set_at IS NULL)
                    OR (map_visibility IN ('exact', 'district', 'hidden') AND map_visibility_set_at IS NOT NULL));

            CREATE OR REPLACE FUNCTION business_site_guard() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                IF TG_OP = 'DELETE' THEN
                    RAISE EXCEPTION 'A verified business location is never deleted' USING ERRCODE = '23514';
                END IF;
                IF OLD.ended_at IS NOT NULL
                    OR NEW.ended_at IS NULL
                    OR (to_jsonb(NEW) - 'ended_at' - 'end_reason') IS DISTINCT FROM (to_jsonb(OLD) - 'ended_at' - 'end_reason') THEN
                    RAISE EXCEPTION 'A verified business location cannot be moved or edited; a new visit pins the new site' USING ERRCODE = '23514';
                END IF;
                RETURN NEW;
            END;
            $$;
            CREATE TRIGGER business_site_guard BEFORE UPDATE OR DELETE ON business_sites
                FOR EACH ROW EXECUTE FUNCTION business_site_guard();

            CREATE OR REPLACE FUNCTION business_site_replaces_check() RETURNS trigger LANGUAGE plpgsql AS $$
            DECLARE previous business_sites%ROWTYPE;
            BEGIN
                IF NEW.replaces_id IS NULL THEN
                    RETURN NEW;
                END IF;
                SELECT * INTO previous FROM business_sites WHERE id = NEW.replaces_id;
                IF previous.business_id <> NEW.business_id OR previous.ended_at IS NULL OR previous.end_reason <> 'moved' THEN
                    RAISE EXCEPTION 'A moved site replaces an ended site of the same business' USING ERRCODE = '23514';
                END IF;
                RETURN NEW;
            END;
            $$;
            CREATE CONSTRAINT TRIGGER business_site_replaces_check AFTER INSERT ON business_sites
                DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION business_site_replaces_check();
            SQL);
    }

    public function down(): void
    {
        Schema::dropIfExists('business_sites');
        DB::unprepared(<<<'SQL'
            DROP FUNCTION IF EXISTS business_site_guard();
            DROP FUNCTION IF EXISTS business_site_replaces_check();
            ALTER TABLE business_profiles DROP CONSTRAINT IF EXISTS business_map_visibility;
            SQL);
        Schema::table('business_profiles', function (Blueprint $table): void {
            $table->dropColumn(['map_visibility', 'map_visibility_set_at']);
        });
    }
};
