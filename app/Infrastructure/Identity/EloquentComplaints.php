<?php

declare(strict_types=1);

namespace App\Infrastructure\Identity;

use App\Application\Business\WithBusinessAuthority;
use App\Application\Identity\AuthorizeActiveRole;
use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Identity\Contracts\ComplaintAlerts;
use App\Application\Identity\Contracts\Complaints;
use App\Application\Identity\Contracts\PartyNotices;
use App\Application\Operations\Contracts\OperationJournal;
use App\Application\Operations\Contracts\PolicySettings;
use App\Domain\Identity\Complaint as ComplaintRules;
use App\Domain\Identity\PartyNoticeKind;
use App\Domain\Operations\CommandRejection;
use App\Domain\Operations\OperationResult;
use App\Models\Complaint;
use App\Models\ComplaintEvent;
use App\Models\ComplaintMessage;
use App\Models\User;
use Carbon\CarbonImmutable;
use Closure;
use DateTimeImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * The complaints adapter. A customer's write is journaled under their Party and a staff write
 * under the staff member; the permitted input keeps only a digest of the text, which is personal
 * data. Each write locks the complaint, so a message never lands after its resolution. Every staff
 * message records an in-app notice for the complaint's Party: answered, or resolved; so does an
 * acknowledgement. A complaint is acknowledged by its acknowledgement or by the first staff message,
 * whichever came first. Escalations and recorded breaches are for staff only; an escalation e-mails
 * complaint handlers once it is committed, so a replay never e-mails again.
 *
 * @phpstan-import-type Thread from Complaints
 * @phpstan-import-type StaffThread from Complaints
 * @phpstan-import-type Overdue from Complaints
 * @phpstan-import-type Escalation from Complaints
 */
final class EloquentComplaints implements Complaints
{
    public function __construct(private AuthorizeActiveRole $authority, private WithBusinessAuthority $business, private AuthorizeStaffPermission $staff,
        private OperationJournal $journal, private PartyNotices $notices, private ComplaintAlerts $alerts, private PolicySettings $policies) {}

    public function open(int $userId, string $requestId, string $body): array
    {
        return $this->authority->handle($userId, 'investor', null, null,
            fn (array $identity): array => $this->opened((string) $identity['party']['id'], 'investor', $userId, $requestId, $body));
    }

    public function reply(int $userId, string $requestId, string $complaintId, string $body): array
    {
        return $this->authority->handle($userId, 'investor', null, null,
            fn (array $identity): array => $this->replied((string) $identity['party']['id'], 'investor', $userId, $requestId, $complaintId, $body));
    }

    public function openForBusiness(int $userId, int $contextRevision, string $businessId, string $requestId, string $body): array
    {
        return $this->business->handle($userId, $contextRevision, $businessId, 'business.view', null,
            fn (array $business): array => $this->opened($business['entity_party_id'], 'business', $userId, $requestId, $body));
    }

    public function replyForBusiness(int $userId, int $contextRevision, string $businessId, string $requestId, string $complaintId, string $body): array
    {
        return $this->business->handle($userId, $contextRevision, $businessId, 'business.view', null,
            fn (array $business): array => $this->replied($business['entity_party_id'], 'business', $userId, $requestId, $complaintId, $body));
    }

    public function forBusiness(int $userId, int $contextRevision, string $businessId): array
    {
        return $this->business->handle($userId, $contextRevision, $businessId, 'business.view', null,
            fn (array $business): array => $this->threads($business['entity_party_id'], 'business'));
    }

    public function forInvestor(int $userId): array
    {
        $partyId = User::query()->whereKey($userId)->value('party_id');

        return is_string($partyId) ? $this->threads($partyId, 'investor') : [];
    }

