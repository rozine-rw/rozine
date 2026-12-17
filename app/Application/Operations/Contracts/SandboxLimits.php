<?php

declare(strict_types=1);

namespace App\Application\Operations\Contracts;

/**
 * The sandbox's hard limits (BRS v4.2 SBX-R01), enforced where each one is crossed: an Investor's
 * identity approval, a Business's first active mandate, and a raise opening. The limits in force are
 * the founders' policy settings (ADM-R05). Each check takes a transaction-scoped lock so two approvals
 * at once cannot both take the last place; call it inside the deciding transaction. A refusal throws
 * `CommandRejection` and records nothing, so the case, business or raise stays where it was (queued).
 */
interface SandboxLimits
{
    /** Refuses `SANDBOX_INVESTOR_LIMIT` when this Party would be one verified Investor too many. */
    public function admitInvestor(string $partyId): void;

    /** Refuses `SANDBOX_BUSINESS_LIMIT` when this Business would be one active Business too many; null for a new one. */
    public function admitBusiness(?string $businessId): void;

    /**
     * Refuses `SANDBOX_PRINCIPAL_LIMIT` when a raise of this principal (RWF) would push principal outstanding over the limit,
     * and `ONE_OPEN_RAISE` while another raise is still taking investments and more than one open raise is switched off.
     */
    public function admitRaise(string $principal): void;
}
