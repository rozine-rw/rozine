<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Personal-data requests (BRS v4.2 OD-33, CMP-R02; Law N° 058/2021). A person asks for a copy of
 * their data or for it to be deleted, from their settings or through Compliance, and Compliance
 * answers it from the queue within 30 days. A request is never changed or removed; its one outcome
 * (copy ready, deleted, or refused with a reason) is a row of its own, also never changed. Only
 * Compliance holds `personal_data.handle`.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('personal_data_requests', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->foreignId('user_id')->constrained('users')->restrictOnDelete();
            $table->string('kind', 10);
            $table->string('channel', 10);
            $table->foreignId('logged_by_user_id')->nullable()->constrained('users')->restrictOnDelete();
            $table->text('note')->nullable();
            $table->uuid('request_id');
            $table->timestampTz('due_at');
            $table->timestampTz('created_at');
            $table->unique(['user_id', 'request_id']);
            $table->index(['created_at', 'id']);
        });
        Schema::create('personal_data_request_outcomes', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->foreignUlid('personal_data_request_id')->unique()->constrained('personal_data_requests')->restrictOnDelete();
            $table->string('outcome', 10);
            $table->text('reason')->nullable();
            $table->jsonb('facts');
            $table->foreignId('actor_user_id')->constrained('users')->restrictOnDelete();
            $table->uuid('request_id');
            $table->timestampTz('created_at');
        });
        DB::unprepared(<<<'SQL'
            ALTER TABLE personal_data_requests ADD CONSTRAINT personal_data_request_kind CHECK (kind IN ('export', 'erasure'));
            ALTER TABLE personal_data_requests ADD CONSTRAINT personal_data_request_channel CHECK (channel IN ('in_app', 'staff'));
            ALTER TABLE personal_data_requests ADD CONSTRAINT personal_data_request_logged_by CHECK ((channel = 'staff') = (logged_by_user_id IS NOT NULL));
            ALTER TABLE personal_data_request_outcomes ADD CONSTRAINT personal_data_outcome_kind CHECK (outcome IN ('ready', 'erased', 'refused'));
            ALTER TABLE personal_data_request_outcomes ADD CONSTRAINT personal_data_outcome_reason CHECK ((outcome = 'refused') = (reason IS NOT NULL AND length(btrim(reason)) > 0));
            CREATE OR REPLACE FUNCTION personal_data_requests_append_only() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                RAISE EXCEPTION 'PERSONAL_DATA_REQUEST_APPEND_ONLY';
            END;
            $$;
            CREATE TRIGGER personal_data_requests_append_only BEFORE UPDATE OR DELETE ON personal_data_requests
                FOR EACH ROW EXECUTE FUNCTION personal_data_requests_append_only();
            CREATE TRIGGER personal_data_request_outcomes_append_only BEFORE UPDATE OR DELETE ON personal_data_request_outcomes
                FOR EACH ROW EXECUTE FUNCTION personal_data_requests_append_only();
        SQL);
        if (! Schema::hasTable('permissions')) {
            return;
        }
        DB::transaction(function (): void {
            $permission = DB::table('permissions')->insertGetId(['name' => 'personal_data.handle', 'guard_name' => 'staff', 'created_at' => now(), 'updated_at' => now()]);
            foreach (DB::table('roles')->where('guard_name', 'staff')->where('name', 'compliance')->pluck('id') as $role) {
                DB::table('role_has_permissions')->insert(['role_id' => $role, 'permission_id' => $permission]);
            }
        });
    }

    public function down(): void
    {
        if (Schema::hasTable('permissions')) {
            DB::transaction(function (): void {
                $permission = DB::table('permissions')->where('guard_name', 'staff')->where('name', 'personal_data.handle')->value('id');
                DB::table('role_has_permissions')->where('permission_id', $permission)->delete();
                DB::table('permissions')->where('id', $permission)->delete();
            });
        }
        Schema::drop('personal_data_request_outcomes');
        Schema::drop('personal_data_requests');
        DB::unprepared('DROP FUNCTION personal_data_requests_append_only()');
    }
};
