<?php

declare(strict_types=1);

namespace App\Domain\Primary;

use InvalidArgumentException;

/**
 * The automatic-investing rules for one raise, as pure arithmetic (BRS v4.1 INV-R04, INV-R07,
 * INV-R09, INV-R10). Every unit's worth of usable money waiting in a main wallet is one place in the
 * queue, oldest money first and, for money that arrived at the same moment, the older account first.
 * Each unit of the raise goes to the oldest place whose owner can still buy it; a place whose owner
 * has reached its cap, its most per business or its investing style is skipped and keeps its turn.
 *
 * Each raise is sold at its own unit price (RWF 5,000 until the founders change it, 24 Dec 2026), so
 * the queue counts waiting money in RWF 1,000 pieces (`QUEUE_UNIT`), which every unit price is a whole
 * number of. For one raise, an owner's pieces are added up in arrival order and each whole unit's
 * worth is a place at the moment its last piece arrived, as when every place was RWF 5,000.
 *
 * @phpstan-type Place array{owner: string, arrived_at: string, account_since: string, units: int}
 */
final class AutomaticAllocation
{
    /** One unit of a note, in RWF (INV-R01), for a raise quoted before 24 Dec 2026. */
    public const int UNIT = 5000;

    /** The pieces the queue counts waiting money in, in RWF: every unit price is a whole number of them. */
    public const int QUEUE_UNIT = 1000;

    /** The automatic share of a raise in its first hours, in percent of the target (INV-R07). */
    public const int AUTOMATIC_SHARE_PERCENT = 80;

    /** How long the rest of a new raise is kept for manual investors (INV-R07). */
    public const int MANUAL_WINDOW_HOURS = 12;

    /** The most per business, in percent of the larger of the monthly budget or the main wallet (INV-R04). */
    public const int PER_BUSINESS_PERCENT = 10;

    /** Standby placed when a raise reaches 100%, in percent of the target (INV-R11). */
    public const int STANDBY_PERCENT = 5;

    /** About 5% of the target, in whole units: never less than one unit. */
    public static function standbyUnits(int $targetUnits): int
    {
        return max(1, intdiv($targetUnits * self::STANDBY_PERCENT + 99, 100));
    }

    /**
     * How many units automatic investing may still take in a raise: inside the first 12 hours, at most
     * 80% of the target in whole units less what it already took there; after them, everything left.
     */
    public static function automaticRoom(int $targetUnits, int $availableUnits, int $automaticUnitsInWindow, bool $inManualWindow): int
    {
        $room = $inManualWindow ? intdiv($targetUnits * self::AUTOMATIC_SHARE_PERCENT, 100) - $automaticUnitsInWindow : $availableUnits;

        return max(0, min($availableUnits, $room));
    }

    /**
     * The most units an investor may still take in one business: 10% of the larger of their monthly
     * budget or the money in their main wallet, never below one unit, less what they already hold or
     * have committed there across all its notes.
     */
    public static function perBusinessUnits(int $monthlyBudget, int $walletMoney, int $heldInBusiness, int $unitPrice = self::UNIT): int
    {
        $most = max($unitPrice, intdiv(max($monthlyBudget, $walletMoney) * self::PER_BUSINESS_PERCENT, 100));

        return max(0, intdiv($most, $unitPrice) - intdiv($heldInBusiness + $unitPrice - 1, $unitPrice));
    }

    /**
     * The most units of a Distressed raise the investing style still allows: none until the investor
     * holds ten businesses, then as many as keep the Distressed share of outstanding principal, after
     * the purchase, within the style. A holding re-rated over the limit is never sold; it only stops
     * new Distressed purchases.
     */
    public static function styleUnits(InvestingStyle $style, int $outstanding, int $distressed, int $businessesHeld, int $unitPrice = self::UNIT): int
    {
        if ($businessesHeld < InvestingStyle::DISTRESSED_AFTER_BUSINESSES) {
            return 0;
        }
        $percent = $style->distressedPercent();
        $room = intdiv($percent * $outstanding - 100 * $distressed, 100 - $percent);

        return max(0, intdiv($room, $unitPrice));
    }

    /**
     * Hands out `$units` units through the queue. `$places` is consumed in place: an owner's places
     * shrink by what they were given, oldest money first, so the next raise sees only the money still
     * waiting. `$pieces` is how many of a place's units make one unit of this raise: its unit price
     * over `QUEUE_UNIT` for places counted in queue pieces, 1 when places count the raise's own units.
     *
     * @param  list<Place>  $places
     * @param  array<string, int>  $limits  the most units each owner may take in this raise
     * @return array<string, int> units per owner, in queue order of their first unit
     */
    public static function allocate(int $units, array &$places, array $limits, int $pieces = 1): array
    {
        if ($units < 0 || $pieces < 1) {
            throw new InvalidArgumentException('Units cannot be negative.');
        }
        self::sort($places);
        // Each place as whole units of this raise: an owner's pieces added up in arrival order.
        $carried = [];
        $whole = [];
        foreach ($places as $index => $place) {
            $owner = $place['owner'];
            $sum = ($carried[$owner] ?? 0) + $place['units'];
            $whole[$index] = intdiv($sum, $pieces);
            $carried[$owner] = $sum % $pieces;
        }
        $given = [];
        foreach ($places as $index => $place) {
            if ($units === 0) {
                break;
            }
            $owner = $place['owner'];
            $take = min($whole[$index], $units, max(0, ($limits[$owner] ?? 0) - ($given[$owner] ?? 0)));
            if ($take === 0) {
                continue;
            }
            $given[$owner] = ($given[$owner] ?? 0) + $take;
            $units -= $take;
        }
        // What each owner was given is spent from their oldest money.
        $spend = array_map(fn (int $taken): int => $taken * $pieces, $given);
        foreach ($places as $index => $place) {
            $take = min($place['units'], $spend[$place['owner']] ?? 0);
            if ($take > 0) {
                $places[$index]['units'] -= $take;
                $spend[$place['owner']] -= $take;
            }
        }
        $places = array_values(array_filter($places, fn (array $place): bool => $place['units'] > 0));

        return $given;
    }

    /** How many queue pieces make one unit at this unit price, in RWF. */
    public static function pieces(int $unitPrice): int
    {
        if ($unitPrice < self::QUEUE_UNIT || $unitPrice % self::QUEUE_UNIT !== 0) {
            throw new InvalidArgumentException('A unit price is a whole number of queue pieces.');
        }

        return intdiv($unitPrice, self::QUEUE_UNIT);
    }

    /** @param  list<Place>  $places */
    private static function sort(array &$places): void
    {
        usort($places, fn (array $a, array $b): int => [$a['arrived_at'], $a['account_since'], $a['owner']] <=> [$b['arrived_at'], $b['account_since'], $b['owner']]);
    }
}