    public function answer(int $staffId, string $requestId, string $complaintId, string $body, bool $resolves): array
    {
        try {
            return DB::transaction(fn (): array => $this->staff->handle($staffId, 'complaints.answer', fn (): array => $this->journal->execute('staff:'.$staffId, $staffId,
                $resolves ? 'complaint.resolve' : 'complaint.answer', $requestId, 'complaint', $complaintId, ['body_sha256' => hash('sha256', $body)],
                static function (): void {}, function (string $operationId) use ($staffId, $complaintId, $body, $resolves): OperationResult {
                    $complaint = $this->openComplaint(Complaint::query(), $complaintId);
                    $this->admissible($body);
                    $message = $this->message($complaint, 'staff', $staffId, $resolves, $body, $operationId, CarbonImmutable::now('UTC'));
                    $this->notices->record($complaint->party_id, $resolves ? PartyNoticeKind::ComplaintResolved : PartyNoticeKind::ComplaintAnswered,
                        ['reference' => $complaint->reference], 'complaint-message:'.$message->id);

                    return new OperationResult($resolves ? 'COMPLAINT_RESOLVED' : 'COMPLAINT_ANSWERED', ['complaint_id' => $complaint->id,
                        'reference' => $complaint->reference], 1);
                })), 3);
        } catch (CommandRejection $exception) {
            return ['status' => 'rejected', 'code' => $exception->reason, 'field_errors' => $exception->fieldErrors, 'http_status' => $exception->status];
        }
    }

    public function acknowledge(int $staffId, string $requestId, string $complaintId): array
    {
        return $this->staffStep($staffId, 'complaint.acknowledge', $requestId, $complaintId, [],
            function (Complaint $complaint, string $operationId) use ($staffId): OperationResult {
                if ($this->acknowledged($complaint->id)) {
                    throw new CommandRejection('COMPLAINT_ALREADY_ACKNOWLEDGED', 409);
                }
                $event = $this->event($complaint, ['kind' => 'acknowledge', 'actor_user_id' => $staffId, 'operation_id' => $operationId]);
                $this->notices->record($complaint->party_id, PartyNoticeKind::ComplaintAcknowledged, ['reference' => $complaint->reference],
                    'complaint-event:'.$event->id);

                return new OperationResult('COMPLAINT_ACKNOWLEDGED', ['complaint_id' => $complaint->id, 'reference' => $complaint->reference], 1);
            });
    }

    public function escalate(int $staffId, string $requestId, string $complaintId, string $level, string $reason): array
    {
        return $this->staffStep($staffId, 'complaint.escalate', $requestId, $complaintId, ['level' => $level, 'reason_sha256' => hash('sha256', $reason)],
            function (Complaint $complaint, string $operationId) use ($staffId, $level, $reason): OperationResult {
                $refusal = ComplaintRules::reasonRefusal($reason);
                if ($refusal !== null) {
                    throw new CommandRejection('VALIDATION_FAILED', 422, fieldErrors: ['reason' => [$refusal]]);
                }
                $reached = ComplaintEvent::query()->where('complaint_id', $complaint->id)->where('kind', 'escalate')->pluck('level')->all();
                $rank = array_search($level, ComplaintRules::ESCALATION_LEVELS, true);
                $highest = max([-1, ...array_map(fn (mixed $reachedLevel): int => (int) array_search($reachedLevel, ComplaintRules::ESCALATION_LEVELS, true), $reached)]);
                if ($rank === false || $rank <= $highest) {
                    throw new CommandRejection('ESCALATION_NOT_HIGHER', 409);
                }
                $this->event($complaint, ['kind' => 'escalate', 'level' => $level, 'reason' => $reason, 'actor_user_id' => $staffId, 'operation_id' => $operationId]);
                DB::afterCommit(fn () => $this->alerts->escalated($complaint->id, $complaint->reference, $level, $staffId));

                return new OperationResult('COMPLAINT_ESCALATED', ['complaint_id' => $complaint->id, 'reference' => $complaint->reference, 'level' => $level], 1);
            });
    }

    public function recordBreaches(DateTimeImmutable $at): array
    {
        return DB::transaction(function () use ($at): array {
            $recorded = [];
            foreach ($this->late($at) as $late) {
                $inserted = DB::table('complaint_events')->insertOrIgnore(['id' => strtolower((string) Str::ulid()), 'complaint_id' => $late['id'], 'kind' => 'breach',
                    'stage' => $late['stage'], 'created_at' => CarbonImmutable::instance($at)->utc()]);
                if ($inserted === 1) {
                    $recorded[] = $late;
                }
            }

            return $recorded;
        });
    }

