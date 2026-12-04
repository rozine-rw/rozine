<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * The on-site record of a Flash audit (BRS v4.1 AUD-R07 with the AUD-R03 evidence rules): the
 * Audit Partner's check-in with live location, the fieldwork they save as they go, the in-app
 * camera photos, the findings and the seal. One visit per accepted Flash assignment. A sealed
 * visit is immutable.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('flash_audit_visits', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->foreignUlid('assignment_id')->unique()->constrained('audit_assignments')->restrictOnDelete();
            $table->foreignUlid('business_id')->constrained('business_profiles')->restrictOnDelete();
            $table->foreignUlid('party_id')->constrained('parties')->restrictOnDelete();
            $table->unsignedBigInteger('auditor_user_id');
            $table->unsignedInteger('revision');
            $table->string('stage', 20);
            $table->string('outcome', 20)->nullable();
            $table->text('state');
            $table->timestampTz('checked_in_at')->nullable();
            $table->timestampTz('fieldwork_completed_at')->nullable();
            $table->timestampTz('findings_recorded_at')->nullable();
            $table->timestampTz('sealed_at')->nullable();
            $table->char('seal_sha256', 64)->nullable();
            $table->timestampsTz();
            $table->index(['business_id', 'stage']);
        });
        Schema::create('flash_audit_photos', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->foreignUlid('visit_id')->constrained('flash_audit_visits')->restrictOnDelete();
            $table->string('label', 20);
            $table->string('media_type', 40);
            $table->unsignedInteger('size_bytes');
            $table->char('sha256', 64);
            $table->text('content');
            $table->text('location');
            $table->timestampTz('captured_at');
            $table->timestampTz('created_at');
            $table->index(['visit_id', 'label']);
        });
        DB::unprepared(<<<'SQL'
            ALTER TABLE flash_audit_visits ADD CONSTRAINT flash_audit_visit_revision CHECK (revision > 0);
            ALTER TABLE flash_audit_visits ADD CONSTRAINT flash_audit_visit_stage CHECK (stage IN ('checked_in', 'fieldwork', 'findings', 'sealed'));
            ALTER TABLE flash_audit_visits ADD CONSTRAINT flash_audit_visit_outcome CHECK (outcome IS NULL OR outcome IN ('pass', 'concern', 'fail', 'no_access'));
            ALTER TABLE flash_audit_visits ADD CONSTRAINT flash_audit_visit_sealed CHECK ((stage = 'sealed') = (sealed_at IS NOT NULL AND seal_sha256 IS NOT NULL));
            ALTER TABLE flash_audit_photos ADD CONSTRAINT flash_audit_photo_label CHECK (label IN ('premises', 'stock', 'records', 'other'));
            CREATE OR REPLACE FUNCTION protect_sealed_flash_audit_visit() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                IF TG_OP = 'DELETE' OR OLD.stage = 'sealed' THEN
                    RAISE EXCEPTION 'A sealed Flash audit visit is immutable' USING ERRCODE = '23514';
                END IF;
                RETURN NEW;
            END;
            $$;
            CREATE TRIGGER flash_audit_visits_sealed BEFORE UPDATE OR DELETE ON flash_audit_visits
            FOR EACH ROW EXECUTE FUNCTION protect_sealed_flash_audit_visit();
            CREATE OR REPLACE FUNCTION protect_flash_audit_photo() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                IF TG_OP = 'UPDATE' OR EXISTS (SELECT 1 FROM flash_audit_visits WHERE id = OLD.visit_id AND stage = 'sealed') THEN
                    RAISE EXCEPTION 'Flash audit photos are immutable once taken, and kept once sealed' USING ERRCODE = '23514';
                END IF;
                RETURN OLD;
            END;
            $$;
            CREATE TRIGGER flash_audit_photos_protected BEFORE UPDATE OR DELETE ON flash_audit_photos
            FOR EACH ROW EXECUTE FUNCTION protect_flash_audit_photo();
            SQL);
    }

    public function down(): void
    {
        Schema::dropIfExists('flash_audit_photos');
        DB::unprepared('DROP FUNCTION IF EXISTS protect_flash_audit_photo()');
        Schema::dropIfExists('flash_audit_visits');
        DB::unprepared('DROP FUNCTION IF EXISTS protect_sealed_flash_audit_visit()');
    }
};
