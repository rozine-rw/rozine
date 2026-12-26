<?php

declare(strict_types=1);

namespace App\Application\Operations;

use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Operations\Contracts\LedgerCorrections;
use App\Application\Operations\Contracts\LedgerJournal;
use App\Application\Operations\Contracts\OperationRecords;
use App\Domain\Disbursement\PlatformFee;
use App\Domain\Operations\CommandRejection;
use App\Domain\Secondary\SecondaryTerms;
use Brick\Math\BigInteger;
use Carbon\CarbonImmutable;

/**
 * The Admin Ledger for Treasury, Compliance and superadmin (`ledger.view`): every wallet ledger
 * posting, newest first, searched on the server and paged back with a cursor, and one entry opened
 * to its lines. Nothing here is posted or edited; an opened entry says how it links to corrections
 * (#814), which are their own entries.
 *
 * An entry records only the operation its money flow started in, not the one that posted it: a
 * confirmation, release, refund or issue keeps its reservation's origin. So the opened entry names
 * that origin's actor and time as the origin, never as who posted the entry.
 *
 * @phpstan-import-type Entry from LedgerJournal
 * @phpstan-import-type Line from LedgerJournal
 * @phpstan-import-type PaidRaises from LedgerJournal
 * @phpstan-import-type CorrectionLinks from LedgerCorrections
 *
 * @phpstan-type Origin array{actor: string, at: string}
 * @phpstan-type OpenedEntry array{
 *     id: string, kind: string, at: string, reference: string|null, operation_id: string|null, lines: list<Line>, origin: Origin|null,
 *     correction: CorrectionLinks, correctable: bool
 * }
 * @phpstan-type LedgerStreams array{platform_fee: string, audit_partner_share: string, spread: string, audit_partner_spread_share: string, deposit_fees: string, earnings_fee: string, resale_fee: string, withdrawal_fee: string, repayment_fee: string}
 * @phpstan-type ChargedRate array{unit: 'percent'|'points'|'flat', value: string, listing_fee: string|null, application_fee: string|null}
 * @phpstan-type Charged array{unit: 'percent'|'points'|'flat', value: string, listing_fee: string|null, application_fee: string|null, amount: string, charged_on: string|null}
 * @phpstan-type RaisedAt array{rate: ChargedRate|null, no_fee: 'switched_off'|'before_fees'|null, partner_rate: string|null, count: int, raised: string, fee: string, rozine: string, partner: string}
 * @phpstan-type FeeCharge array{id: string, at: string, stream: key-of<RevenueStreams>, payer: string|null, business: string|null, charged_on: string|null, rate: ChargedRate|null, partner_rate: string|null, fee: string, rozine: string, partner: string}
 * @phpstan-type RevenueStreams array{platform_fee: string, spread: string, deposit_fees: string, earnings_fee: string, resale_fee: string, withdrawal_fee: string, repayment_fee: string}
 */
