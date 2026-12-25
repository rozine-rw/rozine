<?php

declare(strict_types=1);

namespace App\Application\Operations\Contracts;

/**
 * The records the console search finds by name, reference, code or phone number. The caller decides
 * which kinds a viewer may see; nothing here checks a permission.
 *
 * `extra` holds what a result's link needs beyond its id, such as the Business an audit is of.
 *
 * @phpstan-type Kind 'user'|'business'|'institution'|'auditor'|'staff'|'note'|'application'|'withdrawal'|'disbursement'|'complaint'|'data_request'|'audit'
 * @phpstan-type Found array{id: string, title: string, reference: string|null, status: string|null, amount: string|null, detail: string|null, extra: string|null}
 */
interface ConsoleRecords
{
    /**
     * The records of one kind that hold every word: first the one whose email or code the search is, dots and dashes included,
     * then those that hold the search as it was typed, then those that hold all of its words, then the closest name and the newest.
     *
     * @param  Kind  $kind
     * @param  non-empty-list<string>  $words  lower-case letters and digits only
     * @param  non-empty-list<string>  $typed  every word of the search, with those that `words` leaves out as naming the kind
     * @param  string  $query  the search exactly as typed: "qa-investor@" and "qa.investor@" are different people
     * @return list<Found>
     */
    public function find(string $kind, array $words, array $typed, string $query, int $limit): array;

    /**
     * The Businesses whose contact phone on file holds these digits.
     *
     * @return list<string>
     */
    public function businessesByPhone(string $digits): array;

    /**
     * The Businesses with these ids, as `find` returns them.
     *
     * @param  list<string>  $ids
     * @return list<Found>
     */
    public function businesses(array $ids): array;

    /**
     * The words in the names of these kinds that start with this letter and are about this long, for
     * correcting a mistyped name.
     *
     * @param  list<Kind>  $kinds
     * @return list<string>
     */
    public function nameWords(array $kinds, string $first, int $shortest, int $longest): array;
}
