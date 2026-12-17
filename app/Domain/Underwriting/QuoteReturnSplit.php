<?php

declare(strict_types=1);

namespace App\Domain\Underwriting;

use App\Domain\Disbursement\PlatformFee;
use Brick\Math\BigRational;

/**
 * The v4.1 split of a quote's interest (BRS v4.1 UW-R05) and the platform fee taken from its payout
 * (FEE-R01). Shared by the Business's own application and the staff review, so both read the same figures.
 */
final class QuoteReturnSplit
{
    /**
     * A v4.1 quote signed before the split was shown carries none, so it is derived from the signed principal,
     * interest and investor rate (QA #1025). Any other quote is returned as it is.
     *
     * @param  array<string, mixed>  $quote
     * @return array<string, mixed>
     */
    public static function withSplit(array $quote): array
    {
        $principal = $quote['principal']['amount'] ?? null;
        $interest = $quote['interest']['amount'] ?? null;
        $rate = $quote['investor_rate_pct'] ?? null;
        if (($quote['status'] ?? null) !== 'ready' || array_key_exists('investor_return', $quote) || ! is_string($rate) || ! is_string($principal) || ! is_string($interest)) {
            return $quote;
        }

        return [...$quote, ...self::of($principal, $interest, $rate)];
    }

    /**
     * What the interest the Business pays splits into (BRS v4.1 UW-R05): Investors earn the rate less Rozine's
     * 2-point spread, and the spread is the rest. And the fees deducted from the payout under the given fee version
     * (FEE-R01: 2% under the BRS; the founders' rates and listing and application fees once they set them), so the
     * Business sees what it receives. A quote priced before v4.1 has no investor rate and was offered under
     * the fee of its own version, so it carries neither the split nor a fee figure.
     *
     * @return array{investor_return: array{currency: 'RWF', amount: string}|null, spread: array{currency: 'RWF', amount: string}|null,
     *     platform_fee: array{currency: 'RWF', amount: string}|null, payout: array{currency: 'RWF', amount: string}|null}
     */
    public static function of(string $principal, string $interest, ?string $investorPercent, string $feeVersion = PlatformFee::VERSION): array
    {
        if ($investorPercent === null) {
            return ['investor_return' => null, 'spread' => null, 'platform_fee' => null, 'payout' => null];
        }
        $fee = PlatformFee::of($principal, $feeVersion)->toArray();
        $money = fn (string $amount): array => ['currency' => 'RWF', 'amount' => $amount];
        $investor = ExactFinancialValue::floor(ExactFinancialValue::amount($principal)->toBigRational()->multipliedBy(BigRational::of($investorPercent))->dividedBy(100));

        return ['investor_return' => $money((string) $investor), 'spread' => $money((string) ExactFinancialValue::amount($interest)->minus($investor)),
            'platform_fee' => $money($fee['fee']), 'payout' => $money($fee['payout'])];
    }
}
