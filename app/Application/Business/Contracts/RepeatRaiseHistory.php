<?php

declare(strict_types=1);

namespace App\Application\Business\Contracts;

/**
 * What decides when a Business may start its next raise (BRS v4.1 REP-R03, REP-R06): each issued
 * note's instalment due dates with the Kigali day each instalment was paid, and the Kigali day each
 * failed raise closed. Read only; it never locks.
 *
 * @phpstan-import-type Note from \App\Domain\Business\RepeatRaiseWait
 */
interface RepeatRaiseHistory
{
    /** @return array{notes: list<Note>, failed_raises: list<string>} */
    public function forBusiness(string $businessId): array;
}
