<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * A Business can discard a draft it cannot continue (QA #1152; BRS v4.2 lets a draft be archived and
 * restarted any time). The draft row becomes `discarded`, keeps its versions and quotes as history,
 * frees the one-open-draft slot so a new application can start, and never changes again.
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::unprepared(<<<'SQL'
            ALTER TABLE business_applications DROP CONSTRAINT business_application_status;
            ALTER TABLE business_applications ADD CONSTRAINT business_application_status CHECK (status IN ('draft', 'submitted', 'discarded'));
            ALTER TABLE business_applications DROP CONSTRAINT business_application_submission_state;
            ALTER TABLE business_applications ADD CONSTRAINT business_application_submission_state CHECK (
                (status IN ('draft', 'discarded') AND step <> 'submitted' AND current_submission_id IS NULL)
                OR (status = 'submitted' AND step = 'submitted' AND current_submission_id IS NOT NULL AND current_quote_id IS NOT NULL)
            );
            CREATE OR REPLACE FUNCTION reject_submitted_business_application_mutation() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                IF OLD.status = 'submitted' THEN
                    RAISE EXCEPTION 'Submitted business applications are immutable' USING ERRCODE = '23514';
                END IF;
                IF OLD.status = 'discarded' THEN
                    RAISE EXCEPTION 'Discarded business applications are immutable' USING ERRCODE = '23514';
                END IF;
                IF TG_OP = 'DELETE' THEN
                    RETURN OLD;
                END IF;
                RETURN NEW;
            END;
            $$;
            SQL);
    }

    /** A discarded draft is history: rollback is refused once one exists. */
    public function down(): void
    {
        DB::transaction(function (): void {
            DB::unprepared(<<<'SQL'
                LOCK TABLE business_applications IN ACCESS EXCLUSIVE MODE;
                DO $$
                BEGIN
                    IF EXISTS (SELECT 1 FROM business_applications WHERE status = 'discarded') THEN
                        RAISE EXCEPTION 'Discarded business applications require a forward migration; rollback is refused' USING ERRCODE = '23514';
                    END IF;
                END;
                $$;
                CREATE OR REPLACE FUNCTION reject_submitted_business_application_mutation() RETURNS trigger LANGUAGE plpgsql AS $$
                BEGIN
                    IF OLD.status = 'submitted' THEN
                        RAISE EXCEPTION 'Submitted business applications are immutable' USING ERRCODE = '23514';
                    END IF;
                    IF TG_OP = 'DELETE' THEN
                        RETURN OLD;
                    END IF;
                    RETURN NEW;
                END;
                $$;
                ALTER TABLE business_applications DROP CONSTRAINT business_application_submission_state;
                ALTER TABLE business_applications ADD CONSTRAINT business_application_submission_state CHECK (
                    (status = 'draft' AND step <> 'submitted' AND current_submission_id IS NULL)
                    OR (status = 'submitted' AND step = 'submitted' AND current_submission_id IS NOT NULL AND current_quote_id IS NOT NULL)
                );
                ALTER TABLE business_applications DROP CONSTRAINT business_application_status;
                ALTER TABLE business_applications ADD CONSTRAINT business_application_status CHECK (status IN ('draft', 'submitted'));
                SQL);
        });
    }
};
