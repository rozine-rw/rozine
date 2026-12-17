<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * BRS v4.2 ADM-R07: the CMA is told automatically when a CPA deadline is missed, reconciliation
 * breaks, or the market is halted. Each alert is one row in this outbox, raised once for its trigger
 * and subject, with the words it would carry. Until the CMA names a delivery route the outbox is the
 * record (staging), so `delivered_at` stays empty. A row is never changed except to mark it
 * delivered once, and never deleted. Arrears go to the CMA in the monthly and quarterly reports, not
 * by alert.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cma_alerts', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->string('trigger', 32);
            $table->string('subject_id', 64);
            $table->text('summary');
            $table->timestampTz('raised_at', 6);
            $table->timestampTz('delivered_at', 6)->nullable();
            $table->unique(['trigger', 'subject_id']);
            $table->index('raised_at');
        });
        DB::unprepared(<<<'SQL'
            ALTER TABLE cma_alerts ADD CONSTRAINT cma_alert_facts CHECK (
                trigger IN ('cpa_deadline_missed', 'reconciliation_break', 'market_halted')
                AND length(btrim(subject_id)) > 0 AND length(btrim(summary)) > 0
                AND (delivered_at IS NULL OR delivered_at >= raised_at));

            CREATE OR REPLACE FUNCTION cma_alert_guard() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                IF TG_OP = 'DELETE' OR OLD.delivered_at IS NOT NULL OR NEW.delivered_at IS NULL
                    OR (to_jsonb(NEW) - 'delivered_at') IS DISTINCT FROM (to_jsonb(OLD) - 'delivered_at') THEN
                    RAISE EXCEPTION 'A CMA alert is kept as raised and only ever marked delivered once' USING ERRCODE = '23514';
                END IF;
                RETURN NEW;
            END;
            $$;
            CREATE TRIGGER cma_alert_guard BEFORE UPDATE OR DELETE ON cma_alerts
                FOR EACH ROW EXECUTE FUNCTION cma_alert_guard();
            SQL);
    }

    public function down(): void
    {
        Schema::drop('cma_alerts');
        DB::unprepared('DROP FUNCTION IF EXISTS cma_alert_guard()');
    }
};
