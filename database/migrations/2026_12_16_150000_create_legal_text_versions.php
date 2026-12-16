<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Legal texts edited in the app (Erastus, 16 Dec 2026): a superadmin reads each legal text on App
 * Control and edits it there. Every saved edit is a new version row with its own version name, its
 * whole wording and digest, its author and a note; until a row exists, a text is the file this release
 * ships. A version is published once, as a separate step with a recorded reason, and is never changed
 * or deleted. Super-admins hold `legal.texts.edit`.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('legal_text_versions', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->string('text', 24);
            $table->string('version', 64);
            $table->text('body');
            $table->char('sha256', 64);
            $table->text('note');
            $table->foreignId('saved_by_user_id')->constrained('users')->restrictOnDelete();
            $table->ulid('operation_id');
            $table->timestampTz('saved_at', 6);
            $table->foreignId('published_by_user_id')->nullable()->constrained('users')->restrictOnDelete();
            $table->timestampTz('published_at', 6)->nullable();
            $table->unique(['text', 'version']);
            $table->index(['text', 'saved_at']);
            $table->index(['text', 'published_at']);
        });
        DB::unprepared(<<<'SQL'
            ALTER TABLE legal_text_versions ADD CONSTRAINT legal_text_version_state CHECK (
                text IN ('terms', 'privacy', 'disclaimers', 'master_services', 'agreed_procedures')
                AND length(btrim(version)) > 0
                AND length(btrim(body)) > 0
                AND sha256 ~ '^[0-9a-f]{64}$'
                AND length(btrim(note)) > 0
                AND (published_at IS NULL) = (published_by_user_id IS NULL)
                AND (published_at IS NULL OR published_at >= saved_at));

            CREATE OR REPLACE FUNCTION legal_text_version_guard() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                IF TG_OP = 'DELETE' OR OLD.published_at IS NOT NULL
                    OR (to_jsonb(NEW) - 'published_at' - 'published_by_user_id')
                        IS DISTINCT FROM (to_jsonb(OLD) - 'published_at' - 'published_by_user_id') THEN
                    RAISE EXCEPTION 'A legal text version is kept as saved and only ever published once' USING ERRCODE = '23514';
                END IF;
                RETURN NEW;
            END;
            $$;
            CREATE TRIGGER legal_text_version_guard BEFORE UPDATE OR DELETE ON legal_text_versions
                FOR EACH ROW EXECUTE FUNCTION legal_text_version_guard();
            SQL);
        if (! Schema::hasTable('permissions')) {
            return;
        }
        DB::transaction(function (): void {
            $permission = DB::table('permissions')->insertGetId(['name' => 'legal.texts.edit', 'guard_name' => 'staff', 'created_at' => now(), 'updated_at' => now()]);
            foreach (DB::table('roles')->where('guard_name', 'staff')->where('name', 'superadmin')->pluck('id') as $role) {
                DB::table('role_has_permissions')->insert(['role_id' => $role, 'permission_id' => $permission]);
            }
        });
    }

    public function down(): void
    {
        if (Schema::hasTable('permissions')) {
            DB::transaction(function (): void {
                $permission = DB::table('permissions')->where('guard_name', 'staff')->where('name', 'legal.texts.edit')->value('id');
                DB::table('role_has_permissions')->where('permission_id', $permission)->delete();
                DB::table('permissions')->where('id', $permission)->delete();
            });
        }
        Schema::drop('legal_text_versions');
        DB::unprepared('DROP FUNCTION legal_text_version_guard()');
    }
};
