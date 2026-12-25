<?php

declare(strict_types=1);

namespace App\Infrastructure\Operations;

use App\Application\Operations\Contracts\ConsoleRecords;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;

/**
 * Each kind is one query giving its rows a title and the text (`words`) they are found by, which is
 * then compared in plain lower case, without accents or punctuation. References are the ones the
 * console's pages show, cut from the end of the record's id.
 *
 * @phpstan-import-type Kind from ConsoleRecords
 * @phpstan-import-type Found from ConsoleRecords
 */
final class EloquentConsoleRecords implements ConsoleRecords
{
    private const string BUSINESS = "business_profiles.profile->>'name'";

    /** The name of the account that opened a Party's record, the oldest one still open. */
    private const string PERSON = '(SELECT u.name FROM users u WHERE u.party_id = %s AND u.closed_at IS NULL ORDER BY u.id LIMIT 1)';

    /** A column in lower-case letters and digits, without accents, apostrophes or punctuation. */
    private const string PLAIN = "trim(regexp_replace(translate(lower(translate(%s, '''’', '')), 'àáâãäåçèéêëìíîïñòóôõöùúûüýÿ', 'aaaaaaceeeeiiiinooooouuuuyy'), '[^a-z0-9]+', ' ', 'g'))";

    private const string EMAIL = '(SELECT u.email FROM users u WHERE u.party_id = %s AND u.closed_at IS NULL ORDER BY u.id LIMIT 1)';

    public function find(string $kind, array $words, array $typed, string $query, int $limit): array
    {
        $rows = $this->plain($kind);
        // A word of three letters or fewer has to start a word, so "ali" finds Aline and not Rosalia.
        $like = fn (string $word): string => (strlen($word) > 3 ? '%' : '% ').$word.'%';
        $holds = function (Builder $each) use ($words, $like): void {
            foreach ($words as $word) {
                $each->whereRaw("(' ' || plain) LIKE ?", [$like($word)]);
            }
        };
        $joined = implode('', $words);
        $phrase = implode(' ', $words);
        $rows->where(function (Builder $match) use ($holds, $joined): void {
            $match->where($holds);
            // A reference or code typed with its spaces or dashes in other places is still the same one, even one that ends in letters alone.
            if (strlen($joined) > 4 && preg_match('/\d|^(aud|cmp|dsb|nte|pdr|rse|rzx|wdr)/', $joined) === 1) {
                $match->orWhereRaw("replace(plain, ' ', '') LIKE ?", ['%'.$joined.'%']);
            }
        });

        // An email or code is compared as it is kept, since two emails can differ by punctuation alone.
        return self::found($rows->orderByRaw("CASE WHEN lower(?) = ANY (string_to_array(lower(words), ' ')) THEN 0 WHEN (' ' || plain || ' ') LIKE ? THEN 1 WHEN (' ' || plain) LIKE ALL (string_to_array(?, '|')) THEN 2 ELSE 3 END",
            [$query, '% '.implode(' ', $typed).' %', implode('|', array_map($like, $typed))])->orderByRaw("CASE WHEN plain_title = ? THEN 0 WHEN plain_title LIKE ? THEN 1 WHEN (' ' || plain_title) LIKE ? THEN 2 ELSE 3 END",
                [$phrase, $phrase.'%', '% '.$phrase.'%'])->orderByDesc('at')->orderBy('id')->limit($limit));
    }

    public function businessesByPhone(string $digits): array
    {
        $ids = [];
        // The newest contact version is the one on file; the details are sealed at rest, so they are opened to compare.
        foreach (DB::table('business_contact_versions')->selectRaw('DISTINCT ON (business_id) business_id, payload')->orderBy('business_id')->orderByDesc('version')->get() as $version) {
            /** @var array{phone?: string} $contact */
            $contact = json_decode(Crypt::decryptString((string) $version->payload), true, 8, JSON_THROW_ON_ERROR);
            if (str_contains($contact['phone'] ?? '', $digits)) {
                $ids[] = (string) $version->business_id;
            }
        }

        return $ids;
    }

    public function businesses(array $ids): array
    {
        return $ids === [] ? [] : self::found($this->plain('business')->whereIn('id', $ids)->orderBy('title')->limit(8));
    }

