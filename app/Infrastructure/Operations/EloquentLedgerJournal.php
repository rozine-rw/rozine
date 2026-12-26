<?php

declare(strict_types=1);

namespace App\Infrastructure\Operations;

use App\Application\Operations\Contracts\LedgerJournal;
use Carbon\CarbonImmutable;
use Illuminate\Database\Query\Builder;
use Illuminate\Database\Query\JoinClause;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use stdClass;

/**
 * Reads `ledger_entries` with their `ledger_lines` and `ledger_accounts`. A wallet account's owner
 * is the Investor wallet's Party (named by its first account) or the Business wallet's profile. The
 * reference comes from the entry's source record: the deposit intent's or withdrawal's provider
 * reference (sealed at rest, so it is opened here and searched only by its exact SHA-256), or the
 * Business behind a primary reservation, commitment, repayment, disbursement closing, servicing
 * payout or resale reservation. A disbursement closing is also found by its payout's bank reference,
 * masked bank destination or its disbursement's `DSB-` reference, and any entry by an amount one of
 * its lines moved. A receipt's reference finds the entries of the money it was given for.
 *
 * @phpstan-import-type Entry from LedgerJournal
 * @phpstan-import-type Line from LedgerJournal
 * @phpstan-import-type Charge from LedgerJournal
 */
