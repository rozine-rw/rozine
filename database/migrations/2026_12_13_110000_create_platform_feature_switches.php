<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * The CMA sandbox's feature switches (Jerome Ndayambaje to Robert, 13 Dec 2026; Erastus asked for one
 * App Control switch per held-back feature the same day). Each change is one row that is never
 * changed or deleted: the feature, on or off, the written reason, who made it and when. A feature's
 * state is its latest row; with none, it is off unless `app.cma_held_features_on` says otherwise.
 * Compliance and Super-admins switch them (`platform.pause`).
 *
 * A disbursement opened while the platform fee is switched off carries `cma-sandbox-fee-waived` and
 * no fee at all.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('platform_feature_switches', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->string('feature', 32);
            $table->boolean('enabled');
            $table->text('reason');
            $table->foreignId('changed_by_user_id')->constrained('users')->restrictOnDelete();
            $table->ulid('operation_id')->unique();
            $table->timestampTz('changed_at', 6);
            $table->index(['feature', 'changed_at']);
        });
        DB::unprepared(<<<'SQL'
            ALTER TABLE platform_feature_switches ADD CONSTRAINT platform_feature_switch_reason CHECK (length(btrim(reason)) > 0 AND length(btrim(feature)) > 0);

            CREATE OR REPLACE FUNCTION platform_feature_switch_guard() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                RAISE EXCEPTION 'A platform feature switch is kept as made' USING ERRCODE = '23514';
            END;
            $$;
            CREATE TRIGGER platform_feature_switch_guard BEFORE UPDATE OR DELETE ON platform_feature_switches
                FOR EACH ROW EXECUTE FUNCTION platform_feature_switch_guard();

            ALTER TABLE disbursements DROP CONSTRAINT disbursement_platform_fee;
            ALTER TABLE disbursements ADD CONSTRAINT disbursement_platform_fee CHECK (
                (fee_version IS NULL AND platform_fee = 0 AND audit_partner_fee = 0)
                OR (COALESCE(fee_version = 'brs-2.0-fee-r01', false) AND platform_fee = round(amount * 0.03) AND audit_partner_fee = round(platform_fee * 0.4))
                OR (COALESCE(fee_version = 'brs-4.1-fee-r01-r02', false) AND platform_fee = amount * 0.02 AND audit_partner_fee = platform_fee * 0.4)
                OR (COALESCE(fee_version = 'cma-sandbox-fee-waived', false) AND platform_fee = 0 AND audit_partner_fee = 0));
            SQL);
    }

    public function down(): void
    {
        DB::unprepared(<<<'SQL'
            DO $$
            BEGIN
                IF EXISTS (SELECT 1 FROM disbursements WHERE fee_version = 'cma-sandbox-fee-waived') THEN
                    RAISE EXCEPTION 'Disbursements opened with the fee waived require a forward migration; rollback is refused' USING ERRCODE = '23514';
                END IF;
            END;
            $$;
            ALTER TABLE disbursements DROP CONSTRAINT disbursement_platform_fee;
            ALTER TABLE disbursements ADD CONSTRAINT disbursement_platform_fee CHECK (
                (fee_version IS NULL AND platform_fee = 0 AND audit_partner_fee = 0)
                OR (COALESCE(fee_version = 'brs-2.0-fee-r01', false) AND platform_fee = round(amount * 0.03) AND audit_partner_fee = round(platform_fee * 0.4))
                OR (COALESCE(fee_version = 'brs-4.1-fee-r01-r02', false) AND platform_fee = amount * 0.02 AND audit_partner_fee = platform_fee * 0.4));
            SQL);
        Schema::drop('platform_feature_switches');
        DB::unprepared('DROP FUNCTION platform_feature_switch_guard()');
    }
};
