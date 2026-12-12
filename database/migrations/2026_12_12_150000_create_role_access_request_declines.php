<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Staff decline a Business or Auditor access request sent from the launcher (#620). The request
 * itself is never changed: its one decline is a row of its own, with the reason the person is sent,
 * who declined it and when, and is never changed or removed either. A declined request leaves the
 * open queue; the person corrects their details and applies again from the launcher's card.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('role_access_request_declines', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->foreignUlid('role_access_request_id')->unique()->constrained('role_access_requests')->restrictOnDelete();
            $table->text('reason');
            $table->foreignId('actor_user_id')->constrained('users')->restrictOnDelete();
            $table->ulid('operation_id')->unique();
            $table->timestampTz('created_at', 6);
        });
        DB::unprepared(<<<'SQL'
            ALTER TABLE role_access_request_declines ADD CONSTRAINT role_access_request_decline_reason CHECK (length(btrim(reason)) BETWEEN 1 AND 1000);
            CREATE OR REPLACE FUNCTION reject_role_access_request_decline_mutation() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                RAISE EXCEPTION 'Role access request declines are immutable' USING ERRCODE = '23514';
            END;
            $$;
            CREATE TRIGGER role_access_request_declines_immutable
            BEFORE UPDATE OR DELETE ON role_access_request_declines
            FOR EACH ROW EXECUTE FUNCTION reject_role_access_request_decline_mutation();
            SQL);
    }

    public function down(): void
    {
        Schema::dropIfExists('role_access_request_declines');
        DB::unprepared('DROP FUNCTION IF EXISTS reject_role_access_request_decline_mutation()');
    }
};
