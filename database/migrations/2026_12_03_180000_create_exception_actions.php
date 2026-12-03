<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Working an exception (#813; BRS ADM-R04, LED-R05): staff holding `exceptions.view` assign it to an
 * owner, escalate it with a reason, and resolve it with a written resolution. Each step is a new
 * row, never changed or removed; the latest assignment names the owner, and an exception is
 * resolved once, which closes it. A reconciliation break is a variance exception, so it cannot
 * close without its recorded resolution.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('exception_actions', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->string('kind', 16);
            $table->string('subject_id', 64);
            $table->string('action', 10);
            $table->foreignId('owner_user_id')->nullable()->constrained('users')->restrictOnDelete();
            $table->text('note')->nullable();
            $table->foreignId('actor_user_id')->constrained('users')->restrictOnDelete();
            $table->ulid('operation_id')->unique();
            $table->timestampTz('created_at', 6);
            $table->index(['kind', 'subject_id', 'created_at']);
        });
        DB::unprepared(<<<'SQL'
            ALTER TABLE exception_actions ADD CONSTRAINT exception_action_kind CHECK (kind IN ('variance', 'halt', 'audit', 'complaint', 'cart_release'));
            ALTER TABLE exception_actions ADD CONSTRAINT exception_action_shape CHECK (
                (action = 'assign' AND owner_user_id IS NOT NULL AND note IS NULL)
                OR (action IN ('escalate', 'resolve') AND owner_user_id IS NULL AND note IS NOT NULL AND length(btrim(note)) > 0));
            CREATE UNIQUE INDEX exception_actions_one_resolution ON exception_actions (kind, subject_id) WHERE action = 'resolve';
            CREATE OR REPLACE FUNCTION exception_actions_append_only() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                RAISE EXCEPTION 'EXCEPTION_ACTIONS_APPEND_ONLY';
            END;
            $$;
            CREATE TRIGGER exception_actions_append_only BEFORE UPDATE OR DELETE ON exception_actions
                FOR EACH ROW EXECUTE FUNCTION exception_actions_append_only();
            SQL);
    }

    public function down(): void
    {
        Schema::drop('exception_actions');
        DB::unprepared('DROP FUNCTION exception_actions_append_only()');
    }
};
