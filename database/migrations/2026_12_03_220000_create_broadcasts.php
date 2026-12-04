<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Broadcasts (#823; BRS SEC-R08, SBX-R02): a message from Rozine to every account or to one
 * audience (Investors, Businesses or Audit Partners), sent by Compliance or a Super-admin
 * (`messaging.broadcast`) with a written reason. A broadcast is append-only: who sent it, why,
 * to whom and what it said never change. Each recipient gets it as an in-app notice and an email,
 * delivered in batches by `broadcasts:deliver` to the Parties in its audience when it was sent;
 * `recipients` is how many those were, and the notices count what has gone out.
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::unprepared(<<<'SQL'
            CREATE TABLE broadcasts (
                id char(26) PRIMARY KEY,
                audience varchar(16) NOT NULL CONSTRAINT broadcast_audience CHECK (audience IN ('everyone', 'investor', 'business', 'auditor')),
                subject varchar(120) NOT NULL CONSTRAINT broadcast_subject CHECK (length(btrim(subject)) > 0),
                body text NOT NULL CONSTRAINT broadcast_body CHECK (length(btrim(body)) > 0 AND length(body) <= 2000),
                reason text NOT NULL CONSTRAINT broadcast_reason CHECK (length(btrim(reason)) > 0),
                recipients integer NOT NULL CONSTRAINT broadcast_recipients CHECK (recipients >= 0),
                actor_user_id bigint NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
                operation_id char(26) NOT NULL CONSTRAINT broadcasts_operation_unique UNIQUE,
                created_at timestamptz NOT NULL
            );
            CREATE INDEX broadcasts_created ON broadcasts (created_at DESC, id DESC);
            CREATE OR REPLACE FUNCTION broadcasts_append_only() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                RAISE EXCEPTION 'Broadcasts are immutable' USING ERRCODE = '23514';
            END;
            $$;
            CREATE TRIGGER broadcasts_append_only BEFORE UPDATE OR DELETE ON broadcasts
                FOR EACH ROW EXECUTE FUNCTION broadcasts_append_only();
            SQL);
        if (! Schema::hasTable('permissions')) {
            return;
        }
        $permission = DB::table('permissions')->insertGetId(['name' => 'messaging.broadcast', 'guard_name' => 'staff', 'created_at' => now(), 'updated_at' => now()]);
        foreach (DB::table('roles')->where('guard_name', 'staff')->whereIn('name', ['superadmin', 'compliance'])->pluck('id') as $role) {
            DB::table('role_has_permissions')->insert(['role_id' => $role, 'permission_id' => $permission]);
        }
    }

    public function down(): void
    {
        if (DB::table('broadcasts')->exists()) {
            throw new RuntimeException('BROADCASTS_EXIST');
        }
        $permission = DB::table('permissions')->where('guard_name', 'staff')->where('name', 'messaging.broadcast')->value('id');
        DB::table('role_has_permissions')->where('permission_id', $permission)->delete();
        DB::table('permissions')->where('id', $permission)->delete();
        DB::unprepared('DROP TABLE broadcasts; DROP FUNCTION broadcasts_append_only();');
    }
};
