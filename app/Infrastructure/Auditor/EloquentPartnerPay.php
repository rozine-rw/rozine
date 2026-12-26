<?php

declare(strict_types=1);

namespace App\Infrastructure\Auditor;

use App\Application\Auditor\Contracts\PartnerPay;
use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Operations\Contracts\OperationJournal;
use App\Domain\Operations\CommandRejection;
use App\Domain\Operations\OperationResult;
use Carbon\CarbonImmutable;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Partners' pay from `audit_partner_credits` (platform fee shares) and `servicing_spreads` (their
 * share of the spread on older papers), and Treasury's holds from `partner_pay_holds`,
 * journalled as `partner_pay.hold` and `partner_pay.release` on the Party so the Activity trail and
 * replays of one request id see one effect. A partner's pay is on hold while its latest row is a
 * hold. Only a Party with a credit can be held: there is nothing else to hold.
 *
 * @phpstan-import-type HoldResult from PartnerPay
 * @phpstan-import-type Hold from PartnerPay
 * @phpstan-import-type PartnerPayRow from PartnerPay
 */
final readonly class EloquentPartnerPay implements PartnerPay
{
    public function __construct(private AuthorizeStaffPermission $staff, private OperationJournal $journal) {}

    public function hold(int $staffUserId, string $partyId, string $reason, string $requestId): array
    {
        return $this->command($staffUserId, 'hold', $partyId, $reason, $requestId);
    }

    public function release(int $staffUserId, string $partyId, string $reason, string $requestId): array
    {
        return $this->command($staffUserId, 'release', $partyId, $reason, $requestId);
    }

    public function book(int $actorId): array
    {
        $this->staff->check($actorId, 'ledger.view');
        $owed = DB::query()->fromSub($this->credits(), 'credits')->groupBy('auditor_party_id')
            ->orderByRaw('SUM(amount) DESC')->orderBy('auditor_party_id')
            ->get(['auditor_party_id', DB::raw('COUNT(*) AS credits'), DB::raw('SUM(amount)::text AS owed'),
                DB::raw('(SELECT u.name FROM users u WHERE u.party_id = credits.auditor_party_id ORDER BY u.closed_at NULLS FIRST, u.id LIMIT 1) AS name')]);
        $holds = $this->holds(array_values(array_map(strval(...), $owed->pluck('auditor_party_id')->all())));
        $book = [];
        foreach ($owed as $row) {
            $partyId = (string) $row->auditor_party_id;
            $book[] = ['party_id' => $partyId, 'name' => (string) ($row->name ?? ''), 'credits' => (int) $row->credits, 'owed' => (string) $row->owed,
                'paid' => '0', 'hold' => $holds[$partyId] ?? null];
        }

        return $book;
    }

    /** Every amount credited to a partner: each platform fee share and each spread share. */
    private function credits(): Builder
    {
        return DB::table('audit_partner_credits')->whereNotNull('auditor_party_id')->select(['auditor_party_id', 'amount'])
            ->unionAll(DB::table('servicing_spreads')->whereNotNull('auditor_party_id')->where('audit_partner_share', '>', 0)
                ->select(['auditor_party_id', 'audit_partner_share']));
    }

    /**
     * The hold in force on each of these Parties, keyed by Party; a released one is left out.
     *
     * @param  list<string>  $partyIds
     * @return array<string, Hold>
     */
    private function holds(array $partyIds): array
    {
        $holds = [];
        $latest = DB::table('partner_pay_holds AS h')->leftJoin('users', 'users.id', '=', 'h.actor_user_id')->whereIn('h.party_id', $partyIds)
            ->whereNotExists(fn ($later) => $later->selectRaw('1')->from('partner_pay_holds AS l')->whereColumn('l.party_id', 'h.party_id')
                ->whereRaw('(l.created_at, l.id) > (h.created_at, h.id)'))
            ->where('h.action', 'hold')->get(['h.party_id', 'h.created_at', 'h.reason', 'users.name']);
        foreach ($latest as $row) {
            $holds[(string) $row->party_id] = ['actor' => (string) ($row->name ?? ''), 'at' => CarbonImmutable::parse((string) $row->created_at)->toIso8601String(),
                'reason' => (string) $row->reason];
        }

        return $holds;
    }

    /**
     * @param  'hold'|'release'  $action
     * @return HoldResult
     */
    private function command(int $staffUserId, string $action, string $partyId, string $reason, string $requestId): array
    {
        $partyId = strtolower($partyId);

        return DB::transaction(fn (): array => $this->staff->handle($staffUserId, 'partners.pay.hold', function () use ($staffUserId, $action, $partyId, $reason, $requestId): array {
            $recorded = $this->journal->execute('staff:'.$staffUserId, $staffUserId, 'partner_pay.'.$action, $requestId, 'party', $partyId, ['reason' => $reason],
                function (): void {}, fn (string $operationId): OperationResult => $this->record($staffUserId, $action, $partyId, $reason, $operationId));

            return ['status' => (string) $recorded['status'], 'code' => (string) $recorded['code'], 'data' => (array) $recorded['data']];
        }), 3);
    }

    /** @param 'hold'|'release' $action */
    private function record(int $staffUserId, string $action, string $partyId, string $reason, string $operationId): OperationResult
    {
        if (trim($reason) === '') {
            throw new CommandRejection('REASON_REQUIRED', 422);
        }
        if (! DB::table('parties')->where('id', $partyId)->lockForUpdate()->exists()
            || ! DB::query()->fromSub($this->credits(), 'credits')->where('auditor_party_id', $partyId)->exists()) {
            throw new CommandRejection('PARTNER_NOT_OWED', 404);
        }
        $held = DB::table('partner_pay_holds')->where('party_id', $partyId)->orderByDesc('created_at')->orderByDesc('id')->value('action') === 'hold';
        if ($action === 'hold' && $held) {
            throw new CommandRejection('PAY_ALREADY_HELD');
        }
        if ($action === 'release' && ! $held) {
            throw new CommandRejection('PAY_NOT_HELD');
        }
        $id = strtolower((string) Str::ulid());
        DB::table('partner_pay_holds')->insert(['id' => $id, 'party_id' => $partyId, 'action' => $action, 'reason' => trim($reason),
            'actor_user_id' => $staffUserId, 'operation_id' => $operationId, 'created_at' => now()]);

        return new OperationResult($action === 'hold' ? 'PAY_HELD' : 'PAY_RELEASED', ['party_id' => $partyId, 'hold_id' => $id], 1);
    }
}
