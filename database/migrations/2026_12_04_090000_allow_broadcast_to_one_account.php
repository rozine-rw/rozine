<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * A broadcast to one account (#823; QA, 4 Dec 2026): staff can send a message to a single account,
 * named by its email, before sending it to an audience, so a message can be checked on staging
 * without reaching every real user. The broadcast records the Party it went to.
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::unprepared(<<<'SQL'
            ALTER TABLE broadcasts ADD COLUMN recipient_party_id char(26) REFERENCES parties (id) ON DELETE RESTRICT;
            ALTER TABLE broadcasts DROP CONSTRAINT broadcast_audience;
            ALTER TABLE broadcasts ADD CONSTRAINT broadcast_audience CHECK (audience IN ('everyone', 'investor', 'business', 'auditor', 'account'));
            ALTER TABLE broadcasts ADD CONSTRAINT broadcast_recipient CHECK ((audience = 'account') = (recipient_party_id IS NOT NULL));
            SQL);
    }

    public function down(): void
    {
        if (DB::table('broadcasts')->where('audience', 'account')->exists()) {
            throw new RuntimeException('Broadcasts to one account are on record; rollback is refused');
        }
        DB::unprepared(<<<'SQL'
            ALTER TABLE broadcasts DROP CONSTRAINT broadcast_recipient;
            ALTER TABLE broadcasts DROP CONSTRAINT broadcast_audience;
            ALTER TABLE broadcasts ADD CONSTRAINT broadcast_audience CHECK (audience IN ('everyone', 'investor', 'business', 'auditor'));
            ALTER TABLE broadcasts DROP COLUMN recipient_party_id;
            SQL);
    }
};
