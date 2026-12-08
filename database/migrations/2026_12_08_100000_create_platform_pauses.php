<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * BRS v4.2 OD-30 under ADM-R02: four finer switches beside the SEC-R08 market and note halts. Staff
 * pause new raises, new sign-ups or withdrawals across Rozine, or one business, each with a written
 * reason, and resume it with another. A pause is one row that ends once: its switch, business,
 * reason, author and start never change, and it is never deleted. At most one pause of a switch (or
 * of one business) is in force at a time. Compliance and Super-admins hold `platform.pause`.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('platform_pauses', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->string('switch', 16);
            $table->foreignUlid('business_id')->nullable()->constrained('business_profiles')->restrictOnDelete();
            $table->text('reason');
            $table->foreignId('paused_by_user_id')->constrained('users')->restrictOnDelete();
            $table->ulid('pause_operation_id')->unique();
            $table->timestampTz('paused_at', 6);
            $table->text('resume_reason')->nullable();
            $table->foreignId('resumed_by_user_id')->nullable()->constrained('users')->restrictOnDelete();
            $table->ulid('resume_operation_id')->nullable()->unique();
            $table->timestampTz('resumed_at', 6)->nullable();
            $table->index(['switch', 'resumed_at']);
            $table->index(['business_id', 'resumed_at']);
        });
        DB::unprepared(<<<'SQL'
            ALTER TABLE platform_pauses ADD CONSTRAINT platform_pause_state CHECK (
                switch IN ('new_raises', 'sign_ups', 'withdrawals', 'business')
                AND (switch = 'business') = (business_id IS NOT NULL)
                AND length(btrim(reason)) > 0
                AND ((resumed_at IS NULL AND resumed_by_user_id IS NULL AND resume_reason IS NULL AND resume_operation_id IS NULL)
                    OR (resumed_at IS NOT NULL AND resumed_by_user_id IS NOT NULL AND length(btrim(resume_reason)) > 0
                        AND resume_operation_id IS NOT NULL AND resumed_at >= paused_at)));
            CREATE UNIQUE INDEX platform_pauses_one_in_force ON platform_pauses (switch, coalesce(business_id, ''))
                WHERE resumed_at IS NULL;

            CREATE OR REPLACE FUNCTION platform_pause_guard() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                IF TG_OP = 'DELETE' OR OLD.resumed_at IS NOT NULL
                    OR (to_jsonb(NEW) - 'resume_reason' - 'resumed_by_user_id' - 'resume_operation_id' - 'resumed_at')
                        IS DISTINCT FROM (to_jsonb(OLD) - 'resume_reason' - 'resumed_by_user_id' - 'resume_operation_id' - 'resumed_at') THEN
                    RAISE EXCEPTION 'A platform pause is kept as made and only ever ends once' USING ERRCODE = '23514';
                END IF;
                RETURN NEW;
            END;
            $$;
            CREATE TRIGGER platform_pause_guard BEFORE UPDATE OR DELETE ON platform_pauses
                FOR EACH ROW EXECUTE FUNCTION platform_pause_guard();
            SQL);
        if (! Schema::hasTable('permissions')) {
            return;
        }
        DB::transaction(function (): void {
            $permission = DB::table('permissions')->insertGetId(['name' => 'platform.pause', 'guard_name' => 'staff', 'created_at' => now(), 'updated_at' => now()]);
            foreach (DB::table('roles')->where('guard_name', 'staff')->whereIn('name', ['compliance', 'superadmin'])->pluck('id') as $role) {
                DB::table('role_has_permissions')->insert(['role_id' => $role, 'permission_id' => $permission]);
            }
        });
    }

    public function down(): void
    {
        if (Schema::hasTable('permissions')) {
            DB::transaction(function (): void {
                $permission = DB::table('permissions')->where('guard_name', 'staff')->where('name', 'platform.pause')->value('id');
                DB::table('role_has_permissions')->where('permission_id', $permission)->delete();
                DB::table('permissions')->where('id', $permission)->delete();
            });
        }
        Schema::drop('platform_pauses');
        DB::unprepared('DROP FUNCTION platform_pause_guard()');
    }
};
