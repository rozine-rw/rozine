<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * The CMA supervisor seat (#818; BRS ADM-R06): a `supervisor` staff role that opens the console
 * and reads every view (originations, holdings, trading, CPA reports, ledger, reconciliation,
 * exceptions, payments, messaging and system health) and holds no permission that changes anything.
 */
return new class extends Migration
{
    /** Every read permission, and nothing that acts. */
    private const array READS = ['admin.open', 'audit.reports.view', 'businesses.view', 'disbursements.view', 'exceptions.view', 'health.view',
        'ledger.view', 'messaging.view', 'payments.view', 'primary.view', 'reconciliation.view'];

    public function up(): void
    {
        if (! Schema::hasTable('permissions')) {
            return;
        }
        DB::transaction(function (): void {
            $role = DB::table('roles')->insertGetId(['name' => 'supervisor', 'guard_name' => 'staff', 'created_at' => now(), 'updated_at' => now()]);
            foreach (DB::table('permissions')->where('guard_name', 'staff')->whereIn('name', self::READS)->pluck('id') as $permission) {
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
            $role = DB::table('roles')->where('guard_name', 'staff')->where('name', 'supervisor')->value('id');
            DB::table('role_has_permissions')->where('role_id', $role)->delete();
            DB::table('model_has_roles')->where('role_id', $role)->delete();
            DB::table('roles')->where('id', $role)->delete();
        });
    }
};
