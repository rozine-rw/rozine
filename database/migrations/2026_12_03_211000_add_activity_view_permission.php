<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Reading the Activity & Audit trail and exporting it (#818, #824; BRS ADM-R06) becomes its own
 * read permission, `activity.view`, held by the roles that read it before (Super-admin and
 * Compliance, through `investors.verify`) and by the CMA supervisor, who sees every past decision.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('permissions')) {
            return;
        }
        DB::transaction(function (): void {
            $permission = DB::table('permissions')->insertGetId(['name' => 'activity.view', 'guard_name' => 'staff', 'created_at' => now(), 'updated_at' => now()]);
            foreach (DB::table('roles')->where('guard_name', 'staff')->whereIn('name', ['superadmin', 'compliance', 'supervisor'])->pluck('id') as $role) {
                DB::table('role_has_permissions')->insert(['role_id' => $role, 'permission_id' => $permission]);
            }
        });
    }

    public function down(): void
    {
        if (! Schema::hasTable('permissions')) {
            return;
        }
        DB::transaction(function (): void {
            $permission = DB::table('permissions')->where('guard_name', 'staff')->where('name', 'activity.view')->value('id');
            DB::table('role_has_permissions')->where('permission_id', $permission)->delete();
            DB::table('permissions')->where('id', $permission)->delete();
        });
    }
};
