<?php

declare(strict_types=1);

namespace App\Infrastructure\Identity;

use App\Application\Identity\Contracts\InvestorDirectoryStore;
use App\Application\Wallet\Contracts\NoteRepayments;
use App\Models\InvestorVerification;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;

/**
 * @phpstan-import-type Directory from InvestorDirectoryStore
 * @phpstan-import-type DirectoryRow from InvestorDirectoryStore
 * @phpstan-import-type Detail from InvestorDirectoryStore
 */
final class EloquentInvestorDirectoryStore implements InvestorDirectoryStore
{
    /** The signed ledger total of one Party's wallet accounts of the kinds that follow. */
    private const CASH = "coalesce((SELECT sum(CASE WHEN ll.direction = 'credit' THEN ll.amount ELSE -ll.amount END)
        FROM ledger_lines ll JOIN ledger_accounts la ON la.id = ll.account_id JOIN investor_wallets w ON w.id = la.wallet_id
        WHERE w.party_id = parties.id AND la.kind IN ";

    /** A holding whose note is not repaid in full; the binding is the repaid notes as a Postgres text array. */
    private const OPEN = 'NOT (h.business_campaign_id::text = ANY (?::text[]))';

    /** @var list<string>|null */
    private ?array $repaid = null;

    public function __construct(private NoteRepayments $notes) {}

