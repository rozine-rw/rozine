<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Str;

/**
 * `AdminCoverageProps` (`staff-coverage-v1`) from the live coverage read. Every district of Rwanda
 * carries the server's count of partners who can take an audit there now, of partners who accept it,
 * of open audits, and its verdict. A district any partner accepts opens `detail`: those partners,
 * each ready or with the reason dispatch passes them over, and a link to their 360. The figures
 * count every district, whatever the search; the search matches the district and its province.
 *
 * @phpstan-import-type District from \App\Application\Auditor\Contracts\AuditCoverage
 */
class StaffCoverageResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var array{districts: list<District>, search: string, district?: string, roles: list<string>, permissions: list<string>} $resource */
        $resource = $this->resource;
        $prefix = $request->routeIs('api.*') ? 'api.v1.' : '';
        $search = $resource['search'];
        $districts = $resource['districts'];
        $count = fn (int $value): array => ['kind' => 'count', 'value' => $value];
        $query = fn (array $more): array => array_filter(['q' => $search, ...$more], fn (string $value): bool => $value !== '');

        $rows = array_map(fn (array $row): array => ['id' => 'dst_'.Str::lower($row['district']), 'district' => $row['district'], 'province' => $row['province'],
            'active_partners' => $row['active_partners'], 'accepting_partners' => count($row['partners']), 'audits_open' => $row['audits_open'],
            'capacity' => $row['covered'] ? 'covered' : 'uncovered',
            'link' => $row['partners'] !== [] ? ['url' => route($prefix.'staff.coverage.index', $query(['district' => $row['district']]), false), 'method' => 'get'] : null],
            $districts);
        $open = array_values(array_filter($districts, fn (array $row): bool => $row['district'] === ($resource['district'] ?? '')))[0] ?? null;

        return ['contract_version' => 'staff-coverage-v1', 'staff_access_version' => 'staff-access-v1', 'server_time' => now()->toIso8601String(),
            'allowed_actions' => [], 'viewer' => (new StaffViewerResource($resource['roles']))->resolve($request),
            'nav' => (new StaffNavigationResource($resource['permissions']))->resolve($request),
            'badges' => ['applications' => null, 'disbursements' => null], 'search' => $search,
            'stats' => [['key' => 'districts', 'value' => $count(count($districts))],
                ['key' => 'uncovered', 'value' => $count(count(array_filter($districts, fn (array $row): bool => ! $row['covered'])))],
                ['key' => 'audits_open', 'value' => $count(array_sum(array_column($districts, 'audits_open')))]],
            'districts' => $search === '' ? $rows : array_values(array_filter($rows,
                fn (array $row): bool => Str::contains($row['district'].' '.$row['province'], $search, true))),
            'detail' => $open === null ? null : ['district' => $open['district'], 'province' => $open['province'],
                'close' => ['url' => route($prefix.'staff.coverage.index', $query([]), false), 'method' => 'get'],
                'partners' => array_map(fn (array $partner): array => ['id' => $partner['party_id'], 'name' => $partner['name'],
                    'status' => self::status($partner['reason']),
                    'link' => ['url' => route($prefix.'staff.auditors.index', ['auditor' => $partner['party_id']], false), 'method' => 'get']], $open['partners'])]];
    }

    /** Why dispatch would pass a partner over, in the words staff act on; `ready` when nothing would. */
    private static function status(?string $reason): string
    {
        return match ($reason) {
            null => 'ready',
            'AUDITOR_UNAVAILABLE' => 'paused',
            'AUDIT_ENGAGEMENT_ACCEPTANCE_REQUIRED' => 'terms',
            'AUDITOR_CAPACITY_REACHED' => 'full',
            'AUDITOR_WEEKLY_LIMIT_REACHED' => 'weekly',
            default => 'standing',
        };
    }
}