    public function nameWords(array $kinds, string $first, int $shortest, int $longest): array
    {
        $words = [];
        foreach ($kinds as $kind) {
            $names = DB::query()->fromSub($this->plain($kind)->selectRaw("regexp_split_to_table(plain_title, ' ') AS word"), 'names')->distinct()
                ->whereLike('word', $first.'%', true)->whereRaw('length(word) BETWEEN ? AND ?', [$shortest, $longest])->pluck('word');
            foreach ($names as $word) {
                $words[(string) $word] = true;
            }
        }

        return array_map(strval(...), array_keys($words));
    }

    /**
     * A kind's rows with their title and words in plain letters.
     *
     * @param  Kind  $kind
     */
    private function plain(string $kind): Builder
    {
        $source = match ($kind) {
            'user' => $this->users(),
            'business' => $this->companies(),
            'institution' => $this->institutions(),
            'auditor' => $this->auditors(),
            'staff' => $this->staff(),
            'note' => $this->notes(),
            'application' => $this->applications(),
            'withdrawal' => $this->withdrawals('wallet_withdrawals', 'wallet_withdrawal', sprintf(self::PERSON, 'w.party_id'))
                ->unionAll($this->withdrawals('business_withdrawals', 'business_withdrawal', "(SELECT b.profile->>'name' FROM business_profiles b WHERE b.id = w.business_id)")),
            'disbursement' => $this->disbursements(),
            'complaint' => $this->complaints(),
            'data_request' => $this->dataRequests(),
            'audit' => $this->audits(),
        };

        return DB::query()->fromSub(DB::query()->fromSub($source, 'source')
            ->selectRaw('source.*, '.sprintf(self::PLAIN, "concat_ws(' ', title, words)").' AS plain, '.sprintf(self::PLAIN, "coalesce(title, '')").' AS plain_title'), 'records');
    }

    /** @return list<Found> */
    private static function found(Builder $rows): array
    {
        $text = fn (mixed $value): ?string => $value === null || $value === '' ? null : (string) $value;

        return array_values(array_map(function (object $record) use ($text): array {
            $row = (array) $record;

            return ['id' => (string) $row['id'], 'title' => $text($row['title']) ?? $text($row['reference']) ?? '—', 'reference' => $text($row['reference']),
                'status' => $text($row['status']), 'amount' => $text($row['amount']), 'detail' => $text($row['detail']), 'extra' => $text($row['extra'])];
        }, $rows->get(['id', 'title', 'reference', 'status', 'amount', 'detail', 'extra'])->all()));
    }

