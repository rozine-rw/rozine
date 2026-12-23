<?php

declare(strict_types=1);

namespace App\Application\Operations;

use App\Application\Auditor\Contracts\AuditorDirectoryStore;
use App\Application\Auditor\Contracts\AuditReportRegisterStore;
use App\Application\Business\Contracts\StaffApplicationQueue;
use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Identity\Contracts\Complaints;
use App\Application\Identity\Contracts\InvestorVerificationReviewStore;
use App\Application\Identity\Contracts\PersonalDataRequests;
use App\Application\Identity\Contracts\RoleApplicationStore;
use App\Application\Identity\Contracts\StaffDirectoryStore;
use App\Application\Identity\Contracts\UserDirectoryStore;
use App\Application\Identity\PublishLegalTexts;
use App\Application\Operations\Contracts\ExceptionActions;
use App\Application\Operations\Contracts\PolicyChangeStore;
use App\Domain\Identity\StaffPermission;
use Carbon\CarbonImmutable;

/**
 * Tasks (`admin.open`; Erastus, 23 Dec 2026): what the console needs from each staff member and each
 * role. Nothing is stored here: every task is an open item of a queue that already exists, so it
 * appears when that queue gains it and goes when somebody handles it there.
 *
 * A task is needed from the roles that hold the permission its decision takes, and from the enabled
 * people in those roles, less anyone barred from it: a founder who already decided a policy change,
 * and whoever asked for or would receive a staff access approval. An exception, late complaint or
 * audit with an owner (#813) is needed from that owner alone, while they may still do it. When nobody
 * is left, `people` is empty and the page says that nobody can do it yet. The CMA supervisor seat only
 * reads (BRS ADM-R06), so nothing is ever needed from it.
 *
 * A viewer sees the tasks of the queues they may read, never a count or a name from another queue.
 * The long review queues send their first items one by one and the rest as one task with a count.
 *
 * @phpstan-import-type StaffRow from StaffDirectoryStore
 * @phpstan-import-type State from ExceptionActions
 *
 * @phpstan-type Person array{id: int, name: string}
 * @phpstan-type PolicyStep array{key: string, unit: string, options: list<string>|null, zero: string|null, from: int, to: int}
 * @phpstan-type Task array{
 *     id: string, kind: string, subject: string|null, policy: PolicyStep|null, count: int, opened_at: string|null, due_at: string|null, overdue: bool,
 *     owner: Person|null, people: list<Person>, roles: list<string>, target: array<string, string>
 * }
 */
final class BrowseStaffTasks
{
    /** The most items a review queue lists one by one. */
    public const int LISTED = 100;

    /** The read-only seat, which never works a task. */
    private const string READ_ONLY = 'supervisor';

    /** @var list<StaffRow> */
    private array $staffRows = [];

    /** @var array<string, list<string>> */
    private array $grants = [];

    /** @var array<string, State> */
    private array $states = [];

    public function __construct(private AuthorizeStaffPermission $staff, private StaffDirectoryStore $directory, private PolicyChangeStore $policies,
        private StaffApplicationQueue $applications, private InvestorVerificationReviewStore $verifications, private UserDirectoryStore $users,
        private RoleApplicationStore $roleApplications, private AuditorDirectoryStore $auditors, private Complaints $complaints,
        private PersonalDataRequests $personalData, private AuditReportRegisterStore $audits, private BrowseExceptions $exceptions,
        private ExceptionActions $handling, private PublishLegalTexts $legal) {}

