<?php

declare(strict_types=1);

namespace App\Domain\Perks;

use App\Domain\Operations\CommandRejection;
use Brick\Math\BigInteger;
use Brick\Math\RoundingMode;

/**
 * An investor perk's terms (BRS v4.1 PRK-R02): a percentage off (1% to 100%) with a maximum in RWF
 * per use, or a fixed amount off in RWF, on 1 to 5 named items whose regular price the Audit Partner
 * records, used 1, 2 or 4 times a month by every holder alike. A free item is 100% off, or a fixed
 * amount equal to its price.
 *
 * @phpstan-type Item array{name: string, price: string}
 * @phpstan-type Terms array{kind: 'percent'|'fixed', percent: int|null, max_per_use: string|null, fixed_amount: string|null,
 *     uses_per_month: int, items: list<Item>}
 */
final class PerkTerms
{
    public const array USES = [1, 2, 4];

    public const int MAX_ITEMS = 5;

    /** A sane ceiling on any RWF amount typed in a perk, so a slip of the finger is caught. */
    private const int MAX_AMOUNT = 100_000_000;

    /**
     * @param  array<string, mixed>  $input
     * @return Terms
     */
    public static function fromInput(array $input): array
    {
        $errors = [];
        $kind = $input['kind'] ?? null;
        if (! in_array($kind, ['percent', 'fixed'], true)) {
            $errors['kind'] = ['Choose a percentage off or a fixed amount off.'];
        }
        $percent = $maxPerUse = $fixed = null;
        if ($kind === 'percent') {
            $percent = self::whole($input['percent'] ?? null);
            if ($percent === null || $percent < 1 || $percent > 100) {
                $errors['percent'] = ['Enter a percentage from 1 to 100.'];
            }
            $maxPerUse = self::whole($input['max_per_use'] ?? null);
            if ($maxPerUse === null || $maxPerUse < 1 || $maxPerUse > self::MAX_AMOUNT) {
                $errors['max_per_use'] = ['Enter the most one use can take off, in RWF.'];
            }
        } elseif ($kind === 'fixed') {
            $fixed = self::whole($input['fixed_amount'] ?? null);
            if ($fixed === null || $fixed < 1 || $fixed > self::MAX_AMOUNT) {
                $errors['fixed_amount'] = ['Enter the amount off, in RWF.'];
            }
        }
        $uses = self::whole($input['uses_per_month'] ?? null);
        if (! in_array($uses, self::USES, true)) {
            $errors['uses_per_month'] = ['Choose 1, 2 or 4 uses a month.'];
        }
        $items = [];
        $rawItems = is_array($input['items'] ?? null) ? array_values($input['items']) : [];
        if ($rawItems === [] || count($rawItems) > self::MAX_ITEMS) {
            $errors['items'] = ['Name 1 to 5 products or services.'];
        }
        foreach (array_slice($rawItems, 0, self::MAX_ITEMS) as $index => $item) {
            $name = is_array($item) && is_string($item['name'] ?? null) ? trim((string) preg_replace('/\s+/u', ' ', $item['name'])) : '';
            $price = is_array($item) ? self::whole($item['price'] ?? null) : null;
            if ($name === '' || mb_strlen($name) > 80) {
                $errors["items.$index.name"] = ['Name the product or service.'];
            }
            if ($price === null || $price < 1 || $price > self::MAX_AMOUNT) {
                $errors["items.$index.price"] = ['Enter its regular price in RWF.'];
            }
            $items[] = ['name' => $name, 'price' => (string) $price];
        }
        $names = array_map(fn (array $item): string => mb_strtolower($item['name']), $items);
        if (count(array_unique($names)) !== count($names)) {
            $errors['items'] = ['Name each product or service once.'];
        }
        if ($errors === [] && $kind === 'fixed' && $fixed > self::highestPrice($items)) {
            $errors['fixed_amount'] = ['The amount off cannot be more than the highest regular price.'];
        }
        if ($errors !== []) {
            throw new CommandRejection('PERK_INVALID', 422, fieldErrors: $errors);
        }

        return ['kind' => $kind, 'percent' => $percent, 'max_per_use' => $maxPerUse === null ? null : (string) $maxPerUse,
            'fixed_amount' => $fixed === null ? null : (string) $fixed, 'uses_per_month' => (int) $uses, 'items' => $items];
    }

    /**
     * The value of one use (PRK-R02): the fixed amount, or the percentage of the highest-priced named
     * item, up to the maximum per use.
     *
     * @param  Terms  $terms
     */
    public static function valueOfOneUse(array $terms): BigInteger
    {
        if ($terms['kind'] === 'fixed') {
            return BigInteger::of((string) $terms['fixed_amount']);
        }
        $off = BigInteger::of(self::highestPrice($terms['items']))->multipliedBy((int) $terms['percent'])->dividedBy(100, RoundingMode::Down);

        return BigInteger::min($off, BigInteger::of((string) $terms['max_per_use']));
    }

    /** @param  list<Item>  $items */
    private static function highestPrice(array $items): int
    {
        return array_reduce($items, fn (int $highest, array $item): int => max($highest, (int) $item['price']), 0);
    }

    private static function whole(mixed $value): ?int
    {
        if (is_int($value)) {
            return $value;
        }
        if (is_string($value) && preg_match('/^\d{1,12}$/D', trim($value)) === 1) {
            return (int) trim($value);
        }

        return null;
    }
}
