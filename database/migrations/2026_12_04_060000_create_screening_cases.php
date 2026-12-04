<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Sanctions and PEP screening (#817; BRS KYC-R04). Each possible match on a user, director or
 * beneficial owner opens one case, written once, which holds the person's identity approval until
 * Compliance clears it on Exceptions with a reason. Clearing is Compliance's alone, through the new
 * `screening.clear` permission.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('screening_cases', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->foreignUlid('party_id')->constrained('parties')->restrictOnDelete();
            $table->string('source', 20);
            $table->foreignUlid('business_id')->nullable()->constrained('business_profiles')->restrictOnDelete();
            $table->text('name');
            $table->string('list', 10);
            $table->string('entry', 200);
            $table->timestampTz('opened_at');
            $table->unique(['party_id', 'list', 'entry']);
            $table->index('opened_at');
        });
        DB::unprepared(<<<'SQL'
            ALTER TABLE screening_cases ADD CONSTRAINT screening_case_source CHECK (source IN ('investor', 'business_person'));
            ALTER TABLE screening_cases ADD CONSTRAINT screening_case_list CHECK (list IN ('UN', 'OFAC', 'EU', 'PEP'));
            ALTER TABLE screening_cases ADD CONSTRAINT screening_case_business CHECK ((source = 'business_person') = (business_id IS NOT NULL));
            CREATE OR REPLACE FUNCTION reject_screening_case_mutation() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                RAISE EXCEPTION 'Screening cases are append-only' USING ERRCODE = '23514';
            END;
            $$;
            CREATE TRIGGER screening_cases_append_only BEFORE UPDATE OR DELETE ON screening_cases
                FOR EACH ROW EXECUTE FUNCTION reject_screening_case_mutation();
            ALTER TABLE exception_actions DROP CONSTRAINT exception_action_kind;
            ALTER TABLE exception_actions ADD CONSTRAINT exception_action_kind
                CHECK (kind IN ('variance', 'halt', 'audit', 'complaint', 'cart_release', 'disbursement', 'screening'));
            SQL);
        if (Schema::hasTable('permissions')) {
            DB::transaction(function (): void {
                $permission = DB::table('permissions')->insertGetId(['name' => 'screening.clear', 'guard_name' => 'staff', 'created_at' => now(), 'updated_at' => now()]);
                foreach (DB::table('roles')->where('guard_name', 'staff')->where('name', 'compliance')->pluck('id') as $role) {
                    DB::table('role_has_permissions')->insert(['role_id' => $role, 'permission_id' => $permission]);
                }
            });
        }
    }

    /** Screening cases are compliance records, so rollback is refused once any is on record. */
    public function down(): void
    {
        DB::unprepared(<<<'SQL'
            DO $$
            BEGIN
                IF EXISTS (SELECT 1 FROM screening_cases) OR EXISTS (SELECT 1 FROM exception_actions WHERE kind = 'screening') THEN
                    RAISE EXCEPTION 'Screening cases are on record; rollback is refused' USING ERRCODE = '23514';
                END IF;
            END;
            $$;
            ALTER TABLE exception_actions DROP CONSTRAINT exception_action_kind;
            ALTER TABLE exception_actions ADD CONSTRAINT exception_action_kind
                CHECK (kind IN ('variance', 'halt', 'audit', 'complaint', 'cart_release', 'disbursement'));
            DROP TABLE screening_cases;
            DROP FUNCTION reject_screening_case_mutation();
            SQL);
        if (Schema::hasTable('permissions')) {
            DB::transaction(function (): void {
                $permission = DB::table('permissions')->where('guard_name', 'staff')->where('name', 'screening.clear')->value('id');
                DB::table('role_has_permissions')->where('permission_id', $permission)->delete();
                DB::table('permissions')->where('id', $permission)->delete();
            });
        }
    }
};