    /** @return array{tasks: list<Task>, staff: list<StaffRow>, workable: list<string>} every open task, who may take one and the roles that may */
    public function handle(int $actorId): array
    {
        $this->staff->check($actorId, 'admin.open');
        $permissions = $this->staff->permissions($actorId);
        $this->staffRows = array_values(array_filter($this->directory->directory('active', '')['rows'],
            fn (array $row): bool => ! in_array(self::READ_ONLY, $row['roles'], true)));
        $this->grants = array_map(fn (array $roles): array => array_values(array_diff($roles, [self::READ_ONLY])),
            array_column($this->directory->permissions(), 'roles', 'key'));
        $this->states = $this->handling->states();
        $may = fn (string $permission): bool => in_array($permission, $permissions, true);

        $tasks = [
            ...$this->policyChanges($actorId),
            ...($may('staff.manage') ? $this->staffAccess() : []),
            ...($may('applications.review') ? $this->applications() : []),
            ...($may('investors.verify') ? $this->identities($actorId) : []),
            ...($may('businesses.verify') ? $this->roleApplications($actorId, 'business', 'businesses.verify') : []),
            ...($may('audit.partners.verify') ? [...$this->roleApplications($actorId, 'auditor', 'audit.partners.verify'), ...$this->licences()] : []),
            ...($may('complaints.answer') ? $this->complaints() : []),
            ...($may('personal_data.handle') ? $this->personalData($actorId) : []),
            ...($may('audit.reports.view') ? $this->audits() : []),
            ...($may('exceptions.view') ? $this->exceptions($actorId) : []),
            ...($may('consent.documents.record') ? $this->legalTexts() : []),
        ];
        // Overdue first, then by the nearest deadline, then whatever has waited longest.
        usort($tasks, fn (array $a, array $b): int => [! $a['overdue'], $a['due_at'] === null, $a['due_at'] ?? '', $a['opened_at'] === null, $a['opened_at'] ?? '', $a['id']]
            <=> [! $b['overdue'], $b['due_at'] === null, $b['due_at'] ?? '', $b['opened_at'] === null, $b['opened_at'] ?? '', $b['id']]);

        return ['tasks' => $tasks, 'staff' => $this->staffRows, 'workable' => array_values(array_diff(StaffPermission::roles(), [self::READ_ONLY]))];
    }

    /** How many tasks are needed from this staff member now. */
    public function mine(int $actorId): int
    {
        return array_sum(array_map(fn (array $task): int => in_array($actorId, array_column($task['people'], 'id'), true) ? $task['count'] : 0, $this->handle($actorId)['tasks']));
    }

    /** @return list<Task> */
    private function policyChanges(int $actorId): array
    {
        $tasks = [];
        foreach ($this->policies->board($actorId)['settings'] as $setting) {
            $change = $setting['pending'];
            if ($change === null) {
                continue;
            }
            $tasks[] = $this->task('policy_change', $change['id'], 'policies.approve', null, $change['proposed_at'], barred: $this->policies->decided($change['id']),
                policy: ['key' => $setting['key'], 'unit' => $setting['unit'], 'options' => $setting['options'], 'zero' => $setting['zero'],
                    'from' => $change['from_value'], 'to' => $change['to_value']]);
        }

        return $tasks;
    }

    /** @return list<Task> */
    private function staffAccess(): array
    {
        return array_map(fn (array $proposal): array => $this->task('staff_access', $proposal['id'], 'staff.manage', $proposal['recipient'], null,
            barred: [$proposal['requester_id'], $proposal['recipient_id']]), $this->directory->pending());
    }

    /** @return list<Task> */
    private function applications(): array
    {
        $queue = $this->applications->page('pending', '', null, self::LISTED, null);
        /** @var list<array{id: string, business: string, submitted_at: string}> $entries */
        $entries = $queue['entries'];
        /** @var array{pending: int} $counts */
        $counts = $queue['counts'];

        return $this->listed('application', 'applications.review', $counts['pending'], array_map(fn (array $entry): array => $this->task('application', $entry['id'],
            'applications.review', $entry['business'], $entry['submitted_at']), $entries));
    }

    /**
     * Identity checks open on the account's own drawer, where KYC is decided (Erastus, 23 Nov 2026).
     *
     * @return list<Task>
     */
    private function identities(int $actorId): array
    {
        $queue = $this->verifications->queue($actorId, 'submitted', '', null, self::LISTED);
        $accounts = $queue['entries'] === [] ? [] : array_column($this->users->directory('all', 'in_review', 'oldest', '', 5 * self::LISTED)['rows'], 'id', 'email');

        return $this->listed('identity', 'investors.verify', $queue['counts']['submitted'], array_map(fn (array $entry): array => $this->task('identity', $entry['id'],
            'investors.verify', $entry['name'], $entry['submitted_at'],
            target: isset($accounts[$entry['email']]) ? ['user' => (string) $accounts[$entry['email']]] : ['verification' => $entry['id']]), $queue['entries']));
    }

