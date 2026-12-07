<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * A raise funded in full but never paid out is an exception staff own, escalate and resolve with a
 * written resolution (#810; BRS SVC-R01, ADM-R04), like a variance, halt or overdue audit.
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::unprepared(<<<'SQL'
            ALTER TABLE exception_actions DROP CONSTRAINT exception_action_kind;
            ALTER TABLE exception_actions ADD CONSTRAINT exception_action_kind
                CHECK (kind IN ('variance', 'halt', 'audit', 'complaint', 'cart_release', 'disbursement'));
            SQL);
    }

    /** Handled unpaid raises are history, so rollback is refused once any is on record. */
    public function down(): void
    {
        DB::unprepared(<<<'SQL'
            DO $$
            BEGIN
                IF EXISTS (SELECT 1 FROM exception_actions WHERE kind = 'disbursement') THEN
                    RAISE EXCEPTION 'Unpaid raise exceptions are on record; rollback is refused' USING ERRCODE = '23514';
                END IF;
            END;
            $$;
            ALTER TABLE exception_actions DROP CONSTRAINT exception_action_kind;
            ALTER TABLE exception_actions ADD CONSTRAINT exception_action_kind
                CHECK (kind IN ('variance', 'halt', 'audit', 'complaint', 'cart_release'));
            SQL);
    }
};
