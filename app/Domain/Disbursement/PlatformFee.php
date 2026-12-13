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
 */
final readonly class PlatformFee
{
    public const string VERSION = 'brs-4.1-fee-r01-r02';

    public const string LEGACY_VERSION = 'brs-2.0-fee-r01';

    /** The CMA sandbox's waived fee (Jerome Ndayambaje, 13 Dec 2026): no fee at all while the switch is off. */
    public const string WAIVED_VERSION = 'cma-sandbox-fee-waived';

    public const int FEE_BPS = 200;

    public const int AUDIT_PARTNER_SHARE_BPS = 4000;

    /** The fee in basis points under each version a disbursement may carry. */
    private const array RATES = [self::VERSION => self::FEE_BPS, self::LEGACY_VERSION => 300, self::WAIVED_VERSION => 0];

    private function __construct(
        public BigInteger $principal,
        public BigInteger $fee,
        public BigInteger $auditPartnerShare,
        public BigInteger $rozineShare,
        public BigInteger $payout,
        public string $version,
    ) {}

    public static function of(string $principal, string $version = self::VERSION): self
    {
        if (preg_match('/^[1-9][0-9]{0,14}$/D', $principal) !== 1) {
            throw new DisbursementViolation('PLATFORM_FEE_PRINCIPAL_INVALID');
        }
        $rate = self::RATES[$version] ?? throw new DisbursementViolation('PLATFORM_FEE_VERSION_UNKNOWN');
        $gross = BigInteger::of($principal);
        $fee = $gross->multipliedBy($rate)->dividedBy(10000, RoundingMode::HalfUp);
        $auditPartnerShare = $fee->multipliedBy(self::AUDIT_PARTNER_SHARE_BPS)->dividedBy(10000, RoundingMode::HalfUp);

        return new self($gross, $fee, $auditPartnerShare, $fee->minus($auditPartnerShare), $gross->minus($fee), $version);
    }

    /** @return array{principal: string, fee: string, audit_partner_share: string, rozine_share: string, payout: string, version: string} */
    public function toArray(): array
    {
        return ['principal' => (string) $this->principal, 'fee' => (string) $this->fee, 'audit_partner_share' => (string) $this->auditPartnerShare,
            'rozine_share' => (string) $this->rozineShare, 'payout' => (string) $this->payout, 'version' => $this->version];
    }
}
