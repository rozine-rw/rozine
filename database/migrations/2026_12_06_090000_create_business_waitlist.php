<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * BRS v4.1 UW-R07: onboarding follows the queue wait. Each day's pace (paused above 5 days, resumed
 * below 2) is kept, and new Businesses that finish KYB and statements while it is paused wait on the
 * Business waitlist, released in the order they joined. A Business may leave the waitlist at any time.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('onboarding_pace_days', function (Blueprint $table): void {
            $table->date('day')->primary();
            $table->integer('queue_wait_days')->nullable();
            $table->boolean('paused');
            $table->integer('released');
            $table->timestampTz('calculated_at');
        });
        Schema::create('business_waitlist', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->foreignUlid('business_id')->constrained('business_profiles')->restrictOnDelete();
            $table->timestampTz('joined_at');
            $table->date('expected_start_on');
            $table->timestampTz('released_at')->nullable();
            $table->timestampTz('left_at')->nullable();
            $table->index(['joined_at', 'id']);
        });
        DB::statement('CREATE UNIQUE INDEX business_waitlist_one_waiting ON business_waitlist (business_id) WHERE released_at IS NULL AND left_at IS NULL');
        DB::statement('ALTER TABLE business_waitlist ADD CONSTRAINT business_waitlist_one_ending CHECK (released_at IS NULL OR left_at IS NULL)');
    }

    public function down(): void
    {
        Schema::dropIfExists('business_waitlist');
        Schema::dropIfExists('onboarding_pace_days');
    }
};
