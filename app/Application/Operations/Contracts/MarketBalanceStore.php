<?php

declare(strict_types=1);

namespace App\Application\Operations\Contracts;

/**
 * The raises and records the market balance is read from, and its daily figures (BRS v4.1 ADM-R10).
 * Grants nothing: the caller has checked who reads.
 *
 * @phpstan-type ApprovedRaise array{business_id: string, units: int, unit_price: int, band: string, term_months: int, industry: string, kind: 'scheduled'|'released'}
 * @phpstan-type Day array{day: string, figures: array<string, mixed>}
 */
interface MarketBalanceStore
{
    /**
     * Approved raises due to open: offers staff released that the Business has not yet published,
     * and raises scheduled and still waiting, at their target amounts. Raises already open are not
     * counted: the money for them is set aside first.
     *
     * @return list<ApprovedRaise>
     */
    public function approvedRaises(): array;

    /**
     * The queue wait (UW-R07): days from the given Kigali date until the most recently approved
     * waiting raise is expected to open. 0 with no raise waiting; null while that date is unknown.
     */
    public function queueWaitDays(string $today): ?int;

    /**
     * Keeps a day's figures; a second calculation the same day replaces the first.
     *
     * @param  array<string, mixed>  $figures
     */
    public function save(string $day, array $figures): void;

    /**
     * The kept days from the given date, oldest first.
     *
     * @return list<Day>
     */
    public function since(string $day): array;

    /**
     * The newest day kept before the given one.
     *
     * @return Day|null
     */
    public function before(string $day): ?array;
}
