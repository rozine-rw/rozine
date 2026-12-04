<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * The design's Reports oversight from live records: four figures, the views with their counts and
 * one row per audit with the state of its report, its due date and, once sealed, the seal's time,
 * digest and weighted variance. A sealed report downloads as its PDF. Staff who manage assignments
 * may remind whoever owes the next step, once a Kigali day.
 *
 * @phpstan-import-type RegisterRow from \App\Application\Auditor\Contracts\AuditReportRegisterStore
 *
 * @phpstan-type Page array{rows: list<RegisterRow>, chip: string, roles: list<string>, permissions: list<string>}
 */
class StaffAuditReportRegisterResource extends JsonResource
{
    /** Each view and the states it lists. */
    private const array CHIPS = [
        'all' => null,
        'owed' => ['not_started', 'in_progress', 'overdue', 'returned'],
        'awaiting_cosign' => ['awaiting_cosign'],
        'published' => ['published'],
        'disputed' => ['disputed', 'escalated'],
    ];

    /** The states whose sealed report may be downloaded: not while the Business may still co-sign or dispute it. */
    private const array DOWNLOADABLE = ['sealed', 'published', 'amended'];

    /**
     * Remind whoever owes the row's next step, at most once a Kigali day; null when nobody owes one
     * or they were already reminded today. The caller checks `audit.assignments.manage`.
     *
     * @return array{url: string, method: string}|null
     */
    public static function remind(string $assignmentId, ?string $owes, ?string $remindedAt): ?array
    {
        return $owes !== null
            && ($remindedAt === null || CarbonImmutable::parse($remindedAt)->setTimezone('Africa/Kigali')->format('Y-m-d') !== now('Africa/Kigali')->format('Y-m-d'))
            ? ['url' => route('staff.reports.remind', ['assignment' => $assignmentId], false), 'method' => 'post'] : null;
    }

    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var Page $page */
        $page = $this->resource;
        $rows = $page['rows'];
        $manage = in_array('audit.assignments.manage', $page['permissions'], true);
        $in = fn (?array $states): array => $states === null ? $rows : array_values(array_filter($rows, fn (array $row): bool => in_array($row['status'], $states, true)));
        $timed = array_filter($rows, fn (array $row): bool => $row['sealed_at'] !== null && $row['due_at'] !== null);
        $onTime = count(array_filter($timed, fn (array $row): bool => $row['sealed_at'] <= $row['due_at']));
        $present = fn (array $row): array => [
            'id' => $row['assignment_id'], 'business' => $row['business'], 'kind' => $row['kind'],
            'period' => $row['period'] === null ? null : $row['period'].'-01', 'auditor' => $row['auditor'], 'licence' => $row['licence'],
            'status' => $row['status'], 'due_at' => $row['due_at'], 'cosign_by' => $row['cosign_by'], 'sealed_at' => $row['sealed_at'],
            'digest' => $row['digest'] === null ? null : substr($row['digest'], 0, 12), 'variance_pct' => $row['variance_pct'],
            'variance_flagged' => $row['variance_flagged'],
            'owes' => $row['owes'], 'reminded_at' => $row['reminded_at'],
            'links' => [
                'pdf' => $row['report_id'] !== null && $row['sealed_at'] !== null && in_array($row['status'], self::DOWNLOADABLE, true)
                    ? ['url' => route('staff.reports.pdf', ['report' => $row['report_id']], false), 'method' => 'get'] : null,
                'remind' => $manage ? self::remind($row['assignment_id'], $row['owes'], $row['reminded_at']) : null,
                // Every row opens its business's page, where the audit is managed (#924).
                'business' => $manage ? ['url' => route('staff.businesses.show', ['business' => $row['business_id']], false), 'method' => 'get'] : null,
            ]];

        return ['contract_version' => 'staff-audit-report-register-v1', 'server_time' => now()->toIso8601String(),
            'viewer' => (new StaffViewerResource($page['roles']))->resolve($request),
            'nav' => (new StaffNavigationResource($page['permissions']))->resolve($request),
            'badges' => ['applications' => null, 'disbursements' => null], 'search' => '',
            'stats' => [['key' => 'published', 'value' => ['kind' => 'count', 'value' => count($in(['published']))]],
                ['key' => 'awaiting_cosign', 'value' => ['kind' => 'count', 'value' => count($in(['awaiting_cosign']))]],
                ['key' => 'overdue', 'value' => ['kind' => 'count', 'value' => count($in(['overdue']))]],
                ['key' => 'on_time', 'value' => $timed === [] ? ['kind' => 'text', 'value' => '—'] : ['kind' => 'percent', 'value' => (string) intdiv($onTime * 100, count($timed))]]],
            'chips' => array_map(fn (string $chip): array => ['key' => $chip, 'count' => count($in(self::CHIPS[$chip])),
                'link' => ['url' => route('staff.reports.index', $chip === 'all' ? [] : ['chip' => $chip], false), 'method' => 'get'],
                'active' => $chip === $page['chip']], array_keys(self::CHIPS)),
            'rows' => array_map($present, $in(self::CHIPS[$page['chip']])),
            // The design's "Field Flash Audit operations": the newest field visits, whichever view is chosen.
            'field' => array_map($present, array_slice(array_values(array_filter($rows, fn (array $row): bool => $row['kind'] === 'flash')), 0, 12)),
            // The design's "Recently audited & published" feed, whichever view is chosen.
            'published' => array_map($present, array_slice($in(['published']), 0, 12))];
    }
}
