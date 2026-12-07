<?php

declare(strict_types=1);

namespace App\Infrastructure\Wallet;

use App\Application\Auditor\Contracts\NoteAuditPartner;
use App\Application\Business\Contracts\CampaignTitles;
use App\Application\Business\Contracts\ServicingPayouts;
use App\Application\Environment\UatMoneySimulation;
use App\Application\Identity\Contracts\PartyNotices;
use App\Application\Operations\Contracts\CanonicalJson;
use App\Application\Primary\Contracts\RetainedNoteSchedules;
use App\Application\Primary\RetainedHoldingSchedule;
use App\Application\Primary\RetainedNoteSchedule;
use App\Application\Secondary\Contracts\NoteUnitHolders;
use App\Application\Wallet\Contracts\WalletPostings;
use App\Domain\Identity\PartyNoticeKind;
use App\Models\BusinessRepayment;
use App\Models\LedgerEntry;
use App\Models\LedgerLine;
use Brick\Math\BigInteger;
use Brick\Math\RoundingMode;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use LogicException;
use RuntimeException;

/**
 * Investor payouts on UAT while its money simulation is on (Erastus, 14 Nov 2026), until the
 * servicing domain (S4-C) replaces it. A repayment pays whole instalments: each Holding's own
 * scheduled principal and return for them, shared over the lots its units are held in when it is
 * paid on (SEC-R07: a sold unit pays its buyer), each lot by its units with the largest remainder
 * going first, ties to the earlier lot. The earnings fee is the rate the units' original Holding locked at checkout (INV-R04) on the
 * lot's return, half up (FEE-R01); principal is never charged. Each lot is one `servicing_payouts` row
 * and one `servicing_payout` entry: repayment clearing pays the gross, the holder's available balance
 * gets the net and `earnings_fee_revenue` the fee. Wallets lock in Party id order.
 *
 * A BRS v4.1 note's holders are issued at the investor rate, so the Business repays more than they
 * are owed: Rozine's 2-point spread (FEE-R01). Once every holder has been paid for the instalments,
 * the spread leaves repayment clearing in one `servicing_spread` entry: 25% to the Audit Partner who
 * verified the note, 75% to Rozine (FEE-R02). Each instalment's Audit Partner part is rounded down,
 * and the final instalment's carries the remainder, so the note's parts total exactly 25% (OD-12).
 */
