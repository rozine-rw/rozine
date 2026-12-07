<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * A repeat raise whose Business misses its current note's final instalment is cancelled at once by the
 * system, and every investor refunded in full (BRS v4.1 REP-R03, REP-R06). It closes as `missed_final`:
 * no staff or Business actor, and before the raise's own deadline, like a Business cancellation.
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::transaction(function (): void {
            DB::unprepared(<<<'SQL'
                LOCK TABLE business_campaign_closures IN ACCESS EXCLUSIVE MODE;
                ALTER TABLE business_campaign_closures DROP CONSTRAINT campaign_closure_actor;
                ALTER TABLE business_campaign_closures ADD CONSTRAINT campaign_closure_actor CHECK (
                    (phase = 'cancelled' AND actor_user_id IS NOT NULL)
                    OR (phase IN ('expired', 'failed_closing', 'missed_final') AND actor_user_id IS NULL));
                CREATE OR REPLACE FUNCTION protect_business_campaign_closure() RETURNS trigger LANGUAGE plpgsql AS $$
                DECLARE campaign business_campaigns%ROWTYPE;
                BEGIN
                    IF TG_OP <> 'INSERT' THEN
                        RAISE EXCEPTION 'Campaign closure records are immutable' USING ERRCODE = '23514';
                    END IF;
                    PERFORM 1 FROM business_profiles WHERE id = NEW.business_id FOR UPDATE;
                    SELECT * INTO campaign FROM business_campaigns WHERE id = NEW.business_campaign_id FOR UPDATE;
                    IF NEW.closed_at < campaign.live_at OR NEW.created_at < NEW.closed_at
                        OR (NEW.phase IN ('cancelled', 'missed_final') AND NEW.closed_at >= campaign.expires_at)
                        OR (NEW.phase = 'expired' AND NEW.closed_at <> campaign.expires_at) THEN
                        RAISE EXCEPTION 'Campaign closure must respect the retained deadline' USING ERRCODE = '23514';
                    END IF;
                    RETURN NEW;
                END;
                $$;
                SQL);
        });
    }

    public function down(): void
    {
        DB::transaction(function (): void {
            DB::unprepared(<<<'SQL'
                LOCK TABLE business_campaign_closures IN ACCESS EXCLUSIVE MODE;
                DO $$ BEGIN
                    IF EXISTS (SELECT 1 FROM business_campaign_closures WHERE phase = 'missed_final') THEN
                        RAISE EXCEPTION 'Retained missed-final closures require a forward migration' USING ERRCODE = '23514';
                    END IF;
                END; $$;
                ALTER TABLE business_campaign_closures DROP CONSTRAINT campaign_closure_actor;
                ALTER TABLE business_campaign_closures ADD CONSTRAINT campaign_closure_actor CHECK (
                    (phase = 'cancelled' AND actor_user_id IS NOT NULL)
                    OR (phase IN ('expired', 'failed_closing') AND actor_user_id IS NULL));
                CREATE OR REPLACE FUNCTION protect_business_campaign_closure() RETURNS trigger LANGUAGE plpgsql AS $$
                DECLARE campaign business_campaigns%ROWTYPE;
                BEGIN
                    IF TG_OP <> 'INSERT' THEN
                        RAISE EXCEPTION 'Campaign closure records are immutable' USING ERRCODE = '23514';
                    END IF;
                    PERFORM 1 FROM business_profiles WHERE id = NEW.business_id FOR UPDATE;
                    SELECT * INTO campaign FROM business_campaigns WHERE id = NEW.business_campaign_id FOR UPDATE;
                    IF NEW.closed_at < campaign.live_at OR NEW.created_at < NEW.closed_at
                        OR (NEW.phase = 'cancelled' AND NEW.closed_at >= campaign.expires_at)
                        OR (NEW.phase = 'expired' AND NEW.closed_at <> campaign.expires_at) THEN
                        RAISE EXCEPTION 'Campaign closure must respect the retained deadline' USING ERRCODE = '23514';
                    END IF;
                    RETURN NEW;
                END;
                $$;
                SQL);
        });
    }
};
