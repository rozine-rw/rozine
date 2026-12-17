<?php

declare(strict_types=1);

namespace App\Application\Operations\Contracts;

/**
 * The recorded ownership history of one commercial paper (CMA sandbox point 15): every issue to a
 * holder, every refund of a raise that failed, every resale (the buyer's and the seller's side) and
 * every repayment paid to a holder, each with its date and amounts in RWF. Read-only; nothing here
 * is derived, every row is one immutable record.
 *
 * @phpstan-type RegisterEvent array{at: string, event: 'issued'|'refunded'|'bought'|'sold'|'repaid', party_id: string, units: string,
 *     principal: string, return: string, fee: string, amount: string, reference: string}
 */
interface HolderRegisterStore
{
    /**
     * Every ownership event of the note, oldest first.
     *
     * @return list<RegisterEvent>
     */
    public function events(string $noteId): array;

    /** The principal of one unit (the minimum investment amount) the note was issued at, or null before it was issued. */
    public function unitPrincipal(string $noteId): ?string;

    /** The note's id as the platform stores it, matched without regard to case, or null when there is no such note. */
    public function noteId(string $noteId): ?string;
}
