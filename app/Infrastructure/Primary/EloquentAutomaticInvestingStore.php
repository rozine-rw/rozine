<?php

declare(strict_types=1);

namespace App\Infrastructure\Primary;

use App\Application\Primary\Contracts\AutomaticInvestingStore;
use App\Domain\Primary\AutomaticAllocation;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use JsonException;

/**
 * Automatic-investing settings, append-only, and the ledger facts the engine places money by. A
 * reservation's state is its newest version's, as the checkout reads it.
 *
 * @phpstan-import-type Settings from AutomaticInvestingStore
 */
final class EloquentAutomaticInvestingStore implements AutomaticInvestingStore
{
    /** The newest version's state of reservation `r`. */
    private const string STATE = '(SELECT v.state FROM primary_reservation_versions v WHERE v.primary_reservation_id = r.id ORDER BY v.revision DESC LIMIT 1)';

    public function partyOf(int $userId): ?string
    {
        $party = DB::table('users')->where('id', $userId)->value('party_id');

        return is_string($party) && $party !== '' ? $party : null;
    }

    public function institutionCommitment(string $partyId): ?int
    {
        $commitment = DB::table('institutional_investors')->where('party_id', $partyId)->value('monthly_commitment');

        return $commitment === null ? null : (int) $commitment;
    }

    public function current(string $partyId): ?array
    {
        $row = DB::table('automatic_investing_settings')->where('party_id', $partyId)->orderByDesc('revision')->first();

        return $row === null ? null : self::settings((array) $row);
    }

    public function append(string $partyId, int $actorUserId, array $input): array
    {
        return DB::transaction(function () use ($partyId, $actorUserId, $input): array {
            DB::table('parties')->where('id', $partyId)->lockForUpdate()->first(['id']);
            $revision = (int) DB::table('automatic_investing_settings')->where('party_id', $partyId)->max('revision') + 1;
            $row = ['id' => strtolower((string) Str::ulid()), 'party_id' => $partyId, 'revision' => $revision, 'enabled' => $input['enabled'],
                'monthly_budget' => $input['monthly_budget'], 'style' => $input['style'], 'reinvest' => $input['reinvest'],
                'excluded_sectors' => json_encode($input['excluded_sectors'], JSON_THROW_ON_ERROR),
                'actor_user_id' => $actorUserId, 'created_at' => now('UTC')->format('Y-m-d H:i:s.u')];
            DB::table('automatic_investing_settings')->insert($row);

            return self::settings($row);
        });
    }

