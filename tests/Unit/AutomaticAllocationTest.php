<?php

declare(strict_types=1);

use App\Domain\Primary\AutomaticAllocation;
use App\Domain\Primary\InvestingStyle;

/*
 * The automatic-investing arithmetic (BRS v4.1 INV-R04, INV-R07, INV-R09, INV-R10), checked against
 * the BRS's own worked examples.
 */

it('hands units to the oldest waiting money first and keeps the rest of the queue for the next raise (INV-R10 example)', function (): void {
    $places = [
        ['owner' => 'ben', 'arrived_at' => '2026-12-08T09:00:00.000000', 'account_since' => '2026-01-03T00:00:00.000000', 'units' => 4],
        ['owner' => 'umurage', 'arrived_at' => '2026-12-01T09:00:00.000000', 'account_since' => '2026-01-01T00:00:00.000000', 'units' => 6],
        ['owner' => 'aline', 'arrived_at' => '2026-12-02T09:00:00.000000', 'account_since' => '2026-01-02T00:00:00.000000', 'units' => 2],
    ];

    expect(AutomaticAllocation::allocate(10, $places, ['umurage' => 100, 'aline' => 100, 'ben' => 100]))->toBe(['umurage' => 6, 'aline' => 2, 'ben' => 2])
        ->and($places)->toBe([['owner' => 'ben', 'arrived_at' => '2026-12-08T09:00:00.000000', 'account_since' => '2026-01-03T00:00:00.000000', 'units' => 2]]);
});

it('skips a place whose owner reached their limit and orders same-moment money by account age', function (): void {
    $places = [
        ['owner' => 'young', 'arrived_at' => '2026-12-01T09:00:00.000000', 'account_since' => '2026-06-01T00:00:00.000000', 'units' => 3],
        ['owner' => 'old', 'arrived_at' => '2026-12-01T09:00:00.000000', 'account_since' => '2025-06-01T00:00:00.000000', 'units' => 3],
        ['owner' => 'capped', 'arrived_at' => '2026-11-01T09:00:00.000000', 'account_since' => '2025-01-01T00:00:00.000000', 'units' => 5],
    ];

    expect(AutomaticAllocation::allocate(4, $places, ['capped' => 1, 'old' => 2, 'young' => 9]))->toBe(['capped' => 1, 'old' => 2, 'young' => 1])
        ->and(array_column($places, 'units', 'owner'))->toBe(['capped' => 4, 'old' => 1, 'young' => 2])
        ->and(AutomaticAllocation::allocate(0, $places, ['young' => 9]))->toBe([])
        ->and(fn () => AutomaticAllocation::allocate(-1, $places, []))->toThrow(InvalidArgumentException::class);
});

it('keeps automatic investing to 80% of the target in whole units during the first 12 hours (INV-R07 example)', function (): void {
    expect(AutomaticAllocation::automaticRoom(2511, 2511, 0, true))->toBe(2008)
        ->and(AutomaticAllocation::automaticRoom(2511, 2511, 2000, true))->toBe(8)
        ->and(AutomaticAllocation::automaticRoom(2511, 2511, 2008, true))->toBe(0)
        ->and(AutomaticAllocation::automaticRoom(2511, 100, 0, true))->toBe(100)
        ->and(AutomaticAllocation::automaticRoom(2511, 203, 2008, false))->toBe(203);
});

it('limits each business to 10% of the larger of the budget or the wallet, never below one unit (INV-R04 example)', function (): void {
    expect(AutomaticAllocation::perBusinessUnits(100000, 130000, 0))->toBe(2)
        ->and(AutomaticAllocation::perBusinessUnits(100000, 20000, 0))->toBe(2)
        ->and(AutomaticAllocation::perBusinessUnits(0, 15000, 0))->toBe(1)
        ->and(AutomaticAllocation::perBusinessUnits(100000, 0, 5000))->toBe(1)
        ->and(AutomaticAllocation::perBusinessUnits(100000, 0, 10000))->toBe(0)
        ->and(AutomaticAllocation::perBusinessUnits(100000, 0, 15000))->toBe(0);
});

it('buys Distressed only from ten businesses on and within the style\'s share (INV-R09 example)', function (): void {
    expect(AutomaticAllocation::styleUnits(InvestingStyle::Balanced, 120000, 0, 12))->toBe(8)
        ->and(AutomaticAllocation::styleUnits(InvestingStyle::Balanced, 120000, 0, 9))->toBe(0)
        ->and(AutomaticAllocation::styleUnits(InvestingStyle::Steady, 900000, 0, 10))->toBe(20)
        ->and(AutomaticAllocation::styleUnits(InvestingStyle::Ambitious, 600000, 400000, 10))->toBe(0)
        ->and(InvestingStyle::limits('Distressed'))->toBeTrue()->and(InvestingStyle::limits('Weak'))->toBeTrue()
        ->and(InvestingStyle::limits('Strong'))->toBeFalse()->and(InvestingStyle::limits('Stable'))->toBeFalse()
        ->and(InvestingStyle::limits('strong'))->toBeFalse()->and(InvestingStyle::limits('distressed'))->toBeTrue()
        ->and(array_map(fn (InvestingStyle $style): int => $style->distressedPercent(), InvestingStyle::cases()))->toBe([10, 25, 40]);
});

it('counts a unit in RWF 1,000 queue pieces and refuses a unit price that is not a whole number of them', function (): void {
    expect(AutomaticAllocation::pieces(5000))->toBe(5)->and(AutomaticAllocation::pieces(1000))->toBe(1)
        ->and(AutomaticAllocation::pieces(100000))->toBe(100);
    foreach ([500, 1500, 0, -1000] as $price) {
        expect(fn () => AutomaticAllocation::pieces($price))->toThrow(InvalidArgumentException::class, 'A unit price is a whole number of queue pieces.');
    }
});
