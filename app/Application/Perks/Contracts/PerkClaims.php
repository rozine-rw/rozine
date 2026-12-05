<?php

declare(strict_types=1);

namespace App\Application\Perks\Contracts;

/**
 * The business and Audit Partner side of the redemption log (BRS v4.1 PRK-R06). The owner sees
 * the month's uses by day and hour and each claim's time and place, never an investor's name, and
 * may answer a claim once within 7 days. At a visit the Audit Partner marks each claim Upheld or
 * Not upheld and lifts a pause once staff are briefed and the code is displayed.
 *
 * @phpstan-type OwnerClaim array{id: string, claimed_at: string, site_label: string, answer: string|null, answered_at: string|null,
 *     answer_until: string, can_answer: bool, decision: 'upheld'|'not_upheld'|null}
 * @phpstan-type OwnerLog array{month: string, months: list<string>, uses: int, applied: int,
 *     by_day: list<array{day: string, uses: int}>, by_hour: list<array{hour: int, uses: int}>, claims: list<OwnerClaim>, paused: bool}
 * @phpstan-type CheckClaim array{id: string, claimed_at: string, site_label: string, note: string|null, owner_answer: string|null,
 *     outcome: 'restored'|'logged'|'review', decision: 'upheld'|'not_upheld'|null}
 * @phpstan-type PerkCheck array{claims: list<CheckClaim>, decided: int,
 *     pauses: list<array{id: string, perk_id: string, month: string, paused_at: string, ended: bool}>}
 */
interface PerkClaims
{
    /**
     * The month's log (this month unless `$month` names one of the last six), read under `business.view`.
     *
     * @return OwnerLog
     */
    public function ownerLog(int $userId, int $contextRevision, string $businessId, ?string $month): array;

    /**
     * The owner's one answer to a claim, within 7 days, for example a receipt number. Needs `business.profile.update`.
     *
     * @return OwnerLog
     */
    public function answer(int $userId, int $contextRevision, string $businessId, string $claimId, string $answer): array;

    /** @return PerkCheck */
    public function check(int $userId, int $contextRevision, string $assignmentId): array;

    /**
     * @param  'upheld'|'not_upheld'  $decision
     * @return PerkCheck
     */
    public function decide(int $userId, int $contextRevision, string $assignmentId, string $claimId, string $decision): array;

    /**
     * Lifts a pause once the partner confirms staff are briefed and the code is displayed; uses
     * resume from the next month.
     *
     * @return PerkCheck
     */
    public function resume(int $userId, int $contextRevision, string $assignmentId, string $pauseId): array;
}
