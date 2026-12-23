<?php

declare(strict_types=1);

namespace App\Application\Operations;

use App\Application\Identity\Contracts\StaffDirectoryStore;
use App\Application\Operations\Contracts\PolicyChangeAlerts;
use App\Application\Operations\Contracts\PolicyChangeStore;

/**
 * E-mails each founder (every enabled staff member holding `policies.approve`) once about each
 * waiting policy change they have not decided yet (Erastus, 23 Dec 2026). The proposer's own
 * approval is recorded with the proposal, so they are not told. Run every minute by the scheduler,
 * which also tells founders about changes that were already waiting when this began.
 */
final readonly class NotifyPolicyDecisions
{
    public function __construct(private PolicyChangeStore $changes, private StaffDirectoryStore $staff, private PolicyChangeAlerts $alerts) {}

    /** How many notices were sent. */
    public function handle(): int
    {
        $approvers = array_map(fn (array $holder): int => $holder['id'], $this->staff->holders('policies.approve'));
        $notices = $this->changes->recordNotices($approvers);
        foreach ($notices as $notice) {
            $this->alerts->waiting($notice);
        }

        return count($notices);
    }
}
