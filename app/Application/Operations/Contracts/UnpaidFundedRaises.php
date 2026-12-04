<?php

declare(strict_types=1);

namespace App\Application\Operations\Contracts;

use DateTimeInterface;

/**
 * Every raise that funded in full but has no disbursement record, for the Admin Exceptions (#810;
 * BRS SVC-R01: on full fill the disbursement is recorded and paid automatically, with no approval
 * screen). The disbursement sweep runs every minute, so a raise is only listed once it has gone
 * unopened for ten minutes. Reads only and never locks; the caller checks the staff permission.
 *
 * Each names why nothing was opened: `PAYOUT_SOURCE_UNAVAILABLE` where no payout source exists on
 * this environment, `OUTSIDE_MONEY_SIMULATION` where staging's money simulation does not cover the
 * Business, and `NOT_OPENED` where nothing explains why the sweep has not opened it.
 *
 * @phpstan-type UnpaidRaise array{
 *     id: string, business_id: string, business: string, title: string, amount: string, funded_at: string,
 *     reason: 'PAYOUT_SOURCE_UNAVAILABLE'|'OUTSIDE_MONEY_SIMULATION'|'NOT_OPENED'
 * }
 */
interface UnpaidFundedRaises
{
    /**
     * The fully funded raises with no disbursement ten minutes after funding, oldest first.
     *
     * @return list<UnpaidRaise>
     */
    public function unopened(DateTimeInterface $at): array;
}
