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
 * once its mail went out, so one that failed is tried again on the next run; a crash between the
 * send and the mark can repeat a mail, so delivery is at least once. Who may still read it is
 * checked again at each run: a waiting change only to a current founder, and a decision only to a
 * current founder or a proposer who still holds `policies.change`. A notice to someone who lost
 * that since is closed unsent, so a disabled or demoted founder is told nothing more.
 */
final readonly class NotifyPolicyDecisions
{
    public function __construct(private PolicyChangeStore $changes, private StaffDirectoryStore $staff, private PolicyChangeAlerts $alerts) {}

    /** How many e-mails went out. */
    public function handle(): int
    {
        $founders = array_map(fn (array $holder): int => $holder['id'], $this->staff->holders('policies.approve'));
        $proposers = array_map(fn (array $holder): int => $holder['id'], $this->staff->holders('policies.change'));
        $this->changes->recordNotices($founders);
        $sent = 0;
        foreach ($this->changes->unsentNotices() as $notice) {
            if (! in_array($notice['user_id'], $notice['kind'] === 'waiting' ? $founders : [...$founders, ...$proposers], true)) {
                $this->changes->markNoticeSent($notice['id']);
            } elseif ($this->alerts->deliver($notice)) {
                $this->changes->markNoticeSent($notice['id']);
                $sent++;
            }
        }

        return $sent;
    }
}
