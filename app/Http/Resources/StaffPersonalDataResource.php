<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Arr;
use Illuminate\Support\Str;

/**
 * `AdminPersonalDataProps` (`staff-personal-data-v1`, BRS v4.2 OD-33): every personal-data request
 * with its reference, person, kind, status and 30-day clock, open ones first; the figures count
 * every request, whatever the search, which matches the reference, the name and the e-mail. The
 * open request carries its copy download and, while unanswered, Complete and Refuse; a deletion the
 * account's open items still block offers Refuse only and lists the blockers. The inventory says
 * what is held, where, why and how long.
 *
 * @phpstan-import-type QueueRequest from \App\Application\Identity\Contracts\PersonalDataRequests
 * @phpstan-import-type Category from \App\Domain\Identity\PersonalDataInventory
 */
class StaffPersonalDataResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var array{requests: list<QueueRequest>, inventory: list<Category>, retention_years: int, answer_days: int, search: string, open: string|null, roles: list<string>, permissions: list<string>} $resource */
        $resource = $this->resource;
        $search = $resource['search'];
        $requests = $resource['requests'];
        $count = fn (int $value): array => ['kind' => 'count', 'value' => $value];
        $query = array_filter(['q' => $search === '' ? null : $search]);
        $link = fn (array $extra = []): array => ['url' => route('staff.personal-data.index', [...$query, ...$extra], false), 'method' => 'get'];
        $post = fn (string $name, string $id): array => ['url' => route($name, ['dataRequest' => $id], false), 'method' => 'post'];

        $rows = array_map(fn (array $row): array => ['id' => $row['id'], 'reference' => $row['reference'], 'kind' => $row['kind'], 'status' => $row['status'],
            'person' => $row['person']['name'], 'received_at' => $row['received_at'], 'due_at' => $row['due_at'], 'overdue' => $row['overdue'],
            'link' => $link(['request' => $row['id']])], $requests);
        $open = $resource['open'] === null ? null : Arr::first($requests, fn (array $row): bool => $row['id'] === Str::lower((string) $resource['open']));
        $waiting = $open !== null && $open['status'] === 'received';

        return ['contract_version' => 'staff-personal-data-v1', 'staff_access_version' => 'staff-access-v1', 'server_time' => now()->toIso8601String(),
            'allowed_actions' => [], 'viewer' => (new StaffViewerResource($resource['roles']))->resolve($request),
            'nav' => (new StaffNavigationResource($resource['permissions']))->resolve($request),
            'badges' => ['applications' => null, 'disbursements' => null], 'search' => $search,
            'stats' => [['key' => 'open', 'value' => $count(count(array_filter($requests, fn (array $row): bool => $row['status'] === 'received')))],
                ['key' => 'overdue', 'value' => $count(count(array_filter($requests, fn (array $row): bool => $row['overdue'])))],
                ['key' => 'answered', 'value' => $count(count(array_filter($requests, fn (array $row): bool => $row['status'] !== 'received')))]],
            'requests' => $search === '' ? $rows : array_values(array_filter($rows, fn (array $row): bool => Str::contains($row['reference'].' '.$row['person'].' '
                .(Arr::first($requests, fn (array $listed): bool => $listed['id'] === $row['id'])['person']['email'] ?? ''), $search, true))),
            'request' => $open === null ? null : [...Arr::except($open, ['blockers']),
                'blockers' => array_map(fn (array $blocker): array => ['code' => $blocker['code'], 'role' => $blocker['role']], $open['blockers']),
                'close' => $link(),
                'copy' => ['url' => route('staff.personal-data.copy', ['dataRequest' => $open['id']], false), 'method' => 'get'],
                'complete' => $waiting && $open['blockers'] === [] ? $post('staff.personal-data.complete', $open['id']) : null,
                'refuse' => $waiting ? $post('staff.personal-data.refuse', $open['id']) : null],
            'inventory' => $resource['inventory'], 'retention_years' => $resource['retention_years'], 'answer_days' => $resource['answer_days'],
            'log' => ['url' => route('staff.personal-data.log', [], false), 'method' => 'post']];
    }
}