final readonly class SimulatedServicingPayouts implements ServicingPayouts
{
    public const string POLICY_VERSION = 'uat-simulation-v1';

    public const string SPREAD_VERSION = 'brs-4.1-fee-r01-r02';

    /** The Audit Partner's share of the spread, in basis points (FEE-R02). */
    public const int AUDIT_PARTNER_SPREAD_BPS = 2500;

    public function __construct(private RetainedNoteSchedules $schedules, private NoteUnitHolders $holders, private WalletPostings $wallets,
        private CanonicalJson $json, private UatMoneySimulation $simulation, private PartyNotices $notices, private CampaignTitles $titles,
        private NoteAuditPartner $auditPartners) {}

    public function payOut(string $repaymentId): int
    {
        $this->assertSimulating();

        return DB::transaction(function () use ($repaymentId): int {
            $repayment = BusinessRepayment::query()->find($repaymentId);
            if ($repayment === null) {
                return 0;
            }
            $campaignId = self::campaignId($repayment->note_id) ?? throw new RuntimeException('SERVICING_NOTE_NOT_ISSUED');
            self::lockNote($campaignId);
            if (DB::table('servicing_payouts')->where('repayment_id', $repayment->id)->exists()) {
                return 0;
            }
            $schedule = $this->schedules->find($campaignId) ?? throw new RuntimeException('SERVICING_NOTE_NOT_ISSUED');
            /** @var list<int> $indexes */
            $indexes = $repayment->payload['instalment_indexes'];
            $lots = $this->holders->lots($campaignId);
            // Each lot is paid from the Holding its units were issued in: that Holding's own scheduled
            // rows for the instalments paid, shared over its lots by units (QA #645). A Holding never
            // sold keeps exactly its schedule; the note's instalment is the sum of its Holdings' rows.
            $groups = [];
            $issuedIn = [];
            foreach ($lots as $position => $lot) {
                $issuedIn[$position] = $this->holding($schedule->holdings, (int) $lot['ordinals'][0]['first']);
                $groups[$issuedIn[$position]][] = $position;
            }
            $principals = [];
            $returns = [];
            foreach ($groups as $offset => $positions) {
                $holding = $schedule->holdings[$offset];
                $principal = BigInteger::zero();
                $return = BigInteger::zero();
                foreach ($holding->instalments as $instalment) {
                    if (in_array($instalment->index, $indexes, true)) {
                        $principal = $principal->plus($instalment->principal);
                        $return = $return->plus($instalment->contractualReturn);
                    }
                }
                $units = array_map(fn (int $position): BigInteger => BigInteger::of($lots[$position]['units']), $positions);
                foreach (self::share($principal, $units) as $at => $share) {
                    $principals[$positions[$at]] = $share;
                }
                foreach (self::share($return, $units) as $at => $share) {
                    $returns[$positions[$at]] = $share;
                }
            }

            $locked = [];
            $parties = array_values(array_unique(array_map(fn (array $lot): string => $lot['party_id'], $lots)));
            sort($parties);
            foreach ($parties as $party) {
                $locked[$party] = $this->wallets->lockForParty($party);
            }
            $paid = 0;
            $received = [];
            foreach ($lots as $position => $lot) {
                $rate = self::rate($schedule->holdings[$issuedIn[$position]]);
                $fee = $returns[$position]->multipliedBy($rate)->dividedBy(10000, RoundingMode::HalfUp);
                // A lot whose share comes to nothing is refused by `servicing_payout_net`, so the sweep retries it loudly.
                $net = $principals[$position]->plus($returns[$position])->minus($fee);
                $this->post($repayment, $lot, $locked[$lot['party_id']]->walletId, $indexes, $principals[$position], $returns[$position], $fee, $net, $rate);
                $paid++;
                $sum = $received[$lot['party_id']] ?? ['gross' => BigInteger::zero(), 'fee' => BigInteger::zero(), 'net' => BigInteger::zero()];
                $received[$lot['party_id']] = ['gross' => $sum['gross']->plus($principals[$position])->plus($returns[$position]),
                    'fee' => $sum['fee']->plus($fee), 'net' => $sum['net']->plus($net)];
            }
            // Each holder hears once per repayment what reached its wallet (QA #645).
            $title = $received === [] ? '' : $this->titles->title($campaignId);
            foreach ($received as $party => $sum) {
                $this->notices->record($party, PartyNoticeKind::PayoutReceived, ['amount' => (string) $sum['net'], 'currency' => 'RWF',
                    'gross' => (string) $sum['gross'], 'fee' => (string) $sum['fee'], 'title' => $title, 'instalments' => implode(', ', $indexes)],
                    'servicing-payout:'.$repayment->id.':'.$party);
            }
            $this->postSpread($repayment, $schedule, $indexes);
            DB::statement('SET CONSTRAINTS ledger_entries_balanced, ledger_lines_entry_balanced, ledger_entries_servicing_payout_bound, ledger_lines_entry_servicing_payout_bound, servicing_payouts_posted IMMEDIATE');
            DB::statement('SET CONSTRAINTS ledger_entries_balanced, ledger_lines_entry_balanced, ledger_entries_servicing_payout_bound, ledger_lines_entry_servicing_payout_bound, servicing_payouts_posted DEFERRED');

            return $paid;
        });
    }

    /**
     * Shares an amount over the lots by units: each gets its floor, then the largest remainders one
     * RWF each, ties to the earlier lot.
     *
     * @param  list<BigInteger>  $units
     * @return list<BigInteger>
     */
    private static function share(BigInteger $amount, array $units): array
    {
        $total = array_reduce($units, fn (BigInteger $sum, BigInteger $lot): BigInteger => $sum->plus($lot), BigInteger::zero());
        $shares = [];
        $remainders = [];
        $left = $amount;
        foreach ($units as $position => $lot) {
            [$share, $remainder] = $amount->multipliedBy($lot)->quotientAndRemainder($total);
            $shares[$position] = $share;
            $remainders[$position] = $remainder;
            $left = $left->minus($share);
        }
        $order = array_keys($remainders);
        usort($order, fn (int $left, int $right): int => $remainders[$right]->compareTo($remainders[$left]) ?: $left <=> $right);
        foreach (array_slice($order, 0, $left->toInt()) as $position) {
            $shares[$position] = $shares[$position]->plus(1);
        }

        return array_values($shares);
    }

    /**
     * The position of the Holding a unit ordinal was issued in.
     *
     * @param  list<RetainedHoldingSchedule>  $holdings
     */
    private function holding(array $holdings, int $ordinal): int
    {
        foreach ($holdings as $offset => $holding) {
            foreach ($holding->ordinals as $range) {
                if ($ordinal >= $range['first'] && $ordinal <= $range['last']) {
                    return $offset;
                }
            }
        }

        throw new RuntimeException('SERVICING_LOT_HOLDING_UNKNOWN');
    }

    /** The earnings fee rate the Holding these units were issued in locked at checkout. */
    private static function rate(RetainedHoldingSchedule $holding): int
    {
        /** @var array{earnings_fee?: array{rate_bps?: int}} $terms */
        $terms = $holding->terms;

        return (int) ($terms['earnings_fee']['rate_bps'] ?? 0);
    }

    /**
     * @param  array{lot_type: string, lot_id: string, party_id: string, units: string}  $lot
     * @param  list<int>  $indexes
     */
    private function post(BusinessRepayment $repayment, array $lot, string $walletId, array $indexes, BigInteger $principal, BigInteger $return,
        BigInteger $fee, BigInteger $net, int $rate): void
    {
        $recordedAt = now('UTC')->toImmutable()->startOfSecond();
        $payoutId = strtolower((string) Str::ulid());
        DB::table('servicing_payouts')->insert(['id' => $payoutId, 'repayment_id' => $repayment->id, 'note_id' => $repayment->note_id,
            'lot_type' => $lot['lot_type'], 'lot_id' => $lot['lot_id'], 'party_id' => $lot['party_id'], 'wallet_id' => $walletId, 'units' => $lot['units'],
            'instalment_indexes' => json_encode($indexes, JSON_THROW_ON_ERROR), 'principal' => (string) $principal, 'contractual_return' => (string) $return,
            'fee' => (string) $fee, 'net' => (string) $net, 'rate_bps' => $rate, 'policy_version' => self::POLICY_VERSION, 'created_at' => $recordedAt]);
        $lines = [['repayment_clearing', 'debit', $principal->plus($return)], ['investor_available', 'credit', $net]];
        if ($fee->isPositive()) {
            $lines[] = ['earnings_fee_revenue', 'credit', $fee];
        }
        $entry = new LedgerEntry;
        $entry->id = strtolower((string) Str::ulid());
        $payload = ['entry_id' => $entry->id, 'wallet_id' => $walletId, 'kind' => 'servicing_payout', 'source_type' => 'servicing_payout',
            'source_id' => $payoutId, 'origin_operation_id' => $repayment->operation_id, 'cause_type' => 'business_repayment', 'cause_id' => $repayment->id,
            'lines' => array_map(fn (array $line): array => ['account' => $line[0], 'direction' => $line[1], 'amount' => (string) $line[2]], $lines),
            'recorded_at' => $recordedAt->toIso8601String()];
        $entry->forceFill(['wallet_id' => $walletId, 'kind' => 'servicing_payout', 'source_type' => 'servicing_payout', 'source_id' => $payoutId,
            'origin_operation_id' => $repayment->operation_id, 'cause_type' => 'business_repayment', 'cause_id' => $repayment->id, 'currency' => 'RWF',
            'payload' => $payload, 'sha256' => hash('sha256', $this->json->encode($payload)), 'created_at' => $recordedAt])->save();
        foreach ($lines as [$account, $direction, $amount]) {
            (new LedgerLine)->forceFill(['entry_id' => $entry->id, 'account_id' => $this->account($account, $walletId),
                'direction' => $direction, 'amount' => (string) $amount, 'created_at' => $recordedAt])->save();
        }
    }

    /**
     * Moves the spread on the instalments a repayment paid out of repayment clearing, once its holders
     * have been paid: the Audit Partner's 25% to its payable, the rest to Rozine's spread revenue.
     *
     * @param  list<int>  $indexes
     */
    private function postSpread(BusinessRepayment $repayment, RetainedNoteSchedule $schedule, array $indexes): void
    {
        $spread = BigInteger::zero();
        $auditPartner = BigInteger::zero();
        foreach ($schedule->instalments as $instalment) {
            if (in_array($instalment->index, $indexes, true)) {
                $spread = $spread->plus($instalment->spread);
                $auditPartner = $auditPartner->plus(self::auditPartnerSpread($schedule, $instalment->index));
            }
        }
        if ($spread->isZero()) {
            return;
        }
        $partner = $this->auditPartners->forCampaign($schedule->campaignId);
        $recordedAt = now('UTC')->toImmutable()->startOfSecond();
        $postingId = strtolower((string) Str::ulid());
        $rozine = $spread->minus($auditPartner);
        DB::table('servicing_spreads')->insert(['id' => $postingId, 'repayment_id' => $repayment->id, 'note_id' => $repayment->note_id,
            'wallet_id' => $repayment->wallet_id, 'audit_report_id' => $partner['report_id'] ?? null, 'auditor_party_id' => $partner['party_id'] ?? null,
            'instalment_indexes' => json_encode($indexes, JSON_THROW_ON_ERROR), 'spread' => (string) $spread,
            'audit_partner_share' => (string) $auditPartner, 'rozine_share' => (string) $rozine, 'policy_version' => self::SPREAD_VERSION,
            'created_at' => $recordedAt]);
        $lines = array_values(array_filter([['repayment_clearing', 'debit', $spread], ['audit_partner_fee_payable', 'credit', $auditPartner],
            ['spread_revenue', 'credit', $rozine]], fn (array $line): bool => $line[2]->isPositive()));
        $entry = new LedgerEntry;
        $entry->id = strtolower((string) Str::ulid());
        $payload = ['entry_id' => $entry->id, 'wallet_id' => $repayment->wallet_id, 'kind' => 'servicing_spread', 'source_type' => 'servicing_spread',
            'source_id' => $postingId, 'origin_operation_id' => $repayment->operation_id, 'cause_type' => 'business_repayment', 'cause_id' => $repayment->id,
            'lines' => array_map(fn (array $line): array => ['account' => $line[0], 'direction' => $line[1], 'amount' => (string) $line[2]], $lines),
            'audit_partner' => $partner, 'recorded_at' => $recordedAt->toIso8601String()];
        $entry->forceFill(['wallet_id' => $repayment->wallet_id, 'kind' => 'servicing_spread', 'source_type' => 'servicing_spread', 'source_id' => $postingId,
            'origin_operation_id' => $repayment->operation_id, 'cause_type' => 'business_repayment', 'cause_id' => $repayment->id, 'currency' => 'RWF',
            'payload' => $payload, 'sha256' => hash('sha256', $this->json->encode($payload)), 'created_at' => $recordedAt])->save();
        foreach ($lines as [$account, $direction, $amount]) {
            (new LedgerLine)->forceFill(['entry_id' => $entry->id, 'account_id' => $this->account($account, $repayment->wallet_id),
                'direction' => $direction, 'amount' => (string) $amount, 'created_at' => $recordedAt])->save();
        }
        DB::statement('SET CONSTRAINTS ledger_entries_servicing_spread_bound, ledger_lines_entry_servicing_spread_bound, servicing_spreads_posted IMMEDIATE');
        DB::statement('SET CONSTRAINTS ledger_entries_servicing_spread_bound, ledger_lines_entry_servicing_spread_bound, servicing_spreads_posted DEFERRED');
    }

    /**
     * The Audit Partner's part of one instalment's spread: 25%, rounded down, with the final instalment
     * carrying whatever makes the note's parts exactly 25% of its spread.
     */
    public static function auditPartnerSpread(RetainedNoteSchedule $schedule, int $index): BigInteger
    {
        $share = fn (string $amount): BigInteger => BigInteger::of($amount)->multipliedBy(self::AUDIT_PARTNER_SPREAD_BPS)->dividedBy(10000, RoundingMode::Down);
        if ($index !== count($schedule->instalments)) {
            return $share($schedule->instalments[$index - 1]->spread);
        }
        $earlier = BigInteger::zero();
        foreach (array_slice($schedule->instalments, 0, -1) as $instalment) {
            $earlier = $earlier->plus($share($instalment->spread));
        }

        return $share($schedule->spread)->minus($earlier);
    }

    private function account(string $kind, string $walletId): string
    {
        if ($kind !== 'investor_available') {
            DB::insert("INSERT INTO ledger_accounts (id, wallet_id, kind, currency, created_at) VALUES (?, NULL, ?, 'RWF', now())
                ON CONFLICT (kind) WHERE wallet_id IS NULL DO NOTHING", [strtolower((string) Str::ulid()), $kind]);

            return (string) DB::table('ledger_accounts')->whereNull('wallet_id')->where('kind', $kind)->value('id');
        }
        DB::insert("INSERT INTO ledger_accounts (id, wallet_id, kind, currency, created_at) VALUES (?, ?, ?, 'RWF', now())
            ON CONFLICT (wallet_id, kind) WHERE wallet_id IS NOT NULL DO NOTHING", [strtolower((string) Str::ulid()), $walletId, $kind]);

        return (string) DB::table('ledger_accounts')->where('wallet_id', $walletId)->where('kind', $kind)->value('id');
    }

    private function assertSimulating(): void
    {
        if (! $this->simulation->active()) {
            throw new LogicException('UAT_SIMULATION_ONLY: simulated payouts run only on UAT with their money simulation on.');
        }
    }

    /**
     * The stored campaign ID for a note ID. Campaign IDs are kept in upper case, while servicing
     * records (and the pay request) carry the lower-case form the repayment schema requires.
     */
    private static function campaignId(string $noteId): ?string
    {
        $campaignId = DB::table('business_campaigns')->whereRaw('lower(id) = ?', [strtolower($noteId)])->value('id');

        return $campaignId === null ? null : (string) $campaignId;
    }

    /**
     * Takes the note lock resale settlement takes (`EloquentSecondaryMarket::lockNote`), in the same
     * order, so units cannot change hands between reading a note's holders and paying them.
     */
    private static function lockNote(string $campaignId): void
    {
        DB::select('SELECT pg_advisory_xact_lock_shared(hashtextextended(?, 0))', ['secondary-market']);
        DB::select('SELECT pg_advisory_xact_lock(hashtextextended(?, 0))', ['secondary-note:'.$campaignId]);
    }
}
