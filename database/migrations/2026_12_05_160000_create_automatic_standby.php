<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Standby (BRS v4.1 INV-R11): when a raise reaches 100%, automatic investing places about 5% of its
 * target on standby through the allocation queue, so a withdrawal is covered at once and the money
 * still goes out on time.
 *
 * - `automatic_standby` is one investor's standby on one raise: the units, their place in the queue
 *   and when it was placed, which is when a used unit's 12-hour cooling-off starts (INV-R08).
 * - `automatic_standby_events` records what happened to it, append-only: `used` with the purchase that
 *   covered a withdrawal, `released` when the raise funded or closed, `cancelled` by the investor.
 * - `automatic_commitments.share` gains `standby` for a commitment that used standby.
 *
 * Rollback is refused once any standby exists.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('automatic_standby', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->foreignUlid('party_id')->constrained('parties')->restrictOnDelete();
            $table->ulid('business_campaign_id');
            $table->foreignUlid('settings_id')->constrained('automatic_investing_settings')->restrictOnDelete();
            $table->integer('units');
            $table->integer('position');
            $table->timestampTz('placed_at', 6);
            $table->unique(['business_campaign_id', 'party_id']);
            $table->index(['party_id', 'placed_at']);
        });
        Schema::create('automatic_standby_events', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->foreignUlid('standby_id')->constrained('automatic_standby')->restrictOnDelete();
            $table->string('kind', 10);
            $table->integer('units');
            $table->foreignUlid('primary_reservation_id')->nullable()->unique()->constrained('primary_reservations')->restrictOnDelete();
            $table->timestampTz('created_at', 6);
            $table->index(['standby_id', 'kind']);
        });
        DB::unprepared(<<<'SQL'
            ALTER TABLE automatic_standby ADD CONSTRAINT automatic_standby_units CHECK (units > 0 AND position > 0);
            ALTER TABLE automatic_standby_events ADD CONSTRAINT automatic_standby_event_kind CHECK (
                (kind = 'used' AND primary_reservation_id IS NOT NULL AND units > 0)
                OR (kind IN ('released', 'cancelled') AND primary_reservation_id IS NULL AND units >= 0));
            CREATE UNIQUE INDEX automatic_standby_one_end ON automatic_standby_events (standby_id) WHERE kind IN ('released', 'cancelled');
            ALTER TABLE automatic_commitments DROP CONSTRAINT automatic_commitment_share;
            ALTER TABLE automatic_commitments ADD CONSTRAINT automatic_commitment_share CHECK (share IN ('automatic', 'open', 'standby'));
            CREATE TRIGGER automatic_standby_append_only BEFORE UPDATE OR DELETE ON automatic_standby
                FOR EACH ROW EXECUTE FUNCTION reject_automatic_investing_mutation();
            CREATE TRIGGER automatic_standby_events_append_only BEFORE UPDATE OR DELETE ON automatic_standby_events
                FOR EACH ROW EXECUTE FUNCTION reject_automatic_investing_mutation();
            SQL);
    }

    /** Standby is an investor's conditional commitment, so rollback is refused once any exists. */
    public function down(): void
    {
        DB::unprepared(<<<'SQL'
            DO $$
            BEGIN
                IF EXISTS (SELECT 1 FROM automatic_standby) OR EXISTS (SELECT 1 FROM automatic_commitments WHERE share = 'standby') THEN
                    RAISE EXCEPTION 'Standby records exist; rollback is refused' USING ERRCODE = '23514';
                END IF;
            END;
            $$;
            ALTER TABLE automatic_commitments DROP CONSTRAINT automatic_commitment_share;
            ALTER TABLE automatic_commitments ADD CONSTRAINT automatic_commitment_share CHECK (share IN ('automatic', 'open'));
            SQL);
        Schema::drop('automatic_standby_events');
        Schema::drop('automatic_standby');
    }
};
