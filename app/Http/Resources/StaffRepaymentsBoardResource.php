<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Str;

/**
 * `AdminServicingProps` from the `staff-servicing-read-v1` snapshot (#841). Each repaying note
 * becomes one row, latest first by days past due; a note whose servicing cannot be read stays
 * listed as unavailable and never counts as current. Search matches the note title or id and the
 * Business's name or id. The portfolio figures are the server's: an
 * incomplete read shows PAR30 as unavailable, not zero. The `arrears` board (Risk Center) keeps only
 * the notes that are late or cannot be read, and counts how many are late.
 *
 * @phpstan-import-type Statement from \App\Application\Business\Contracts\ServicingStatements
 */
class StaffRepaymentsBoardResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var array{mode: string, as_of: string, notes: list<array<string, mixed>>, coverage: array<string, mixed>, par30: array<string, mixed>,
         *     pd: array<string, mixed>, unavailable_capabilities: list<string>, board: 'repayments'|'arrears', business_names: array<string, string>, search: string, roles: list<string>, permissions: list<string>} $resource */
        $resource = $this->resource;
        $search = $resource['search'];
        $names = $resource['business_names'];

        $rows = array_map(function (array $note) use ($names): array {
            /** @var Statement|null $statement */
            $statement = $note['statement'];
            $servicing = $statement['servicing'] ?? null;
            $next = $servicing['next'] ?? null;

            $businessId = (string) $note['business_id'];

            return ['id' => (string) $note['note_id'], 'title' => $statement['note']['title'] ?? null,
                'business_id' => $businessId, 'business' => $names[$businessId] ?? null,
                'availability' => $note['availability'], 'reason' => $note['reason'],
                'state' => $servicing['state'] ?? null, 'dpd' => $servicing['dpd'] ?? null,
                'next_due_on' => $next['due_on'] ?? null, 'next_amount' => $next['amounts']['total'] ?? null,
                'principal_outstanding' => $note['principal_outstanding'] ?? null,
                'repaid_pct' => $servicing['progress']['repaid_pct'] ?? null,
                'payments_made' => $servicing['progress']['payments_made'] ?? null,
                'payments_total' => $servicing['progress']['payments_total'] ?? null,
                'policy_stage_due' => $note['policy_stage_due'],
                'link' => ['url' => route('staff.businesses.index', ['business' => $businessId], false), 'method' => 'get']];
        }, $resource['notes']);
        if ($resource['board'] === 'arrears') {
            $rows = array_values(array_filter($rows, fn (array $row): bool => $row['availability'] === 'unavailable' || ($row['dpd'] ?? 0) > 0));
        }
        // Latest first; an unreadable note leads, since nothing about it can be shown as current.
        usort($rows, fn (array $a, array $b): int => [$a['availability'] === 'unavailable' ? 0 : 1, -($a['dpd'] ?? -1), $a['id']]
            <=> [$b['availability'] === 'unavailable' ? 0 : 1, -($b['dpd'] ?? -1), $b['id']]);

        return ['contract_version' => 'staff-servicing-read-v1', 'staff_access_version' => 'staff-access-v1', 'server_time' => now()->toIso8601String(),
            'allowed_actions' => [], 'viewer' => (new StaffViewerResource($resource['roles']))->resolve($request),
            'nav' => (new StaffNavigationResource($resource['permissions']))->resolve($request),
            'badges' => ['applications' => null, 'disbursements' => null], 'board' => $resource['board'], 'search' => $search,
            'in_arrears' => count(array_filter($rows, fn (array $row): bool => ($row['dpd'] ?? 0) > 0)),
            'mode' => $resource['mode'], 'as_of' => $resource['as_of'], 'coverage' => $resource['coverage'], 'par30' => $resource['par30'],
            'pd' => $resource['pd'], 'unavailable_capabilities' => $resource['unavailable_capabilities'],
            'notes' => $search === '' ? $rows : array_values(array_filter($rows,
                fn (array $row): bool => Str::contains(implode(' ', [$row['title'] ?? '', $row['id'], $row['business'] ?? '', $row['business_id']]), $search, true)))];
    }
}
