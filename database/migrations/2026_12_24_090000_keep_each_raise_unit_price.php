<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * The founders' unit price (Erastus, 24 Dec 2026: "Make it editable as well"). Until now every note was
 * cut into RWF 5,000 units, written into each check below. A raise now keeps the unit price its quote
 * was sized under: the Business's exposure records it, its campaign repeats it, every reservation of
 * that campaign carries it through a composite key, and each holding carries its reservation's (a
 * key to the reservation, not the campaign, so issuing takes no lock on the campaign row). So a row
 * can never be priced differently from its raise; its disbursement copies it in the next migration. Every row made
 * before this migration was made at RWF 5,000 and keeps it. A unit costs RWF 1,000 to 100,000 in whole thousands, and a raise still
 * holds at most 20,000 numbered units.
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::transaction(function (): void {
            DB::unprepared(<<<'SQL'
                LOCK TABLE business_exposure_reservations, business_campaigns, primary_reservations, primary_holdings IN ACCESS EXCLUSIVE MODE;

                ALTER TABLE business_exposure_reservations ADD COLUMN unit_price numeric(12, 0) NOT NULL DEFAULT 5000;
                ALTER TABLE business_exposure_reservations DROP CONSTRAINT exposure_principal_grid;
                ALTER TABLE business_exposure_reservations ADD CONSTRAINT exposure_principal_grid CHECK (
                    unit_price BETWEEN 1000 AND 100000 AND mod(unit_price, 1000) = 0
                    AND principal >= 1000000 AND principal <= 100000000 AND mod(principal, unit_price) = 0 AND principal <= unit_price * 20000);
                ALTER TABLE business_exposure_reservations ADD CONSTRAINT exposure_unit_price UNIQUE (id, unit_price);

                ALTER TABLE business_campaigns ADD COLUMN unit_price numeric(12, 0) NOT NULL DEFAULT 5000;
                ALTER TABLE business_campaigns DROP CONSTRAINT campaign_principal_grid;
                ALTER TABLE business_campaigns ADD CONSTRAINT campaign_principal_grid CHECK (
                    unit_price BETWEEN 1000 AND 100000 AND mod(unit_price, 1000) = 0
                    AND principal >= 1000000 AND principal <= 100000000 AND mod(principal, unit_price) = 0 AND principal <= unit_price * 20000);
                ALTER TABLE business_campaigns ADD CONSTRAINT campaign_unit_price UNIQUE (id, unit_price);
                ALTER TABLE business_campaigns ADD CONSTRAINT campaign_exposure_unit_price FOREIGN KEY (exposure_reservation_id, unit_price)
                    REFERENCES business_exposure_reservations (id, unit_price) ON DELETE RESTRICT;

                ALTER TABLE primary_reservations ADD COLUMN unit_price numeric(12, 0) NOT NULL DEFAULT 5000;
                ALTER TABLE primary_reservations DROP CONSTRAINT primary_reservation_amount;
                ALTER TABLE primary_reservations ADD CONSTRAINT primary_reservation_amount
                    CHECK (units BETWEEN 1 AND 20000 AND principal = units::numeric * unit_price);
                ALTER TABLE primary_reservations ADD CONSTRAINT primary_reservation_unit_price FOREIGN KEY (business_campaign_id, unit_price)
                    REFERENCES business_campaigns (id, unit_price) ON DELETE RESTRICT;
                ALTER TABLE primary_reservations ADD CONSTRAINT primary_reservation_priced UNIQUE (id, unit_price);

                ALTER TABLE primary_holdings ADD COLUMN unit_price numeric(12, 0) NOT NULL DEFAULT 5000;
                ALTER TABLE primary_holdings DROP CONSTRAINT primary_holding_facts;
                ALTER TABLE primary_holdings ADD CONSTRAINT primary_holding_facts CHECK (
                    units > 0 AND principal = units * unit_price AND jsonb_typeof(ordinals) = 'array' AND jsonb_array_length(ordinals) > 0
                    AND jsonb_typeof(rights) = 'object' AND jsonb_typeof(terms) = 'object' AND jsonb_typeof(schedule) = 'array'
                    AND jsonb_array_length(schedule) > 0 AND issued_at >= disbursement_effective_at);
                ALTER TABLE primary_holdings ADD CONSTRAINT primary_holding_unit_price FOREIGN KEY (primary_reservation_id, unit_price)
                    REFERENCES primary_reservations (id, unit_price) ON DELETE RESTRICT;
                SQL);
            DB::unprepared($this->ordinalBound('campaign.unit_price'));
        });
    }

    public function down(): void
    {
        DB::transaction(function (): void {
            DB::unprepared(<<<'SQL'
                LOCK TABLE business_exposure_reservations, business_campaigns, primary_reservations, primary_holdings IN ACCESS EXCLUSIVE MODE;
                DO $$
                BEGIN
                    IF EXISTS (SELECT 1 FROM business_exposure_reservations WHERE unit_price <> 5000)
                        OR EXISTS (SELECT 1 FROM business_campaigns WHERE unit_price <> 5000)
                        OR EXISTS (SELECT 1 FROM primary_reservations WHERE unit_price <> 5000)
                        OR EXISTS (SELECT 1 FROM primary_holdings WHERE unit_price <> 5000) THEN
                        RAISE EXCEPTION 'Raises priced at another unit price require a forward migration; rollback is refused' USING ERRCODE = '23514';
                    END IF;
                END;
                $$;

                ALTER TABLE primary_holdings DROP CONSTRAINT primary_holding_unit_price;
                ALTER TABLE primary_holdings DROP CONSTRAINT primary_holding_facts;
                ALTER TABLE primary_holdings DROP COLUMN unit_price;
                ALTER TABLE primary_holdings ADD CONSTRAINT primary_holding_facts CHECK (
                    units > 0 AND principal = units * 5000 AND jsonb_typeof(ordinals) = 'array' AND jsonb_array_length(ordinals) > 0
                    AND jsonb_typeof(rights) = 'object' AND jsonb_typeof(terms) = 'object' AND jsonb_typeof(schedule) = 'array'
                    AND jsonb_array_length(schedule) > 0 AND issued_at >= disbursement_effective_at);

                ALTER TABLE primary_reservations DROP CONSTRAINT primary_reservation_priced;
                ALTER TABLE primary_reservations DROP CONSTRAINT primary_reservation_unit_price;
                ALTER TABLE primary_reservations DROP CONSTRAINT primary_reservation_amount;
                ALTER TABLE primary_reservations DROP COLUMN unit_price;
                ALTER TABLE primary_reservations ADD CONSTRAINT primary_reservation_amount
                    CHECK (units BETWEEN 1 AND 20000 AND principal = units::numeric * 5000);

                ALTER TABLE business_campaigns DROP CONSTRAINT campaign_exposure_unit_price;
                ALTER TABLE business_campaigns DROP CONSTRAINT campaign_unit_price;
                ALTER TABLE business_campaigns DROP CONSTRAINT campaign_principal_grid;
                ALTER TABLE business_campaigns DROP COLUMN unit_price;
                ALTER TABLE business_campaigns ADD CONSTRAINT campaign_principal_grid
                    CHECK (principal >= 1000000 AND principal <= 100000000 AND mod(principal, 5000) = 0);

                ALTER TABLE business_exposure_reservations DROP CONSTRAINT exposure_unit_price;
                ALTER TABLE business_exposure_reservations DROP CONSTRAINT exposure_principal_grid;
                ALTER TABLE business_exposure_reservations DROP COLUMN unit_price;
                ALTER TABLE business_exposure_reservations ADD CONSTRAINT exposure_principal_grid
                    CHECK (principal >= 1000000 AND principal <= 100000000 AND mod(principal, 5000) = 0);
                SQL);
            DB::unprepared($this->ordinalBound('5000'));
        });
    }

    /**
     * The trigger that keeps a claim's numbered units inside its raise: the raise's principal over its unit price.
     *
     * @param  'campaign.unit_price'|'5000'  $unitPrice
     * @return literal-string
     */
    private function ordinalBound(string $unitPrice): string
    {
        return <<<SQL
            CREATE OR REPLACE FUNCTION exclude_primary_ordinal_overlap() RETURNS trigger LANGUAGE plpgsql AS \$\$
            DECLARE campaign business_campaigns%ROWTYPE;
            BEGIN
                PERFORM 1 FROM business_profiles WHERE id = (SELECT business_id FROM business_campaigns WHERE id = NEW.business_campaign_id) FOR UPDATE;
                SELECT * INTO campaign FROM business_campaigns WHERE id = NEW.business_campaign_id FOR UPDATE;
                IF NEW.ordinal_ranges IS NULL OR NOT NEW.ordinal_ranges <@ int8multirange(int8range(1, (campaign.principal / {$unitPrice})::bigint + 1)) THEN
                    RAISE EXCEPTION 'Primary ordinal claims must fit the published campaign' USING ERRCODE = '23514';
                END IF;
                IF EXISTS (SELECT 1 FROM primary_live_claim_roots WHERE business_campaign_id = NEW.business_campaign_id AND ordinal_ranges && NEW.ordinal_ranges) THEN
                    RAISE EXCEPTION 'Primary ordinal claims cannot overlap retained allocations' USING ERRCODE = '23514';
                END IF;
                RETURN NEW;
            END;
            \$\$;
            SQL;
    }
};