    /** @return Directory */
    public function directory(string $chip, string $sort, string $search, int $limit): array
    {
        $investors = DB::query()->fromSub($this->investors(), 'investors');
        if ($search !== '') {
            $term = '%'.addcslashes($search, '%_\\').'%';
            $investors->where(fn (Builder $match) => $match->whereLike('name', $term)->orWhereLike('email', $term));
        }
        $totals = (clone $investors)->selectRaw("count(*) AS everyone, count(*) FILTER (WHERE kyc = 'verified') AS verified, count(*) FILTER (WHERE kyc = 'pending') AS pending,
            count(*) FILTER (WHERE restricted) AS restricted, count(*) FILTER (WHERE frozen) AS frozen, count(*) FILTER (WHERE verification_status = 'submitted' AND kyc <> 'verified') AS awaiting,
            coalesce(sum(portfolio), 0)::text AS aum")->first();
        match ($chip) {
            'verified', 'pending' => $investors->where('kyc', $chip),
            'restricted' => $investors->where('restricted', true),
            'frozen' => $investors->where('frozen', true),
            // No KYC expiry exists for Investors yet, so the chip cannot match anyone.
            'kyc_overdue' => $investors->whereRaw('false'),
            default => null,
        };
        $matching = (clone $investors)->count();
        $sort === 'name' ? $investors->orderBy('name') : $investors->orderByDesc($sort)->orderBy('name');

        return ['rows' => array_values(array_map(self::row(...), $investors->orderBy('party_id')->limit($limit)->get()->all())),
            'matching' => $matching,
            'counts' => ['all' => (int) ($totals->everyone ?? 0), 'verified' => (int) ($totals->verified ?? 0), 'pending' => (int) ($totals->pending ?? 0),
                'kyc_overdue' => 0, 'frozen' => (int) ($totals->frozen ?? 0), 'restricted' => (int) ($totals->restricted ?? 0)],
            'awaiting_review' => (int) ($totals->awaiting ?? 0), 'aum' => (string) ($totals->aum ?? '0')];
    }

    /** @return Detail|null */
    public function party(string $partyId): ?array
    {
        $row = DB::query()->fromSub($this->investors(), 'investors')->where('party_id', $partyId)->first();
        if ($row === null) {
            return null;
        }
        $row = self::row($row);
        $restriction = DB::table('investor_account_restrictions')->where('party_id', $partyId)->where('effective_at', '<=', now())
            ->where(fn (Builder $open) => $open->whereNull('expires_at')->orWhere('expires_at', '>', now()))->min('effective_at');
        $history = $row['verification_id'] === null ? collect() : DB::table('investor_verification_versions')
            ->leftJoin('users', 'users.id', '=', 'investor_verification_versions.actor_user_id')
            ->where('investor_verification_id', $row['verification_id'])->orderByDesc('revision')
            ->get(['investor_verification_versions.id', 'investor_verification_versions.created_at', 'users.name', 'command', 'reason']);

        $holdings = DB::table('primary_holdings AS h')->join('business_campaigns AS c', 'c.id', '=', 'h.business_campaign_id')
            ->join('business_profiles AS bp', 'bp.id', '=', 'c.business_id')->where('h.party_id', $partyId)->whereRaw(self::OPEN, [$this->repaidNotes()])
            ->groupBy('bp.id')->orderByRaw('sum(h.principal) DESC')->orderByRaw("bp.profile->>'name'")
            ->selectRaw("bp.id AS business_id, bp.profile->>'name' AS name, sum(h.principal) AS principal, sum(h.units) AS notes")->get(); // Notes held are units, not raises (QA #1092).

        $committed = DB::table('parties')->where('id', $partyId)->selectRaw(self::CASH."('investor_committed')), 0)::text AS committed")->value('committed');

        return ['row' => $row,
            'restricted_since' => $restriction === null ? null : (string) $restriction, 'committed' => (string) $committed,
            'holdings' => array_values($holdings->map(fn (object $holding): array => ['business_id' => (string) $holding->business_id,
                'name' => (string) $holding->name, 'principal' => (string) $holding->principal, 'notes' => (int) $holding->notes])->all()),
            'history' => array_values($history->map(function (object $version): array {
                $version = (array) $version;

                return ['id' => (string) $version['id'], 'at' => (string) $version['created_at'], 'actor' => (string) ($version['name'] ?? ''),
                    'command' => (string) $version['command'], // The column is encrypted at rest (the model's cast), so this raw read decrypts it (QA #893).
                    'reason' => $version['reason'] === null ? null : Crypt::decryptString((string) $version['reason'])];
            })->all())];
    }

    public function partyForVerification(string $verificationId): ?string
    {
        $partyId = InvestorVerification::query()->whereKey($verificationId)->value('party_id');

        return $partyId === null ? null : (string) $partyId;
    }

    /**
     * Every Party with an Investor membership that is not revoked, or an Investor verification case and
     * no Investor membership yet, one row each. A case made for Business or Auditor access is not an
     * Investor, and neither is someone whose Investor role ended when they switched to another role. KYC is verified once the verified-person
     * writer has set the Party verified, rejected while the case's last decision stands, and pending
     * otherwise.
     */
    private function investors(): Builder
    {
        return DB::table('parties')->leftJoin('investor_verifications AS iv', 'iv.party_id', '=', 'parties.id')
            ->where(fn (Builder $investor) => $investor->whereExists(fn (Builder $membership) => $membership->selectRaw('1')->from('role_memberships')
                ->whereColumn('role_memberships.party_id', 'parties.id')->where('role_memberships.role', 'investor')->where('role_memberships.status', '<>', 'revoked'))
                ->orWhere(fn (Builder $applicant) => $applicant->where('iv.purpose', 'investor')->whereNotExists(fn (Builder $membership) => $membership->selectRaw('1')
                    ->from('role_memberships')->whereColumn('role_memberships.party_id', 'parties.id')->where('role_memberships.role', 'investor'))))
            ->selectRaw("parties.id AS party_id, iv.id AS verification_id, iv.status AS verification_status,
                coalesce((SELECT u.name FROM users u WHERE u.party_id = parties.id ORDER BY u.id LIMIT 1), '') AS name,
                coalesce((SELECT u.email FROM users u WHERE u.party_id = parties.id ORDER BY u.id LIMIT 1), '') AS email,
                CASE WHEN parties.verified_at IS NOT NULL THEN 'verified' WHEN iv.status = 'rejected' THEN 'rejected' ELSE 'pending' END AS kyc,
                ".self::CASH."('investor_available', 'investor_held')), 0) AS wallet,
                ".self::CASH."('investor_committed')), 0) + coalesce((SELECT sum(h.principal) FROM primary_holdings h WHERE h.party_id = parties.id AND ".self::OPEN.'), 0) AS portfolio,
                (SELECT count(*) FROM primary_holdings h WHERE h.party_id = parties.id AND '.self::OPEN.') AS holdings,
                (SELECT count(DISTINCT c.business_id) FROM primary_holdings h JOIN business_campaigns c ON c.id = h.business_campaign_id WHERE h.party_id = parties.id AND '.self::OPEN.") AS businesses,
                EXISTS (SELECT 1 FROM investor_account_restrictions r WHERE r.party_id = parties.id AND r.effective_at <= now()
                    AND (r.expires_at IS NULL OR r.expires_at > now())) AS restricted,
                EXISTS (SELECT 1 FROM account_freezes f WHERE f.party_id = parties.id AND f.action = 'freeze' AND NOT EXISTS (SELECT 1 FROM account_freezes l
                    WHERE l.party_id = f.party_id AND (l.created_at, l.id) > (f.created_at, f.id))) AS frozen", array_fill(0, 3, $this->repaidNotes()));
    }

    /**
     * The notes repaid in full, as a Postgres text array literal: a holding in one is no longer open, so it
     * leaves the Investor's holdings and invested total (QA #1023).
     */
    private function repaidNotes(): string
    {
        $this->repaid ??= array_values(array_filter(DB::table('disbursements')->join('disbursement_closings', 'disbursement_closings.disbursement_id', '=', 'disbursements.id')
            ->whereNotNull('disbursement_closings.due_dates')->distinct()->pluck('disbursements.business_campaign_id')->map(fn (mixed $id): string => is_scalar($id) ? (string) $id : '')->all(),
            fn (string $note): bool => $this->notes->repaid($note)));

        return '{'.implode(',', array_map(fn (string $note): string => '"'.$note.'"', $this->repaid)).'}';
    }

    /** @return DirectoryRow */
    private static function row(object $record): array
    {
        $row = (array) $record;
        $kyc = match ((string) $row['kyc']) {
            'verified' => 'verified',
            'rejected' => 'rejected',
            default => 'pending',
        };

        return ['party_id' => (string) $row['party_id'], 'name' => (string) $row['name'], 'email' => (string) $row['email'], 'kyc' => $kyc,
            'verification_id' => $row['verification_id'] === null ? null : (string) $row['verification_id'],
            'wallet' => (string) $row['wallet'], 'portfolio' => (string) $row['portfolio'], 'holdings' => (int) $row['holdings'],
            'businesses' => (int) $row['businesses'], 'restricted' => (bool) $row['restricted'], 'frozen' => (bool) $row['frozen']];
    }
}
