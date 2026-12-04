<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * A submitted application that can never be released closes itself (#820; BRS GEN-R04). Its retained
 * quote went stale, its mandate or the consent terms changed, or the engine no longer reproduces it;
 * none of these can be fixed on an immutable submission, so it closes with that reason instead of
 * waiting in the staff queue. A closure is written once and never changed. It frees the Business's
 * pending slot and the exposure the submission reserved, so the Business can apply again.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('business_application_closures', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->string('business_application_id', 26)->unique();
            $table->string('business_id', 26);
            $table->string('reason_code', 40);
            $table->timestampTz('closed_at');
            $table->index(['business_id', 'closed_at']);
        });
        DB::unprepared(<<<'SQL'
            ALTER TABLE business_application_closures ADD CONSTRAINT business_application_closure_application
                FOREIGN KEY (business_application_id, business_id) REFERENCES business_applications (id, business_id) ON DELETE RESTRICT;
            ALTER TABLE business_application_closures ADD CONSTRAINT business_application_closure_reason
                CHECK (reason_code IN ('QUOTE_STALE', 'AUTHORITY_CHANGED', 'TERMS_CHANGED', 'ENGINE_GATE_FAILED', 'SIGNATURES_REQUIRED'));
            CREATE OR REPLACE FUNCTION guard_business_application_closure() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                IF TG_OP <> 'INSERT' THEN
                    RAISE EXCEPTION 'Business application closures are append-only' USING ERRCODE = '23514';
                END IF;
                IF NOT EXISTS (SELECT 1 FROM business_applications a WHERE a.id = NEW.business_application_id AND a.status = 'submitted')
                    OR EXISTS (SELECT 1 FROM business_application_releases r WHERE r.business_application_id = NEW.business_application_id) THEN
                    RAISE EXCEPTION 'Only a submitted application that was never released can close' USING ERRCODE = '23514';
                END IF;
                RETURN NEW;
            END;
            $$;
            CREATE TRIGGER business_application_closures_guarded BEFORE INSERT OR UPDATE OR DELETE ON business_application_closures
                FOR EACH ROW EXECUTE FUNCTION guard_business_application_closure();
            SQL);
        DB::unprepared(self::CLAIM_WITH_CLOSURES);
    }

    public function down(): void
    {
        DB::unprepared(self::CLAIM_BEFORE_CLOSURES);
        Schema::drop('business_application_closures');
        DB::unprepared('DROP FUNCTION guard_business_application_closure()');
    }

    /** The pending-slot claim, where the earlier submission's raise funded or closed, or the submission itself closed. */
    private const string CLAIM_WITH_CLOSURES = <<<'SQL'
            CREATE OR REPLACE FUNCTION claim_business_application_pending_slot() RETURNS trigger LANGUAGE plpgsql AS $$
            DECLARE previous varchar;
            BEGIN
                IF NEW.status <> 'submitted' OR (TG_OP = 'UPDATE' AND OLD.status = 'submitted') THEN
                    RETURN NEW;
                END IF;
                SELECT business_application_id INTO previous FROM business_application_pending_slots
                    WHERE business_id = NEW.business_id FOR UPDATE;
                IF NOT FOUND THEN
                    INSERT INTO business_application_pending_slots (business_id, business_application_id) VALUES (NEW.business_id, NEW.id);
                    RETURN NEW;
                END IF;
                IF NOT EXISTS (
                    SELECT 1 FROM business_campaigns c
                    WHERE c.business_application_id = previous
                        AND (EXISTS (SELECT 1 FROM primary_campaign_fundings f WHERE f.business_campaign_id = c.id)
                            OR EXISTS (SELECT 1 FROM business_campaign_closures x WHERE x.business_campaign_id = c.id))
                ) AND NOT EXISTS (SELECT 1 FROM business_application_closures x WHERE x.business_application_id = previous) THEN
                    RAISE EXCEPTION 'A business may have only one pending application' USING ERRCODE = '23505';
                END IF;
                UPDATE business_application_pending_slots SET business_application_id = NEW.id WHERE business_id = NEW.business_id;
                RETURN NEW;
            END;
            $$;
            SQL;

    /** The pending-slot claim as it was before closures. */
    private const string CLAIM_BEFORE_CLOSURES = <<<'SQL'
            CREATE OR REPLACE FUNCTION claim_business_application_pending_slot() RETURNS trigger LANGUAGE plpgsql AS $$
            DECLARE previous varchar;
            BEGIN
                IF NEW.status <> 'submitted' OR (TG_OP = 'UPDATE' AND OLD.status = 'submitted') THEN
                    RETURN NEW;
                END IF;
                SELECT business_application_id INTO previous FROM business_application_pending_slots
                    WHERE business_id = NEW.business_id FOR UPDATE;
                IF NOT FOUND THEN
                    INSERT INTO business_application_pending_slots (business_id, business_application_id) VALUES (NEW.business_id, NEW.id);
                    RETURN NEW;
                END IF;
                IF NOT EXISTS (
                    SELECT 1 FROM business_campaigns c
                    WHERE c.business_application_id = previous
                        AND (EXISTS (SELECT 1 FROM primary_campaign_fundings f WHERE f.business_campaign_id = c.id)
                            OR EXISTS (SELECT 1 FROM business_campaign_closures x WHERE x.business_campaign_id = c.id))
                ) THEN
                    RAISE EXCEPTION 'A business may have only one pending application' USING ERRCODE = '23505';
                END IF;
                UPDATE business_application_pending_slots SET business_application_id = NEW.id WHERE business_id = NEW.business_id;
                RETURN NEW;
            END;
            $$;
            SQL;
};
