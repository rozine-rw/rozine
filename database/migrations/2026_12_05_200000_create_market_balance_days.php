<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** BRS v4.1 ADM-R10: the market balance figures, calculated once a Kigali day at 06:00, kept for the 12-week trend. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('market_balance_days', function (Blueprint $table): void {
            $table->date('day')->primary();
            $table->jsonb('figures');
            $table->timestampTz('calculated_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('market_balance_days');
    }
};
