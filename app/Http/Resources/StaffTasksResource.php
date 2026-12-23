<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Str;

/**
 * `AdminTasksProps` (`staff-tasks-v1`): the open tasks under one filter, with how many are needed from
 * the viewer, from everyone, from each role and from each staff member. A person's count holds what
 * they can do now, so a founder who already decided a policy change no longer has it. Each task opens
 * the page that handles it, where the viewer may open that page.
 *
 * The search matches the subject and the names of the people it is needed from; the counts are of what
 * the search matches.
 *
 * @phpstan-import-type Task from \App\Application\Operations\BrowseStaffTasks
 * @phpstan-import-type StaffRow from \App\Application\Identity\Contracts\StaffDirectoryStore
 *
 * @phpstan-type Page array{tasks: list<Task>, staff: list<StaffRow>, workable: list<string>, for: string, viewer_id: int, search: string, limit: int, roles: list<string>, permissions: list<string>}
 */
class StaffTasksResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var Page $page */
        $page = $this->resource;
        $search = $page['search'];
        $matched = $search === '' ? $page['tasks'] : array_values(array_filter($page['tasks'], fn (array $task): bool => Str::contains(
            $task['subject'].' '.implode(' ', array_column($task['people'], 'name')), $search, true)));
        $needed = fn (string $for): array => array_values(array_filter($matched, fn (array $task): bool => match (true) {
            $for === 'all' => true,
            $for === 'me' => self::neededFrom($task, $page['viewer_id']),
            ctype_digit($for) => self::neededFrom($task, (int) $for),
            default => in_array($for, $task['roles'], true),
        }));
        $query = array_filter(['q' => $search]);
        $link = fn (array $extra): array => ['url' => route('staff.tasks.index', [...$query, ...$extra], false), 'method' => 'get'];
        $chip = fn (string $for): array => ['key' => $for, 'count' => array_sum(array_column($needed($for), 'count')),
            'link' => $link($for === 'me' ? [] : ['for' => $for]), 'active' => $for === $page['for']];
        $listed = $needed($page['for']);

        return ['contract_version' => 'staff-tasks-v1', 'server_time' => now()->toIso8601String(),
            'viewer' => (new StaffViewerResource($page['roles']))->resolve($request),
            'nav' => (new StaffNavigationResource($page['permissions']))->resolve($request),
            'badges' => ['applications' => null, 'disbursements' => null, 'tasks' => $chip('me')['count']], 'search' => $search,
            'scopes' => [$chip('me'), $chip('all')], 'by_role' => array_map($chip, $page['workable']),
            'by_person' => array_map(fn (array $member): array => [...$chip((string) $member['user_id']), 'name' => $member['name']], $page['staff']),
            'tasks' => array_map(fn (array $task): array => [...array_diff_key($task, ['target' => true, 'people' => true, 'owner' => true]),
                'owner' => $task['owner']['name'] ?? null, 'people' => array_column($task['people'], 'name'),
                'mine' => self::neededFrom($task, $page['viewer_id']), 'link' => self::open($task, $page['permissions'])],
                array_slice($listed, 0, $page['limit'])),
            'pagination' => ['next' => count($listed) > $page['limit'] && $page['limit'] < 1000
                ? $link([...($page['for'] === 'me' ? [] : ['for' => $page['for']]), 'limit' => 1000]) : null]];
    }

    /** @param  Task  $task */
    private static function neededFrom(array $task, int $userId): bool
    {
        return in_array($userId, array_column($task['people'], 'id'), true);
    }

    /**
     * The page that handles a task, at the task itself where that page can open one. The task that
     * stands for the rest of a long queue opens the queue.
     *
     * @param  Task  $task
     * @param  list<string>  $permissions
     * @return array{url: string, method: string}|null
     */
    private static function open(array $task, array $permissions): ?array
    {
        [$kind, $target] = [$task['kind'], $task['target']];
        $id = Str::after($task['id'], ':');
        $one = $task['count'] === 1;
        $route = fn (string $name, array $query = []): array => ['url' => route($name, $query, false), 'method' => 'get'];
        // An exception's row carries the end of its id as its reference, after a prefix for its kind.
        $exception = fn (string $of, string $prefix): array => $route('staff.exceptions.index', ['kind' => $of, 'q' => $prefix.Str::upper(Str::substr($id, -6))]);

        return match ($kind) {
            'policy_change' => $route('staff.sections.show', ['section' => 'policies']),
            'staff_access' => $route('staff.staff.index'),
            'application' => $route('staff.applications.index', $one ? ['application' => $id] : []),
            'identity' => isset($target['verification']) ? $route('staff.investor-verifications.index', $target) : $route('staff.users.index', ['kyc' => 'in_review', ...$target]),
            'business_application', 'institution_application' => $route('staff.businesses.index', $one ? ['application' => $id] : []),
            'auditor_application' => $route('staff.auditors.index', $one ? ['application' => $id] : []),
            'auditor_licence' => $route('staff.auditors.show', ['auditor' => $id]),
            'complaint_acknowledge', 'complaint_resolve' => $route('staff.complaints.index', ['complaint' => $id]),
            'personal_data_export', 'personal_data_erasure' => $route('staff.personal-data.index'),
            'audit_partner', 'audit_overdue', 'audit_dispute' => in_array('businesses.view', $permissions, true)
                ? $route('staff.businesses.show', $target) : $route('staff.audits.index'),
            'exception_variance' => $route('staff.exceptions.index', ['kind' => 'variance', 'q' => (string) $task['subject']]),
            'exception_halt' => $exception('halt', 'HLD-'),
            'exception_cart_release' => $exception('cart_release', 'CRT-'),
            'exception_disbursement' => $exception('disbursement', 'RSE-'),
            'exception_screening' => $exception('screening', 'SCR-'),
            'legal_consent', 'legal_auditor_terms' => $route('staff.sections.show', ['section' => 'app-control', 'tab' => 'legal']),
            default => null,
        };
    }
}
