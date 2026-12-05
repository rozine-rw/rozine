<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * The Kigali days on which the internal arrears alert (BRS v4.1 ADM-R08) e-mailed the console
 * users: one row per day, so the alert repeats once a day while PAR30 stays at or above 3% and a
 * deploy, which clears the cache, never sends it twice.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('par30_alert_days', function (Blueprint $table): void {
            $table->date('kigali_date')->primary();
            $table->decimal('percent', 12, 6);
            $table->timestampTz('alerted_at');
        });
    }

    public function down(): void
    {
        Schema::drop('par30_alert_days');
    }
};
