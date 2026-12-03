<?php

declare(strict_types=1);

namespace App\Infrastructure\Identity;

use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Identity\Contracts\AccountFreezes;
use App\Application\Operations\Contracts\OperationJournal;
use App\Domain\Operations\CommandRejection;
use App\Domain\Operations\OperationResult;
use App\Models\AccountFreeze;
use Illuminate\Support\Facades\DB;

/**
 * Freezes and releases from `account_freezes`, journalled as `account.freeze` and `account.release`
 * on the Party so the Activity trail and replays of one request id see one effect. A Party is
 * frozen while its latest row is a freeze.
 *
 * @phpstan-import-type FreezeResult from AccountFreezes
 * @phpstan-import-type Freeze from AccountFreezes
 * @phpstan-import-type FreezeEntry from AccountFreezes
 */
final readonly class EloquentAccountFreezes implements AccountFreezes
{
    public function __construct(private AuthorizeStaffPermission $staff, private OperationJournal $journal) {}

    public function freeze(int $staffUserId, string $partyId, string $reason, string $requestId): array
    {
        return $this->command($staffUserId, 'freeze', $partyId, $reason, $requestId);
    }

    public function release(int $staffUserId, string $partyId, string $reason, string $requestId): array
    {
        return $this->command($staffUserId, 'release', $partyId, $reason, $requestId);
    }

    public function current(string $partyId): ?array
    {
        $latest = $this->latest(strtolower($partyId));
        if ($latest === null || $latest->action !== 'freeze') {
            return null;
        }

        return ['actor' => $this->actor($latest->actor_user_id), 'at' => $latest->created_at->toIso8601String(), 'reason' => $latest->reason];
    }

    public function trail(string $partyId): array
    {
        /** @var list<FreezeEntry> $trail */
        $trail = array_values(DB::table('account_freezes')->leftJoin('users', 'users.id', '=', 'account_freezes.actor_user_id')
            ->where('account_freezes.party_id', strtolower($partyId))->orderByDesc('account_freezes.created_at')->orderByDesc('account_freezes.id')
            ->get(['account_freezes.id', 'account_freezes.created_at', 'account_freezes.action', 'account_freezes.reason', 'users.name'])
            ->map(fn (object $row): array => ['id' => (string) $row->id, 'at' => (string) $row->created_at, 'actor' => (string) ($row->name ?? ''),
                'kind' => $row->action === 'freeze' ? 'freeze' : 'release', 'reason' => (string) $row->reason])->all());

        return $trail;
    }

    public function frozen(array $partyIds): array
    {
        if ($partyIds === []) {
            return [];
        }

        return array_values(array_map(strval(...), DB::table('account_freezes AS f')
            ->whereIn('f.party_id', array_map(strtolower(...), $partyIds))->where('f.action', 'freeze')
            ->whereNotExists(fn ($later) => $later->selectRaw('1')->from('account_freezes AS l')->whereColumn('l.party_id', 'f.party_id')
                ->whereRaw('(l.created_at, l.id) > (f.created_at, f.id)'))
            ->distinct()->pluck('f.party_id')->all()));
    }

    public function isFrozen(string $partyId): bool
    {
        return $this->latest(strtolower($partyId))?->action === 'freeze';
    }

    /**
     * @param  'freeze'|'release'  $action
     * @return FreezeResult
     */
    private function command(int $staffUserId, string $action, string $partyId, string $reason, string $requestId): array
    {
        $partyId = strtolower($partyId);

        return DB::transaction(fn (): array => $this->staff->handle($staffUserId, 'accounts.freeze', function () use ($staffUserId, $action, $partyId, $reason, $requestId): array {
            $recorded = $this->journal->execute('staff:'.$staffUserId, $staffUserId, 'account.'.$action, $requestId, 'party', $partyId, ['reason' => $reason],
                function (): void {}, fn (string $operationId): OperationResult => $this->record($staffUserId, $action, $partyId, $reason, $operationId));

            return ['status' => (string) $recorded['status'], 'code' => (string) $recorded['code'], 'data' => (array) $recorded['data']];
        }), 3);
    }

    /** @param 'freeze'|'release' $action */
    private function record(int $staffUserId, string $action, string $partyId, string $reason, string $operationId): OperationResult
    {
        if (trim($reason) === '') {
            throw new CommandRejection('REASON_REQUIRED', 422);
        }
        if (! DB::table('parties')->where('id', $partyId)->lockForUpdate()->exists()) {
            throw new CommandRejection('PARTY_NOT_FOUND', 404);
        }
        $frozen = $this->isFrozen($partyId);
        if ($action === 'freeze' && $frozen) {
            throw new CommandRejection('ACCOUNT_ALREADY_FROZEN');
        }
        if ($action === 'release' && ! $frozen) {
            throw new CommandRejection('ACCOUNT_NOT_FROZEN');
        }
        $row = new AccountFreeze;
        $row->forceFill(['party_id' => $partyId, 'action' => $action, 'reason' => trim($reason), 'actor_user_id' => $staffUserId,
            'operation_id' => $operationId, 'created_at' => now()])->save();

        return new OperationResult($action === 'freeze' ? 'ACCOUNT_FROZEN' : 'ACCOUNT_RELEASED', ['party_id' => $partyId, 'freeze_id' => $row->id], 1);
    }

    private function latest(string $partyId): ?AccountFreeze
    {
        return AccountFreeze::query()->where('party_id', $partyId)->orderByDesc('created_at')->orderByDesc('id')->first();
    }

    private function actor(int $userId): string
    {
        return (string) DB::table('users')->where('id', $userId)->value('name');
    }
}
