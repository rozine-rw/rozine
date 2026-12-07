<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * BRS v4.1 ADM-R13: whether the Portfolio map brings investors back, counted once a day per
 * Investor and kind: the map opened, the Raising chip used, a raise opened from the map. Never a
 * position, a path or which part of the map was looked at.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('map_usage', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->foreignId('user_id')->constrained('users')->restrictOnDelete();
            $table->date('day');
            $table->string('kind', 10);
            $table->ulid('campaign_id')->nullable();
            $table->timestampTz('created_at');
            $table->index(['day', 'kind']);
        });
        DB::unprepared(<<<'SQL'
            ALTER TABLE map_usage ADD CONSTRAINT map_usage_kind CHECK (
                (kind IN ('opened', 'raising') AND campaign_id IS NULL) OR (kind = 'deal' AND campaign_id IS NOT NULL));
            CREATE UNIQUE INDEX map_usage_once_a_day ON map_usage (user_id, day, kind, COALESCE(campaign_id, ''));
            SQL);
    }

    public function down(): void
    {
        Schema::dropIfExists('map_usage');
    }
};
