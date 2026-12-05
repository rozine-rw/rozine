<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * One value per CMA sandbox measure per Kigali week (BRS v4.1 ADM-R12), rewritten by the daily
 * measure run during its week, for the measures screen's 12-week trend.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sandbox_measure_weeks', function (Blueprint $table): void {
            $table->date('week_start');
            $table->string('measure', 40);
            $table->decimal('value', 14, 2)->nullable();
            $table->timestampTz('measured_at', 6);
            $table->primary(['week_start', 'measure']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sandbox_measure_weeks');
    }
};
