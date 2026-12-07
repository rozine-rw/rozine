<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * BRS v4.1 PRK-R06: "Perk not honoured" claims on a scanned use that was never closed, the
 * owner's one answer within 7 days, the Audit Partner's Upheld / Not upheld at the next visit, and
 * the pauses that claims from three investors in one month set off. Nothing here is ever deleted.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('perk_claims', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->foreignUlid('use_id')->unique()->constrained('perk_uses')->restrictOnDelete();
            $table->foreignUlid('perk_id')->constrained('investor_perks')->restrictOnDelete();
            $table->foreignId('user_id')->constrained('users')->restrictOnDelete();
            $table->foreignUlid('business_id')->constrained('business_profiles')->restrictOnDelete();
            $table->foreignUlid('site_id')->constrained('business_sites')->restrictOnDelete();
            $table->char('month', 7);
            $table->timestampTz('claimed_at');
            $table->text('note')->nullable();
            $table->string('outcome', 10);
            $table->text('owner_answer')->nullable();
            $table->foreignId('answered_by_user_id')->nullable()->constrained('users')->restrictOnDelete();
            $table->timestampTz('answered_at')->nullable();
            $table->string('decision', 12)->nullable();
            $table->foreignId('decided_by_user_id')->nullable()->constrained('users')->restrictOnDelete();
            $table->ulid('decided_assignment_id')->nullable();
            $table->timestampTz('decided_at')->nullable();
            $table->index(['perk_id', 'month']);
            $table->index(['user_id', 'claimed_at']);
            $table->index(['business_id', 'claimed_at']);
        });
        Schema::create('perk_pauses', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->foreignUlid('perk_id')->constrained('investor_perks')->restrictOnDelete();
            $table->char('month', 7);
            $table->timestampTz('paused_at');
            $table->timestampTz('resumed_at')->nullable();
            $table->foreignId('resumed_by_user_id')->nullable()->constrained('users')->restrictOnDelete();
            $table->ulid('resumed_assignment_id')->nullable();
            $table->unique(['perk_id', 'month']);
        });
        DB::unprepared(<<<'SQL'
            ALTER TABLE perk_claims ADD CONSTRAINT perk_claim_state CHECK (
                month ~ '^[0-9]{4}-[0-9]{2}$' AND outcome IN ('restored', 'logged', 'review')
                AND (note IS NULL OR char_length(note) BETWEEN 1 AND 500)
                AND ((owner_answer IS NULL AND answered_at IS NULL AND answered_by_user_id IS NULL)
                    OR (char_length(owner_answer) BETWEEN 1 AND 300 AND answered_at IS NOT NULL AND answered_by_user_id IS NOT NULL))
                AND ((decision IS NULL AND decided_at IS NULL AND decided_by_user_id IS NULL)
                    OR (decision IN ('upheld', 'not_upheld') AND decided_at IS NOT NULL AND decided_by_user_id IS NOT NULL)));
            ALTER TABLE perk_pauses ADD CONSTRAINT perk_pause_state CHECK (
                month ~ '^[0-9]{4}-[0-9]{2}$' AND (resumed_at IS NULL) = (resumed_by_user_id IS NULL));
            CREATE UNIQUE INDEX perk_pauses_one_open ON perk_pauses (perk_id) WHERE resumed_at IS NULL;

            CREATE OR REPLACE FUNCTION perk_claim_guard() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                IF TG_OP = 'DELETE'
                    OR (OLD.owner_answer IS NOT NULL AND NEW.owner_answer IS DISTINCT FROM OLD.owner_answer)
                    OR (OLD.decision IS NOT NULL AND NEW.decision IS DISTINCT FROM OLD.decision)
                    OR (to_jsonb(NEW) - 'owner_answer' - 'answered_at' - 'answered_by_user_id' - 'decision' - 'decided_at'
                        - 'decided_by_user_id' - 'decided_assignment_id')
                        IS DISTINCT FROM (to_jsonb(OLD) - 'owner_answer' - 'answered_at' - 'answered_by_user_id' - 'decision'
                        - 'decided_at' - 'decided_by_user_id' - 'decided_assignment_id')
                    OR (OLD.answered_at IS NOT NULL AND NEW.answered_at IS DISTINCT FROM OLD.answered_at)
                    OR (OLD.decided_at IS NOT NULL AND NEW.decided_at IS DISTINCT FROM OLD.decided_at) THEN
                    RAISE EXCEPTION 'A perk claim is kept as made; the answer and the decision are each given once' USING ERRCODE = '23514';
                END IF;
                RETURN NEW;
            END;
            $$;
            CREATE TRIGGER perk_claim_guard BEFORE UPDATE OR DELETE ON perk_claims
                FOR EACH ROW EXECUTE FUNCTION perk_claim_guard();

            CREATE OR REPLACE FUNCTION perk_pause_guard() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                IF TG_OP = 'DELETE' OR OLD.resumed_at IS NOT NULL
                    OR (to_jsonb(NEW) - 'resumed_at' - 'resumed_by_user_id' - 'resumed_assignment_id')
                        IS DISTINCT FROM (to_jsonb(OLD) - 'resumed_at' - 'resumed_by_user_id' - 'resumed_assignment_id') THEN
                    RAISE EXCEPTION 'A perk pause only ever ends once' USING ERRCODE = '23514';
                END IF;
                RETURN NEW;
            END;
            $$;
            CREATE TRIGGER perk_pause_guard BEFORE UPDATE OR DELETE ON perk_pauses
                FOR EACH ROW EXECUTE FUNCTION perk_pause_guard();
            SQL);
    }

    public function down(): void
    {
        Schema::dropIfExists('perk_pauses');
        Schema::dropIfExists('perk_claims');
        DB::unprepared('DROP FUNCTION IF EXISTS perk_pause_guard(); DROP FUNCTION IF EXISTS perk_claim_guard();');
    }
};
