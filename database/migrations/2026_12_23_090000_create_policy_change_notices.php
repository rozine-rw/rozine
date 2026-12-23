<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Each founder who still has to decide a waiting policy change is told once, by e-mail (Erastus,
 * 23 Dec 2026: "Does it send an email to the other founder that they have tasks?"). A row records
 * that founder's notice for that change, so a change is never mailed to the same founder twice.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('policy_change_notices', function (Blueprint $table): void {
            $table->foreignUlid('policy_change_id')->constrained()->restrictOnDelete();
            $table->foreignId('user_id')->constrained('users')->restrictOnDelete();
            $table->timestampTz('created_at');
            $table->primary(['policy_change_id', 'user_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('policy_change_notices');
    }
};