    /**
     * @param  'business'|'auditor'  $role
     * @return list<Task>
     */
    private function roleApplications(int $actorId, string $role, string $permission): array
    {
        $queue = $this->roleApplications->queue($actorId, $role, 'submitted', '', self::LISTED);

        return $this->listed($role.'_application', $permission, $queue['counts']['submitted'] ?? 0, array_map(fn (array $entry): array => $this->task(
            $entry['role'].'_application', $entry['id'], $permission, $entry['company'] ?? $entry['name'], $entry['submitted_at']), $queue['entries']));
    }

    /** @return list<Task> */
    private function licences(): array
    {
        return array_map(fn (array $entry): array => $this->task('auditor_licence', $entry['party_id'], 'audit.partners.verify', $entry['name'], $entry['submitted_at']),
            $this->auditors->directory('all', '', 1)['queue']);
    }

    /** @return list<Task> */
    private function complaints(): array
    {
        $tasks = [];
        foreach ($this->complaints->all() as $complaint) {
            if ($complaint['status'] === 'resolved') {
                continue;
            }
            $acknowledged = $complaint['acknowledged_at'] !== null;
            $tasks[] = $this->task($acknowledged ? 'complaint_resolve' : 'complaint_acknowledge', $complaint['id'], 'complaints.answer',
                $complaint['customer'].' · '.$complaint['reference'], $complaint['opened_at'], $acknowledged ? $complaint['resolve_by'] : $complaint['acknowledge_by'],
                ownedAs: 'complaint');
        }

        return $tasks;
    }

    /** @return list<Task> */
    private function personalData(int $actorId): array
    {
        $open = array_filter($this->personalData->queue($actorId), fn (array $request): bool => $request['status'] === 'received');

        return array_values(array_map(fn (array $request): array => $this->task('personal_data_'.$request['kind'], $request['id'], 'personal_data.handle',
            $request['person']['name'].' · '.$request['reference'], $request['received_at'], $request['due_at']), $open));
    }

    /**
     * Audits staff have to move themselves: one no partner can take, one past its due date, and a
     * disputed report waiting for a ruling. An audit resolved on Exceptions is done.
     *
     * @return list<Task>
     */
    private function audits(): array
    {
        $now = now()->toDateTimeImmutable();
        $rows = [
            ...array_map(fn (array $row): array => [...$row, 'task' => $row['status'] === 'operations' ? 'audit_partner' : null], $this->audits->waiting($now)),
            ...array_map(fn (array $row): array => [...$row, 'task' => match (true) {
                $row['status'] === 'overdue' => 'audit_overdue',
                // A Flash visit that failed stays escalated for good, with no report to rule on.
                $row['report_id'] !== null && in_array($row['status'], ['disputed', 'escalated'], true) => 'audit_dispute',
                default => null,
            }], $this->audits->register($now)),
        ];
        $tasks = [];
        foreach ($rows as $row) {
            if ($row['task'] === null || ($this->states['audit:'.$row['assignment_id']]['resolution'] ?? null) !== null) {
                continue;
            }
            $tasks[] = $this->task($row['task'], $row['assignment_id'], 'audit.assignments.manage', $row['business'], null,
                $row['task'] === 'audit_dispute' ? null : $row['due_at'], ownedAs: 'audit', target: ['business' => $row['business_id']]);
        }

        return $tasks;
    }

