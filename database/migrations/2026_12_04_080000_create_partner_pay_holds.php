<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Treasury's hold on an Audit Partner's pay (#824; BRS FEE-R02, plan matrix). Each hold and each
 * release is a new row, never changed or removed; a partner's pay is on hold while its latest row
 * is a hold. Nothing pays partners out yet, so a hold records the decision and its reason for the
 * payout run that will honour it (Erastus, 4 Dec 2026: view and hold only). Treasury and
 * Super-admins hold `partners.pay.hold`.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('partner_pay_holds', function (Blueprint $table): void {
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
            ALTER TABLE partner_pay_holds ADD CONSTRAINT partner_pay_hold_action CHECK (action IN ('hold', 'release'));
            ALTER TABLE partner_pay_holds ADD CONSTRAINT partner_pay_hold_reason CHECK (length(btrim(reason)) > 0);
            CREATE OR REPLACE FUNCTION partner_pay_holds_append_only() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                RAISE EXCEPTION 'PARTNER_PAY_HOLD_APPEND_ONLY';
            END;
            $$;
            CREATE TRIGGER partner_pay_holds_append_only BEFORE UPDATE OR DELETE ON partner_pay_holds
                FOR EACH ROW EXECUTE FUNCTION partner_pay_holds_append_only();
        SQL);
        if (! Schema::hasTable('permissions')) {
            return;
        }
        DB::transaction(function (): void {
            $permission = DB::table('permissions')->insertGetId(['name' => 'partners.pay.hold', 'guard_name' => 'staff', 'created_at' => now(), 'updated_at' => now()]);
            foreach (DB::table('roles')->where('guard_name', 'staff')->whereIn('name', ['treasury', 'superadmin'])->pluck('id') as $role) {
                DB::table('role_has_permissions')->insert(['role_id' => $role, 'permission_id' => $permission]);
            }
        });
    }

    public function down(): void
    {
        if (DB::table('partner_pay_holds')->exists()) {
            throw new RuntimeException('Partner pay holds are on record; rollback is refused');
        }
        if (Schema::hasTable('permissions')) {
            DB::transaction(function (): void {
                $permission = DB::table('permissions')->where('guard_name', 'staff')->where('name', 'partners.pay.hold')->value('id');
                DB::table('role_has_permissions')->where('permission_id', $permission)->delete();
                DB::table('permissions')->where('id', $permission)->delete();
            });
        }
        Schema::drop('partner_pay_holds');
        DB::unprepared('DROP FUNCTION partner_pay_holds_append_only()');
    }
};
