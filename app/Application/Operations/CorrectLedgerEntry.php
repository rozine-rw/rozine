<?php

declare(strict_types=1);

namespace App\Application\Operations;

use App\Application\Operations\Contracts\LedgerCorrections;

/**
 * Correct a ledger entry with a new linked entry (#814; BRS ADM-R02, GEN-R05, FEE-R03): Treasury
 * or a Super-admin pays an amount into the wallet from Rozine's own funds, or takes it back, with
 * a written reason. Every refusal is recorded and answers as a rejected result.
 *
 * @phpstan-import-type CorrectionResult from LedgerCorrections
 */
final readonly class CorrectLedgerEntry
{
    public function __construct(private LedgerCorrections $corrections) {}

    /** @return CorrectionResult */
    public function handle(int $staffUserId, string $entryId, string $direction, string $amount, string $reason, string $requestId): array
    {
        return $this->corrections->correct($staffUserId, $entryId, $direction, $amount, $reason, $requestId);
    }
}
