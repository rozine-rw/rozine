<?php

declare(strict_types=1);

namespace App\Application\Primary;

use Brick\Math\BigInteger;

/**
 * Original whole-RWF gross components, without fees, paid amounts or current payable claims. The
 * principal and return are what the holders are owed; a BRS v4.1 note also carries Rozine's spread
 * (FEE-R01), which the Business repays on top, so the Business owes `businessReturn` and `businessGross`.
 */
final readonly class RetainedNoteInstalment
{
    public string $businessReturn;

    public string $businessGross;

    public function __construct(public int $index, public string $dueDate, public string $principal,
        public string $contractualReturn, public string $gross, public string $spread = '0')
    {
        $this->businessReturn = (string) BigInteger::of($contractualReturn)->plus($spread);
        $this->businessGross = (string) BigInteger::of($gross)->plus($spread);
    }
}
