<?php

declare(strict_types=1);

namespace App\Infrastructure\Operations;

use App\Application\Operations\Contracts\HolderRegisterStore;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

/**
 * Reads the register from the issued holdings, the refund postings, the settled resales and the
 * servicing payouts of one note. Each source is append-only, so the history never changes once read.
 * Tables spell the note id in either case, so every match ignores case.
 *
 * @phpstan-import-type RegisterEvent from HolderRegisterStore
 */
final class EloquentHolderRegisterStore implements HolderRegisterStore
{
    public function events(string $noteId): array
    {
        $noteId = strtolower($noteId);
        $events = [];
        foreach (DB::table('primary_holdings')->whereRaw('lower(business_campaign_id) = ?', [$noteId])->orderBy('issued_at')->orderBy('id')
            ->get(['id', 'party_id', 'units', 'principal', 'issued_at']) as $row) {
            /** @var object{id: string, party_id: string, units: int|string, principal: int|string, issued_at: string} $row */
            $events[] = self::event($row->issued_at, 'issued', $row->party_id, (string) $row->units, (string) $row->principal, '0', '0', (string) $row->principal, $row->id);
        }
        foreach (DB::table('ledger_entries AS e')
            ->join('primary_reservations AS r', 'r.id', '=', 'e.source_id')
            ->join('ledger_lines AS l', 'l.entry_id', '=', 'e.id')
            ->join('ledger_accounts AS a', 'a.id', '=', 'l.account_id')
            ->where('e.kind', 'primary_refund')->where('e.source_type', 'primary_reservation')->whereRaw('lower(r.business_campaign_id) = ?', [$noteId])
            ->where('l.direction', 'credit')->where('a.kind', 'investor_available')
            ->groupBy('e.id', 'r.party_id', 'e.created_at')->orderBy('e.created_at')->orderBy('e.id')
            ->selectRaw('e.id, r.party_id, e.created_at, SUM(l.amount) AS amount')->get() as $row) {
            /** @var object{id: string, party_id: string, created_at: string, amount: int|string} $row */
            $events[] = self::event($row->created_at, 'refunded', $row->party_id, '', '', '', '0', (string) $row->amount, $row->id);
        }
        foreach (DB::table('secondary_transfers')->whereRaw('lower(business_campaign_id) = ?', [$noteId])->orderBy('settled_at')->orderBy('id')
            ->get(['id', 'seller_party_id', 'buyer_party_id', 'units', 'gross', 'seller_fee', 'seller_receives', 'settled_at']) as $row) {
            /** @var object{id: string, seller_party_id: string, buyer_party_id: string, units: int|string, gross: int|string, seller_fee: int|string, seller_receives: int|string, settled_at: string} $row */
            $events[] = self::event($row->settled_at, 'sold', $row->seller_party_id, (string) $row->units, '', '', (string) $row->seller_fee, (string) $row->seller_receives, $row->id);
            $events[] = self::event($row->settled_at, 'bought', $row->buyer_party_id, (string) $row->units, '', '', '0', (string) $row->gross, $row->id);
        }
        foreach (DB::table('servicing_payouts')->whereRaw('lower(note_id) = ?', [$noteId])->orderBy('created_at')->orderBy('id')
            ->get(['id', 'party_id', 'units', 'principal', 'contractual_return', 'fee', 'net', 'created_at']) as $row) {
            /** @var object{id: string, party_id: string, units: int|string, principal: int|string, contractual_return: int|string, fee: int|string, net: int|string, created_at: string} $row */
            $events[] = self::event($row->created_at, 'repaid', $row->party_id, (string) $row->units, (string) $row->principal, (string) $row->contractual_return,
                (string) $row->fee, (string) $row->net, $row->id);
        }
        usort($events, fn (array $left, array $right): int => [$left['at'], $left['reference'], $left['event']] <=> [$right['at'], $right['reference'], $right['event']]);

        return $events;
    }

    public function unitPrincipal(string $noteId): ?string
    {
        /** @var object{units: int|string, principal: int|string}|null $row */
        $row = DB::table('primary_holdings')->whereRaw('lower(business_campaign_id) = ?', [strtolower($noteId)])->orderBy('id')->first(['units', 'principal']);

        return $row === null || (int) $row->units === 0 ? null : (string) intdiv((int) $row->principal, (int) $row->units);
    }

    public function noteId(string $noteId): ?string
    {
        $id = DB::table('business_campaigns')->whereRaw('lower(id) = ?', [strtolower($noteId)])->value('id');

        return is_string($id) ? $id : null;
    }

    /**
     * @param  'issued'|'refunded'|'bought'|'sold'|'repaid'  $event
     * @return RegisterEvent
     */
    private static function event(string $at, string $event, string $partyId, string $units, string $principal, string $return, string $fee, string $amount, string $reference): array
    {
        return ['at' => CarbonImmutable::parse($at)->utc()->format('Y-m-d\TH:i:s\Z'), 'event' => $event, 'party_id' => $partyId, 'units' => $units,
            'principal' => $principal, 'return' => $return, 'fee' => $fee, 'amount' => $amount, 'reference' => strtoupper($reference)];
    }
}
