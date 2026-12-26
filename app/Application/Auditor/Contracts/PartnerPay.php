<?php

declare(strict_types=1);

namespace App\Application\Auditor\Contracts;

/**
 * What Rozine owes each Audit Partner and Treasury's hold on it (#824; BRS FEE-R02, plan matrix).
 * A partner is owed every platform fee share credited to them (`audit_partner_credits`) and their
 * share of the spread on older papers (`servicing_spreads`); no ledger
 * entry pays the pooled `audit_partner_fee_payable` account out yet, so nothing is paid and all of
 * it is owed. Treasury and Super-admins (`partners.pay.hold`) put a partner's pay on hold with a
 * written reason and release it with another; both are recorded and neither is ever changed. Until
 * payout rails exist a hold moves no money (Erastus, 4 Dec 2026: view and hold only).
 *
 * @phpstan-type HoldResult array{status: string, code: string, data: array<string, mixed>}
 * @phpstan-type Hold array{actor: string, at: string, reason: string}
 * @phpstan-type PartnerPayRow array{party_id: string, name: string, credits: int, owed: string, paid: string, hold: Hold|null}
 */
interface PartnerPay
{
    /** @return HoldResult */
    public function hold(int $staffUserId, string $partyId, string $reason, string $requestId): array;

    /** @return HoldResult */
    public function release(int $staffUserId, string $partyId, string $reason, string $requestId): array;

    /**
     * Every partner with a credit, most owed first, each with the hold in force if any. Reading it
     * needs `ledger.view`.
     *
     * @return list<PartnerPayRow>
     */
    public function book(int $actorId): array;
}
