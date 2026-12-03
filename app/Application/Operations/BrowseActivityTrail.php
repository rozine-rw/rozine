<?php

declare(strict_types=1);

namespace App\Application\Operations;

use App\Application\Identity\GetStaffAccess;
use App\Application\Operations\Contracts\ActivityTrailStore;
use App\Application\Operations\Contracts\OperationJournal;
use App\Domain\Operations\CommandRejection;
use App\Domain\Operations\OperationResult;
use Carbon\CarbonImmutable;

/**
 * Activity & Audit (`activity.view`): the platform-wide trail of identity changes and governed
 * commands, newest first. The trail names participants and their identity decisions, so it is read
 * by Super-admins, Compliance and the CMA supervisor (ADM-R06) only. A preset counts back from now;
 * a date range covers whole Kigali days. An export is requested with a reason and recorded, then
 * downloaded as CSV with every entry its filters cover (ADM-R06).
 *
 * @phpstan-import-type Trail from ActivityTrailStore
 * @phpstan-import-type TrailEntry from ActivityTrailStore
 */
final class BrowseActivityTrail
{
    public function __construct(private ActivityTrailStore $store, private GetStaffAccess $staff, private OperationJournal $journal) {}

    /**
     * @param  'today'|'7d'|'30d'|null  $preset
     * @param  string|null  $from  a `Y-m-d` Kigali date, ignored under a preset
     * @param  string|null  $to  a `Y-m-d` Kigali date, ignored under a preset
     * @return array{trail: Trail, staff: array<string, mixed>}
     */
    public function handle(int $actorId, string $search, ?string $preset, ?string $from, ?string $to, int $limit, ?string $cursor = null, bool $cursorMode = false): array
    {
        $staff = $this->staff->requiring($actorId, 'activity.view');
        [$start, $end] = $this->range($preset, $from, $to);

        return ['trail' => $this->store->trail($search, $start?->utc()->toIso8601String(), $end?->utc()->toIso8601String(), $limit, $cursor, $cursorMode), 'staff' => $staff];
    }

    /**
     * Records a request to export the trail with these filters and a written reason, so the export
     * itself is in the command journal with who asked and why (`activity.export`). Replaying the
     * request id returns the same export.
     *
     * @param  array{q: string, preset: 'today'|'7d'|'30d'|null, from: string|null, to: string|null}  $filters
     * @return array<string, mixed>
     */
    public function requestExport(int $actorId, array $filters, string $reason, string $requestId): array
    {
        $this->staff->requiring($actorId, 'activity.view');

        try {
            return $this->journal->execute('staff:'.$actorId, $actorId, 'activity.export', $requestId, 'activity', 'trail', [...$filters, 'reason' => $reason],
                function (): void {}, function () use ($filters, $reason): OperationResult {
                    if (trim($reason) === '') {
                        throw new CommandRejection('REASON_REQUIRED', 422);
                    }

                    return new OperationResult('ACTIVITY_EXPORT_READY', $filters, 1);
                });
        } catch (CommandRejection $rejection) {
            return ['status' => 'rejected', 'code' => $rejection->reason, 'data' => []];
        }
    }

    /**
     * Every entry the export this staff member requested under this request id covers, newest
     * first, read page by page for the CSV. An unknown or refused request is not found.
     *
     * @return \Generator<int, TrailEntry>
     */
    public function export(int $actorId, string $requestId): \Generator
    {
        $this->staff->requiring($actorId, 'activity.view');
        $result = $this->journal->find('staff:'.$actorId, 'activity.export', $requestId, function (): void {});
        if (($result['status'] ?? null) !== 'completed') {
            throw new CommandRejection('OPERATION_NOT_FOUND', 404);
        }
        /** @var array{q: string, preset: 'today'|'7d'|'30d'|null, from: string|null, to: string|null} $filters */
        $filters = $result['data'];

        return $this->entries($filters['q'], ...$this->range($filters['preset'], $filters['from'], $filters['to']));
    }

    /** @return \Generator<int, TrailEntry> */
    private function entries(string $search, ?CarbonImmutable $start, ?CarbonImmutable $end): \Generator
    {
        $cursor = null;
        do {
            $page = $this->store->trail($search, $start?->utc()->toIso8601String(), $end?->utc()->toIso8601String(), 500, $cursor, true);
            yield from $page['entries'];
            $cursor = $page['next_cursor'] ?? null;
        } while ($cursor !== null);
    }

    /**
     * @param  'today'|'7d'|'30d'|null  $preset
     * @return array{0: CarbonImmutable|null, 1: CarbonImmutable|null}
     */
    private function range(?string $preset, ?string $from, ?string $to): array
    {
        $now = CarbonImmutable::now(BrowseOperationsDashboard::ZONE);

        return match ($preset) {
            'today' => [$now->startOfDay(), null],
            '7d' => [$now->subDays(7), null],
            '30d' => [$now->subDays(30), null],
            default => [$from === null ? null : CarbonImmutable::parse($from, BrowseOperationsDashboard::ZONE)->startOfDay(),
                $to === null ? null : CarbonImmutable::parse($to, BrowseOperationsDashboard::ZONE)->addDay()->startOfDay()],
        };
    }
}
