<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * A complaint's handling steps (#819; BRS v4.1 CMP-R03): staff acknowledge it as its own step,
 * escalate it to the Compliance Officer and then the board with a written reason, and the platform
 * records each clock it passes (4 hours to acknowledge, 48 to resolve) once, when staff are told. A
 * complaint is acknowledged once, escalated to each level once and breached at each clock once.
 * Every row is written once and never changed or removed, like the complaint itself.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('complaint_events', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->foreignUlid('complaint_id')->constrained('complaints')->restrictOnDelete();
            $table->string('kind', 16);
            $table->string('level', 24)->nullable();
            $table->string('stage', 16)->nullable();
            $table->text('reason')->nullable();
            $table->foreignId('actor_user_id')->nullable()->constrained('users')->restrictOnDelete();
            $table->ulid('operation_id')->nullable()->unique();
            $table->timestampTz('created_at', 6);
            $table->index(['complaint_id', 'created_at']);
        });
        DB::unprepared(<<<'SQL'
            ALTER TABLE complaint_events ADD CONSTRAINT complaint_event_shape CHECK (
                (kind = 'acknowledge' AND actor_user_id IS NOT NULL AND operation_id IS NOT NULL AND level IS NULL AND stage IS NULL AND reason IS NULL)
                OR (kind = 'escalate' AND actor_user_id IS NOT NULL AND operation_id IS NOT NULL AND level IN ('compliance_officer', 'board')
                    AND stage IS NULL AND reason IS NOT NULL)
                OR (kind = 'breach' AND actor_user_id IS NULL AND operation_id IS NULL AND level IS NULL AND stage IN ('acknowledge', 'resolve') AND reason IS NULL));
            CREATE UNIQUE INDEX complaint_events_one_acknowledgement ON complaint_events (complaint_id) WHERE kind = 'acknowledge';
            CREATE UNIQUE INDEX complaint_events_one_escalation_per_level ON complaint_events (complaint_id, level) WHERE kind = 'escalate';
            CREATE UNIQUE INDEX complaint_events_one_breach_per_clock ON complaint_events (complaint_id, stage) WHERE kind = 'breach';
            CREATE TRIGGER complaint_events_immutable BEFORE UPDATE OR DELETE ON complaint_events
            FOR EACH ROW EXECUTE FUNCTION reject_complaint_mutation();
            SQL);
    }

    public function down(): void
    {
        Schema::dropIfExists('complaint_events');
    }
};
