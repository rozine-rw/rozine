<?php

declare(strict_types=1);

use App\Application\Operations\Contracts\OverdueAudits;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * The Flash audits whose 24-hour overdue alert (BRS v4.1 AUD-R07) has gone out. The mark used to
 * live in the cache, which every staging deploy clears, so each deploy re-sent every alert and
 * spent the mail provider's daily quota (4 Dec 2026). One row per audit keeps the alert to once.
 * Audits already overdue when this lands were alerted before, so they are marked as sent.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('flash_audit_overdue_alerts', function (Blueprint $table): void {
            $table->foreignUlid('assignment_id')->primary()->constrained('audit_assignments')->cascadeOnDelete();
            $table->timestampTz('alerted_at');
        });
        $now = now('UTC');
        $overdue = app(OverdueAudits::class)->flashOverdue($now);
        DB::table('flash_audit_overdue_alerts')->insert(array_map(
            fn (array $audit): array => ['assignment_id' => $audit['id'], 'alerted_at' => $now], $overdue));
    }

    public function down(): void
    {
        Schema::drop('flash_audit_overdue_alerts');
    }
};
