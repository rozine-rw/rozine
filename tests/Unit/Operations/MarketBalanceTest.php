<?php

declare(strict_types=1);

use App\Domain\Operations\MarketBalance;

/* BRS v4.1 ADM-R10: the balance's colour bands and the colours of the figures beside it. */

it('colours the balance by the BRS bands: 0.79 red and 1.25 green', function (string $balance, string $status, string $means): void {
    expect(MarketBalance::status($balance, 1))->toBe(['status' => $status, 'means' => $means]);
})->with([
    ['0.79', 'red', 'not_enough'],
    ['0.80', 'amber', 'tight'],
    ['0.99', 'amber', 'tight'],
    ['1.00', 'green', 'healthy'],
    ['1.25', 'green', 'healthy'],
    ['1.26', 'amber', 'waiting'],
    ['1.50', 'amber', 'waiting'],
    ['1.51', 'red', 'too_much'],
]);

it('divides usable money by approved raises to two decimals, and has no balance with no raise due', function (): void {
    expect(MarketBalance::balance(354, 300))->toBe('1.18')
        ->and(MarketBalance::balance(79999, 100000))->toBe('0.79')
        ->and(MarketBalance::balance(5, 0))->toBeNull()
        ->and(MarketBalance::status(null, 5))->toBe(['status' => 'red', 'means' => 'too_much'])
        ->and(MarketBalance::status(null, 0))->toBe(['status' => 'none', 'means' => 'nothing']);
});

it('colours the queue wait, idle money and Distressed room', function (): void {
    expect(array_map(MarketBalance::queueStatus(...), [null, '1', '2', '5', '6']))->toBe(['none', 'green', 'amber', 'amber', 'red'])
        ->and(array_map(MarketBalance::idleStatus(...), [null, '7.0', '7.1', '14.0', '14.1']))->toBe(['none', 'green', 'amber', 'amber', 'red'])
        ->and(MarketBalance::distressedStatus(45, 30))->toBe('green')
        ->and(MarketBalance::distressedStatus(45, 36))->toBe('amber')
        ->and(MarketBalance::distressedStatus(45, 46))->toBe('red')
        ->and(MarketBalance::distressedStatus(0, 0))->toBe('none');
});

it('weights idle money by the units waiting', function (): void {
    expect(MarketBalance::idle([]))->toBe(['average' => null, 'p90' => null])
        ->and(MarketBalance::idle([['days' => 2.0, 'units' => 9], ['days' => 12.0, 'units' => 1]]))->toBe(['average' => '3.0', 'p90' => '2.0'])
        ->and(MarketBalance::idle([['days' => 2.0, 'units' => 8], ['days' => 12.0, 'units' => 2]]))->toBe(['average' => '4.0', 'p90' => '12.0']);
});
