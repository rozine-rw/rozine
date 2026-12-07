<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Raise scheduling (BRS v4.1 NOTE-R03): before a raise opens, the automatic-investing money ready to
 * buy it is checked. Below the opening share of the target it waits, and opens in approval order on
 * the first check where the money is there.
 *
 * - `policy_settings.raise_open_percent` is the switch: 0 opens every raise at once, as before; the
 *   founders set it to 80 to turn scheduling on.
 * - `scheduled_raises` is the Business's signed publish request, kept as it was made. Append-only.
 * - `scheduled_raise_checks` holds each raise's latest check: the matching money, its place in the
 *   queue, the expected date, what stops it opening when its release checks no longer pass, and when
 *   the 14-day statement refresh was asked for. It is a forecast, so it is overwritten.
 * - `scheduled_raise_outcomes` ends a scheduled raise when it opens, with its campaign. A released
 *   application can no longer be closed, so opening is the only end. Append-only.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('scheduled_raises', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->ulid('business_id');
            $table->ulid('business_application_id')->unique();
            $table->foreignUlid('business_application_release_id')->unique()->constrained('business_application_releases')->restrictOnDelete();
            $table->foreignId('actor_user_id')->constrained('users')->restrictOnDelete();
            $table->ulid('actor_party_id');
            $table->string('request_id', 100);
            $table->string('operation_id', 100);
            $table->decimal('principal', 9, 0);
            $table->integer('units');
            $table->string('industry', 120);
            $table->string('band', 40);
            $table->timestampTz('approved_at', 6);
            $table->timestampTz('created_at', 6);
            $table->index(['approved_at', 'id']);
        });
        Schema::create('scheduled_raise_checks', function (Blueprint $table): void {
            $table->foreignUlid('scheduled_raise_id')->primary()->constrained('scheduled_raises')->restrictOnDelete();
            $table->integer('matched_units');
            $table->integer('position');
            $table->date('expected_on')->nullable();
            $table->string('blocked_by', 80)->nullable();
            $table->timestampTz('refresh_requested_at', 6)->nullable();
            $table->timestampTz('checked_at', 6);
        });
        Schema::create('scheduled_raise_outcomes', function (Blueprint $table): void {
            $table->foreignUlid('scheduled_raise_id')->primary()->constrained('scheduled_raises')->restrictOnDelete();
            $table->string('outcome', 12);
            $table->ulid('business_campaign_id')->unique();
            $table->timestampTz('created_at', 6);
        });
        DB::unprepared(<<<'SQL'
            ALTER TABLE scheduled_raises ADD CONSTRAINT scheduled_raise_units CHECK (units > 0);
            ALTER TABLE scheduled_raise_checks ADD CONSTRAINT scheduled_raise_check_units CHECK (matched_units >= 0 AND position > 0);
            ALTER TABLE scheduled_raise_outcomes ADD CONSTRAINT scheduled_raise_outcome CHECK (outcome = 'opened');
            CREATE OR REPLACE FUNCTION reject_scheduled_raise_mutation() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                RAISE EXCEPTION 'Scheduled raise records are append-only' USING ERRCODE = '23514';
            END;
            $$;
            CREATE TRIGGER scheduled_raises_append_only BEFORE UPDATE OR DELETE ON scheduled_raises
                FOR EACH ROW EXECUTE FUNCTION reject_scheduled_raise_mutation();
            CREATE TRIGGER scheduled_raise_outcomes_append_only BEFORE UPDATE OR DELETE ON scheduled_raise_outcomes
                FOR EACH ROW EXECUTE FUNCTION reject_scheduled_raise_mutation();
            SQL);
        DB::table('policy_settings')->insertOrIgnore(['key' => 'raise_open_percent', 'value' => 0, 'revision' => 1, 'updated_at' => now()]);
    }

    /** A scheduled raise is a Business's signed request, so rollback is refused once any exist. */
    public function down(): void
    {
        DB::unprepared(<<<'SQL'
            DO $$
            BEGIN
                IF EXISTS (SELECT 1 FROM scheduled_raises) THEN
                    RAISE EXCEPTION 'Scheduled raises exist; rollback is refused' USING ERRCODE = '23514';
                END IF;
            END;
            $$;
            SQL);
        Schema::drop('scheduled_raise_outcomes');
        Schema::drop('scheduled_raise_checks');
        Schema::drop('scheduled_raises');
        DB::unprepared('DROP FUNCTION IF EXISTS reject_scheduled_raise_mutation()');
        if (! DB::table('policy_changes')->where('setting_key', 'raise_open_percent')->exists()) {
            DB::table('policy_settings')->where('key', 'raise_open_percent')->delete();
        }
    }
};
