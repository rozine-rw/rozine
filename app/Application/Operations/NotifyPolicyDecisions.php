<?php

declare(strict_types=1);

namespace App\Application\Operations;

use App\Application\Identity\Contracts\StaffDirectoryStore;
use App\Application\Operations\Contracts\PolicyChangeAlerts;
use App\Application\Operations\Contracts\PolicyChangeStore;

/**
 * Sends the e-mails policy changes owe (Erastus, 23 Dec 2026): each founder (every enabled staff
 * member holding `policies.approve`) once about each waiting change they have not decided yet (the
 * proposer's own approval is recorded with the proposal, so they are not told), and the proposer
 * and other founders once about each approval or refusal. Run every minute by the scheduler, which
 * also reaches changes that were already waiting when this began. A notice is marked sent only
 * once its mail went out, so one that failed is tried again on the next run.
 */
final readonly class NotifyPolicyDecisions
{
    public function __construct(private PolicyChangeStore $changes, private StaffDirectoryStore $staff, private PolicyChangeAlerts $alerts) {}

    /** How many e-mails went out. */
    public function handle(): int
    {
        $this->changes->recordNotices(array_map(fn (array $holder): int => $holder['id'], $this->staff->holders('policies.approve')));
        $sent = 0;
        foreach ($this->changes->unsentNotices() as $notice) {
            if ($this->alerts->deliver($notice)) {
                $this->changes->markNoticeSent($notice['id']);
                $sent++;
            }
        }

        return $sent;
    }
}
