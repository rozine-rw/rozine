<?php

declare(strict_types=1);

use App\Infrastructure\Business\EloquentBusinessApplicationStore;

/** @return array<string, mixed> */
function quoteReturnSplit(string $principal, string $interest, ?string $investorPercent): array
{
    /** @var array<string, mixed> $split */
    $split = (new ReflectionMethod(EloquentBusinessApplicationStore::class, 'returnSplit'))->invoke(null, $principal, $interest, $investorPercent);

    return $split;
}

it('splits a v4.1 quote into the investor return, the spread, the 2% fee and the payout (QA #1025)', function (): void {
    expect(quoteReturnSplit('3000000', '435000', '12.5'))->toBe([
        'investor_return' => ['currency' => 'RWF', 'amount' => '375000'], 'spread' => ['currency' => 'RWF', 'amount' => '60000'],
        'platform_fee' => ['currency' => 'RWF', 'amount' => '60000'], 'payout' => ['currency' => 'RWF', 'amount' => '2940000']]);
});

it('gives a quote priced before v4.1 no split and no fee figure, since its fee was not the 2% one', function (): void {
    expect(quoteReturnSplit('3000000', '435000', null))->toBe(['investor_return' => null, 'spread' => null, 'platform_fee' => null, 'payout' => null]);
});