    /**
     * Every open exception but the late complaints and audits, which are tasks of their own queues.
     *
     * @return list<Task>
     */
    private function exceptions(int $actorId): array
    {
        $open = $this->exceptions->handle($actorId);
        $task = fn (string $kind, string $id, ?string $subject, string $opened, ?string $due, string $permission = 'exceptions.view'): array => $this->task(
            'exception_'.$kind, $id, $permission, $subject, $opened, $due, ownedAs: $kind);

        return [
            ...array_map(fn (array $row): array => $task('variance', $row['id'], $row['reference'], $row['opened_at'], $row['deadline']), $open['variances']),
            ...array_map(fn (array $row): array => $task('halt', $row['id'], $row['name'], $row['effective_at'], $row['deadline']), $open['halts']),
            ...array_map(fn (array $row): array => $task('cart_release', $row['checkout_id'], $row['investor'], $row['settles_at'], $row['deadline'], 'cart.releases.resolve'),
                $open['cart_releases']),
            ...array_map(fn (array $row): array => $task('disbursement', $row['id'], $row['business'], $row['funded_at'], $row['deadline']), $open['disbursements']),
            ...array_map(fn (array $row): array => $task('screening', $row['id'], $row['name'], $row['opened_at'], null, 'screening.clear'), $open['screenings']),
        ];
    }

    /** @return list<Task> */
    private function legalTexts(): array
    {
        return array_map(fn (array $set): array => $this->task('legal_'.$set['key'], $set['key'], 'consent.documents.record', null, null),
            array_values(array_filter($this->legal->board(), fn (array $set): bool => $set['pending'])));
    }

    /**
     * One queue's tasks: the items listed one by one, then what is left as one task with its count.
     *
     * @param  list<Task>  $tasks
     * @return list<Task>
     */
    private function listed(string $kind, string $permission, int $total, array $tasks): array
    {
        $more = $total - count($tasks);

        return $more > 0 && count($tasks) >= self::LISTED ? [...$tasks, [...$this->task($kind, 'more', $permission, null, null), 'count' => $more]] : $tasks;
    }

    /**
     * @param  string  $permission  the permission its decision takes
     * @param  list<int>  $barred  who holds the permission but may not take this decision
     * @param  string|null  $ownedAs  the exceptions queue's name for it, where it can have an owner
     * @param  PolicyStep|null  $policy
     * @param  array<string, string>  $target  what its page needs to open it, beyond its own id
     * @return Task
     */
    private function task(string $kind, string $id, string $permission, ?string $subject, ?string $openedAt, ?string $dueAt = null, array $barred = [],
        ?string $ownedAs = null, ?array $policy = null, array $target = []): array
    {
        $utc = fn (?string $at): ?string => $at === null || $at === '' ? null : CarbonImmutable::parse($at)->utc()->format('Y-m-d\TH:i:s\Z');
        $due = $utc($dueAt);
        $roles = $this->grants[$permission] ?? [];
        $people = [];
        foreach ($this->staffRows as $row) {
            if (array_intersect($row['roles'], $roles) !== [] && ! in_array($row['user_id'], $barred, true)) {
                $people[] = ['id' => $row['user_id'], 'name' => $row['name']];
            }
        }
        $owner = $ownedAs === null ? null : $this->owner($ownedAs, $id, $people);

        return ['id' => $kind.':'.$id, 'kind' => $kind, 'subject' => $subject, 'policy' => $policy, 'count' => 1, 'opened_at' => $utc($openedAt), 'due_at' => $due,
            'overdue' => $due !== null && CarbonImmutable::parse($due)->lessThanOrEqualTo(now()), 'owner' => $owner, 'people' => $owner === null ? $people : [$owner],
            'roles' => $roles, 'target' => $target];
    }

    /**
     * Who an item is assigned to on Exceptions, while they may still do it. An owner who left the
     * console or lost the role no longer holds it back from everyone else.
     *
     * @param  list<Person>  $people
     * @return Person|null
     */
    private function owner(string $kind, string $id, array $people): ?array
    {
        $owner = $this->states[$kind.':'.strtolower($id)]['owner'] ?? null;

        return $owner !== null && in_array($owner['id'], array_column($people, 'id'), true) ? ['id' => $owner['id'], 'name' => $owner['name']] : null;
    }
}
