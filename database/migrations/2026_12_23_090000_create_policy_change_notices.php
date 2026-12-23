<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * The e-mails policy changes owe (Erastus, 23 Dec 2026): each founder who still has to decide a
 * waiting change (`waiting`), and the proposer and every other founder once someone approves or
 * refuses it (`decision:{id}`, with the outcome that decision reached). A row is written with the
 * event, in its transaction, and is sent by the scheduler; `sent_at` is set only once the mail
 * went out, so a failed send is retried on the next run and a sent one never again.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('policy_change_notices', function (Blueprint $table): void {
            $table->id();
            $table->foreignUlid('policy_change_id')->constrained()->restrictOnDelete();
            $table->foreignId('user_id')->constrained('users')->restrictOnDelete();
            $table->string('event', 40);
            $table->string('outcome', 20)->nullable();
            $table->timestampTz('created_at');
            $table->timestampTz('sent_at')->nullable();
            $table->unique(['policy_change_id', 'user_id', 'event']);
            $table->index('sent_at');
        });
        DB::statement("ALTER TABLE policy_change_notices ADD CONSTRAINT policy_change_notice_outcome CHECK (outcome IS NULL OR outcome IN ('pending', 'applied', 'rejected'))");
    }

    public function down(): void
    {
        Schema::dropIfExists('policy_change_notices');
    }
};