final readonly class EloquentLedgerJournal implements LedgerJournal
{
    /** The SQL reading one column (`%1$s`) of the entry's payment record, whose provider reference is sealed at rest. */
    private const string SEALED = <<<'SQL'
        CASE ledger_entries.source_type
            WHEN 'wallet_deposit_intent' THEN (SELECT %1$s FROM wallet_deposit_intents WHERE id = ledger_entries.source_id)
            WHEN 'business_deposit_intent' THEN (SELECT %1$s FROM business_deposit_intents WHERE id = ledger_entries.source_id)
            WHEN 'wallet_withdrawal' THEN (SELECT %1$s FROM wallet_withdrawals WHERE id = ledger_entries.source_id)
            WHEN 'business_withdrawal' THEN (SELECT %1$s FROM business_withdrawals WHERE id = ledger_entries.source_id)
        END
        SQL;

    /** The SQL naming the Business a purchase, issue or repayment moved under. */
    private const string BUSINESS = <<<'SQL'
        CASE ledger_entries.source_type
            WHEN 'primary_reservation' THEN (SELECT business_profiles.profile->>'name' FROM primary_reservations
                JOIN business_campaigns ON business_campaigns.id = primary_reservations.business_campaign_id
                JOIN business_profiles ON business_profiles.id = business_campaigns.business_id WHERE primary_reservations.id = ledger_entries.source_id)
            WHEN 'primary_commitment' THEN (SELECT business_profiles.profile->>'name' FROM primary_commitments
                JOIN primary_reservations ON primary_reservations.id = primary_commitments.primary_reservation_id
                JOIN business_campaigns ON business_campaigns.id = primary_reservations.business_campaign_id
                JOIN business_profiles ON business_profiles.id = business_campaigns.business_id WHERE primary_commitments.id = ledger_entries.source_id)
            WHEN 'business_repayment' THEN (SELECT business_profiles.profile->>'name' FROM business_repayments
                JOIN business_profiles ON business_profiles.id = business_repayments.business_id WHERE business_repayments.id = ledger_entries.source_id)
            WHEN 'disbursement_closing' THEN (SELECT business_profiles.profile->>'name' FROM disbursement_closings
                JOIN disbursements ON disbursements.id = disbursement_closings.disbursement_id
                JOIN business_campaigns ON business_campaigns.id = disbursements.business_campaign_id
                JOIN business_profiles ON business_profiles.id = business_campaigns.business_id WHERE disbursement_closings.id = ledger_entries.source_id)
            WHEN 'servicing_payout' THEN (SELECT business_profiles.profile->>'name' FROM servicing_payouts
                JOIN business_repayments ON business_repayments.id = servicing_payouts.repayment_id
                JOIN business_profiles ON business_profiles.id = business_repayments.business_id WHERE servicing_payouts.id = ledger_entries.source_id)
            WHEN 'secondary_reservation' THEN (SELECT business_profiles.profile->>'name' FROM secondary_reservations
                JOIN secondary_listings ON secondary_listings.id = secondary_reservations.listing_id
                JOIN business_campaigns ON business_campaigns.id = secondary_listings.business_campaign_id
                JOIN business_profiles ON business_profiles.id = business_campaigns.business_id WHERE secondary_reservations.id = ledger_entries.source_id)
        END
        SQL;

    /**
     * The SQL reading one column (`%1$s`) of a disbursement closing's payout: its intent (the bank
     * reference, sealed at rest so searched by SHA-256) or the bank account it paid
     * (`business_funding_methods`, e.g. "Bank of Kigali" and "Account ····7890"), so staff can find
     * the outbound leg by either (QA #663).
     */
    private const string PAYOUT = <<<'SQL'
        CASE ledger_entries.source_type
            WHEN 'disbursement_closing' THEN (SELECT %1$s FROM disbursement_closings
                JOIN disbursement_intents ON disbursement_intents.disbursement_id = disbursement_closings.disbursement_id
                LEFT JOIN business_funding_methods ON business_funding_methods.id = disbursement_intents.destination_id
                WHERE disbursement_closings.id = ledger_entries.source_id)
        END
        SQL;

    /** The SQL summing an account's credits less its debits. */
    private const string BALANCE = "SUM(CASE WHEN ledger_lines.direction = 'credit' THEN ledger_lines.amount ELSE -ledger_lines.amount END)::text";

    /** The SQL reading the fee terms an entry's transaction recorded when it happened. */
    private const string TERMS = <<<'SQL'
        CASE ledger_entries.source_type
            WHEN 'disbursement_closing' THEN (SELECT disbursements.fee_version FROM disbursement_closings
                JOIN disbursements ON disbursements.id = disbursement_closings.disbursement_id WHERE disbursement_closings.id = ledger_entries.source_id)
            WHEN 'servicing_spread' THEN (SELECT policy_version FROM servicing_spreads WHERE id = ledger_entries.source_id)
            WHEN 'servicing_payout' THEN (SELECT rate_bps::text FROM servicing_payouts WHERE id = ledger_entries.source_id)
            WHEN 'secondary_reservation' THEN (SELECT secondary_listings.terms_version FROM secondary_reservations
                JOIN secondary_listings ON secondary_listings.id = secondary_reservations.listing_id WHERE secondary_reservations.id = ledger_entries.source_id)
            WHEN 'wallet_withdrawal' THEN (SELECT rozine_fee::text FROM wallet_withdrawals WHERE id = ledger_entries.source_id)
            WHEN 'business_withdrawal' THEN (SELECT rozine_fee::text FROM business_withdrawals WHERE id = ledger_entries.source_id)
            WHEN 'business_repayment' THEN (SELECT rozine_fee_bps::text FROM business_repayments WHERE id = ledger_entries.source_id)
        END
        SQL;

    /**
     * The SQL reading the amount an entry's fee was charged on: the raise, the investor's return, the
     * sale, the withdrawal or the instalments repaid. A spread is taken as instalments are repaid and
     * a deposit fee is the provider's, so neither records one.
     */
    private const string CHARGED_ON = <<<'SQL'
        CASE ledger_entries.source_type
            WHEN 'disbursement_closing' THEN (SELECT disbursements.amount FROM disbursement_closings
                JOIN disbursements ON disbursements.id = disbursement_closings.disbursement_id WHERE disbursement_closings.id = ledger_entries.source_id)
            WHEN 'servicing_payout' THEN (SELECT contractual_return FROM servicing_payouts WHERE id = ledger_entries.source_id)
            WHEN 'secondary_reservation' THEN (SELECT gross FROM secondary_transfers WHERE reservation_id = ledger_entries.source_id)
            WHEN 'wallet_withdrawal' THEN (SELECT amount FROM wallet_withdrawals WHERE id = ledger_entries.source_id)
            WHEN 'business_withdrawal' THEN (SELECT amount FROM business_withdrawals WHERE id = ledger_entries.source_id)
            WHEN 'business_repayment' THEN (SELECT amount - rozine_fee FROM business_repayments WHERE id = ledger_entries.source_id)
        END
        SQL;

    /**
     * The SQL finding the Business an entry's money came from: the one that owns the wallet it was
     * posted on, else the one behind an Investor's payout or resale. Null for an Investor's own
     * deposit or withdrawal.
     */
    private const string BUSINESS_ID = <<<'SQL'
        COALESCE((SELECT business_wallets.business_id FROM business_wallets WHERE business_wallets.id = ledger_entries.wallet_id),
            CASE ledger_entries.source_type
                WHEN 'servicing_payout' THEN (SELECT business_repayments.business_id FROM servicing_payouts
                    JOIN business_repayments ON business_repayments.id = servicing_payouts.repayment_id WHERE servicing_payouts.id = ledger_entries.source_id)
                WHEN 'secondary_reservation' THEN (SELECT business_campaigns.business_id FROM secondary_reservations
                    JOIN secondary_listings ON secondary_listings.id = secondary_reservations.listing_id
                    JOIN business_campaigns ON business_campaigns.id = secondary_listings.business_campaign_id WHERE secondary_reservations.id = ledger_entries.source_id)
            END)
        SQL;

    /** The SQL naming a wallet's owner. */
    private const string OWNER = <<<'SQL'
        COALESCE(
            (SELECT users.name FROM investor_wallets JOIN users ON users.party_id = investor_wallets.party_id
                WHERE investor_wallets.id = %1$s ORDER BY users.id LIMIT 1),
            (SELECT business_profiles.profile->>'name' FROM business_wallets
                JOIN business_profiles ON business_profiles.id = business_wallets.business_id WHERE business_wallets.id = %1$s))
        SQL;

    /**
     * The words staff read in the ledger's Type column (and the market's own word for a trade), by
     * the entry kinds they name, so a search for "Investor payout" or "resale" finds those entries.
     */
    private const array TYPE_WORDS = [
        'wallet deposit' => ['deposit_credit', 'business_deposit_credit'],
        'withdrawal' => ['withdrawal_hold', 'withdrawal_payout', 'withdrawal_return', 'business_withdrawal_hold', 'business_withdrawal_payout', 'business_withdrawal_return'],
        'investment' => ['primary_hold', 'primary_commit', 'primary_release', 'primary_refund'],
        'disbursement' => ['primary_issue', 'disbursement_payout'],
        'platform fee' => ['disbursement_platform_fee'],
        'repayment' => ['business_repayment_debit', 'servicing_spread'],
        'spread' => ['servicing_spread'],
        'investor payout' => ['servicing_payout'],
        'secondary trade' => ['secondary_hold', 'secondary_release', 'secondary_purchase', 'secondary_sale'],
        'resale' => ['secondary_hold', 'secondary_release', 'secondary_purchase', 'secondary_sale'],
        'sale proceeds' => ['secondary_sale', 'sale_proceeds_transfer'],
    ];

    public function entries(?string $search, int $limit, ?string $before = null): array
    {
        $matching = DB::table('ledger_entries')->when($search !== null, function (Builder $query) use ($search): void {
            $term = mb_strtolower(trim((string) $search));
            $like = '%'.addcslashes(mb_strtolower((string) $search), '%_\\').'%';
            $kinds = array_values(array_unique(array_merge([], ...array_values(array_filter(self::TYPE_WORDS,
                fn (string $words): bool => $term !== '' && str_contains($words, $term), ARRAY_FILTER_USE_KEY)))));
            $query->where(fn (Builder $match) => $match->whereIn('ledger_entries.kind', $kinds)->orWhereRaw('lower(ledger_entries.id) like ?', [$like])
                ->orWhereRaw('lower(ledger_entries.kind) like ?', [$like])
                ->orWhereRaw('lower(('.self::BUSINESS.')) like ?', [$like])
                ->orWhereRaw('lower(('.sprintf(self::PAYOUT, "business_funding_methods.label || ' ' || business_funding_methods.masked").')) like ?', [$like])
                ->orWhereRaw('('.sprintf(self::PAYOUT, 'disbursement_intents.provider_reference_sha256').') = ?', [hash('sha256', trim((string) $search))])
                ->orWhereRaw('('.sprintf(self::SEALED, 'provider_reference_sha256').') = ?', [hash('sha256', trim((string) $search))])
                ->orWhereRaw('lower(('.sprintf(self::OWNER, 'ledger_entries.wallet_id').')) like ?', [$like])
                // The disbursement's own reference as staff read it on Disbursements, e.g. "DSB-B5JG30PJ" (QA #663).
                ->orWhereRaw("('dsb-' || lower(right((".sprintf(self::PAYOUT, 'disbursement_closings.disbursement_id').'), 8))) = ?', [$term])
                // The reference on a person's own receipt, e.g. "RZX-6RA21D8YF0": the end of the id of the payment, the entry or the operation (QA #1228).
                ->when(preg_match('/^rz[a-z][\s-]?([0-9a-z]{4,10})$/', $term, $receipt) === 1, fn (Builder $ends) => $ends->orWhereRaw(
                    '? = ANY (ARRAY[left(right(lower(ledger_entries.source_id), 10), ?), left(right(lower(ledger_entries.id), 10), ?), left(right(lower(ledger_entries.origin_operation_id), 10), ?)])',
                    [$receipt[1] ?? '', ...array_fill(0, 3, strlen($receipt[1] ?? ''))]))
                // An amount, as staff type it ("5,820,000", "RWF 5820000"), finds every entry with a line of exactly that.
                ->when(preg_match('/^(rwf\s*)?\d[\d,\s]*$/', $term) === 1, fn (Builder $amount) => $amount->orWhereExists(fn (Builder $line) => $line
                    ->selectRaw('1')->from('ledger_lines')->whereColumn('ledger_lines.entry_id', 'ledger_entries.id')
                    ->where('ledger_lines.amount', (string) preg_replace('/\D/', '', $term)))));
        });
        $limit = max(1, $limit);
        $rows = $this->select(clone $matching)->when($before !== null, fn (Builder $query) => $query->where('ledger_entries.id', '<', $before))
            ->orderByDesc('ledger_entries.id')->limit($limit + 1)->get()->all();
        $nextBefore = count($rows) > $limit ? (string) $rows[$limit - 1]->id : null;
        // The newer page ends at `before` itself: it starts after the entry `limit` places above it, or
        // is the newest page when there are not that many.
        $newerBefore = $before === null ? null : (clone $matching)->where('ledger_entries.id', '>=', $before)
            ->orderBy('ledger_entries.id')->offset($limit)->limit(1)->value('ledger_entries.id');

        return ['entries' => $this->shape(array_slice($rows, 0, $limit)), 'total' => $matching->count(), 'next_before' => $nextBefore,
            'newer_before' => $newerBefore === null ? null : (string) $newerBefore];
    }

    public function latest(int $limit): array
    {
        $rows = $this->select(DB::table('ledger_entries'))
            ->orderByDesc('ledger_entries.id')->limit(max(1, $limit))->get()->all();

        return $this->shape($rows);
    }

    public function entry(string $id): ?array
    {
        return $this->shape($this->select(DB::table('ledger_entries')->where('ledger_entries.id', $id))->get()->all())[0] ?? null;
    }

    public function creditsByTerms(array $kinds, ?string $from = null, ?string $before = null): array
    {
        // One row an entry and account first, so an amount charged on counts once however many lines the entry has.
        $charges = $this->postings($kinds, $from, $before)->groupBy('ledger_entries.id', 'ledger_accounts.kind')
            ->selectRaw('ledger_accounts.kind AS account, ledger_entries.kind AS entry_kind, ('.self::TERMS.') AS terms, ('.self::CHARGED_ON.') AS charged_on, '
                .self::BALANCE.' AS balance');
        $rows = DB::query()->fromSub($charges, 'charges')->groupByRaw('1, 2, 3, charged_on IS NULL')->orderByRaw('1, 2, 3, charged_on IS NULL')
            ->selectRaw('account, entry_kind, terms, SUM(balance::numeric)::text AS amount, SUM(charged_on)::text AS charged_on')->get()->all();

        return array_values(array_map(fn (stdClass $row): array => ['account' => (string) $row->account, 'entry_kind' => (string) $row->entry_kind,
            'terms' => $row->terms === null ? null : (string) $row->terms, 'amount' => (string) $row->amount,
            'charged_on' => $row->charged_on === null ? null : (string) $row->charged_on], $rows));
    }

    public function raises(?string $from = null, ?string $before = null): array
    {
        $paidAt = 'COALESCE(ledger_entries.created_at, disbursement_closings.created_at)';
        $rows = DB::table('disbursement_closings')->join('disbursements', 'disbursements.id', '=', 'disbursement_closings.disbursement_id')
            ->leftJoin('ledger_entries', fn (JoinClause $join): JoinClause => $join->on('ledger_entries.source_id', '=', 'disbursement_closings.id')
                ->where('ledger_entries.source_type', 'disbursement_closing')->where('ledger_entries.kind', 'disbursement_platform_fee'))
            ->where('disbursement_closings.kind', 'issued')
            ->when($from !== null, fn (Builder $query): Builder => $query->whereRaw($paidAt.' >= ?', [$from]))
            ->when($before !== null, fn (Builder $query): Builder => $query->whereRaw($paidAt.' < ?', [$before]))
            ->groupBy('disbursements.fee_version', 'disbursements.amount')->orderBy('disbursements.fee_version')->orderBy('disbursements.amount')
            ->selectRaw('disbursements.fee_version AS terms, disbursements.amount::text AS amount, COUNT(*) AS count, SUM(disbursements.platform_fee)::text AS fee,
                SUM(disbursements.audit_partner_fee)::text AS partner')->get()->all();

        return array_values(array_map(fn (stdClass $row): array => ['terms' => $row->terms === null ? null : (string) $row->terms, 'amount' => (string) $row->amount,
            'count' => (int) $row->count, 'fee' => (string) $row->fee, 'partner' => (string) $row->partner], $rows));
    }

    public function creditsByMonth(array $kinds, string $zone, int $limit, ?string $from = null, ?string $before = null): array
    {
        $balances = $this->postings($kinds, $from, $before)->groupByRaw('1, 2')
            ->selectRaw("to_char(ledger_entries.created_at AT TIME ZONE ?, 'YYYY-MM') AS month, ledger_accounts.kind, ".self::BALANCE.' AS balance', [$zone]);
        $months = DB::query()->fromSub($balances, 'balances')->groupBy('month')->orderByDesc('month')->limit(max(1, $limit))
            ->selectRaw('month, json_object_agg(kind, balance) AS amounts')->get()->reverse()->all();

        return array_values(array_map(fn (stdClass $row): array => ['month' => (string) $row->month,
            'amounts' => self::amounts($kinds, (array) json_decode((string) $row->amounts, true))], $months));
    }

    public function creditsByBusiness(array $kinds, int $limit, ?string $from = null, ?string $before = null): array
    {
        $balances = $this->postings($kinds, $from, $before)->groupByRaw('1, 2')
            ->selectRaw('('.self::BUSINESS_ID.') AS business_id, ledger_accounts.kind, '.self::BALANCE.' AS balance');
        $rows = DB::query()->fromSub($balances, 'balances')->leftJoin('business_profiles', 'business_profiles.id', '=', 'balances.business_id')
            ->groupBy('balances.business_id', 'business_profiles.id')
            ->orderByRaw('balances.business_id IS NOT NULL, SUM(balances.balance::numeric) DESC, balances.business_id')->limit(max(1, $limit) + 1)
            ->selectRaw("balances.business_id, business_profiles.profile->>'name' AS name, json_object_agg(balances.kind, balances.balance) AS amounts")->get()->all();
        $shaped = array_values(array_map(fn (stdClass $row): array => ['business_id' => $row->business_id === null ? null : (string) $row->business_id,
            'name' => $row->name === null ? null : (string) $row->name, 'amounts' => self::amounts($kinds, (array) json_decode((string) $row->amounts, true))], $rows));

        return array_slice($shaped, 0, max(1, $limit) + ($shaped !== [] && $shaped[0]['business_id'] === null ? 1 : 0));
    }

    public function charges(array $kinds, int $limit, ?string $from = null, ?string $before = null, ?string $after = null): array
    {
        $limit = max(1, $limit);
        $page = $this->postings($kinds, $from, $before)->when($after !== null, fn (Builder $query): Builder => $query->where('ledger_entries.id', '<', $after))
            ->distinct()->orderByDesc('ledger_entries.id')->limit($limit + 1)->pluck('ledger_entries.id')->all();
        $balances = $this->postings($kinds, null, null)->whereIn('ledger_entries.id', array_slice($page, 0, $limit))->groupByRaw('1, 2')
            ->selectRaw('ledger_entries.id AS entry_id, ledger_accounts.kind, '.self::BALANCE.' AS balance');
        $amounts = DB::query()->fromSub($balances, 'balances')->groupBy('entry_id')->selectRaw('entry_id, json_object_agg(kind, balance) AS amounts');
        $rows = DB::table('ledger_entries')->joinSub($amounts, 'charged', 'charged.entry_id', '=', 'ledger_entries.id')
            ->leftJoin('business_profiles', fn (JoinClause $join): JoinClause => $join->whereRaw('business_profiles.id = ('.self::BUSINESS_ID.')'))
            ->orderByDesc('ledger_entries.id')->select(['ledger_entries.id', 'ledger_entries.kind', 'ledger_entries.created_at', 'charged.amounts'])
            ->selectRaw("business_profiles.profile->>'name' AS business")->selectRaw('('.sprintf(self::OWNER, 'ledger_entries.wallet_id').') AS payer')
            ->selectRaw('('.self::CHARGED_ON.')::text AS charged_on')->selectRaw('('.self::TERMS.') AS terms')->get()->all();
        $text = fn (mixed $value): ?string => is_string($value) ? $value : null;

        return ['charges' => array_values(array_map(fn (stdClass $row): array => ['id' => (string) $row->id, 'entry_kind' => (string) $row->kind,
            'at' => CarbonImmutable::parse((string) $row->created_at)->utc()->toIso8601String(), 'payer' => $text($row->payer), 'business' => $text($row->business),
            'charged_on' => $text($row->charged_on), 'terms' => $text($row->terms),
            'amounts' => self::amounts($kinds, (array) json_decode((string) $row->amounts, true))], $rows)),
            'total' => $this->postings($kinds, $from, $before)->distinct()->count('ledger_entries.id'),
            'next' => count($page) > $limit ? $text($page[$limit - 1]) : null];
    }

    /**
     * The lines on these platform accounts, with their entries, posted within the window.
     *
     * @param  list<string>  $kinds
     */
    private function postings(array $kinds, ?string $from, ?string $before): Builder
    {
        return DB::table('ledger_lines')->join('ledger_accounts', 'ledger_accounts.id', '=', 'ledger_lines.account_id')
            ->join('ledger_entries', 'ledger_entries.id', '=', 'ledger_lines.entry_id')
            ->whereNull('ledger_accounts.wallet_id')->whereIn('ledger_accounts.kind', $kinds)
            ->when($from !== null, fn (Builder $query): Builder => $query->where('ledger_entries.created_at', '>=', $from))
            ->when($before !== null, fn (Builder $query): Builder => $query->where('ledger_entries.created_at', '<', $before));
    }

    /**
     * Every kind with its balance, "0" where nothing was posted.
     *
     * @param  list<string>  $kinds
     * @param  array<array-key, mixed>  $sums
     * @return array<string, string>
     */
    private static function amounts(array $kinds, array $sums): array
    {
        return array_combine($kinds, array_map(fn (string $kind): string => is_string($sums[$kind] ?? null) ? $sums[$kind] : '0', $kinds));
    }

    private function select(Builder $query): Builder
    {
        return $query->select(['ledger_entries.id', 'ledger_entries.kind', 'ledger_entries.created_at', 'ledger_entries.origin_operation_id'])
            ->selectRaw('('.self::BUSINESS.') AS business')->selectRaw('('.sprintf(self::SEALED, 'provider_reference').') AS sealed_reference');
    }

    /**
     * @param  array<int, stdClass>  $rows
     * @return list<Entry>
     */
    private function shape(array $rows): array
    {
        $ids = array_map(fn (stdClass $row): string => (string) $row->id, $rows);
        $lines = DB::table('ledger_lines')->join('ledger_accounts', 'ledger_accounts.id', '=', 'ledger_lines.account_id')
            ->leftJoin('wallets', 'wallets.id', '=', 'ledger_accounts.wallet_id')
            ->whereIn('ledger_lines.entry_id', $ids)
            ->select(['ledger_lines.entry_id', 'ledger_lines.direction', 'ledger_lines.account_id', 'ledger_accounts.kind', 'wallets.owner'])
            ->selectRaw('ledger_lines.amount::text AS amount')
            ->selectRaw('('.sprintf(self::OWNER, 'ledger_accounts.wallet_id').') AS owner_name')
            ->orderBy('ledger_lines.id')->get()->groupBy('entry_id');

        $entries = [];
        foreach ($rows as $row) {
            $entries[] = ['id' => (string) $row->id, 'kind' => (string) $row->kind,
                'at' => CarbonImmutable::parse((string) $row->created_at)->utc()->toIso8601String(),
                'reference' => match (true) {
                    $row->sealed_reference !== null => Crypt::decryptString((string) $row->sealed_reference),
                    $row->business !== null => (string) $row->business,
                    default => null,
                },
                'operation_id' => $row->origin_operation_id === null ? null : (string) $row->origin_operation_id,
                'lines' => array_values(array_map($this->line(...), $lines->get((string) $row->id)?->all() ?? []))];
        }

        return $entries;
    }

    /** @return Line */
    private function line(stdClass $line): array
    {
        return ['direction' => $line->direction === 'credit' ? 'credit' : 'debit', 'amount' => (string) $line->amount,
            'account_id' => (string) $line->account_id, 'account_kind' => (string) $line->kind,
            'owner' => match ($line->owner) {
                'investor' => 'investor', 'business' => 'business', default => null
            },
            'owner_name' => $line->owner_name === null ? null : (string) $line->owner_name];
    }
}
