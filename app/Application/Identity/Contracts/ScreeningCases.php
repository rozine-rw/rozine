<?php

declare(strict_types=1);

namespace App\Application\Identity\Contracts;

/**
 * Compliance cases for possible sanctions or PEP matches (#817; BRS KYC-R04). Users, directors and
 * beneficial owners are screened before their identity is approved and periodically after. Each
 * possible match opens one case, written once; it holds the person's identity approval until
 * Compliance clears it on Exceptions with a recorded reason. A cleared match does not reopen.
 *
 * @phpstan-type OpenCase array{
 *     id: string, party_id: string, name: string, list: 'UN'|'OFAC'|'EU'|'PEP', entry: string, source: 'investor'|'business_person',
 *     business: string|null, verification_id: string|null, opened_at: string
 * }
 */
interface ScreeningCases
{
    /** Screens the person behind this identity check now, and returns how many cases it opened. */
    public function screenVerification(string $verificationId): int;

    /** Screens everyone with an identity check under review or approved, and every person on a current Business mandate. */
    public function sweep(): int;

    /** Whether a possible match Compliance has not cleared holds this person. */
    public function holds(string $partyId): bool;

    /**
     * The cases Compliance has not cleared, oldest first.
     *
     * @return list<OpenCase>
     */
    public function open(): array;
}
