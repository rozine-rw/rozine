<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Compliance's veto over an Audit Partner's own independence declaration (Erastus, 4 Dec 2026):
 * staff may block a partner from a Business's audits, lift that block, or flag a declaration as
 * false, each with a reason. A partner is blocked at a Business while their latest block or lift
 * there is a block; a flag also blocks them there and stays on their record. Rulings are
 * append-only, like the declarations they rule on.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('auditor_independence_rulings', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->foreignUlid('business_id')->constrained('business_profiles')->restrictOnDelete();
            $table->foreignUlid('party_id')->constrained()->restrictOnDelete();
            $table->string('kind', 20);
            $table->text('reason');
            $table->unsignedBigInteger('actor_user_id');
            $table->timestampTz('created_at');
            $table->index(['business_id', 'party_id']);
            $table->index('party_id');
        });
        DB::unprepared(<<<'SQL'
            ALTER TABLE auditor_independence_rulings ADD CONSTRAINT auditor_independence_ruling_kind CHECK (kind IN ('block', 'unblock', 'false_declaration'));
            CREATE TRIGGER auditor_independence_rulings_immutable
            BEFORE UPDATE OR DELETE ON auditor_independence_rulings
            FOR EACH ROW EXECUTE FUNCTION reject_independence_history_mutation();
            SQL);
    }

    public function down(): void
    {
        Schema::dropIfExists('auditor_independence_rulings');
    }
};
