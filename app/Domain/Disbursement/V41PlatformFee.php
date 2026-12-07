<?php

declare(strict_types=1);

namespace App\Domain\Disbursement;

use Brick\Math\BigInteger;

/** The explicit v4.1 split. Does not change the legacy PlatformFee replay contract or post a journal. */
final class V41PlatformFee
{
    public const string VERSION = 'brs-4.1-fee-r01-r02';

    public const int FEE_BPS = 200;

    public const int AUDIT_PARTNER_SHARE_BPS = 4000;

    /** @return array{version: string, principal: string, fee: string, audit_partner_share: string, rozine_share: string, payout: string} */
    public static function of(string $principal): array
    {
        if (preg_match('/^[1-9][0-9]{0,63}$/D', $principal) !== 1) {
            throw new DisbursementViolation('PLATFORM_FEE_PRINCIPAL_INVALID');
        }
        $amount = BigInteger::of($principal);
        if (! $amount->remainder(5000)->isZero()) {
            throw new DisbursementViolation('PLATFORM_FEE_PRINCIPAL_INVALID');
        }
        $fee = $amount->multipliedBy(self::FEE_BPS)->dividedBy(10000);
        $audit = $fee->multipliedBy(self::AUDIT_PARTNER_SHARE_BPS)->dividedBy(10000);

        return ['version' => self::VERSION, 'principal' => $principal, 'fee' => (string) $fee, 'audit_partner_share' => (string) $audit,
            'rozine_share' => (string) $fee->minus($audit), 'payout' => (string) $amount->minus($fee)];
    }
}
