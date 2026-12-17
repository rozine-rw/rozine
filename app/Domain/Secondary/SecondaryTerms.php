<?php

declare(strict_types=1);

namespace App\Domain\Secondary;

/**
 * The secondary market's fixed terms (BRS v2.0 §12): a listing lasts seven days (SEC-R02), a
 * buyer's reservation five minutes (SEC-R05), the seller pays 2% of the sale price and the buyer
 * nothing (SEC-R06), and a note pauses from 23:00 Kigali on its due date until that month's
 * payouts post (SEC-R07). There are no listing, reservation, cancellation or expiry fees.
 * Once both founders change the seller fee (Erastus, 14 Dec 2026), a new listing records it in its
 * terms version (`SEC-R/2026-10;fee-{bps}`) and every sale from that listing settles at it, so a
 * later change never touches a listing already open.
 */
final class SecondaryTerms
{
    public const string VERSION = 'SEC-R/2026-10';

    public const string ZONE = 'Africa/Kigali';

    public const int LISTING_SECONDS = 7 * 24 * 3600;

    public const int RESERVATION_SECONDS = 300;

    public const int SELLER_FEE_BPS = 200;

    public const int BUYER_FEE_BPS = 0;

    public const string PAUSE_FROM = '23:00';

    /** The terms version a new listing records under the seller fee in force. */
    public static function version(int $sellerFeeBps = self::SELLER_FEE_BPS): string
    {
        return $sellerFeeBps === self::SELLER_FEE_BPS ? self::VERSION : self::VERSION.';fee-'.$sellerFeeBps;
    }

    /** The seller fee, in basis points, a listing's terms version settles at: the BRS's 2% for the plain version. */
    public static function sellerFeeBps(string $version): int
    {
        if (preg_match('/^SEC-R\/2026-10;fee-(0|[1-9][0-9]{0,3})$/D', $version, $fee) === 1) {
            return (int) $fee[1];
        }

        return self::SELLER_FEE_BPS;
    }
}