final readonly class BrowseLedger
{
    private const string ZONE = 'Africa/Kigali';

    /** Each revenue stream's platform account: every one Rozine earns on, so a total leaves none out. */
    private const array REVENUE_ACCOUNTS = ['platform_fee' => 'platform_fee_revenue', 'spread' => 'spread_revenue', 'deposit_fees' => 'deposit_fee_revenue',
        'earnings_fee' => 'earnings_fee_revenue', 'resale_fee' => 'secondary_fee_revenue', 'withdrawal_fee' => 'withdrawal_fee_revenue',
        'repayment_fee' => 'repayment_fee_revenue'];

    /** The Audit Partners' shares of the platform fee and of the spread, pooled in one account. */
    private const string PARTNER_PAYABLE = 'audit_partner_fee_payable';

    /** The spread a servicing spread's policy version records: its points, and the Audit Partner's share of it (FEE-R01, FEE-R02). */
    private const array SPREADS = ['brs-4.1-fee-r01-r02' => ['points' => 2, 'audit_partner_bps' => 2500]];

    /** The most months Finance's trend shows. */
    private const int MONTHS = 12;

    /** The most Businesses Finance lists. */
    private const int BUSINESSES = 50;

    /** The charges on one page of Finance's list. */
    private const int CHARGES = 50;

    public function __construct(private LedgerJournal $journal, private AuthorizeStaffPermission $staff, private OperationRecords $operations,
        private LedgerCorrections $corrections) {}

    /** @return array{entries: list<Entry>, total: int, next_before: string|null, newer_before: string|null, entry: OpenedEntry|null} */
    public function handle(int $actorId, ?string $search, int $limit, ?string $entryId, ?string $before = null): array
    {
        $this->staff->check($actorId, 'ledger.view');
        $entry = $entryId === null ? null : $this->journal->entry($entryId);
        if ($entryId !== null && $entry === null) {
            throw new CommandRejection('LEDGER_ENTRY_NOT_FOUND', 404);
        }

        return [...$this->journal->entries($search, $limit, $before),
            'entry' => $entry === null ? null : [...$entry, 'origin' => $this->origin($entry['operation_id']),
                'correction' => $this->corrections->links($entry['id']), 'correctable' => $this->corrections->correctable($entry['id'])]];
    }

    /**
     * The fee revenue the ledger holds, for the Finance section: Rozine's share of platform fees and
     * of the spread on older papers, the Audit Partners' share of each still payable, the deposit
     * fees, the fee on investors' earnings taken from servicing payouts, the sellers' resale fees and
     * the withdrawal and repayment fees, each in whole RWF. Given Kigali dates, only what was posted
     * from the first day through the last counts.
     *
     * Each stream says what it was charged at: the terms every transaction recorded when it happened,
     * with what was collected under each and the amounts it was charged on: the raises for the platform
     * fee, that fee for the Audit Partner's share of it, and the whole spread for their share of that.
     * A later policy change never touches them (Erastus, 26 Dec 2026).
     *
     * `unrated` is what came in with a recorded amount but no recorded rate, such as a repayment fee
     * from before its rate was kept: the amount is still known, and no rate is worked out for it.
     *
     * `raises` lists every raise booked in the window by the fee it paid, the ones that paid none too.
     *
     * @param  string|null  $from  the first Kigali date `Y-m-d`, or null for the ledger's start
     * @param  string|null  $to  the last Kigali date `Y-m-d`, or null for now
     * @return array{amounts: LedgerStreams, charged: array<string, list<Charged>>, unrated: array<string, array{amount: string, charged_on: string}>, raises: list<RaisedAt>}
     */
    public function revenue(int $actorId, ?string $from = null, ?string $to = null): array
    {
        $this->staff->check($actorId, 'ledger.view');
        [$start, $end] = self::window($from, $to);
        $streams = array_flip(self::REVENUE_ACCOUNTS);
        $amounts = ['platform_fee' => '0', 'audit_partner_share' => '0', 'spread' => '0', 'audit_partner_spread_share' => '0', 'deposit_fees' => '0',
            'earnings_fee' => '0', 'resale_fee' => '0', 'withdrawal_fee' => '0', 'repayment_fee' => '0'];
        $charged = [];
        $unrated = [];
        $raises = $this->journal->raises($start, $end);
        $lines = $this->journal->creditsByTerms([...array_values(self::REVENUE_ACCOUNTS), self::PARTNER_PAYABLE], $start, $end);
        foreach ($lines as $line) {
            $stream = $streams[$line['account']] ?? ($line['entry_kind'] === 'servicing_spread' ? 'audit_partner_spread_share' : 'audit_partner_share');
            $amounts[$stream] = (string) BigInteger::of($amounts[$stream])->plus($line['amount']);
            $chargedOn = match ($stream) {
                'audit_partner_share' => $line['terms'] === null ? null : self::platformFees($raises, $line['terms']),
                'audit_partner_spread_share' => (string) BigInteger::sum('0', ...array_column(array_filter($lines,
                    fn (array $part): bool => $part['entry_kind'] === $line['entry_kind'] && $part['terms'] === $line['terms']), 'amount')),
                default => $line['charged_on'],
            };
            $rate = $line['terms'] === null ? null : self::charge($stream, $line['terms']);
            if ($rate !== null) {
                // Two terms can carry one rate, as the BRS's 2% and a founders' 2% with another Audit Partner share do.
                $key = json_encode($rate, JSON_THROW_ON_ERROR);
                $charged[$stream][$key] = [...$rate, 'amount' => (string) BigInteger::of($charged[$stream][$key]['amount'] ?? '0')->plus($line['amount']),
                    'charged_on' => $chargedOn === null ? null : (string) BigInteger::of($charged[$stream][$key]['charged_on'] ?? '0')->plus($chargedOn)];
            } elseif ($chargedOn !== null) {
                $unrated[$stream] = ['amount' => (string) BigInteger::of($unrated[$stream]['amount'] ?? '0')->plus($line['amount']),
                    'charged_on' => (string) BigInteger::of($unrated[$stream]['charged_on'] ?? '0')->plus($chargedOn)];
            }
        }

        return ['amounts' => $amounts, 'charged' => array_map(array_values(...), $charged), 'unrated' => $unrated, 'raises' => self::raised($raises)];
    }

    /**
     * The platform fees the raises under these terms paid, without the listing and application fees, which no Audit Partner shares.
     *
     * @param  list<PaidRaises>  $raises
     */
    private static function platformFees(array $raises, string $terms): string
    {
        $total = BigInteger::zero();
        foreach ($raises as $raise) {
            if ($raise['terms'] === $terms) {
                $fee = PlatformFee::of($raise['amount'], $terms);
                $total = $total->plus($fee->fee->minus($fee->listingFee)->minus($fee->applicationFee)->multipliedBy($raise['count']));
            }
        }

        return (string) $total;
    }

    /**
     * The raises added up by the fee they paid, those that paid none last.
     *
     * @param  list<PaidRaises>  $raises
     * @return list<RaisedAt>
     */
    private static function raised(array $raises): array
    {
        $rows = [];
        foreach ($raises as $raise) {
            $noFee = match ($raise['terms']) {
                null => 'before_fees', PlatformFee::WAIVED_VERSION => 'switched_off', default => null
            };
            $free = $raise['terms'] === null || $noFee !== null;
            $rate = $free ? null : self::charge('platform_fee', $raise['terms']);
            $partnerRate = $free ? null : self::percent(PlatformFee::rates($raise['terms'])[1]);
            $key = json_encode([$noFee, $rate, $partnerRate], JSON_THROW_ON_ERROR);
            $row = $rows[$key] ?? ['rate' => $rate, 'no_fee' => $noFee, 'partner_rate' => $partnerRate, 'count' => 0, 'raised' => '0', 'fee' => '0', 'rozine' => '0', 'partner' => '0'];
            $rows[$key] = [...$row, 'count' => $row['count'] + $raise['count'],
                'raised' => (string) BigInteger::of($raise['amount'])->multipliedBy($raise['count'])->plus($row['raised']),
                'fee' => (string) BigInteger::of($row['fee'])->plus($raise['fee']),
                'rozine' => (string) BigInteger::of($row['rozine'])->plus($raise['fee'])->minus($raise['partner']),
                'partner' => (string) BigInteger::of($row['partner'])->plus($raise['partner'])];
        }

        return [...array_values(array_filter($rows, fn (array $row): bool => $row['no_fee'] === null)),
            ...array_values(array_filter($rows, fn (array $row): bool => $row['no_fee'] !== null))];
    }

    /**
     * The rate a transaction's own recorded terms charged on a stream. The listing and application fees Rozine takes with the platform fee are
     * named beside it when the terms carry them. A spread version this page does not know gives null: its money still counts, with no rate.
     *
     * @return ChargedRate|null
     */
    private static function charge(string $stream, string $terms): ?array
    {
        $percent = fn (int $basisPoints): array => ['unit' => 'percent', 'value' => self::percent($basisPoints), 'listing_fee' => null, 'application_fee' => null];
        if ($stream === 'platform_fee') {
            [$listing, $application] = PlatformFee::businessFees($terms);

            return ['unit' => 'percent', 'value' => self::percent(PlatformFee::rates($terms)[0]), 'listing_fee' => $listing === 0 ? null : self::percent($listing),
                'application_fee' => $application === 0 ? null : (string) $application];
        }

        return match ($stream) {
            'audit_partner_share' => $percent(PlatformFee::rates($terms)[1]),
            'spread' => isset(self::SPREADS[$terms]) ? ['unit' => 'points', 'value' => (string) self::SPREADS[$terms]['points'], 'listing_fee' => null, 'application_fee' => null] : null,
            'audit_partner_spread_share' => isset(self::SPREADS[$terms]) ? $percent(self::SPREADS[$terms]['audit_partner_bps']) : null,
            'earnings_fee', 'repayment_fee' => $percent((int) $terms),
            'resale_fee' => $percent(SecondaryTerms::sellerFeeBps($terms)),
            // The withdrawal fee: a deposit fee, the only other stream, records no terms.
            default => ['unit' => 'flat', 'value' => $terms, 'listing_fee' => null, 'application_fee' => null],
        };
    }

    private static function percent(int $basisPoints): string
    {
        return rtrim(rtrim(number_format($basisPoints / 100, 2, '.', ''), '0'), '.').'%';
    }

    /**
     * What Rozine earned in each Kigali month of the same window, oldest first: every month from the
     * first with a posting to the window's end, a quiet one at zero, and the latest twelve at most.
     *
     * @return list<array{month: string, streams: RevenueStreams}>
     */
    public function revenueByMonth(int $actorId, ?string $from = null, ?string $to = null): array
    {
        $this->staff->check($actorId, 'ledger.view');
        [$start, $end] = self::window($from, $to);
        $posted = array_column($this->journal->creditsByMonth(array_values(self::REVENUE_ACCOUNTS), self::ZONE, self::MONTHS, $start, $end), 'amounts', 'month');
        if ($posted === []) {
            return [];
        }
        $today = CarbonImmutable::now(self::ZONE);
        $last = $to === null ? $today : CarbonImmutable::parse($to, self::ZONE)->min($today);
        $months = [];
        for ($month = $last->startOfMonth(); count($months) < self::MONTHS && $month->format('Y-m') >= array_key_first($posted); $month = $month->subMonth()) {
            $months[] = ['month' => $month->format('Y-m'), 'streams' => self::streams($posted[$month->format('Y-m')] ?? [])];
        }

        return array_reverse($months);
    }

    /**
     * What Rozine earned from each Business in the same window, the highest first, at most fifty.
     * What no Business paid (an Investor's own deposit or withdrawal fee) comes with a null id and name.
     *
     * @return list<array{business_id: string|null, name: string|null, streams: RevenueStreams}>
     */
    public function revenueByBusiness(int $actorId, ?string $from = null, ?string $to = null): array
    {
        $this->staff->check($actorId, 'ledger.view');
        [$start, $end] = self::window($from, $to);

        return array_map(fn (array $row): array => ['business_id' => $row['business_id'], 'name' => $row['name'], 'streams' => self::streams($row['amounts'])],
            $this->journal->creditsByBusiness(array_values(self::REVENUE_ACCOUNTS), self::BUSINESSES, $start, $end));
    }

    /**
     * Every charge behind those figures in the same window, newest first, fifty to a page: who paid
     * which fee on what amount, at the rate the transaction recorded, and how it was split between
     * Rozine and the Audit Partner. `total` counts them all; `$after` pages back from `next`.
     *
     * @return array{charges: list<FeeCharge>, total: int, next: string|null}
     */
    public function charges(int $actorId, ?string $from = null, ?string $to = null, ?string $after = null): array
    {
        $this->staff->check($actorId, 'ledger.view');
        [$start, $end] = self::window($from, $to);
        $page = $this->journal->charges([...array_values(self::REVENUE_ACCOUNTS), self::PARTNER_PAYABLE], self::CHARGES, $start, $end, $after);

        return [...$page, 'charges' => array_map(function (array $charge): array {
            $partner = $charge['amounts'][self::PARTNER_PAYABLE];
            // An entry earns on one stream; only a platform fee could go to the Audit Partner whole.
            $earned = fn (string $key): bool => $charge['amounts'][self::REVENUE_ACCOUNTS[$key]] !== '0';
            $stream = array_find(array_keys(self::REVENUE_ACCOUNTS), $earned) ?? 'platform_fee';
            $rozine = $charge['amounts'][self::REVENUE_ACCOUNTS[$stream]];
            $share = match ($stream) {
                'platform_fee' => 'audit_partner_share', 'spread' => 'audit_partner_spread_share', default => null
            };

            return ['id' => $charge['id'], 'at' => $charge['at'], 'stream' => $stream, 'payer' => $charge['payer'], 'business' => $charge['business'],
                'charged_on' => $charge['charged_on'], 'rate' => $charge['terms'] === null ? null : self::charge($stream, $charge['terms']),
                'partner_rate' => $share === null || $charge['terms'] === null ? null : self::charge($share, $charge['terms'])['value'] ?? null,
                'fee' => (string) BigInteger::of($rozine)->plus($partner), 'rozine' => $rozine, 'partner' => $partner];
        }, $page['charges'])];
    }

    /**
     * The UTC instants a window of Kigali dates starts at and ends before.
     *
     * @return array{string|null, string|null}
     */
    private static function window(?string $from, ?string $to): array
    {
        $day = fn (string $date): CarbonImmutable => CarbonImmutable::parse($date, self::ZONE)->startOfDay();

        return [$from === null ? null : $day($from)->utc()->toIso8601String(), $to === null ? null : $day($to)->addDay()->utc()->toIso8601String()];
    }

    /**
     * @param  array<string, string>  $amounts  by platform account
     * @return RevenueStreams
     */
    private static function streams(array $amounts): array
    {
        $of = fn (string $stream): string => $amounts[self::REVENUE_ACCOUNTS[$stream]] ?? '0';

        return ['platform_fee' => $of('platform_fee'), 'spread' => $of('spread'), 'deposit_fees' => $of('deposit_fees'), 'earnings_fee' => $of('earnings_fee'),
            'resale_fee' => $of('resale_fee'), 'withdrawal_fee' => $of('withdrawal_fee'), 'repayment_fee' => $of('repayment_fee')];
    }

    /**
     * The newest postings, for the Operations Center's activity feed.
     *
     * @return list<Entry>
     */
    public function latest(int $actorId, int $limit): array
    {
        $this->staff->check($actorId, 'ledger.view');

        return $this->journal->latest($limit);
    }

    /**
     * Who started the entry's money flow and when, by reference and never by name; null when the
     * entry carries no operation or none is recorded for it.
     *
     * @return Origin|null
     */
    private function origin(?string $operationId): ?array
    {
        $attribution = $operationId === null ? null : $this->operations->attribution($operationId);
        if ($attribution === null) {
            return null;
        }
        $actor = $attribution['actor_key'];

        return ['actor' => match (true) {
            str_starts_with($actor, 'party:') => 'PARTY-'.mb_strtoupper(mb_substr($actor, -8)),
            str_starts_with($actor, 'staff:') => 'STAFF-'.mb_substr($actor, 6),
            default => mb_strtoupper($actor),
        }, 'at' => $attribution['recorded_at']];
    }
}
