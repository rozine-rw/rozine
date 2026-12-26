<?php

declare(strict_types=1);

namespace App\Application\Operations\Contracts;

/**
 * Every posting in the wallet ledger, newest first, for the Admin Ledger (MVP-ADMIN ledger
 * drill-down). Reads only and never locks; the caller checks the staff permission.
 *
 * An entry carries its recorded kind, its balanced lines and what the lines name: each wallet
 * account's owner (the Investor's account name or the Business's name), and the reference the
 * money moved under (the provider reference of a deposit or withdrawal, or the Business of a
 * purchase, issue or repayment). A search matches an owner, the reference, the kind or the entry
 * id; `limit` caps the page while `total` counts every match. `before` pages back from an entry
 * id, and `next_before` names the entry the next older page starts after (null on the last page).
 * `newer_before` names the entry the next newer page starts after: null on the newest page and on
 * the page just after it, which pages forward to the newest.
 *
 * @phpstan-type Line array{
 *     direction: 'debit'|'credit', amount: string, account_id: string, account_kind: string,
 *     owner: 'investor'|'business'|null, owner_name: string|null
 * }
 * @phpstan-type Entry array{
 *     id: string, kind: string, at: string, reference: string|null, operation_id: string|null, lines: list<Line>
 * }
 * @phpstan-type Charge array{
 *     id: string, entry_kind: string, at: string, payer: string|null, business: string|null, charged_on: string|null,
 *     terms: string|null, amounts: array<string, string>
 * }
 * @phpstan-type PaidRaises array{terms: string|null, amount: string, count: int, fee: string, partner: string}
 */
interface LedgerJournal
{
    /** @return array{entries: list<Entry>, total: int, next_before: string|null, newer_before: string|null} */
    public function entries(?string $search, int $limit, ?string $before = null): array;

    /** @return list<Entry> */
    public function latest(int $limit): array;

    /** @return Entry|null */
    public function entry(string $id): ?array;

    /**
     * What each named platform account took in whole RWF, its credits less its debits, by the kind of
     * entry and by the terms each transaction recorded when it happened: the disbursement's fee
     * version, the spread's policy version, the payout's earnings rate in basis points, the resale
     * listing's terms version, the flat fee of the withdrawal, or the repayment's fee rate in basis
     * points. Never today's settings: changing a policy leaves every line here as it was. An account
     * with no posting has no line, and an entry with no such record (a deposit) has null terms.
     * `charged_on` adds up the amounts those transactions were charged on; the ones that record none
     * have a line of their own with null, so a base is known even where the terms are not. Given a window, only the entries posted from `$from` and before `$before` (UTC ISO 8601)
     * count.
     *
     * @param  list<string>  $kinds
     * @return list<array{account: string, entry_kind: string, terms: string|null, amount: string, charged_on: string|null}>
     */
    public function creditsByTerms(array $kinds, ?string $from = null, ?string $before = null): array;

    /**
     * Every raise paid out to its Business, whether it paid a fee or not, by the fee version its
     * disbursement recorded and the amount raised: how many there were, and the whole fee and the
     * Audit Partner's share of it they add up to. A raise belongs to the window it was booked in, as
     * every posting does: when its fee was posted, or, when it paid none, when its closing was
     * recorded. That can be later than the date the bank paid it. Null terms predate the platform fee.
     *
     * @return list<PaidRaises>
     */
    public function raises(?string $from = null, ?string $before = null): array;

    /**
     * Each account's balance, its credits less its debits, for each calendar month of the time zone that
     * has a posting, oldest first, for the latest `$limit` of those months. No posting reads "0".
     *
     * @param  list<string>  $kinds
     * @return list<array{month: string, amounts: array<string, string>}> each month as `Y-m`
     */
    public function creditsByMonth(array $kinds, string $zone, int $limit, ?string $from = null, ?string $before = null): array;

    /**
     * The same balances for each Business the money came from, the highest total first, at most
     * `$limit` of them. What no Business paid (an Investor's own deposit or withdrawal fee) comes
     * first of all, with a null id and name.
     *
     * @param  list<string>  $kinds
     * @return list<array{business_id: string|null, name: string|null, amounts: array<string, string>}>
     */
    public function creditsByBusiness(array $kinds, int $limit, ?string $from = null, ?string $before = null): array;

    /**
     * Each entry that moved money on the named platform accounts, newest first, at most `$limit`: who
     * paid (the wallet's owner), the Business it was earned on, the amount the fee was charged on
     * where the transaction records one, its recorded terms as `creditsByTerms` reads them, and what
     * each account took. `total` counts every such entry in the window. `$after` pages back from an
     * entry id, and `next` names the entry the next older page starts after (null on the last page).
     *
     * @param  list<string>  $kinds
     * @return array{charges: list<Charge>, total: int, next: string|null}
     */
    public function charges(array $kinds, int $limit, ?string $from = null, ?string $before = null, ?string $after = null): array;
}
