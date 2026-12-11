<?php

declare(strict_types=1);

namespace App\Infrastructure\Operations;

use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Identity\Contracts\StaffDirectoryStore;
use App\Application\Operations\Contracts\ExceptionActions;
use App\Application\Operations\Contracts\OperationJournal;
use App\Domain\Operations\CommandRejection;
use App\Domain\Operations\OperationResult;
use App\Models\ExceptionAction;
use App\Models\StaffAccount;
use App\Models\User;
use Carbon\CarbonImmutable;
use Closure;
use Illuminate\Support\Facades\DB;

/**
 * The exceptions queue's handling steps. Each step locks its exception's key for the transaction,
 * so two staff never resolve the same exception twice or assign it past a resolution.
 *
 * @phpstan-import-type State from ExceptionActions
 */
final readonly class EloquentExceptionActions implements ExceptionActions
{
    public function __construct(private AuthorizeStaffPermission $staff, private OperationJournal $journal, private StaffDirectoryStore $directory) {}

    public function record(int $staffId, string $requestId, string $kind, string $subjectId, string $action, ?int $ownerId, ?string $note, Closure $open): array
    {
        // The CMA supervisor seat reads exceptions under `exceptions.view` but never works them (BRS ADM-R06).
        if (in_array($staffId, $this->supervisors(), true)) {
            return ['status' => 'rejected', 'code' => 'READ_ONLY_SEAT', 'field_errors' => [], 'http_status' => 403];
        }
        $subjectId = strtolower($subjectId);
        try {
            return DB::transaction(fn (): array => $this->staff->handle($staffId, 'exceptions.view', fn (): array => $this->journal->execute('staff:'.$staffId, $staffId,
                'exception.'.$action, $requestId, 'exception', $kind.':'.$subjectId, ['owner_user_id' => $ownerId, 'note_sha256' => $note === null ? null : hash('sha256', $note)],
                static function (): void {}, function (string $operationId) use ($staffId, $kind, $subjectId, $action, $ownerId, $note, $open): OperationResult {
                    DB::select('SELECT pg_advisory_xact_lock(hashtextextended(?, 0))', ['exception|'.$kind.'|'.$subjectId]);
                    if (ExceptionAction::query()->where('kind', $kind)->where('subject_id', $subjectId)->where('action', 'resolve')->exists() || ! $open()) {
                        throw new CommandRejection('EXCEPTION_NOT_OPEN', 409);
                    }
                    if ($note !== null && trim($note) === '') {
                        throw new CommandRejection('VALIDATION_FAILED', 422, fieldErrors: ['reason' => [$action === 'resolve'
                            ? 'Write the resolution. It is recorded with your name.' : 'Write why it is escalated. It is recorded with your name.']]);
                    }
                    if ($ownerId !== null && ! in_array($ownerId, array_column($this->owners(), 'id'), true)) {
                        throw new CommandRejection('OWNER_NOT_ELIGIBLE', 422);
                    }
                    $step = new ExceptionAction;
                    $step->forceFill(['kind' => $kind, 'subject_id' => $subjectId, 'action' => $action, 'owner_user_id' => $ownerId, 'note' => $note,
                        'actor_user_id' => $staffId, 'operation_id' => $operationId, 'created_at' => CarbonImmutable::now('UTC')])->save();

                    return new OperationResult(match ($action) {
                        'assign' => 'EXCEPTION_ASSIGNED',
                        'escalate' => 'EXCEPTION_ESCALATED',
                        default => 'EXCEPTION_RESOLVED',
                    }, ['kind' => $kind, 'subject_id' => $subjectId], 1);
                })), 3);
        } catch (CommandRejection $exception) {
            return ['status' => 'rejected', 'code' => $exception->reason, 'field_errors' => $exception->fieldErrors, 'http_status' => $exception->status];
        }
    }

    public function states(): array
    {
        $steps = ExceptionAction::query()->orderBy('created_at')->orderBy('id')->get();
        $names = User::query()->whereKey($steps->pluck('actor_user_id')->merge($steps->pluck('owner_user_id'))->filter()->unique()->all())->pluck('name', 'id');
        $name = fn (?int $id): string => (string) ($names[$id] ?? 'Staff');
        $states = [];
        foreach ($steps as $step) {
            $key = $step->kind.':'.$step->subject_id;
            $state = $states[$key] ?? ['owner' => null, 'escalation' => null, 'resolution' => null];
            $at = $step->created_at->toIso8601String();
            if ($step->action === 'assign') {
                $state['owner'] = ['id' => (int) $step->owner_user_id, 'name' => $name($step->owner_user_id), 'at' => $at];
            } else {
                $state[$step->action === 'escalate' ? 'escalation' : 'resolution'] = ['actor' => $name($step->actor_user_id), 'at' => $at, 'reason' => $step->note];
            }
            $states[$key] = $state;
        }

        return $states;
    }

    public function owners(): array
    {
        $seats = $this->supervisors();

        return array_values(array_filter($this->directory->holders('exceptions.view'), fn (array $owner): bool => ! in_array($owner['id'], $seats, true)));
    }

    /**
     * Who holds the read-only CMA supervisor seat.
     *
     * @return list<int>
     */
    private function supervisors(): array
    {
        return DB::table('model_has_roles as grants')->join('roles', 'roles.id', 'grants.role_id')->where('grants.model_type', StaffAccount::class)
            ->where('roles.guard_name', 'staff')->where('roles.name', 'supervisor')->orderBy('grants.model_id')->pluck('grants.model_id')
            ->map(fn (mixed $id): int => (int) $id)->values()->all();
    }
}
