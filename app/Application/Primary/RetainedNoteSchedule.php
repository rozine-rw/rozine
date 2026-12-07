<?php

declare(strict_types=1);

namespace App\Application\Primary;

use App\Application\Disbursement\ClosingEvidence;
use Brick\Math\BigInteger;

/**
 * Internal historical snapshot, never current eligibility, a payment quote or a public Resource. The
 * principal, return and gross are the holders'; `spread` is Rozine's BRS v4.1 spread (FEE-R01), which
 * the Business repays on top, so the Business owes `businessReturn` and `businessGross`.
 */
final readonly class RetainedNoteSchedule
{
    public string $businessReturn;

    public string $businessGross;

    /**
     * @param  list<RetainedHoldingSchedule>  $holdings
     * @param  list<RetainedNoteInstalment>  $instalments
     */
    public function __construct(public string $campaignId, public string $businessId, public string $fundingId,
        public ClosingEvidence $closing, public string $issuedAt, public string $principal, public string $contractualReturn,
        public string $gross, public array $holdings, public array $instalments, public string $spread = '0')
    {
        $this->businessReturn = (string) BigInteger::of($contractualReturn)->plus($spread);
        $this->businessGross = (string) BigInteger::of($gross)->plus($spread);
    }
}
