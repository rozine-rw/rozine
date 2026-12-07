<?php

declare(strict_types=1);

namespace App\Domain\Primary;

use Brick\Math\BigInteger;

/**
 * The investor earnings fee. BRS v4.1 (FEE-R01, INV-R06) removed it: investors pay no fee on what they
 * invest or earn, and Rozine earns the 2-point spread instead. Every new checkout locks the `none` tier
 * at 0. The BRS v2.0 INV-R04 bands stay listed only so terms locked before v4.1 still replay.
 */
final class EarningsFeeBand
{
    public const string POLICY_VERSION = 'brs-4.1-fee-r01';

    /** The BRS v2.0 INV-R04 bands, in basis points by tier, that terms locked before v4.1 carry. */
    public const array LEGACY_RATES = ['standard' => 1500, 'bronze' => 1200, 'silver' => 1000, 'gold' => 900, 'platinum' => 800];

    /** Every rate a locked term may carry: the v4.1 `none` tier and the legacy bands. */
    public const array RATES = ['none' => 0, ...self::LEGACY_RATES];

    /** @return array{tier: string, rate_bps: int, basis: string, policy_version: string} */
    public static function forActiveCapital(BigInteger $activeCapital): array
    {
        if ($activeCapital->isNegative()) {
            throw new PrimaryViolation('INVALID_MONEY');
        }

        return ['tier' => 'none', 'rate_bps' => 0, 'basis' => 'return_only', 'policy_version' => self::POLICY_VERSION];
    }

    /** There is no cheaper band to reach: the fee is gone. */
    public static function nextBandAt(BigInteger $activeCapital): ?string
    {
        return null;
    }

    /** A rate in basis points as a percentage with two decimals, such as `12.00`. */
    public static function percent(int $rateBps): string
    {
        return intdiv($rateBps, 100).'.'.str_pad((string) ($rateBps % 100), 2, '0', STR_PAD_LEFT);
    }
}