    /** Every account, a closed one by the email it had. Its KYC state is worked out as the Users page does. */
    private function users(): Builder
    {
        return DB::table('users')->leftJoin('parties', 'parties.id', '=', 'users.party_id')->leftJoin('investor_verifications AS iv', 'iv.party_id', '=', 'users.party_id')
            ->selectRaw("users.id::text AS id, users.name AS title, coalesce(users.closed_email, users.email) AS words, NULL AS reference,
                CASE WHEN users.closed_at IS NOT NULL THEN 'closed' WHEN parties.verified_at IS NOT NULL OR iv.status = 'approved' THEN 'verified' WHEN iv.status = 'submitted' THEN 'in_review'
                    WHEN iv.status = 'rejected' THEN 'rejected' WHEN iv.id IS NOT NULL THEN 'in_progress' ELSE 'not_started' END AS status,
                NULL AS amount, coalesce(users.closed_email, users.email) AS detail, NULL AS extra, users.created_at::timestamptz AS at");
    }

    private function companies(): Builder
    {
        return DB::table('business_profiles')->selectRaw('business_profiles.id::text AS id, '.self::BUSINESS." AS title,
            concat_ws(' ', profile->>'company_code', profile->>'district', profile->>'industry', business_profiles.id) AS words,
            CASE WHEN coalesce(profile->>'company_code', '') = '' THEN NULL ELSE 'RDB ' || (profile->>'company_code') END AS reference, NULL AS status, NULL AS amount,
            concat_ws(', ', nullif(profile->>'industry', ''), nullif(profile->>'district', '')) AS detail, NULL AS extra, business_profiles.created_at::timestamptz AS at");
    }

    /** Institution applications of open accounts. The RDB code is known once an approval records it; before that it is sealed. */
    private function institutions(): Builder
    {
        return DB::table('role_applications AS ra')->leftJoin('institutional_investors AS ii', 'ii.role_application_id', '=', 'ra.id')->where('ra.role', 'institution')
            ->whereExists(fn (Builder $open) => $open->selectRaw('1')->from('users')->whereColumn('users.party_id', 'ra.party_id')->whereNull('users.closed_at'))
            ->selectRaw('ra.id::text AS id, coalesce(ii.legal_name, initcap(ra.search_name), '.sprintf(self::PERSON, 'ra.party_id').") AS title,
                concat_ws(' ', ii.rdb_code, ".sprintf(self::PERSON, 'ra.party_id').', '.sprintf(self::EMAIL, 'ra.party_id').") AS words,
                'RDB ' || nullif(ii.rdb_code, '') AS reference, ra.status AS status, NULL AS amount, ".sprintf(self::PERSON, 'ra.party_id').' AS detail, NULL AS extra,
                ra.created_at AS at');
    }

    /** Every open Party on the Auditors page: a member, or one with an accreditation profile. */
    private function auditors(): Builder
    {
        return DB::table('parties')
            ->where(fn (Builder $partner) => $partner->whereExists(fn (Builder $member) => $member->selectRaw('1')->from('role_memberships')
                ->whereColumn('role_memberships.party_id', 'parties.id')->where('role_memberships.role', 'auditor'))
                ->orWhereExists(fn (Builder $profile) => $profile->selectRaw('1')->from('auditor_profiles')->whereColumn('auditor_profiles.party_id', 'parties.id')))
            ->whereExists(fn (Builder $open) => $open->selectRaw('1')->from('users')->whereColumn('users.party_id', 'parties.id')->whereNull('users.closed_at'))
            ->selectRaw('parties.id::text AS id, '.sprintf(self::PERSON, 'parties.id').' AS title, '.sprintf(self::EMAIL, 'parties.id').' AS words, NULL AS reference, NULL AS status,
                NULL AS amount, '.sprintf(self::EMAIL, 'parties.id').' AS detail, NULL AS extra, parties.created_at::timestamptz AS at');
    }

    private function staff(): Builder
    {
        return DB::table('staff_accounts')->join('users', 'users.id', '=', 'staff_accounts.user_id')
            ->selectRaw("users.id::text AS id, users.name AS title, users.email AS words, NULL AS reference, CASE WHEN staff_accounts.enabled THEN 'active' ELSE 'frozen' END AS status,
                NULL AS amount, users.email AS detail, NULL AS extra, staff_accounts.created_at::timestamptz AS at");
    }

    /** Every published raise, with the state the dashboard counts it in (OperationsDashboardStore::noteStates). */
    private function notes(): Builder
    {
        return DB::table('business_campaigns AS c')->join('business_profiles', 'business_profiles.id', '=', 'c.business_id')
            ->join('business_applications AS a', 'a.id', '=', 'c.business_application_id')
            ->leftJoin('business_campaign_closures AS closure', 'closure.business_campaign_id', '=', 'c.id')
            ->leftJoin('primary_campaign_fundings AS funding', 'funding.business_campaign_id', '=', 'c.id')
            ->leftJoin('disbursements AS d', 'd.business_campaign_id', '=', 'c.id')->leftJoin('disbursement_closings AS closing', 'closing.disbursement_id', '=', 'd.id')
            ->selectRaw('c.id::text AS id, '.self::BUSINESS." AS title, concat_ws(' ', a.draft->>'title', 'NTE-' || right(c.id, 6), 'RSE-' || right(c.id, 6), c.id) AS words,
                'NTE-' || upper(right(c.id, 6)) AS reference, CASE WHEN closure.id IS NOT NULL OR closing.kind = 'failed_closing' THEN 'failed' WHEN closing.kind = 'issued' THEN 'repaying'
                    WHEN funding.id IS NOT NULL THEN 'funded' ELSE 'live' END AS status,
                c.principal::text AS amount, a.draft->>'title' AS detail, c.business_id::text AS extra, c.live_at AS at");
    }

    /** Submitted applications, in the Applications tab each one is listed under. */
    private function applications(): Builder
    {
        return DB::table('business_applications AS a')->join('business_profiles', 'business_profiles.id', '=', 'a.business_id')
            ->where('a.status', 'submitted')->whereNotNull('a.current_submission_id')
            ->selectRaw('a.id::text AS id, '.self::BUSINESS." AS title, concat_ws(' ', a.draft->>'title', a.id) AS words, NULL AS reference,
                CASE WHEN EXISTS (SELECT 1 FROM business_application_closures x WHERE x.business_application_id = a.id) THEN 'closed'
                    WHEN EXISTS (SELECT 1 FROM business_application_releases r WHERE r.business_application_id = a.id) THEN 'approved' ELSE 'pending' END AS status,
                a.draft->>'target' AS amount, a.draft->>'title' AS detail, NULL AS extra, a.created_at::timestamptz AS at");
    }

    /**
     * One wallet kind's withdrawals still on Payments: neither paid out nor returned.
     *
     * @param  'wallet_withdrawals'|'business_withdrawals'  $table
     * @param  'wallet_withdrawal'|'business_withdrawal'  $source
     * @param  literal-string  $name
     */
    private function withdrawals(string $table, string $source, string $name): Builder
    {
        return DB::table($table.' AS w')->whereNotExists(fn (Builder $done) => $done->selectRaw('1')->from('ledger_entries AS e')->whereColumn('e.source_id', 'w.id')
            ->where('e.source_type', $source)->whereIn('e.kind', ['withdrawal_payout', 'withdrawal_return', 'business_withdrawal_payout', 'business_withdrawal_return']))
            ->selectRaw("w.id::text AS id, {$name} AS title, concat_ws(' ', 'WDR-' || right(w.id, 6), 'RZX-' || right(w.id, 10), w.id) AS words, 'WDR-' || upper(right(w.id, 6)) AS reference,
                CASE WHEN (SELECT ev.state FROM {$source}_events ev WHERE ev.withdrawal_id = w.id AND ev.disposition = 'applied' ORDER BY ev.created_at DESC, ev.id DESC LIMIT 1) = 'unknown'
                    THEN 'unknown' ELSE 'pending' END AS status, w.amount::text AS amount, NULL AS detail, NULL AS extra, w.created_at AS at");
    }

    private function disbursements(): Builder
    {
        return DB::table('disbursements AS d')->join('business_profiles', 'business_profiles.id', '=', 'd.business_id')
            ->selectRaw('d.id::text AS id, '.self::BUSINESS." AS title, concat_ws(' ', 'DSB-' || right(d.id, 8), d.id) AS words, 'DSB-' || upper(right(d.id, 8)) AS reference,
                (SELECT f_state FROM disbursement_fold(d.id)) AS status, d.amount::text AS amount, NULL AS detail, NULL AS extra, d.created_at AS at");
    }

    /** Complaints, a Business's by its name with the person who wrote. */
    private function complaints(): Builder
    {
        return DB::table('complaints AS c')->leftJoin('users', 'users.id', '=', 'c.opened_by_user_id')
            ->leftJoin('business_profiles', fn ($join) => $join->on('business_profiles.entity_party_id', '=', 'c.party_id')->where('c.role', 'business'))
            ->selectRaw('c.id::text AS id, coalesce('.self::BUSINESS.", users.name) AS title, concat_ws(' ', users.name, c.reference, c.id) AS words, c.reference AS reference,
                CASE WHEN EXISTS (SELECT 1 FROM complaint_messages m WHERE m.complaint_id = c.id AND m.resolves) THEN 'resolved'
                    WHEN EXISTS (SELECT 1 FROM complaint_messages m WHERE m.complaint_id = c.id AND m.author = 'staff') THEN 'answered'
                    WHEN EXISTS (SELECT 1 FROM complaint_events e WHERE e.complaint_id = c.id AND e.kind = 'acknowledge') THEN 'acknowledged' ELSE 'awaiting' END AS status,
                NULL AS amount, CASE WHEN c.role = 'business' THEN users.name END AS detail, NULL AS extra, c.created_at AS at");
    }

    private function dataRequests(): Builder
    {
        return DB::table('personal_data_requests AS r')->join('users', 'users.id', '=', 'r.user_id')
            ->leftJoin('personal_data_request_outcomes AS o', 'o.personal_data_request_id', '=', 'r.id')
            ->selectRaw("r.id::text AS id, users.name AS title, concat_ws(' ', coalesce(users.closed_email, users.email), 'PDR-' || right(r.id, 8), r.id) AS words,
                'PDR-' || upper(right(r.id, 8)) AS reference, coalesce(o.outcome, 'received') AS status, NULL AS amount, coalesce(users.closed_email, users.email) AS detail,
                NULL AS extra, r.created_at AS at");
    }

    private function audits(): Builder
    {
        return DB::table('audit_assignments AS a')->join('business_profiles', 'business_profiles.id', '=', 'a.business_id')
            ->selectRaw('a.id::text AS id, '.self::BUSINESS." AS title, concat_ws(' ', ".sprintf(self::PERSON, 'a.party_id').", 'AUD-' || right(a.id, 6), a.id) AS words,
                'AUD-' || upper(right(a.id, 6)) AS reference, a.status AS status, NULL AS amount, ".sprintf(self::PERSON, 'a.party_id').' AS detail, a.business_id::text AS extra,
                a.created_at AS at');
    }
}
