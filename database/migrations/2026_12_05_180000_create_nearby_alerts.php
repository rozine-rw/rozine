<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * BRS v4.1 MAP-R04: an Investor's consent to nearby alerts, kept with its wording version and time
 * (KYC-R05) and withdrawn by switching alerts off, and each alert sent: only which business and
 * when. No location, path or distance is ever stored.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('nearby_alert_consents', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->foreignId('user_id')->constrained('users')->restrictOnDelete();
            $table->string('wording_version', 40);
            $table->timestampTz('given_at');
            $table->timestampTz('withdrawn_at')->nullable();
        });
        Schema::create('nearby_alerts', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->foreignId('user_id')->constrained('users')->restrictOnDelete();
            $table->foreignUlid('business_id')->constrained('business_profiles')->restrictOnDelete();
            $table->timestampTz('sent_at');
            $table->timestampTz('opened_at')->nullable();
            $table->uuid('request_id');
            $table->unique(['user_id', 'request_id']);
            $table->index(['user_id', 'sent_at']);
        });
        DB::unprepared(<<<'SQL'
            CREATE UNIQUE INDEX nearby_alert_consents_one_current ON nearby_alert_consents (user_id) WHERE withdrawn_at IS NULL;

            CREATE OR REPLACE FUNCTION nearby_alert_consent_guard() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                IF TG_OP = 'DELETE' OR OLD.withdrawn_at IS NOT NULL OR NEW.withdrawn_at IS NULL
                    OR (to_jsonb(NEW) - 'withdrawn_at') IS DISTINCT FROM (to_jsonb(OLD) - 'withdrawn_at') THEN
                    RAISE EXCEPTION 'A nearby alert consent is only ever withdrawn' USING ERRCODE = '23514';
                END IF;
                RETURN NEW;
            END;
            $$;
            CREATE TRIGGER nearby_alert_consent_guard BEFORE UPDATE OR DELETE ON nearby_alert_consents
                FOR EACH ROW EXECUTE FUNCTION nearby_alert_consent_guard();

            CREATE OR REPLACE FUNCTION nearby_alert_guard() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                IF TG_OP = 'DELETE' OR OLD.opened_at IS NOT NULL OR NEW.opened_at IS NULL
                    OR (to_jsonb(NEW) - 'opened_at') IS DISTINCT FROM (to_jsonb(OLD) - 'opened_at') THEN
                    RAISE EXCEPTION 'A nearby alert is logged once and only marked opened' USING ERRCODE = '23514';
                END IF;
                RETURN NEW;
            END;
            $$;
            CREATE TRIGGER nearby_alert_guard BEFORE UPDATE OR DELETE ON nearby_alerts
                FOR EACH ROW EXECUTE FUNCTION nearby_alert_guard();
            SQL);
    }

    public function down(): void
    {
        Schema::dropIfExists('nearby_alerts');
        Schema::dropIfExists('nearby_alert_consents');
        DB::unprepared('DROP FUNCTION IF EXISTS nearby_alert_guard(); DROP FUNCTION IF EXISTS nearby_alert_consent_guard();');
    }
};