    public function all(): array
    {
        $complaints = Complaint::query()->with(['messages', 'events'])->orderByDesc('created_at')->orderByDesc('id')->get();
        $customer = $this->customers($complaints->all());
        $actors = User::query()->whereKey($complaints->flatMap(fn (Complaint $complaint): array => $complaint->events->pluck('actor_user_id')->filter()->all())->unique()->all())
            ->pluck('name', 'id');
        $threads = array_map(fn (Complaint $complaint): array => [...$this->thread($complaint), 'party_id' => $complaint->party_id, 'role' => $complaint->role,
            'customer' => $customer($complaint), 'escalations' => $this->escalations($complaint, $actors->all())], $complaints->all());
        usort($threads, fn (array $a, array $b): int => ($a['status'] === 'resolved') <=> ($b['status'] === 'resolved'));

        return $threads;
    }

    public function overdue(DateTimeImmutable $at): array
    {
        $staffed = ComplaintMessage::query()->select('complaint_id')->where('author', 'staff');
        $resolved = ComplaintMessage::query()->select('complaint_id')->where('resolves', true);
        $complaints = Complaint::query()
            ->whereNotIn('complaints.id', $resolved)
            ->where(fn (Builder $query) => $query->where(fn (Builder $late) => $late->whereNotIn('complaints.id', $staffed)
                ->whereNotIn('complaints.id', ComplaintEvent::query()->select('complaint_id')->where('kind', 'acknowledge'))
                ->where('complaints.acknowledge_by', '<=', $at))
                ->orWhere('complaints.resolve_by', '<=', $at))
            ->orderBy('complaints.created_at')->orderBy('complaints.id')
            ->get(['complaints.id', 'complaints.reference', 'complaints.party_id', 'complaints.role', 'complaints.opened_by_user_id', 'complaints.acknowledge_by',
                'complaints.resolve_by']);
        $customer = $this->customers($complaints->all());
        $ids = $complaints->pluck('id');
        $acknowledged = ComplaintMessage::query()->where('author', 'staff')->whereIn('complaint_id', $ids)->pluck('complaint_id')
            ->merge(ComplaintEvent::query()->where('kind', 'acknowledge')->whereIn('complaint_id', $ids)->pluck('complaint_id'))->unique()->flip();

        return array_values(array_map(function (Complaint $complaint) use ($acknowledged, $customer): array {
            $stage = isset($acknowledged[$complaint->id]) ? 'resolve' : 'acknowledge';

            return ['id' => $complaint->id, 'reference' => $complaint->reference, 'party_id' => $complaint->party_id, 'role' => $complaint->role,
                'customer' => $customer($complaint), 'stage' => $stage,
                'due_at' => ($stage === 'resolve' ? $complaint->resolve_by : $complaint->acknowledge_by)->toIso8601String()];
        }, $complaints->all()));
    }

    /**
     * Every clock each unresolved complaint is past at this instant: its acknowledgement clock while
     * it is not acknowledged, and its resolution clock.
     *
     * @return list<Overdue>
     */
    private function late(DateTimeImmutable $at): array
    {
        $overdue = $this->overdue($at);
        $pastResolution = Complaint::query()->whereKey(array_column($overdue, 'id'))->where('resolve_by', '<=', $at)->get(['id', 'resolve_by'])->keyBy('id');
        $late = [];
        foreach ($overdue as $complaint) {
            if ($complaint['stage'] === 'acknowledge') {
                $late[] = $complaint;
            }
            $resolution = $pastResolution->get($complaint['id']);
            if ($resolution instanceof Complaint) {
                $late[] = [...$complaint, 'stage' => 'resolve', 'due_at' => $resolution->resolve_by->toIso8601String()];
            }
        }

        return $late;
    }