    public function enabled(): array
    {
        $rows = DB::select('SELECT s.*, u.id AS user_id, u.context_revision, u.created_at AS account_since,
                EXISTS (SELECT 1 FROM institutional_investors i WHERE i.party_id = s.party_id) AS institution
            FROM (SELECT DISTINCT ON (party_id) * FROM automatic_investing_settings ORDER BY party_id, revision DESC) s
            JOIN LATERAL (SELECT id, context_revision, created_at FROM users WHERE users.party_id = s.party_id ORDER BY id LIMIT 1) u ON true
            WHERE s.enabled ORDER BY s.party_id');
        /** @var list<object{id: string, party_id: string, revision: int|string, enabled: bool, monthly_budget: int|string, style: string, reinvest: bool, excluded_sectors: string, created_at: string, user_id: int|string, context_revision: int|string, account_since: string, institution: bool}> $rows */

        return array_map(fn (object $row): array => ['party_id' => (string) $row->party_id, 'user_id' => (int) $row->user_id,
            'context_revision' => (int) $row->context_revision, 'account_since' => (string) $row->account_since, 'institution' => (bool) $row->institution,
            'settings' => self::settings((array) $row)], $rows);
    }

    public function places(string $partyId, string $accountSince, bool $reinvest): array
    {
        $lines = DB::select("SELECT le.kind, ll.direction, ll.amount::text AS amount,
                to_char(le.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS.US') AS arrived_at
            FROM ledger_lines ll JOIN ledger_accounts la ON la.id = ll.account_id JOIN investor_wallets w ON w.id = la.wallet_id
            JOIN ledger_entries le ON le.id = ll.entry_id
            WHERE w.party_id = ? AND la.kind = 'investor_available' ORDER BY le.created_at DESC, le.id DESC", [$partyId]);
        /** @var list<object{kind: string, direction: string, amount: string, arrived_at: string}> $lines */
        $balance = 0;
        foreach ($lines as $line) {
            $balance += ($line->direction === 'credit' ? 1 : -1) * (int) $line->amount;
        }
        // Oldest money is spent first, so what is still waiting is the newest credits that add up to the balance.
        $waiting = [];
        $left = max(0, $balance);
        foreach (array_filter($lines, fn (object $line): bool => $line->direction === 'credit') as $line) {
            $take = min($left, (int) $line->amount);
            $left -= $take;
            $waiting[] = ['kind' => (string) $line->kind, 'arrived_at' => (string) $line->arrived_at, 'amount' => $take];
        }
        $usable = array_reverse(array_values(array_filter($waiting, fn (array $slice): bool => $slice['kind'] !== 'secondary_sale')));
        $wallet = array_sum(array_column($usable, 'amount'));
        $since = (string) date('Y-m-d\TH:i:s.u', (int) strtotime($accountSince));
        $places = [];
        $carried = 0;
        foreach (array_filter($usable, fn (array $slice): bool => $reinvest || $slice['kind'] !== 'servicing_payout') as $slice) {
            $units = intdiv($carried + $slice['amount'], AutomaticAllocation::UNIT);
            $carried = ($carried + $slice['amount']) % AutomaticAllocation::UNIT;
            if ($units > 0) {
                $places[] = ['owner' => $partyId, 'arrived_at' => $slice['arrived_at'], 'account_since' => $since, 'units' => $units];
            }
        }

        return ['wallet' => $wallet, 'places' => $places];
    }

    public function exposure(string $partyId): array
    {
        $rows = DB::select('SELECT r.business_campaign_id, c.business_id, sum(r.principal)::text AS principal
            FROM primary_reservations r JOIN business_campaigns c ON c.id = r.business_campaign_id
            WHERE r.party_id = ? AND '.self::STATE." IN ('held', 'confirmed') GROUP BY r.business_campaign_id, c.business_id ORDER BY r.business_campaign_id", [$partyId]);
        /** @var list<object{business_campaign_id: string, business_id: string, principal: string}> $rows */

        return array_map(fn (object $row): array => ['campaign_id' => (string) $row->business_campaign_id, 'business_id' => (string) $row->business_id,
            'principal' => (int) $row->principal], $rows);
    }

    public function businessOf(string $campaignId): string
    {
        return (string) DB::table('business_campaigns')->where('id', $campaignId)->value('business_id');
    }

    public function automaticUnits(string $campaignId, string $share): int
    {
        return (int) DB::selectOne('SELECT coalesce(sum(a.units), 0) AS units FROM automatic_commitments a JOIN primary_reservations r ON r.id = a.primary_reservation_id
            WHERE a.business_campaign_id = ? AND a.share = ? AND '.self::STATE." IN ('held', 'confirmed')", [$campaignId, $share])->units;
    }

    public function record(string $partyId, string $campaignId, string $reservationId, string $settingsId, int $units, string $share): void
    {
        DB::table('automatic_commitments')->insert(['id' => strtolower((string) Str::ulid()), 'party_id' => $partyId, 'business_campaign_id' => $campaignId,
            'primary_reservation_id' => $reservationId, 'settings_id' => $settingsId, 'units' => $units, 'share' => $share,
            'created_at' => now('UTC')->format('Y-m-d H:i:s.u')]);
    }

    public function recent(string $partyId, int $limit): array
    {
        $rows = DB::select('SELECT a.id, a.business_campaign_id, a.primary_reservation_id, c.id AS commitment_id, a.units, a.share, '.self::STATE.' AS state,
                a.created_at FROM automatic_commitments a JOIN primary_reservations r ON r.id = a.primary_reservation_id
                LEFT JOIN primary_commitments c ON c.primary_reservation_id = a.primary_reservation_id
            WHERE a.party_id = ? ORDER BY a.created_at DESC, a.id DESC LIMIT ?', [$partyId, $limit]);
        /** @var list<object{id: string, business_campaign_id: string, primary_reservation_id: string, commitment_id: string|null, units: int|string, share: string, state: string, created_at: string}> $rows */

        return array_map(fn (object $row): array => ['id' => (string) $row->id, 'campaign_id' => (string) $row->business_campaign_id,
            'reservation_id' => (string) $row->primary_reservation_id, 'commitment_id' => $row->commitment_id === null ? null : (string) $row->commitment_id,
            'units' => (int) $row->units, 'share' => (string) $row->share, 'state' => (string) $row->state,
            'created_at' => (string) date(DATE_ATOM, (int) strtotime((string) $row->created_at))], $rows);
    }

    public function received(string $partyId, string $since): int
    {
        return (int) DB::selectOne("SELECT coalesce(sum(ll.amount), 0)::text AS amount
            FROM ledger_lines ll JOIN ledger_accounts la ON la.id = ll.account_id JOIN investor_wallets w ON w.id = la.wallet_id
            JOIN ledger_entries le ON le.id = ll.entry_id
            WHERE w.party_id = ? AND la.kind = 'investor_available' AND ll.direction = 'credit'
                AND le.kind IN ('deposit_credit', 'servicing_payout') AND le.created_at >= ?", [$partyId, $since])->amount;
    }

    public function investors(): array
    {
        $rows = DB::select("SELECT m.party_id, m.created_at, EXISTS (SELECT 1 FROM institutional_investors i WHERE i.party_id = m.party_id) AS institution
            FROM role_memberships m WHERE m.role = 'investor' AND m.status = 'active' ORDER BY m.party_id");
        /** @var list<object{party_id: string, created_at: string, institution: bool}> $rows */

        return array_map(fn (object $row): array => ['party_id' => (string) $row->party_id, 'institution' => (bool) $row->institution,
            'since' => (string) date(DATE_ATOM, (int) strtotime((string) $row->created_at))], $rows);
    }

    public function revisions(): array
    {
        $rows = DB::select('SELECT * FROM automatic_investing_settings ORDER BY party_id, revision');
        /** @var list<object{id: string, party_id: string, revision: int|string, enabled: bool, monthly_budget: int|string, style: string, reinvest: bool, excluded_sectors: string, created_at: string}> $rows */

        return array_map(function (object $row): array {
            $settings = self::settings((array) $row);

            return ['party_id' => (string) $row->party_id, 'enabled' => $settings['enabled'], 'monthly_budget' => $settings['monthly_budget'],
                'style' => $settings['style'], 'reinvest' => $settings['reinvest'], 'excluded_sectors' => $settings['excluded_sectors'], 'saved_at' => $settings['saved_at']];
        }, $rows);
    }

    public function receivedBetween(string $from, string $to): array
    {
        $rows = DB::select("SELECT w.party_id, sum(ll.amount)::text AS amount
            FROM ledger_lines ll JOIN ledger_accounts la ON la.id = ll.account_id JOIN investor_wallets w ON w.id = la.wallet_id
            JOIN ledger_entries le ON le.id = ll.entry_id
            WHERE la.kind = 'investor_available' AND ll.direction = 'credit'
                AND le.kind IN ('deposit_credit', 'servicing_payout') AND le.created_at >= ? AND le.created_at < ?
            GROUP BY w.party_id", [$from, $to]);
        /** @var list<object{party_id: string, amount: string}> $rows */

        return array_column(array_map(fn (object $row): array => ['party_id' => (string) $row->party_id, 'amount' => (int) $row->amount], $rows), 'amount', 'party_id');
    }

    /**
     * @param  array<string, mixed>  $row
     * @return Settings
     *
     * @throws JsonException
     */
    private static function settings(array $row): array
    {
        $sectors = json_decode((string) $row['excluded_sectors'], true, 4, JSON_THROW_ON_ERROR);

        return ['id' => (string) $row['id'], 'revision' => (int) $row['revision'], 'enabled' => (bool) $row['enabled'],
            'monthly_budget' => (int) $row['monthly_budget'], 'style' => (string) $row['style'], 'reinvest' => (bool) $row['reinvest'],
            'excluded_sectors' => is_array($sectors) ? array_values(array_map(strval(...), $sectors)) : [],
            'saved_at' => (string) date(DATE_ATOM, (int) strtotime((string) $row['created_at']))];
    }
}
