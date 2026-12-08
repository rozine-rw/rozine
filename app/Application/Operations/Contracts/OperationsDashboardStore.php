<?php

declare(strict_types=1);

namespace App\Application\Operations\Contracts;

/**
 * The Operations Center's platform-wide figures, read from the records that already exist. Reads
 * only and never locks; the caller checks the staff permission. Nothing is estimated: a figure the
 * platform does not record yet (treasury position, default rate, secondary volume, reconciliation
 * breaks, note health, collections) has no read here at all.
 *
 * - `capital_raised`: the principal of every issued Holding, so a note counts once it has issued.
 * - `active_businesses`: Business profiles whose current mandate is active and in force now.
 * - `notes`: every published campaign by where it sits now: `live` while it raises (no funding lock
 *   and no closure), `funded` once its funding lock is recorded and before its disbursement closes,
 *   `repaying` once its disbursement closed with issued notes, and `failed` when it closed unfunded
 *   (cancelled or expired) or its disbursement failed to close.
 * - `disbursements_waiting`: funded disbursements that automatic payment has not queued yet: held,
 *   or waiting for a verified payout destination or recheck inputs.
 * - `disbursed`: what reached the Business from every disbursement that closed with issued notes (the amount less its platform fee).
 *
 * @phpstan-type Figures array{
 *     capital_raised: string, active_businesses: int, disbursements_waiting: int, disbursed: string,
 *     notes: array{live: int, funded: int, repaying: int, failed: int}
 * }
 * @phpstan-type NoteState array{campaign_id: string, business_id: string, state: 'live'|'funded'|'repaying'|'failed', live_at: string}
 * @phpstan-type Bar array{label: string, amount: string, height_pct: int}
 * @phpstan-type Movement array{amount: string, count: int}
 * @phpstan-type Movements array{deposits: Movement, withdrawals: Movement, disbursed: Movement}
 * @phpstan-type Sector array{sector: string, principal: string, notes: int, campaigns: list<string>}
 * @phpstan-type Payout array{id: string, owner: 'investor'|'business', name: string|null, amount: string, received: string, account: string, state: 'pending'|'unknown', requested_at: string}
 */
interface OperationsDashboardStore
{
    /** @return Figures */
    public function figures(): array;

    /**
     * Every published campaign with where it sits now, by the same rules as `figures()['notes']`,
     * newest first.
     *
     * @return list<NoteState>
     */
    public function noteStates(): array;

    /**
     * Each Party's name as staff see it: the name on its first account.
     *
     * @param  list<string>  $partyIds
     * @return array<string, string>
     */
    public function partyNames(array $partyIds): array;

    /**
     * Issued Holding principal per Kigali calendar bucket, oldest first, from `$from` (inclusive) to
     * `$to` (exclusive) when given. Only buckets with issued principal are returned; each bar's
     * height is its share of the tallest, rounded to a whole percent.
     *
     * @param  'year'|'month'|'day'|'hour'  $grain
     * @return list<Bar>
     */
    public function capitalRaised(string $grain, ?string $from, ?string $to): array;

    /**
     * Cash Investors committed to Primary raises per Kigali calendar bucket (each `primary_commit`
     * posting, when it posted), shaped like `capitalRaised`. A later refund does not reduce it.
     *
     * @param  'year'|'month'|'day'|'hour'  $grain
     * @return list<Bar>
     */
    public function committed(string $grain, ?string $from, ?string $to): array;

    /**
     * The money that moved since `$from` (inclusive): every credited deposit's gross amount
     * (Investor and Business), every withdrawal paid out (Investor and Business), and every
     * disbursement that closed with issued notes, each summed with its count.
     *
     * @return Movements
     */
    public function movements(string $from): array;

    /**
     * Credited deposits plus paid-out withdrawals per Kigali calendar bucket, shaped like
     * `capitalRaised`.
     *
     * @param  'year'|'month'|'day'|'hour'  $grain
     * @return list<Bar>
     */
    public function moved(string $grain, ?string $from, ?string $to): array;

    /**
     * Every withdrawal, Investor or Business, whose cash is held but not yet paid out or returned,
     * oldest first: `unknown` when the last applied provider observation says so, else `pending`.
     *
     * @return list<Payout>
     */
    public function payoutsInFlight(): array;

    /**
     * Capital in the open notes per Business industry, largest first, with the notes (campaigns) it
     * spans: the Open notes tile's set (live, funded, repaying), leaving out the notes named (those
     * repaid in full). An issued note counts its Holdings, a funded raise its funding, and a live
     * raise what is committed to it so far, as named by campaign (nothing when it is not named).
     *
     * @param  list<string>  $exceptCampaigns
     * @param  array<string, string>  $committed
     * @return list<Sector>
     */
    public function sectorExposure(array $exceptCampaigns = [], array $committed = []): array;
}