    /**
     * A staff step on a complaint that is not resolved, journaled under the staff member, with the
     * complaint locked.
     *
     * @param  array<string, mixed>  $input
     * @param  Closure(Complaint, string): OperationResult  $step
     * @return array<string, mixed>
     */
    private function staffStep(int $staffId, string $command, string $requestId, string $complaintId, array $input, Closure $step): array
    {
        try {
            return DB::transaction(fn (): array => $this->staff->handle($staffId, 'complaints.answer', fn (): array => $this->journal->execute('staff:'.$staffId, $staffId,
                $command, $requestId, 'complaint', $complaintId, $input, static function (): void {},
                fn (string $operationId): OperationResult => $step($this->openComplaint(Complaint::query(), $complaintId), $operationId))), 3);
        } catch (CommandRejection $exception) {
            return ['status' => 'rejected', 'code' => $exception->reason, 'field_errors' => $exception->fieldErrors, 'http_status' => $exception->status];
        }
    }

    private function acknowledged(string $complaintId): bool
    {
        return ComplaintMessage::query()->where('complaint_id', $complaintId)->where('author', 'staff')->exists()
            || ComplaintEvent::query()->where('complaint_id', $complaintId)->where('kind', 'acknowledge')->exists();
    }

    /** @param  array<string, mixed>  $attributes */
    private function event(Complaint $complaint, array $attributes): ComplaintEvent
    {
        $event = new ComplaintEvent;
        $event->forceFill(['complaint_id' => $complaint->id, ...$attributes, 'created_at' => CarbonImmutable::now('UTC')])->save();

        return $event;
    }

    /**
     * Opens a complaint for the Party under its own journal scope, with its first message.
     *
     * @param  'investor'|'business'  $role
     * @return array<string, mixed>
     */
    private function opened(string $partyId, string $role, int $userId, string $requestId, string $body): array
    {
        return $this->journal->execute('party:'.$partyId, $userId, 'complaint.open', $requestId, 'party', $partyId, ['body_sha256' => hash('sha256', $body)],
            function (): void {}, function (string $operationId) use ($partyId, $role, $userId, $body): OperationResult {
                $this->admissible($body);
                $at = CarbonImmutable::now('UTC');
                $complaint = new Complaint;
                $id = $complaint->newUniqueId();
                $complaint->forceFill(['id' => $id, 'reference' => ComplaintRules::reference($id), 'party_id' => $partyId, 'role' => $role,
                    'channel' => 'in_app', 'opened_by_user_id' => $userId, 'operation_id' => $operationId, ...ComplaintRules::clocks($at, $this->policies->value('complaint_acknowledge'), $this->policies->value('complaint_resolve')),
                    'created_at' => $at])->save();
                $this->message($complaint, 'customer', $userId, false, $body, $operationId, $at);

                return new OperationResult('COMPLAINT_OPENED', ['complaint_id' => $complaint->id, 'reference' => $complaint->reference], 1);
            });
    }

    /**
     * Adds the customer's message to one of the Party's own complaints that is not resolved.
     *
     * @param  'investor'|'business'  $role
     * @return array<string, mixed>
     */
    private function replied(string $partyId, string $role, int $userId, string $requestId, string $complaintId, string $body): array
    {
        return $this->journal->execute('party:'.$partyId, $userId, 'complaint.reply', $requestId, 'complaint', $complaintId,
            ['body_sha256' => hash('sha256', $body)], function (): void {}, function (string $operationId) use ($partyId, $role, $userId, $complaintId, $body): OperationResult {
                $complaint = $this->openComplaint(Complaint::query()->where('party_id', $partyId)->where('role', $role), $complaintId);
                $this->admissible($body);
                $this->message($complaint, 'customer', $userId, false, $body, $operationId, CarbonImmutable::now('UTC'));

                return new OperationResult('COMPLAINT_REPLIED', ['complaint_id' => $complaint->id, 'reference' => $complaint->reference], 1);
            });
    }

    /**
     * The Party's complaints in one role, newest first.
     *
     * @param  'investor'|'business'  $role
     * @return list<Thread>
     */
    private function threads(string $partyId, string $role): array
    {
        return array_values(array_map(fn (Complaint $complaint): array => $this->thread($complaint),
            Complaint::query()->with(['messages', 'events'])->where('party_id', $partyId)->where('role', $role)->orderByDesc('created_at')->orderByDesc('id')->get()->all()));
    }

