<?php

declare(strict_types=1);

use App\Domain\Underwriting\QuoteReturnSplit;

/** @return array<string, mixed> */
function quoteReturnSplit(string $principal, string $interest, ?string $investorPercent): array
{
    return QuoteReturnSplit::of($principal, $interest, $investorPercent);
}

it('splits a v4.1 quote into the investor return, the spread, the 2% fee and the payout (QA #1025)', function (): void {
    expect(quoteReturnSplit('3000000', '435000', '12.5'))->toBe([
        'investor_return' => ['currency' => 'RWF', 'amount' => '375000'], 'spread' => ['currency' => 'RWF', 'amount' => '60000'],
        'platform_fee' => ['currency' => 'RWF', 'amount' => '60000'], 'payout' => ['currency' => 'RWF', 'amount' => '2940000']]);
});

it('gives a quote priced before v4.1 no split and no fee figure, since its fee was not the 2% one', function (): void {
    expect(quoteReturnSplit('3000000', '435000', null))->toBe(['investor_return' => null, 'spread' => null, 'platform_fee' => null, 'payout' => null]);
});

it('derives the split for a v4.1 quote signed before it was shown, and leaves other quotes alone (QA #1025)', function (): void {
    $derive = fn (array $quote): array => QuoteReturnSplit::withSplit($quote);
    $signed = ['status' => 'ready', 'principal' => ['currency' => 'RWF', 'amount' => '3000000'], 'interest' => ['currency' => 'RWF', 'amount' => '435000'],
        'investor_rate_pct' => '12.5'];

    expect($derive($signed))->toBe([...$signed, 'investor_return' => ['currency' => 'RWF', 'amount' => '375000'], 'spread' => ['currency' => 'RWF', 'amount' => '60000'],
        'platform_fee' => ['currency' => 'RWF', 'amount' => '60000'], 'payout' => ['currency' => 'RWF', 'amount' => '2940000']])
        ->and($derive([...$signed, 'investor_rate_pct' => null]))->toBe([...$signed, 'investor_rate_pct' => null])
        ->and($derive(['status' => 'refused', 'code' => 'X']))->toBe(['status' => 'refused', 'code' => 'X']);
});
