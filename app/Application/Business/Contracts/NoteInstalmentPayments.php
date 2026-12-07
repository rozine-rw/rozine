<?php

declare(strict_types=1);

namespace App\Application\Business\Contracts;

/**
 * When each instalment of a note was paid, read from the Business's recorded repayments.
 */
interface NoteInstalmentPayments
{
    /**
     * The Kigali date each instalment was first paid, keyed by instalment index. Unpaid instalments are absent.
     *
     * @return array<int, string>
     */
    public function paidOn(string $noteId): array;
}
