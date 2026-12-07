<?php

declare(strict_types=1);

use App\Domain\Operations\CommandRejection;
use App\Domain\Perks\PerkAffordability;
use App\Domain\Perks\PerkTerms;

it('passes the BRS bakery example: 10% off bread and cakes, at most RWF 2,000, once a month', function (): void {
    $terms = PerkTerms::fromInput(['kind' => 'percent', 'percent' => 10, 'max_per_use' => '2000', 'uses_per_month' => 1,
        'items' => [['name' => 'Bread', 'price' => '1500'], ['name' => 'Celebration cake', 'price' => '30000']]]);

    expect(PerkAffordability::judge($terms, ['target' => '12000000', 'median_commitment' => '20000', 'monthly_cash' => '8000000', 'instalment' => '5000000']))
        ->toBe(['value_of_one_use' => '2000', 'expected_holders' => 600, 'worst_case' => '240000', 'cash_after_instalment' => '3000000', 'limit' => '300000', 'passes' => true]);
});

it('fails a perk worth more than a tenth of the cash left after the instalment, and when no cash is left', function (): void {
    $terms = PerkTerms::fromInput(['kind' => 'fixed', 'fixed_amount' => '3000', 'uses_per_month' => 4, 'items' => [['name' => 'Haircut', 'price' => '5000']]]);

    expect(PerkAffordability::judge($terms, ['target' => '12000000', 'median_commitment' => '0', 'monthly_cash' => '8000000', 'instalment' => '5000000']))
        ->toMatchArray(['value_of_one_use' => '3000', 'expected_holders' => 600, 'worst_case' => '1440000', 'limit' => '300000', 'passes' => false])
        ->and(PerkAffordability::judge($terms, ['target' => '1000000', 'median_commitment' => '50000', 'monthly_cash' => '400000', 'instalment' => '500000']))
        ->toMatchArray(['limit' => '0', 'passes' => false]);
});

it('keeps the worst case exact for a small raise, so a priced perk with no cash left never passes', function (): void {
    $terms = PerkTerms::fromInput(['kind' => 'fixed', 'fixed_amount' => '1000', 'uses_per_month' => 1, 'items' => [['name' => 'Coffee', 'price' => '1500']]]);

    expect(PerkAffordability::judge($terms, ['target' => '80000', 'median_commitment' => '20000', 'monthly_cash' => '500000', 'instalment' => '500000']))
        ->toMatchArray(['expected_holders' => 4, 'worst_case' => '800', 'limit' => '0', 'passes' => false])
        ->and(PerkAffordability::judge($terms, ['target' => '80000', 'median_commitment' => '20000', 'monthly_cash' => '508000', 'instalment' => '500000']))
        ->toMatchArray(['worst_case' => '800', 'limit' => '800', 'passes' => true])
        ->and(PerkAffordability::judge($terms, ['target' => '80000', 'median_commitment' => '20000', 'monthly_cash' => '507999', 'instalment' => '500000']))
        ->toMatchArray(['limit' => '799', 'passes' => false]);
});

it('treats a free item as 100% off and caps a percentage at its maximum per use', function (): void {
    $free = PerkTerms::fromInput(['kind' => 'percent', 'percent' => 100, 'max_per_use' => '1000', 'uses_per_month' => 2, 'items' => [['name' => 'Coffee', 'price' => '1500']]]);

    expect(PerkTerms::valueOfOneUse($free)->toInt())->toBe(1000);
});

it('refuses terms outside PRK-R02 with a reason on each field', function (array $input, string $field): void {
    try {
        PerkTerms::fromInput([...['kind' => 'percent', 'percent' => 10, 'max_per_use' => '2000', 'uses_per_month' => 1, 'items' => [['name' => 'Bread', 'price' => '1500']]], ...$input]);
        $this->fail('Expected a refusal.');
    } catch (CommandRejection $rejection) {
        expect($rejection->reason)->toBe('PERK_INVALID')->and($rejection->fieldErrors)->toHaveKey($field);
    }
})->with([
    'no kind' => [['kind' => 'gift'], 'kind'],
    'zero percent' => [['percent' => 0], 'percent'],
    'over 100 percent' => [['percent' => 101], 'percent'],
    'no maximum' => [['max_per_use' => null], 'max_per_use'],
    'three uses' => [['uses_per_month' => 3], 'uses_per_month'],
    'no items' => [['items' => []], 'items'],
    'six items' => [['items' => array_map(fn (int $n): array => ['name' => "Item $n", 'price' => '100'], range(1, 6))], 'items'],
    'unpriced item' => [['items' => [['name' => 'Bread', 'price' => '0']]], 'items.0.price'],
    'same item twice' => [['items' => [['name' => 'Bread', 'price' => '100'], ['name' => 'bread', 'price' => '200']]], 'items'],
    'fixed above price' => [['kind' => 'fixed', 'fixed_amount' => '2000'], 'fixed_amount'],
]);
