<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Staff freeze and release of an account (#812; BRS KYC-R04, CMP-R01, plan L10). Each freeze and each
 * release is a new row, never changed or removed; a Party is frozen while its latest row is a freeze.
 * A freeze stops deposits, investing, trading, withdrawals and new raises; collections and payouts on
 * issued notes keep running. Compliance and Super-admins hold `accounts.freeze`, which is no longer
 * withheld.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('account_freezes', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->foreignUlid('party_id')->constrained('parties')->restrictOnDelete();
            $table->string('action', 10);
            $table->text('reason');
            $table->foreignId('actor_user_id')->constrained('users')->restrictOnDelete();
            $table->ulid('operation_id')->unique();
            $table->timestampTz('created_at');
            $table->index(['party_id', 'created_at']);
        });
        DB::unprepared(<<<'SQL'
            ALTER TABLE account_freezes ADD CONSTRAINT account_freeze_action CHECK (action IN ('freeze', 'release'));
            ALTER TABLE account_freezes ADD CONSTRAINT account_freeze_reason CHECK (length(btrim(reason)) > 0);
            CREATE OR REPLACE FUNCTION account_freezes_append_only() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                RAISE EXCEPTION 'ACCOUNT_FREEZE_APPEND_ONLY';
            END;
            $$;
            CREATE TRIGGER account_freezes_append_only BEFORE UPDATE OR DELETE ON account_freezes
                FOR EACH ROW EXECUTE FUNCTION account_freezes_append_only();
        SQL);
        if (! Schema::hasTable('permissions')) {
            return;
        }
        DB::transaction(function (): void {
            $permission = DB::table('permissions')->insertGetId(['name' => 'accounts.freeze', 'guard_name' => 'staff', 'created_at' => now(), 'updated_at' => now()]);
            foreach (DB::table('roles')->where('guard_name', 'staff')->whereIn('name', ['compliance', 'superadmin'])->pluck('id') as $role) {
                DB::table('role_has_permissions')->insert(['role_id' => $role, 'permission_id' => $permission]);
            }
        });
    }

    public function down(): void
    {
        if (Schema::hasTable('permissions')) {
            DB::transaction(function (): void {
                $permission = DB::table('permissions')->where('guard_name', 'staff')->where('name', 'accounts.freeze')->value('id');
                DB::table('role_has_permissions')->where('permission_id', $permission)->delete();
                DB::table('permissions')->where('id', $permission)->delete();
            });
        }
        Schema::drop('account_freezes');
        DB::unprepared('DROP FUNCTION account_freezes_append_only()');
    }
};
