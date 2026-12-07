<?php

declare(strict_types=1);

namespace App\Application\Business;

use App\Application\Business\Contracts\BusinessApplicationStore;
use App\Application\Business\Contracts\BusinessAuditWindows;
use App\Application\Business\Contracts\BusinessCampaignStore;
use App\Application\Business\Contracts\BusinessWaitlist;
use App\Application\Wallet\GetBusinessWallet;

/**
 * Business Home for a current mandate holder. Each read runs under current Business authority:
 * the landing entry and verified profile, the Business's own raises from retained publication,
 * closure and funding facts, the wallet figures, the bell's unread notices and the next monthly audit its open routine
 * assignment states, read once the landing entry has passed that authority. Its score breakdown and headroom come from
 * the retained quote its rating was underwritten on; nothing here computes a rating or a due repayment that no retained
 * source holds.
 */
final class GetBusinessHome
{
    public function __construct(private BusinessApplicationStore $applications, private BusinessCampaignStore $campaigns, private GetBusinessWallet $wallet,
        private ReadBusinessNotices $notices, private BusinessAuditWindows $audits, private BusinessWaitlist $waitlist) {}

    /** @return array<string, mixed> */
    public function handle(int $userId, int $contextRevision, string $businessId): array
    {
        $entry = $this->applications->home($userId, $contextRevision, $businessId);

        return ['identity_context_revision' => $contextRevision, 'entry' => $entry,
            'raises' => $this->campaigns->home($userId, $contextRevision, $businessId), 'wallet' => $this->wallet->summary($userId, $contextRevision, $businessId),
            'unread_notices' => $this->notices->unread($userId, $contextRevision, $businessId),
            'audit_window' => $this->audits->upcoming((string) $entry['business_id'], now()->toDateTimeImmutable()),
            // BRS v4.1 UW-R07: its place on the waitlist and expected start date, while it waits.
            'waitlist' => $this->waitlist->find((string) $entry['business_id'])];
    }
}
