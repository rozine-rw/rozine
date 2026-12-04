<?php

declare(strict_types=1);

namespace App\Application\Identity\Contracts;

use Closure;

/**
 * Compliance cases for possible sanctions or PEP matches (#817; BRS KYC-R04). Users, directors and
 * beneficial owners are screened before their identity is approved and periodically after. Each
 * possible match opens one case, written once; it holds the person's identity approval until
 * Compliance clears it on Exceptions with a recorded reason. A cleared match does not reopen. A
 * match Compliance confirms keeps holding the approval for good.
 *
 * @phpstan-type OpenCase array{
 *     id: string, party_id: string, name: string, list: 'UN'|'OFAC'|'EU'|'PEP', entry: string, source: 'investor'|'business_person',
 *     business: string|null, verification_id: string|null, opened_at: string
 * }
 * @phpstan-type PartyMatch array{reference: string, list: 'UN'|'OFAC'|'EU'|'PEP', entry: string, status: 'open'|'confirmed'}
 */
interface ScreeningCases
{
    /** Screens the person behind this identity check now, and returns how many cases it opened. */
    public function screenVerification(string $verificationId): int;

    /** Screens everyone with an identity check under review or approved, and every person on a current Business mandate. */
    public function sweep(): int;

    /** Whether a possible match Compliance has not cleared, or a match it confirmed, holds this person. */
    public function holds(string $partyId): bool;

    /**
     * The cases Compliance has not cleared, oldest first.
     *
     * @return list<OpenCase>
     */
    public function open(): array;

    /**
     * The open or confirmed matches on this person, oldest first, for the staff who look at them.
     *
     * @return list<PartyMatch>
     */
    public function forParty(string $partyId): array;

    /**
     * The person a case is about, or null when no such case exists.
     *
     * @return array{party_id: string, reference: string, list: 'UN'|'OFAC'|'EU'|'PEP', entry: string}|null
     */
    public function find(string $caseId): ?array;

    /**
     * Runs the confirmation's other steps and, when they complete, records Compliance's
     * confirmation of the match once, all in one transaction; a replay changes nothing. An
     * exception from the steps undoes everything.
     *
     * @template T of array{status: string}
     *
     * @param  Closure(): T  $steps
     * @return T
     */
    public function confirm(string $caseId, int $actorId, string $reason, Closure $steps): array;
}
