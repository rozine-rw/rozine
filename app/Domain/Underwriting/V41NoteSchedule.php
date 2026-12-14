<?php

declare(strict_types=1);

namespace App\Domain\Underwriting;

use Brick\Math\BigInteger;
use Brick\Math\RoundingMode;

/**
 * NOTE-R02/OD-12 arithmetic only, not issuance or collection authority. Exact whole-term totals,
 * whole-franc regular payments rounded down, with each remainder retained for the final payment.
 * Legacy schedules, disclosures and ledger rows are not interpreted by this class.
 *
 * @phpstan-type Instalment array{index: int, principal: string, investor_return: string, holders: string, spread: string, audit_partner_spread: string, rozine_spread: string, business: string}
 */
final readonly class V41NoteSchedule
{
    public const string VERSION = 'brs-4.1-note-r02-od12';

    public const int CPA_SPREAD_BPS = 2500;

    /**
     * @param  array{version: string, label: string, months: int, business_bps: int, investor_bps: int, spread_bps: int, business_percent: string, investor_percent: string}  $rates
     * @param  list<Instalment>  $instalments
     */
    private function __construct(public BigInteger $principal, public BigInteger $businessReturn, public BigInteger $investorReturn,
        public BigInteger $businessTotal, public BigInteger $holderTotal, public BigInteger $spreadTotal, public array $rates, public array $instalments) {}

    public static function build(string $principal, string $label, int $months, string $pricingVersion = V41RateTable::VERSION): self
    {
        $rates = V41RateTable::forLabel($label, $months, $pricingVersion);
        $amount = ExactFinancialValue::amount($principal);
        if ($amount->isLessThan(5000) || ! $amount->remainder(5000)->isZero()) {
            throw new UnderwritingViolation('INVALID_LOAN_TERMS');
        }
        $businessReturn = $amount->multipliedBy($rates['business_bps'])->dividedBy(10000);
        $investorReturn = $amount->multipliedBy($rates['investor_bps'])->dividedBy(10000);
        $business = $amount->plus($businessReturn);
        $holders = $amount->plus($investorReturn);
        $spread = $business->minus($holders);
        $audit = $spread->multipliedBy(self::CPA_SPREAD_BPS)->dividedBy(10000);
        $rows = [];
        $auditPaid = BigInteger::zero();
        for ($i = 1; $i <= $months; $i++) {
            $principalPart = self::part($amount, $months, $i);
            $businessPart = self::part($business, $months, $i);
            $holderPart = self::part($holders, $months, $i);
            $spreadPart = $businessPart->minus($holderPart);
            $auditPart = $i === $months ? $audit->minus($auditPaid)
                : $spreadPart->multipliedBy(self::CPA_SPREAD_BPS)->dividedBy(10000, RoundingMode::Down);
            $auditPaid = $auditPaid->plus($auditPart);
            $rows[] = ['index' => $i, 'principal' => (string) $principalPart, 'investor_return' => (string) $holderPart->minus($principalPart),
                'holders' => (string) $holderPart, 'spread' => (string) $spreadPart, 'audit_partner_spread' => (string) $auditPart,
                'rozine_spread' => (string) $spreadPart->minus($auditPart), 'business' => (string) $businessPart];
        }

        return new self($amount, $businessReturn, $investorReturn, $business, $holders, $spread, $rates, $rows);
    }

    private static function part(BigInteger $total, int $months, int $index): BigInteger
    {
        $regular = $total->quotient($months);

        return $index === $months ? $total->minus($regular->multipliedBy($months - 1)) : $regular;
    }

    /** @return array{version: string, pricing_version: string, label: string, months: int, business_rate: string, investor_return_rate: string, principal: string, business_return: string, investor_return: string, business_total: string, holder_total: string, spread_total: string, instalments: list<Instalment>} */
    public function toArray(): array
    {
        return ['version' => self::VERSION, 'pricing_version' => $this->rates['version'], 'label' => $this->rates['label'], 'months' => $this->rates['months'],
            'business_rate' => $this->rates['business_percent'], 'investor_return_rate' => $this->rates['investor_percent'],
            'principal' => (string) $this->principal, 'business_return' => (string) $this->businessReturn, 'investor_return' => (string) $this->investorReturn,
            'business_total' => (string) $this->businessTotal, 'holder_total' => (string) $this->holderTotal, 'spread_total' => (string) $this->spreadTotal,
            'instalments' => $this->instalments];
    }
}
