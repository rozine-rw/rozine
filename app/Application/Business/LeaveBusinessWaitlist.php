<?php

declare(strict_types=1);

namespace App\Application\Business;

use App\Application\Business\Contracts\BusinessWaitlist;
use App\Domain\Operations\CommandRejection;

/**
 * A Business may leave the waitlist at any time and pays nothing (BRS v4.1 UW-R07). Its signatory
 * decides, under current Business authority.
 */
final readonly class LeaveBusinessWaitlist
{
    public function __construct(private WithBusinessAuthority $authority, private BusinessWaitlist $waitlist) {}

    public function handle(int $userId, int $contextRevision, string $businessId): void
    {
        $this->authority->handle($userId, $contextRevision, $businessId, 'application.sign', null, function () use ($businessId): void {
            if (! $this->waitlist->leave($businessId)) {
                throw new CommandRejection('WAITLIST_NOT_WAITING', 409);
            }
        });
    }
}
