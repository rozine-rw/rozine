<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * BRS v4.1 PRK-R04 to PRK-R06: each perk location has one current counter code (a QR the owner
 * prints); "Replace code" retires it at once. Every scan that passes the checks is one use, kept
 * in the redemption log with where it was scanned and when the cashier tapped "Discount applied".
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('perk_counter_codes', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->foreignUlid('business_id')->constrained('business_profiles')->restrictOnDelete();
            $table->foreignUlid('site_id')->constrained('business_sites')->restrictOnDelete();
            $table->char('token', 32)->unique();
            $table->foreignId('issued_by_user_id')->constrained('users')->restrictOnDelete();
            $table->timestampTz('issued_at');
            $table->timestampTz('replaced_at')->nullable();
        });
        Schema::create('perk_uses', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->foreignUlid('perk_id')->constrained('investor_perks')->restrictOnDelete();
            $table->foreignId('user_id')->constrained('users')->restrictOnDelete();
            $table->foreignUlid('business_id')->constrained('business_profiles')->restrictOnDelete();
            $table->foreignUlid('site_id')->constrained('business_sites')->restrictOnDelete();
            $table->foreignUlid('code_id')->constrained('perk_counter_codes')->restrictOnDelete();
            $table->char('month', 7);
            $table->timestampTz('scanned_at');
            $table->unsignedInteger('distance_m');
            $table->unsignedSmallInteger('accuracy_m');
            $table->timestampTz('applied_at')->nullable();
            $table->string('status', 20);
            $table->uuid('request_id')->unique();
            $table->index(['user_id', 'perk_id', 'month']);
            $table->index(['business_id', 'scanned_at']);
        });
        DB::unprepared(<<<'SQL'
            CREATE UNIQUE INDEX perk_counter_codes_one_current ON perk_counter_codes (site_id) WHERE replaced_at IS NULL;
            ALTER TABLE perk_uses ADD CONSTRAINT perk_use_state CHECK (
                distance_m <= 150 AND month ~ '^[0-9]{4}-[0-9]{2}$'
                AND ((status = 'open' AND applied_at IS NULL) OR (status = 'applied' AND applied_at IS NOT NULL)));

            CREATE OR REPLACE FUNCTION perk_counter_code_guard() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                IF TG_OP = 'DELETE' OR OLD.replaced_at IS NOT NULL OR NEW.replaced_at IS NULL
                    OR (to_jsonb(NEW) - 'replaced_at') IS DISTINCT FROM (to_jsonb(OLD) - 'replaced_at') THEN
                    RAISE EXCEPTION 'A counter code is only ever replaced' USING ERRCODE = '23514';
                END IF;
                RETURN NEW;
            END;
            $$;
            CREATE TRIGGER perk_counter_code_guard BEFORE UPDATE OR DELETE ON perk_counter_codes
                FOR EACH ROW EXECUTE FUNCTION perk_counter_code_guard();

            CREATE OR REPLACE FUNCTION perk_use_guard() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                IF TG_OP = 'DELETE' OR OLD.status <> 'open' OR NEW.status <> 'applied'
                    OR (to_jsonb(NEW) - 'status' - 'applied_at') IS DISTINCT FROM (to_jsonb(OLD) - 'status' - 'applied_at') THEN
                    RAISE EXCEPTION 'A perk use is logged once and only closed with Discount applied' USING ERRCODE = '23514';
                END IF;
                RETURN NEW;
            END;
            $$;
            CREATE TRIGGER perk_use_guard BEFORE UPDATE OR DELETE ON perk_uses
                FOR EACH ROW EXECUTE FUNCTION perk_use_guard();
            SQL);
    }

    public function down(): void
    {
        Schema::dropIfExists('perk_uses');
        Schema::dropIfExists('perk_counter_codes');
        DB::unprepared('DROP FUNCTION IF EXISTS perk_use_guard(); DROP FUNCTION IF EXISTS perk_counter_code_guard();');
    }
};
