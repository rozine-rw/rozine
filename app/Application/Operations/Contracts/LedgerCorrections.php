<?php

declare(strict_types=1);

namespace App\Application\Operations\Contracts;

/**
 * Manual ledger corrections as linked entries (#814; BRS ADM-R02, GEN-R05, FEE-R03). Treasury and
 * Super-admins (`ledger.correct`) correct an entry with a new entry on the same wallet, never by
 * changing it: a `credit` pays the amount into the wallet's available balance from Rozine's own
 * funds, a `debit` takes it back. Each needs a written reason, recorded with the staff member's
 * name, and an entry is corrected at most once (a correction can itself be corrected).
 *
 * Refusals: REASON_REQUIRED (422), AMOUNT_INVALID (422, not a whole RWF amount of at most twelve
 * digits), DIRECTION_INVALID (422), LEDGER_ENTRY_NOT_FOUND (404), ENTRY_ALREADY_CORRECTED (409) and
 * BALANCE_TOO_LOW (409, a debit beyond the wallet's available balance).
 *
 * @phpstan-type CorrectionResult array{status: string, code: string, data: array<string, mixed>}
 * @phpstan-type CorrectionLinks array{
 *     corrects: string|null, corrected_by: string|null,
 *     posted: array{actor: string, at: string, reason: string, direction: 'credit'|'debit', amount: string}|null
 * }
 */
interface LedgerCorrections
{
    /** @return CorrectionResult */
    public function correct(int $staffUserId, string $entryId, string $direction, string $amount, string $reason, string $requestId): array;

    /**
     * How an entry links to corrections: the entry it corrects and who posted it why (when it is a
     * correction), and the correction that corrected it.
     *
     * @return CorrectionLinks
     */
    public function links(string $entryId): array;

    /** Whether the entry exists and has no correction yet. */
    public function correctable(string $entryId): bool;
}
