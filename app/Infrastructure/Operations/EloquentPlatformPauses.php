<?php

declare(strict_types=1);

namespace App\Infrastructure\Operations;

use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Operations\Contracts\OperationJournal;
use App\Application\Operations\Contracts\PlatformPauses;
use App\Domain\Operations\CommandRejection;
use App\Domain\Operations\OperationResult;
use App\Domain\Operations\PlatformSwitch;
use App\Models\PlatformPause;
use DateTimeInterface;
use Illuminate\Support\Facades\DB;

/**
 * Pauses and resumes from `platform_pauses`, journalled on the staff member as `platform.pause`
 * and `platform.resume` so a replayed request id sees one effect. A switch (or one business) is
 * paused while it has a row with no resume.
 *
 * @phpstan-import-type PauseResult from PlatformPauses
 * @phpstan-import-type Pause from PlatformPauses
 */
final readonly class EloquentPlatformPauses implements PlatformPauses
{
    /** The most ended pauses the board shows, newest first. */
    private const int HISTORY_LIMIT = 20;

    /** The most businesses the board offers to pause, by name. */
    private const int BUSINESS_LIMIT = 500;

    public function __construct(private AuthorizeStaffPermission $staff, private OperationJournal $journal) {}

    public function pause(int $staffUserId, PlatformSwitch $switch, ?string $businessId, string $reason, string $requestId): array
    {
        $businessId = $switch === PlatformSwitch::Business && $businessId !== null ? strtolower($businessId) : null;

        return $this->command($staffUserId, 'platform.pause', $requestId, 'platform_switch', $businessId ?? $switch->value,
            ['switch' => $switch->value, 'business_id' => $businessId, 'reason' => $reason],
            function (string $operationId) use ($staffUserId, $switch, $businessId, $reason): OperationResult {
                self::requireReason($reason);
                if ($switch === PlatformSwitch::Business
                    && ($businessId === null || ! DB::table('business_profiles')->where('id', $businessId)->lockForUpdate()->exists())) {
                    throw new CommandRejection('BUSINESS_NOT_FOUND', 404);
                }
                DB::statement('LOCK TABLE platform_pauses IN SHARE ROW EXCLUSIVE MODE');
                if ($this->paused($switch, $businessId)) {
                    throw new CommandRejection('ALREADY_PAUSED');
                }
                $pause = new PlatformPause;
                $pause->forceFill(['switch' => $switch->value, 'business_id' => $businessId, 'reason' => trim($reason),
                    'paused_by_user_id' => $staffUserId, 'pause_operation_id' => $operationId, 'paused_at' => now('UTC')])->save();

                return new OperationResult('PLATFORM_PAUSED', ['pause_id' => $pause->id, 'switch' => $switch->value, 'business_id' => $businessId], 1);
            });
    }

    public function resume(int $staffUserId, string $pauseId, string $reason, string $requestId): array
    {
        $pauseId = strtolower($pauseId);

        return $this->command($staffUserId, 'platform.resume', $requestId, 'platform_pause', $pauseId, ['reason' => $reason],
            function (string $operationId) use ($staffUserId, $pauseId, $reason): OperationResult {
                self::requireReason($reason);
                $pause = PlatformPause::query()->whereKey($pauseId)->lockForUpdate()->first() ?? throw new CommandRejection('PAUSE_NOT_FOUND', 404);
                if ($pause->resumed_at !== null) {
                    throw new CommandRejection('NOT_PAUSED');
                }
                $pause->forceFill(['resume_reason' => trim($reason), 'resumed_by_user_id' => $staffUserId, 'resume_operation_id' => $operationId,
                    'resumed_at' => now('UTC')])->save();

                return new OperationResult('PLATFORM_RESUMED', ['pause_id' => $pause->id, 'switch' => $pause->switch, 'business_id' => $pause->business_id], 1);
            });
    }

    public function paused(PlatformSwitch $switch, ?string $businessId = null): bool
    {
        return PlatformPause::query()->where('switch', $switch->value)->whereNull('resumed_at')
            ->when($switch === PlatformSwitch::Business, fn ($query) => $query->where('business_id', strtolower((string) $businessId)))->exists();
    }

    public function newRaiseRefusal(string $businessId): ?string
    {
        $switches = PlatformPause::query()->whereNull('resumed_at')
            ->where(fn ($query) => $query->where('switch', PlatformSwitch::NewRaises->value)
                ->orWhere(fn ($one) => $one->where('switch', PlatformSwitch::Business->value)->where('business_id', strtolower($businessId))))
            ->pluck('switch')->all();

        return match (true) {
            in_array(PlatformSwitch::NewRaises->value, $switches, true) => PlatformSwitch::NewRaises->refusal(),
            $switches !== [] => PlatformSwitch::Business->refusal(),
            default => null,
        };
    }

    public function pausedBusinesses(array $businessIds): array
    {
        if ($businessIds === []) {
            return [];
        }

        return array_values(array_map(strval(...), PlatformPause::query()->where('switch', PlatformSwitch::Business->value)->whereNull('resumed_at')
            ->whereIn('business_id', array_map(strtolower(...), $businessIds))->pluck('business_id')->all()));
    }

    public function board(int $staffUserId): array
    {
        $this->staff->check($staffUserId, 'platform.pause');
        $read = fn ($query): array => array_values($query->leftJoin('business_profiles', 'business_profiles.id', '=', 'platform_pauses.business_id')
            ->leftJoin('users AS pauser', 'pauser.id', '=', 'platform_pauses.paused_by_user_id')
            ->leftJoin('users AS resumer', 'resumer.id', '=', 'platform_pauses.resumed_by_user_id')
            ->get(['platform_pauses.*', DB::raw("business_profiles.profile->>'name' AS business_name"), 'pauser.name AS paused_by', 'resumer.name AS resumed_by'])
            ->map(fn (\stdClass $row): array => self::row($row))->all());

        return [
            'in_force' => $read(DB::table('platform_pauses')->whereNull('platform_pauses.resumed_at')->orderBy('platform_pauses.paused_at')),
            'history' => $read(DB::table('platform_pauses')->whereNotNull('platform_pauses.resumed_at')->orderByDesc('platform_pauses.resumed_at')
                ->limit(self::HISTORY_LIMIT)),
            'businesses' => array_values(DB::table('business_profiles')->selectRaw("id, profile->>'name' AS name")->orderByRaw("profile->>'name'")
                ->limit(self::BUSINESS_LIMIT)->get()
                ->map(fn (object $row): array => ['business_id' => (string) $row->id, 'name' => (string) ($row->name ?? '')])->all()),
        ];
    }

    /**
     * @param  array<string, mixed>  $input
     * @param  \Closure(string): OperationResult  $operation
     * @return PauseResult
     */
    private function command(int $staffUserId, string $command, string $requestId, string $targetType, string $targetId, array $input, \Closure $operation): array
    {
        return DB::transaction(fn (): array => $this->staff->handle($staffUserId, 'platform.pause', function () use ($staffUserId, $command, $requestId, $targetType, $targetId, $input, $operation): array {
            $recorded = $this->journal->execute('staff:'.$staffUserId, $staffUserId, $command, $requestId, $targetType, $targetId, $input,
                function (): void {}, $operation);

            return ['status' => (string) $recorded['status'], 'code' => (string) $recorded['code'], 'data' => (array) $recorded['data']];
        }), 3);
    }

    private static function requireReason(string $reason): void
    {
        if (trim($reason) === '') {
            throw new CommandRejection('REASON_REQUIRED', 422);
        }
    }

    /** @return Pause */
    private static function row(\stdClass $row): array
    {
        $at = fn (mixed $value): ?string => $value === null ? null : (new \DateTimeImmutable((string) $value))->setTimezone(new \DateTimeZone('UTC'))
            ->format(DateTimeInterface::ATOM);

        return ['pause_id' => (string) $row->id, 'switch' => (string) $row->switch, 'business_id' => $row->business_id === null ? null : (string) $row->business_id,
            'business_name' => $row->business_name === null ? null : (string) $row->business_name, 'reason' => (string) $row->reason,
            'paused_by' => (string) ($row->paused_by ?? ''), 'paused_at' => (string) $at($row->paused_at),
            'resume_reason' => $row->resume_reason === null ? null : (string) $row->resume_reason,
            'resumed_by' => $row->resumed_by === null ? null : (string) $row->resumed_by, 'resumed_at' => $at($row->resumed_at)];
    }
}
