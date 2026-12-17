<?php

declare(strict_types=1);

namespace App\Domain\Disbursement;

use Brick\Math\BigInteger;
use Brick\Math\RoundingMode;

/**
 * The platform fee taken from a raise at disbursement (BRS v4.1 SVC-R01, FEE-R01, FEE-R02): 2% of the
 * principal from the Business, of which 40% is credited to the Audit Partner who verified the note and
 * the rest is Rozine's. Each part is rounded half up to a whole franc and the parts always balance: the
 * Business receives the principal less the fee, and the return is still owed on the full principal.
 * A disbursement opened under the earlier 3% rule (BRS v2.0, `brs-2.0-fee-r01`) keeps its version and
 * replays at 3%. One opened while staff keep the platform fee switched off for the CMA sandbox
 * (`cma-sandbox-fee-waived`, 13 Dec 2026) carries no fee: the Business receives the whole principal.
 * Once both founders change the fee or the Audit Partner's share (Erastus, 14 Dec 2026), a new
 * disbursement carries `policy-fee-{fee bps}-{share bps}` and replays at exactly those rates, so a
 * later change never touches one already opened. The listing fee (a share of the principal) and the
 * application fee (a flat amount) the BRS leaves at zero (FEE-R01) are taken the same way once the
 * founders set either above zero: the version becomes `policy-fee-{fee}-{share}-l{listing bps}-a{RWF}`,
 * both are Rozine's, and the Audit Partner's share stays a share of the platform fee alone.
 */
final readonly class PlatformFee
{
    public const string VERSION = 'brs-4.1-fee-r01-r02';

    public const string LEGACY_VERSION = 'brs-2.0-fee-r01';

    /** The CMA sandbox's waived fee (Jerome Ndayambaje, 13 Dec 2026): no fee at all while the switch is off. */
    public const string WAIVED_VERSION = 'cma-sandbox-fee-waived';

    public const int FEE_BPS = 200;

    public const int AUDIT_PARTNER_SHARE_BPS = 4000;

    /** A version the founders' rates write: `policy-fee-{fee bps}-{Audit Partner share bps}`. */
    private const string POLICY_PATTERN = '/^policy-fee-([1-9][0-9]{0,3})-([1-9][0-9]{0,3})(?:-l([0-9]{1,4})-a([0-9]{1,7}))?$/D';

    /** The fee in basis points under each version a disbursement may carry. */
    private const array RATES = [self::VERSION => self::FEE_BPS, self::LEGACY_VERSION => 300, self::WAIVED_VERSION => 0];

    private function __construct(
        public BigInteger $principal,
        public BigInteger $fee,
        public BigInteger $auditPartnerShare,
        public BigInteger $rozineShare,
        public BigInteger $payout,
        public string $version,
        public BigInteger $listingFee,
        public BigInteger $applicationFee,
    ) {}

    public static function of(string $principal, string $version = self::VERSION): self
    {
        if (preg_match('/^[1-9][0-9]{0,14}$/D', $principal) !== 1) {
            throw new DisbursementViolation('PLATFORM_FEE_PRINCIPAL_INVALID');
        }
        [$rate, $shareRate] = self::rates($version);
        [$listingRate, $applicationAmount] = self::businessFees($version);
        $gross = BigInteger::of($principal);
        $platform = $gross->multipliedBy($rate)->dividedBy(10000, RoundingMode::HalfUp);
        $auditPartnerShare = $platform->multipliedBy($shareRate)->dividedBy(10000, RoundingMode::HalfUp);
        $listing = $gross->multipliedBy($listingRate)->dividedBy(10000, RoundingMode::HalfUp);
        $application = BigInteger::of($applicationAmount);
        $fee = $platform->plus($listing)->plus($application);
        if ($fee->isGreaterThanOrEqualTo($gross)) {
            throw new DisbursementViolation('PLATFORM_FEE_EXCEEDS_PRINCIPAL');
        }

        return new self($gross, $fee, $auditPartnerShare, $fee->minus($auditPartnerShare), $gross->minus($fee), $version, $listing, $application);
    }

    /**
     * The version a new disbursement carries under the rates in force: the BRS version while every
     * rate is the BRS's, otherwise one that records the founders' rates, with the listing and
     * application fees only when either is above zero.
     */
    public static function version(int $feeBps = self::FEE_BPS, int $auditPartnerShareBps = self::AUDIT_PARTNER_SHARE_BPS, int $listingFeeBps = 0,
        int $applicationFee = 0): string
    {
        $extra = $listingFeeBps === 0 && $applicationFee === 0 ? '' : sprintf('-l%d-a%d', $listingFeeBps, $applicationFee);
        if ($extra === '' && $feeBps === self::FEE_BPS && $auditPartnerShareBps === self::AUDIT_PARTNER_SHARE_BPS) {
            return self::VERSION;
        }
        $version = sprintf('policy-fee-%d-%d', $feeBps, $auditPartnerShareBps).$extra;
        self::rates($version);

        return $version;
    }

    /** Whether a disbursement may carry this version. */
    public static function known(string $version): bool
    {
        return isset(self::RATES[$version]) || (preg_match(self::POLICY_PATTERN, $version, $rates) === 1);
    }

    /**
     * The fee and the Audit Partner's share of it, in basis points, under a version.
     *
     * @return array{int, int}
     */
    public static function rates(string $version): array
    {
        if (isset(self::RATES[$version])) {
            return [self::RATES[$version], self::AUDIT_PARTNER_SHARE_BPS];
        }
        if (preg_match(self::POLICY_PATTERN, $version, $rates) !== 1) {
            throw new DisbursementViolation('PLATFORM_FEE_VERSION_UNKNOWN');
        }

        return [(int) $rates[1], (int) $rates[2]];
    }

    /**
     * The listing fee in basis points and the application fee in francs under a version: none under
     * any version but one the founders' business fees wrote.
     *
     * @return array{int, int}
     */
    public static function businessFees(string $version): array
    {
        if (preg_match(self::POLICY_PATTERN, $version, $rates) !== 1 || ! isset($rates[3], $rates[4])) {
            return [0, 0];
        }

        return [(int) $rates[3], (int) $rates[4]];
    }

    /**
     * The split as a disbursement records it. The listing and application fees appear only when the
     * version carries them, so a disbursement opened before them replays exactly as it was recorded.
     *
     * @return array{principal: string, fee: string, audit_partner_share: string, rozine_share: string, payout: string, version: string, listing_fee?: string, application_fee?: string}
     */
    public function toArray(): array
    {
        $split = ['principal' => (string) $this->principal, 'fee' => (string) $this->fee, 'audit_partner_share' => (string) $this->auditPartnerShare,
            'rozine_share' => (string) $this->rozineShare, 'payout' => (string) $this->payout, 'version' => $this->version];

        return self::carriesBusinessFees($this->version)
            ? [...$split, 'listing_fee' => (string) $this->listingFee, 'application_fee' => (string) $this->applicationFee] : $split;
    }

    /**
     * Whether a version records the founders' listing and application fees.
     */
    private static function carriesBusinessFees(string $version): bool
    {
        return preg_match(self::POLICY_PATTERN, $version, $rates) === 1 && isset($rates[3]);
    }
}