    /**
     * Who each complaint is from, as staff read it: the Investor's account name, or the Business's
     * registered name with the person who wrote.
     *
     * @param  array<Complaint>  $complaints
     * @return Closure(Complaint): string
     */
    private function customers(array $complaints): Closure
    {
        $people = User::query()->whereKey(array_unique(array_map(fn (Complaint $complaint): int => $complaint->opened_by_user_id, $complaints)))->pluck('name', 'id');
        $businesses = DB::table('business_profiles')->whereIn('entity_party_id', array_unique(array_map(fn (Complaint $complaint): string => $complaint->party_id,
            array_filter($complaints, fn (Complaint $complaint): bool => $complaint->role === 'business'))))
            ->selectRaw("entity_party_id, profile->>'name' AS name")->pluck('name', 'entity_party_id');

        return function (Complaint $complaint) use ($people, $businesses): string {
            $person = (string) ($people[$complaint->opened_by_user_id] ?? 'Customer');

            return $complaint->role === 'business' ? ((string) ($businesses[$complaint->party_id] ?? 'Business')).' ('.$person.')' : $person;
        };
    }

    /**
     * The complaint, locked, while it can still take a message.
     *
     * @param  Builder<Complaint>  $scope
     */
    private function openComplaint(Builder $scope, string $complaintId): Complaint
    {
        $complaint = $scope->whereKey(strtolower($complaintId))->lockForUpdate()->first() ?? throw new CommandRejection('COMPLAINT_NOT_FOUND', 404);
        if (ComplaintMessage::query()->where('complaint_id', $complaint->id)->where('resolves', true)->exists()) {
            throw new CommandRejection('COMPLAINT_RESOLVED', 409);
        }

        return $complaint;
    }

    private function admissible(string $body): void
    {
        $refusal = ComplaintRules::refusal($body);
        if ($refusal !== null) {
            throw new CommandRejection('VALIDATION_FAILED', 422, fieldErrors: ['body' => [$refusal]]);
        }
    }

    /** @param  'customer'|'staff'  $author */
    private function message(Complaint $complaint, string $author, int $userId, bool $resolves, string $body, string $operationId, CarbonImmutable $at): ComplaintMessage
    {
        $message = new ComplaintMessage;
        $message->forceFill(['complaint_id' => $complaint->id, 'author' => $author, 'author_user_id' => $userId, 'resolves' => $resolves, 'body' => $body,
            'operation_id' => $operationId, 'created_at' => $at])->save();

        return $message;
    }

    /**
     * @param  array<int, string>  $actors
     * @return list<Escalation>
     */
    private function escalations(Complaint $complaint, array $actors): array
    {
        $escalations = [];
        foreach ($complaint->events as $event) {
            if ($event->kind === 'escalate' && $event->level !== null) {
                $escalations[] = ['level' => $event->level, 'reason' => (string) $event->reason,
                    'actor' => $actors[$event->actor_user_id ?? 0] ?? 'Staff', 'at' => $event->created_at->toIso8601String()];
            }
        }

        return $escalations;
    }

    /** @return Thread */
    private function thread(Complaint $complaint): array
    {
        $messages = $complaint->messages;
        $firstAnswer = $messages->firstWhere('author', 'staff')?->created_at;
        $acknowledgedAt = collect([$firstAnswer, $complaint->events->firstWhere('kind', 'acknowledge')?->created_at])->filter()->min();
        $resolved = $messages->contains(fn (ComplaintMessage $message): bool => $message->resolves);

        return ['id' => $complaint->id, 'reference' => $complaint->reference, 'status' => ComplaintRules::status($firstAnswer !== null, $resolved),
            'opened_at' => $complaint->created_at->toIso8601String(), 'acknowledge_by' => $complaint->acknowledge_by->toIso8601String(),
            'resolve_by' => $complaint->resolve_by->toIso8601String(), 'acknowledged_at' => $acknowledgedAt?->toIso8601String(),
            'messages' => array_values(array_map(fn (ComplaintMessage $message): array => ['id' => $message->id, 'author' => $message->author,
                'body' => $message->body, 'resolves' => $message->resolves, 'at' => $message->created_at->toIso8601String()], $messages->all()))];
    }
}
