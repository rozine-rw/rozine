<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Operations\BrowseActivityTrail;
use App\Http\Requests\Staff\ListActivityTrailRequest;
use App\Http\Requests\Staff\RequestActivityExportRequest;
use App\Http\Resources\StaffActivityResource;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * The designed Activity & Audit trail (`activity.view`): the identity audit log and the command
 * journal, newest first, searched and filtered by date on the server. Nothing can be edited here.
 * An export is asked for with a reason, recorded, and downloaded as CSV with every entry its search
 * and dates cover and their inputs (BRS ADM-R06).
 */
class StaffActivityController extends Controller
{
    /** The design shows the newest fifty and opens the rest on request. */
    private const LIMIT = 50;

    public function index(ListActivityTrailRequest $request, BrowseActivityTrail $trail): Response|StaffActivityResource
    {
        $actorId = (int) $request->user()?->getAuthIdentifier();
        $search = trim((string) $request->validated('q', ''));
        /** @var 'today'|'7d'|'30d'|null $preset */
        $preset = $request->validated('preset');
        $from = $preset === null ? $request->validated('from') : null;
        $to = $preset === null ? $request->validated('to') : null;
        $limit = (int) $request->validated('limit', self::LIMIT);
        $cursorMode = ! $request->routeIs('api.*') && ! $request->has('limit');
        $cursor = $cursorMode ? $request->validated('cursor') : null;
        $result = $trail->handle($actorId, $search, $preset, $from === null ? null : (string) $from, $to === null ? null : (string) $to, $limit, $cursor, $cursorMode);
        $entries = $result['trail'];
        $staff = $result['staff'];

        $export = $request->validated('export');
        $resource = new StaffActivityResource([...$entries, 'export' => $export === null ? null : (string) $export, 'viewer_name' => (string) $request->user()?->name, 'search' => $search, 'preset' => $preset, 'from' => $from === null ? null : (string) $from,
            'to' => $to === null ? null : (string) $to, 'limit' => $limit, 'roles' => $staff['roles'], 'permissions' => $staff['allowed_actions'], 'cursor_mode' => $cursorMode]);

        if ($request->routeIs('api.*')) {
            return $resource;
        }

        $props = $resource->resolve($request);
        if ($cursorMode && $cursor !== null) {
            $props['events'] = Inertia::merge($props['events'])->matchOn('cursor_key');
        }

        return Inertia::render('admin/events', $props);
    }

    /** The CSV's columns, in order. */
    private const array COLUMNS = ['id', 'at', 'journal', 'actor', 'actor_kind', 'action', 'target_type', 'target_id', 'target_name', 'reason', 'before', 'after',
        'outcome_status', 'outcome_code'];

    /** Records the export with its reason, then returns to the trail with its download ready. */
    public function requestExport(RequestActivityExportRequest $request, BrowseActivityTrail $trail): RedirectResponse
    {
        /** @var 'today'|'7d'|'30d'|null $preset */
        $preset = $request->validated('preset');
        $from = $preset === null ? $request->validated('from') : null;
        $to = $preset === null ? $request->validated('to') : null;
        $filters = ['q' => trim((string) $request->validated('q', '')), 'preset' => $preset, 'from' => $from === null ? null : (string) $from,
            'to' => $to === null ? null : (string) $to];
        $result = $trail->requestExport((int) $request->user()?->getAuthIdentifier(), $filters, (string) $request->validated('reason'),
            (string) $request->validated('request_id'));
        if ($result['status'] !== 'completed') {
            throw ValidationException::withMessages(['reason' => [$result['code'] === 'REASON_REQUIRED'
                ? 'Write the reason. It is recorded with your name.' : 'This export was already asked for with different details. Start again.']]);
        }

        return redirect()->route('staff.events.index', [...array_filter($filters, fn (?string $value): bool => $value !== null && $value !== ''),
            'export' => (string) $request->validated('request_id')]);
    }

    /** The CSV of an export this staff member requested: every entry its filters cover, with its inputs (ADM-R06). */
    public function export(Request $request, BrowseActivityTrail $trail, string $export): StreamedResponse
    {
        $entries = $trail->export((int) $request->user()?->getAuthIdentifier(), $export);

        return response()->streamDownload(function () use ($entries): void {
            $out = fopen('php://output', 'wb') ?: throw new RuntimeException('The CSV output stream could not be opened.');
            fputcsv($out, self::COLUMNS, escape: '');
            foreach ($entries as $entry) {
                fputcsv($out, array_map(self::cell(...), [$entry['id'], $entry['at'], $entry['journal'], $entry['actor'], $entry['actor_kind'], $entry['code'],
                    $entry['target_type'], $entry['target_id'], $entry['target_name'], $entry['reason'],
                    $entry['before'] === null ? null : json_encode($entry['before'], JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
                    $entry['after'] === null ? null : json_encode($entry['after'], JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
                    $entry['outcome']['status'] ?? null, $entry['outcome']['code'] ?? null]), escape: '');
            }
            fclose($out);
        }, 'rozine-activity-'.now('Africa/Kigali')->format('Y-m-d-His').'.csv', ['Content-Type' => 'text/csv; charset=UTF-8', 'Cache-Control' => 'private, no-store']);
    }

    /** A cell a spreadsheet will not run as a formula. */
    private static function cell(?string $value): string
    {
        $value ??= '';

        return preg_match('/^[=+\-@\t\r]/', $value) === 1 ? "'".$value : $value;
    }
}
