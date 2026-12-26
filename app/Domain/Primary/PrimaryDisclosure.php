<?php

declare(strict_types=1);

namespace App\Domain\Primary;

/**
 * The primary purchase disclosure the Investor acknowledges at confirm. Its version travels in
 * the disclosed terms, whose digest binds the exact rights and fees; these points explain them.
 */
final class PrimaryDisclosure
{
    /**
     * Bumped when the wording changes (QA #1238: the paper's principal is the raise's unit price). A hold
     * reserved under an earlier version is requoted at confirm and needs a fresh acknowledgement.
     */
    public const string VERSION = 'primary-disclosure-2026-12-26';

    /**
     * A quote that still carries a legacy earnings fee keeps the fee point, so the disclosure never
     * says "no fee" over a quote that charges one. The principal of each paper is the raise's unit price.
     *
     * @return list<string>
     */
    public static function points(string $businessName, int $units, int $termMonths, string $ratePercent, string $unitPrice, bool $chargesEarningsFee = false): array
    {
        // Each paper's principal is the raise's own unit price, which the founders set (QA #1238).
        $principal = 'RWF '.number_format((int) $unitPrice);

        return [
            $units === 1
                ? sprintf('You buy 1 commercial paper of %s principal in %s, repaid monthly over %d months.', $principal, $businessName, $termMonths)
                : sprintf('You buy %d commercial papers of %s principal each in %s, repaid monthly over %d months.', $units, $principal, $businessName, $termMonths),
            sprintf('The %s%% return is flat over the whole term, not annualised, and is projected, not guaranteed.', $ratePercent),
            $chargesEarningsFee
                ? 'A fee on earnings is taken from the return in each payout, never from your principal, at the rate shown; there is no purchase fee.'
                : 'There is no fee on your earnings and no purchase fee: you receive the full return shown (BRS v4.1).',
            'Returns are paid only if the business pays. If it pays late or defaults, you can lose some or all of your money, and you may not find a buyer if you want to sell early.',
        ];
    }
}
