<?php

declare(strict_types=1);

namespace App\Infrastructure\Auditor;

use App\Application\Auditor\Contracts\AuditAssignmentStore;
use App\Application\Auditor\Contracts\AuditDispatchAlerts;
use App\Application\Auditor\Contracts\AuditEngagementStore;
use App\Application\Auditor\Contracts\AuditReportLifecycle;
use App\Application\Business\Contracts\BusinessAuthorityStore;
use App\Application\Business\Contracts\BusinessNoticeAudience;
use App\Application\Evidence\Contracts\StatementReviews;
use App\Application\Identity\AuthorizeActiveRole;
use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Identity\Contracts\IdentityRepository;
use App\Application\Identity\Contracts\PartyNotices;
use App\Application\Operations\Contracts\CanonicalJson;
use App\Application\Operations\Contracts\OperationJournal;
use App\Application\Operations\Contracts\OverdueAudits;
use App\Domain\Auditor\AccreditationProfile;
use App\Domain\Auditor\AuditEngagementState;
use App\Domain\Auditor\AuditorDispatch;
use App\Domain\Auditor\AuditorIndependence;
use App\Domain\Auditor\AuditorStanding;
use App\Domain\Auditor\AuditReadPolicy;
use App\Domain\Auditor\AuditReportWindow;
use App\Domain\Auditor\AuditVariance;
use App\Domain\Auditor\MonthlyReportReview;
use App\Domain\Identity\IdentityViolation;
use App\Domain\Identity\PartyNoticeKind;
use App\Domain\Operations\CommandRejection;
use App\Domain\Operations\OperationResult;
use App\Models\AuditAssignment;
use App\Models\AuditAssignmentVersion;
use App\Models\AuditConflictDeclaration;
use App\Models\AuditorIndependenceReview;
use App\Models\AuditorIndependenceRuling;
use App\Models\AuditorIndependenceVersion;
use App\Models\AuditorProfile;
use App\Models\AuditReport;
use App\Models\AuditReportPublication;
use App\Models\AuditReportSeal;
use App\Models\BusinessContactVersion;
use App\Models\FlashAuditVisit;
use Carbon\CarbonImmutable;
use Closure;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Query\Builder as Query;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * @phpstan-import-type State from AuditEngagementState
 * @phpstan-import-type Assignment from AuditAssignmentStore
 * @phpstan-import-type AcceptedAssignment from AuditAssignmentStore
 * @phpstan-import-type View from AuditAssignmentStore
 * @phpstan-import-type OwnConflict from AuditAssignmentStore
 * @phpstan-import-type ConflictPage from AuditAssignmentStore
 * @phpstan-import-type Work from AuditAssignmentStore
 * @phpstan-import-type WorkIdentifiers from AuditAssignmentStore
 * @phpstan-import-type OperationsCase from AuditAssignmentStore
 * @phpstan-import-type AuditContext from BusinessAuthorityStore
 * @phpstan-import-type Candidate from AuditorDispatch
 * @phpstan-import-type State from AuditorIndependence as IndependenceState
 * @phpstan-import-type Facts from AuditorIndependence
 */
final class EloquentAuditAssignmentStore implements AuditAssignmentStore
{
    /**
     * How an offer ended when the version after it was not the partner accepting: their own decline or
     * conflict, or the offer running out. Any other exit took the job from them: it was withdrawn.
     */
    /** The rules a partner's own independence declaration is recorded under (Erastus, 4 Dec 2026). */
    private const string DECLARATION_POLICY = 'brs-4.1-aud-r01-2026-12-04';

    private const array OFFER_EXITS = ['assignment.decline' => 'declined', 'conflict.declare' => 'declined',
        'audit.assignment.expire' => 'expired', 'audit.assignment.advance' => 'expired'];

    public function __construct(
        private BusinessAuthorityStore $businesses,
        private IdentityRepository $identities,
        private OperationJournal $journal,
        private AuditEngagementState $states,
        private AuditorDispatch $dispatch,
        private AuditorStanding $standing,
        private AuditorIndependence $independence,
        private AccreditationProfile $profiles,
        private CanonicalJson $json,
        private AuthorizeActiveRole $roles,
        private AuthorizeStaffPermission $staff,
        private AuditReportLifecycle $reports,
        private AuditEngagementStore $engagements,
        private PartyNotices $notices,
        private BusinessNoticeAudience $audience,
        private AuditReportWindow $window,
        private StatementReviews $reviews,
        private OverdueAudits $overdue,
        private AuditDispatchAlerts $alerts,
    ) {}

    /** @return array<string, mixed> */
    public function request(int $actorId, string $businessId, string $kind, string $reason, string $requestId): array
    {
        $this->staff->check($actorId, 'audit.assignments.manage');

        return $this->scope($actorId, null, $businessId, true, function (array $context, array $candidates) use ($actorId, $businessId, $kind, $reason, $requestId): array {
            return $this->journal->execute('staff:'.$actorId, $actorId, 'audit.assignment.request', $requestId, 'business', $businessId,
                ['kind' => $kind, 'reason' => $reason], function (): void {},
                function () use ($actorId, $businessId, $kind, $reason, $context, $candidates): OperationResult {
                    $this->states->reason($reason);
                    $state = $this->states->start($kind, now()->toDateTimeImmutable());
                    $existing = AuditAssignment::query()->where('business_id', $businessId)->orderByDesc('id')->lockForUpdate()->first();
                    if ($existing?->status === 'closed') {
                        throw new CommandRejection('AUDIT_ENGAGEMENT_CLOSED', revision: $existing->revision, data: ['assignment_id' => $existing->id]);
                    }
                    $candidates = $this->finish($existing, $actorId, $candidates, $context);
                    if ($existing !== null && ! self::finished($existing)) {
                        return new OperationResult('AUDIT_ASSIGNMENT_RESUMED', ['assignment_id' => $existing->id], $existing->revision);
                    }
                    $record = new AuditAssignment;
                    $record->forceFill(['business_id' => $businessId, 'revision' => 0]);
                    $state = $this->offer($state, $context, $candidates);
                    $this->persist($record, $state, $actorId, 'audit.assignment.request', $reason, $candidates, $context);

                    return new OperationResult('AUDIT_ASSIGNMENT_REQUESTED', ['assignment_id' => $record->id], $record->revision);
                });
        });
    }

    /**
     * @param  array<string, mixed>  $binding
     * @param  Closure(array{id: string, revision: int, mandate_version: int}): void  $applicable
     * @return array<string, mixed>
     */
    public function requestStatementReview(int $actorId, string $businessId, string $reason, string $requestId, array $binding, Closure $applicable): array
    {
        $this->staff->check($actorId, 'audit.assignments.manage');

        return $this->scope($actorId, null, $businessId, true, function (array $context, array $candidates) use ($actorId, $businessId, $reason, $requestId, $binding, $applicable): array {
            return $this->journal->execute('staff:'.$actorId, $actorId, 'audit.statement_review.request', $requestId, 'business', $businessId,
                [...$binding, 'reason' => $reason], function (): void {},
                function () use ($actorId, $businessId, $reason, $context, $candidates, $applicable): OperationResult {
                    $this->states->reason($reason);
                    $existing = AuditAssignment::query()->where('business_id', $businessId)->orderByDesc('id')->lockForUpdate()->first();
                    if ($existing?->status === 'closed') {
                        throw new CommandRejection('AUDIT_ENGAGEMENT_CLOSED', revision: $existing->revision, data: ['assignment_id' => $existing->id]);
                    }
                    $candidates = $this->finish($existing, $actorId, $candidates, $context);
                    $review = $existing !== null && AuditEngagementState::purpose($existing->state) === AuditEngagementState::PURPOSE_STATEMENT_REVIEW;
                    if ($existing !== null && ! self::finished($existing) && ! $review) {
                        throw new CommandRejection('AUDIT_ENGAGEMENT_OPEN', revision: $existing->revision, data: ['assignment_id' => $existing->id,
                            'kind' => $existing->state['kind'], 'purpose' => AuditEngagementState::purpose($existing->state), 'status' => $existing->status]);
                    }
                    $applicable(['id' => $businessId, 'revision' => $context['business']['revision'], 'mandate_version' => $context['business']['mandate_version']]);
                    if ($existing !== null && ! self::finished($existing)) {
                        return new OperationResult('AUDIT_ASSIGNMENT_RESUMED', ['assignment_id' => $existing->id], $existing->revision);
                    }
                    $record = new AuditAssignment;
                    $record->forceFill(['business_id' => $businessId, 'revision' => 0]);
                    $state = $this->offer($this->states->start('routine', now()->toDateTimeImmutable(), AuditEngagementState::PURPOSE_STATEMENT_REVIEW), $context, $candidates);
                    $this->persist($record, $state, $actorId, 'audit.statement_review.request', $reason, $candidates, $context);

                    return new OperationResult('AUDIT_ASSIGNMENT_REQUESTED', ['assignment_id' => $record->id], $record->revision);
                });
        });
    }

    public function requestStatementReviewAutomatically(string $businessId, Closure $applicable): ?string
    {
        return $this->scope(null, null, $businessId, true, function (array $context, array $candidates) use ($businessId, $applicable): ?string {
            $existing = AuditAssignment::query()->where('business_id', $businessId)->orderByDesc('id')->lockForUpdate()->first();
            $candidates = $this->finish($existing, null, $candidates, $context);
            if ($existing?->status === 'closed' || ($existing !== null && ! self::finished($existing))) {
                return null;
            }
            $savedAt = $applicable(['id' => $businessId, 'revision' => $context['business']['revision'], 'mandate_version' => $context['business']['mandate_version']]);
            // One automatic request per saved set of figures: a review staff withdrew is not sent again by itself.
            if ($savedAt === null || AuditAssignment::query()->where('business_id', $businessId)->where('created_at', '>=', $savedAt)->get(['id', 'state'])
                ->contains(fn (AuditAssignment $record): bool => AuditEngagementState::purpose($record->state) === AuditEngagementState::PURPOSE_STATEMENT_REVIEW)) {
                return null;
            }
            $record = new AuditAssignment;
            $record->forceFill(['business_id' => $businessId, 'revision' => 0]);
            $state = $this->offer($this->states->start('routine', now()->toDateTimeImmutable(), AuditEngagementState::PURPOSE_STATEMENT_REVIEW), $context, $candidates);
            $this->persist($record, $state, null, 'audit.statement_review.request', 'Requested automatically: the business saved statement figures.', $candidates, $context);

            return $record->id;
        });
    }

    /** @return array<string, mixed> */
    public function findStatementReviewOperation(int $actorId, string $businessId, string $requestId): array
    {
        $this->staff->check($actorId, 'audit.assignments.manage');

        return $this->journal->find('staff:'.$actorId, 'audit.statement_review.request', $requestId, function (string $type, string $id) use ($businessId): void {
            if ($type !== 'business' || $id !== $businessId) {
                throw new CommandRejection('OPERATION_NOT_FOUND', 404);
            }
        });
    }

    /** @return array<string, mixed> */
    public function respond(int $userId, int $contextRevision, string $assignmentId, int $expectedRevision, string $decision, ?string $conflictKind, string $reason, string $requestId, ?string $reasonCode = null, ?array $independence = null): array
    {
        if (! in_array($decision, ['accept', 'decline', 'conflict'], true)) {
            throw new CommandRejection('ASSIGNMENT_DECISION_INVALID', 422);
        }
        $partyId = $this->actorPartyId($userId);
        $businessId = $this->businessId($assignmentId, $partyId);

        return $this->scope($userId, $contextRevision, $businessId, $decision === 'accept',
            function (array $context, array $candidates) use ($userId, $contextRevision, $assignmentId, $expectedRevision, $decision, $conflictKind, $reason, $requestId, $reasonCode, $independence): array {
                $record = AuditAssignment::query()->lockForUpdate()->findOrFail($assignmentId);
                $partyId = $context['actor_party_id'] ?? throw new IdentityViolation('IDENTITY_NOT_LINKED');
                $this->participant($record, $partyId, false);

                return $this->journal->execute('party:'.$partyId, $userId, $decision === 'conflict' ? 'conflict.declare' : 'assignment.'.$decision, $requestId, 'audit.assignment', $assignmentId,
                    ['identity_context_revision' => $contextRevision, 'expected_revision' => $expectedRevision, 'conflict_kind' => $conflictKind, 'reason' => $reason,
                        ...($decision === 'decline' ? ['reason_code' => $reasonCode] : []), ...($decision === 'accept' ? ['independence' => $independence] : [])],
                    function (): void {}, function () use ($record, $context, $candidates, $partyId, $userId, $expectedRevision, $decision, $conflictKind, $reason, $reasonCode, $independence): OperationResult {
                        $this->participant($record, $partyId, true);
                        $this->revision($record, $expectedRevision);
                        $state = $record->state;
                        $conflict = null;
                        if ($decision === 'accept') {
                            $candidate = $this->candidate($candidates, $partyId);
                            if ($candidate !== null) {
                                // Anything other than independence that stops them taking it is said first, before asking them to declare.
                                $other = array_values(array_diff($this->dispatch->reasons($candidate, now()->toDateTimeImmutable()), ['AUDITOR_CONFLICT']));
                                if ($other !== []) {
                                    throw new CommandRejection($other[0], 403);
                                }
                                $candidate = [...$candidate, ...$this->recordAcceptDeclaration($record->business_id, $partyId, $userId, $context, $independence)];
                            }
                            $reasons = $candidate === null ? ['AUDITOR_INDEPENDENCE_REVIEW_REQUIRED'] : $this->dispatch->reasons($candidate, now()->toDateTimeImmutable());
                            if ($reasons !== []) {
                                throw new CommandRejection($reasons[0], 403);
                            }
                            $state = $this->states->accept($state, now()->toDateTimeImmutable());
                        } else {
                            if ($decision === 'decline' && $state['status'] !== 'offered') {
                                throw new CommandRejection('ASSIGNMENT_NOT_OFFERED');
                            }
                            if ($decision === 'decline' && $state['accept_by'] <= now('UTC')->format('Y-m-d\TH:i:s\Z')) {
                                throw new CommandRejection('ASSIGNMENT_ACCEPTANCE_EXPIRED');
                            }
                            if ($decision === 'decline') {
                                $this->states->decline($reasonCode, $reason);
                            } else {
                                $this->states->conflict($conflictKind ?? '', $reason);
                                $conflict = new AuditConflictDeclaration;
                                $conflict->forceFill(['assignment_id' => $record->id, 'business_id' => $record->business_id,
                                    'party_id' => $partyId, 'kind' => $conflictKind, 'reason' => $reason, 'actor_user_id' => $userId,
                                    'policy_version' => 'engineering-2026-09-23.4'])->save();
                                $this->reports->withdrawForConflict($record->id, $partyId, $userId, $conflict->id);
                                $this->recordConflictDeclaration($record->business_id, $partyId, $userId, $context, (string) $conflictKind, $reason);
                            }
                            $state = $this->offer($state, $context, $candidates);
                        }
                        $this->persist($record, $state, $userId, $decision === 'conflict' ? 'conflict.declare' : 'assignment.'.$decision, $reason === '' ? null : $reason, $candidates, $context);

                        return new OperationResult(match ($decision) {
                            'accept' => 'ASSIGNMENT_ACCEPTED', 'decline' => 'ASSIGNMENT_DECLINED', default => 'CONFLICT_RECORDED',
                        }, ['assignment_id' => $record->id, ...($decision === 'decline' ? ['reason_code' => $reasonCode] : []),
                            ...($conflict === null ? [] : ['conflict_id' => $conflict->id,
                                'outcome' => ['resolution' => $state['status'] === 'operations' ? 'reassignment_pending' : 'reassigned']])], $record->revision);
                    });
            }, $decision === 'accept' ? [$partyId] : null);
    }

    public function offerOutcomes(int $userId, array $assignmentIds): array
    {
        $partyId = $this->actorPartyId($userId);
        $now = now('UTC')->format('Y-m-d\TH:i:s\Z');
        $offers = AuditAssignmentVersion::query()->whereIn('assignment_id', $assignmentIds)->where('party_id', $partyId)->where('status', 'offered')
            ->groupBy('assignment_id')->selectRaw('assignment_id, max(revision) as revision')->pluck('revision', 'assignment_id');
        $outcomes = [];
        foreach (AuditAssignment::query()->whereIn('id', $offers->keys()->all())->orderBy('id')->get() as $record) {
            $next = AuditAssignmentVersion::query()->where('assignment_id', $record->id)->where('revision', (int) $offers[$record->id] + 1)->first(['party_id', 'status', 'command']);
            $state = $record->state;
            $outcome = $next === null ? ($state['accept_by'] !== null && $state['accept_by'] <= $now ? 'expired' : 'open')
                : ($next->status === 'accepted' && $next->party_id === $partyId ? 'accepted' : self::OFFER_EXITS[$next->command] ?? 'withdrawn');
            $outcomes[$record->id] = ['outcome' => $outcome, 'held' => $record->party_id === $partyId,
                'type' => AuditEngagementState::purpose($state) === AuditEngagementState::PURPOSE_STATEMENT_REVIEW ? 'statement_review' : ($state['kind'] === 'flash' ? 'flash' : 'routine')];
        }

        return $outcomes;
    }

    /** @return View */
    public function get(int $userId, int $contextRevision, string $assignmentId): array
    {
        $partyId = $this->actorPartyId($userId);

        return $this->scope($userId, $contextRevision, $this->businessId($assignmentId, $partyId), true,
            function (array $context, array $candidates) use ($assignmentId): array {
                [$record, $candidate] = $this->current($context, $candidates, $assignmentId);

                return $this->view($record, $candidate, $context['business']['mandate_version']);
            }, [$partyId]);
    }

    /** @return WorkIdentifiers */
    public function workIdentifiers(int $userId, int $contextRevision, ?string $before, int $limit): array
    {
        $partyId = $this->actorPartyId($userId);

        return $this->roles->handle($userId, 'auditor', $partyId, $contextRevision, function () use ($partyId, $before, $limit): array {
            if ($limit < 1 || $limit > AuditReadPolicy::MAX_PAGE_SIZE || ($before !== null && ! preg_match('/^[0-9a-hjkmnp-tv-z]{26}$/D', $before))) {
                throw new CommandRejection('AUDIT_JOBS_PAGE_INVALID', 422);
            }
            $query = AuditAssignment::query()->where('party_id', $partyId)->whereIn('status', ['offered', 'accepted'])
                ->whereNotExists(fn (Query $reports): Query => $reports->selectRaw('1')->from('audit_reports as reports')
                    ->join('audit_report_publications as publications', 'publications.audit_report_id', '=', 'reports.id')
                    ->whereColumn('reports.assignment_id', 'audit_assignments.id')
                    ->whereColumn('reports.assignment_revision', 'audit_assignments.revision')
                    ->whereColumn('reports.author_party_id', 'audit_assignments.party_id')->where('publications.status', 'published')
                    ->whereNotExists(fn (Query $children): Query => $children->selectRaw('1')->from('audit_reports as children')
                        ->whereColumn('children.amends_id', 'reports.id')))
                ->orderByDesc('id');
            if ($before !== null) {
                $query->where('id', '<', $before);
            }
            $records = $query->limit($limit + 1)->get(['id']);
            $page = $records->take($limit);

            return ['party_id' => $partyId, 'ids' => array_values($page->modelKeys()), 'next_cursor' => $records->count() > $limit ? $page->last()?->id : null];
        });
    }

    /**
     * @template TResult
     *
     * @param  Closure(Work): TResult  $operation
     * @return TResult
     */
    public function withCurrent(int $userId, int $contextRevision, string $assignmentId, Closure $operation, bool $completed = false): mixed
    {
        $partyId = $this->actorPartyId($userId);

        return $this->scope($userId, $contextRevision, $this->businessId($assignmentId, $partyId), true,
            function (array $context, array $candidates) use ($assignmentId, $operation, $completed): mixed {
                [$record, $candidate] = $this->current($context, $candidates, $assignmentId, $completed);
                $profile = $context['business']['profile'];
                $view = $this->view($record, $candidate, $context['business']['mandate_version']);
                $report = $record->status === 'accepted' ? AuditReport::query()
                    ->leftJoin('audit_report_publications as publications', 'publications.audit_report_id', '=', 'audit_reports.id')
                    ->where('audit_reports.assignment_id', $record->id)->where('audit_reports.assignment_revision', $record->revision)
                    ->where('audit_reports.author_party_id', $record->party_id)
                    ->whereNotExists(fn (Query $query): Query => $query->selectRaw('1')->from('audit_reports as amendments')
                        ->whereColumn('amendments.amends_id', 'audit_reports.id'))
                    ->first(['audit_reports.id', 'audit_reports.status', 'publications.status as publication_status']) : null;

                return $operation(['assignment' => $view,
                    'business' => ['name' => $profile['name'], 'industry' => $profile['industry'], 'district' => $candidate['business_district']],
                    'report' => $report === null ? null : ['id' => $report->id, 'status' => $report->status, 'publication_status' => $report->getAttribute('publication_status'),
                        'due_at' => (new AuditReportWindow)->dueAt($view['period']), ...$this->dispute($report->id, $report->getAttribute('publication_status'))]]);
            }, [$partyId]);
    }

    /**
     * A disputed report's desk-review facts for its partner: the weighted variance the seal
     * recorded and how many proof originals the Business filed.
     *
     * @return array{variance_pct?: string|null, proofs?: int}
     */
    private function dispute(string $reportId, ?string $publication): array
    {
        if (! in_array($publication, ['disputed', 'escalated'], true)) {
            return [];
        }
        $seal = AuditReportSeal::query()->where('audit_report_id', $reportId)->first();

        return ['variance_pct' => $seal === null ? null : AuditVariance::weighted($seal->payload['report']['findings'] ?? []),
            'proofs' => DB::table('audit_dispute_proofs')->join('audit_report_publications as publications', 'publications.id', '=', 'audit_dispute_proofs.audit_report_publication_id')
                ->where('publications.audit_report_id', $reportId)->count()];
    }

    /**
     * @param  Candidate  $candidate
     * @return View
     */
    private function view(AuditAssignment $record, array $candidate, int $mandateVersion): array
    {
        $state = $record->state;
        // What accepting asks of the partner: their declaration, or their "nothing has changed" on a current one.
        $review = $state['status'] === 'offered' ? AuditorIndependenceReview::query()->where('business_id', $record->business_id)->where('party_id', $candidate['id'])->first() : null;
        $independence = $state['status'] !== 'offered' ? null : ($review !== null && $this->independence->isCurrent($review->state, $mandateVersion)
            ? ['step' => 'confirm', 'answers' => self::answers($review->state['facts']), 'declared_at' => $review->state['checked_at']]
            : ['step' => 'declare', 'answers' => null, 'declared_at' => null, 'changed' => $review !== null]);
        $actions = ['conflict.declare'];
        if ($state['status'] === 'offered') {
            $actions[] = 'assignment.decline';
            if ($this->dispatch->reasons($candidate, now()->toDateTimeImmutable()) === []) {
                $actions[] = 'assignment.accept';
            }
        }

        return ['id' => $record->id, 'business_id' => $record->business_id, 'revision' => $record->revision,
            'kind' => $state['kind'], 'status' => $state['status'], 'offered_at' => $state['offered_at'],
            'accept_by' => $state['accept_by'], 'complete_by' => $state['complete_by'], 'visit_by' => $state['visit_by'], 'allowed_actions' => $actions,
            // A monthly visit audits the Kigali month before the one it was first dispatched in.
            'period' => $state['kind'] === 'routine' && AuditEngagementState::purpose($state) === AuditEngagementState::PURPOSE_MONTHLY
                ? AuditEngagementState::period($state) : null,
            'purpose' => AuditEngagementState::purpose($state), 'independence' => $independence];
    }

    /**
     * @template TResult
     *
     * @param  Closure(AcceptedAssignment): TResult  $operation
     * @return TResult
     */
    public function withAccepted(int $userId, int $contextRevision, string $assignmentId, Closure $operation): mixed
    {
        return $this->assigned($userId, $contextRevision, $assignmentId, false, $operation);
    }

    /**
     * @template TResult
     *
     * @param  Closure(AcceptedAssignment): TResult  $operation
     * @return TResult
     */
    public function withAssigned(int $userId, int $contextRevision, string $assignmentId, Closure $operation): mixed
    {
        return $this->assigned($userId, $contextRevision, $assignmentId, true, $operation);
    }

    /**
     * @template TResult
     *
     * @param  Closure(AcceptedAssignment): TResult  $operation
     * @return TResult
     */
    private function assigned(int $userId, int $contextRevision, string $assignmentId, bool $completed, Closure $operation): mixed
    {
        $partyId = $this->actorPartyId($userId);

        return $this->scope($userId, $contextRevision, $this->businessId($assignmentId, $partyId), true,
            function (array $context, array $candidates) use ($assignmentId, $completed, $operation): mixed {
                [$record, $candidate, $profile] = $this->current($context, $candidates, $assignmentId, $completed);
                if ($record->status !== 'accepted' && ! ($completed && $record->status === 'completed')) {
                    throw new CommandRejection('ASSIGNMENT_NOT_ACCEPTED', 403);
                }
                // A completed engagement reads at the revision it was accepted under, which its reports are bound to.
                $revision = $record->status === 'completed' ? (int) AuditAssignmentVersion::query()->where('assignment_id', $record->id)
                    ->where('party_id', $record->party_id)->where('status', 'accepted')->max('revision') : $record->revision;
                if ($candidate['engagement'] === null) {
                    throw new CommandRejection('AUDIT_ENGAGEMENT_ACCEPTANCE_REQUIRED', 403);
                }
                $review = AuditorIndependenceReview::query()->where('business_id', $record->business_id)->where('party_id', $candidate['id'])->first();

                return $operation(['id' => $record->id, 'business_id' => $record->business_id, 'party_id' => $candidate['id'],
                    'revision' => $revision, 'kind' => $record->state['kind'], 'original_dispatch_at' => $record->state['original_dispatch_at'],
                    'period' => AuditEngagementState::period($record->state), 'business_revision' => $context['business']['revision'],
                    'engagement' => $candidate['engagement'],
                    'mandate_version' => $context['business']['mandate_version'], 'mandate_sha256' => hash('sha256', $this->json->encode($context['business']['mandate'])),
                    // BRS v4.1 AUD-R01: the partner's own declaration for this Business, as it stood when they accepted.
                    'independence' => $review === null ? null : ['id' => $review->id, 'revision' => $review->revision, 'checked_at' => $review->state['checked_at'],
                        'evidence_reference' => $review->state['evidence_reference'], 'sha256' => hash('sha256', $this->json->encode($review->state))],
                    'accreditation' => ['status' => $candidate['standing']['status'],
                        'profile_revision' => $profile->revision, 'licence' => $candidate['standing']['licence'],
                        'expires_on' => $candidate['standing']['expires_on'], 'checked_at' => $candidate['standing']['checked_at'],
                    ]]);
            }, [$partyId]);
    }

    /** @return OwnConflict */
    public function ownConflict(int $userId, int $contextRevision, string $assignmentId): array
    {
        $partyId = $this->actorPartyId($userId);

        return $this->roles->handle($userId, 'auditor', $partyId, $contextRevision, function () use ($assignmentId, $partyId): array {
            $record = $this->ownConflictQuery($partyId)->where('audit_conflict_declarations.assignment_id', $assignmentId)->first()
                ?? throw new CommandRejection('AUDIT_CONFLICT_NOT_FOUND', 404);

            return $this->conflictReceipt($record);
        });
    }

    /** @return ConflictPage */
    public function ownConflicts(int $userId, int $contextRevision, ?string $before, int $limit): array
    {
        $partyId = $this->actorPartyId($userId);

        return $this->roles->handle($userId, 'auditor', $partyId, $contextRevision, function () use ($before, $limit, $partyId): array {
            if ($limit < 1 || $limit > AuditReadPolicy::MAX_PAGE_SIZE || ($before !== null && ! preg_match('/^[0-9a-hjkmnp-tv-z]{26}$/D', $before))) {
                throw new CommandRejection('AUDIT_CONFLICT_PAGE_INVALID', 422);
            }
            $query = $this->ownConflictQuery($partyId)->orderByDesc('audit_conflict_declarations.id');
            if ($before !== null) {
                $query->where('audit_conflict_declarations.id', '<', $before);
            }
            $records = $query->limit($limit + 1)->get();
            $page = $records->take($limit);

            return ['data' => array_values($page->map(fn (AuditConflictDeclaration $record): array => $this->conflictReceipt($record))->all()),
                'next_cursor' => $records->count() > $limit ? $page->last()?->id : null];
        });
    }

    /** @return Builder<AuditConflictDeclaration> */
    private function ownConflictQuery(string $partyId): Builder
    {
        return AuditConflictDeclaration::query()->where('audit_conflict_declarations.party_id', $partyId)
            ->join('audit_assignments', 'audit_assignments.id', '=', 'audit_conflict_declarations.assignment_id')
            ->select('audit_conflict_declarations.*')->addSelect('audit_assignments.status as assignment_status');
    }

    /** @return OwnConflict */
    private function conflictReceipt(AuditConflictDeclaration $record): array
    {
        return ['assignment_id' => $record->assignment_id, 'business_id' => $record->business_id,
            'conflict' => ['conflict_id' => $record->id, 'kind' => $record->kind, 'declared_at' => $record->created_at->toIso8601String(),
                'note' => $record->reason, 'blocking' => true,
                'status' => match ($record->getAttribute('assignment_status')) {
                    'operations' => 'reassignment_pending', 'closed' => 'closed', default => 'reassigned',
                }]];
    }

    /**
     * @template TResult
     *
     * @param  AcceptedAssignment  $assignment
     * @param  Closure(bool): TResult  $operation
     * @return TResult
     */
    public function withVerificationValidity(array $assignment, Closure $operation): mixed
    {
        return DB::transaction(function () use ($assignment, $operation): mixed {
            AuditorProfile::query()->where('party_id', $assignment['party_id'])->lockForUpdate()->first();

            return $operation($this->retainsVerification($assignment));
        }, 3);
    }

    /** @template TResult
     * @param  AcceptedAssignment  $assignment
     * @param  Closure(bool): TResult  $operation
     * @return TResult
     */
    public function withPublicationAuthority(array $assignment, Closure $operation): mixed
    {
        $profile = AuditorProfile::query()->where('party_id', $assignment['party_id'])->lockForUpdate()->first();
        $current = $profile !== null && $this->retainsVerification($assignment);
        if ($current) {
            try {
                $this->standing->requireCurrent($profile->state['standing'], now()->toDateTimeImmutable());
            } catch (CommandRejection) {
                $current = false;
            }
        }

        return $this->engagements->withCurrentAcceptances([$assignment['party_id']],
            fn (array $acceptances): mixed => $operation($current && ($acceptances[$assignment['party_id']]['id'] ?? null) === $assignment['engagement']['id']));
    }

    /** @param AcceptedAssignment $assignment */
    public function retainsVerification(array $assignment): bool
    {
        $profile = AuditorProfile::query()->where('party_id', $assignment['party_id'])->first();
        if ($profile === null || $profile->state['standing']['status'] !== 'active' || $profile->state['certificate_id'] === null
            || ! $this->identities->auditorPartyIsActive($assignment['party_id'])) {
            return false;
        }
        $record = AuditAssignment::query()->whereKey($assignment['id'])->where('business_id', $assignment['business_id'])
            ->where('party_id', $assignment['party_id'])->whereIn('status', ['accepted', 'completed'])->first();
        if ($record === null || ! AuditAssignmentVersion::query()->where('assignment_id', $record->id)->where('revision', $assignment['revision'])
            ->where('party_id', $assignment['party_id'])->where('status', 'accepted')->exists()
            || AuditAssignmentVersion::query()->where('assignment_id', $record->id)->where('revision', '>', $assignment['revision'])->whereIn('status', ['offered', 'operations'])->exists()
            || AuditConflictDeclaration::query()->where('business_id', $assignment['business_id'])->where('party_id', $assignment['party_id'])->exists()) {
            return false;
        }
        $review = AuditorIndependenceReview::query()->where('business_id', $assignment['business_id'])->where('party_id', $assignment['party_id'])->first();

        return ! $this->dispatch->hasConflict($this->independence->declared($review?->state), now()->toDateTimeImmutable())
            && $this->blockedAt($assignment['business_id'], [$assignment['party_id']]) === [];
    }

    /**
     * @param  AuditContext  $context
     * @param  list<Candidate>  $candidates
     * @return array{AuditAssignment, Candidate, AuditorProfile}
     */
    private function current(array $context, array $candidates, string $assignmentId, bool $completed = false): array
    {
        $record = AuditAssignment::query()->lockForUpdate()->findOrFail($assignmentId);
        $partyId = $context['actor_party_id'] ?? throw new IdentityViolation('IDENTITY_NOT_LINKED');
        $this->participant($record, $partyId, true, $completed);
        $profile = AuditorProfile::query()->where('party_id', $partyId)->firstOrFail();
        $this->standing->requireCurrent($profile->state['standing'], now()->toDateTimeImmutable());
        if ($record->state['status'] === 'offered' && $record->state['accept_by'] <= now('UTC')->format('Y-m-d\TH:i:s\Z')) {
            throw new CommandRejection('ASSIGNMENT_ACCEPTANCE_EXPIRED');
        }
        $candidate = $this->candidate($candidates, $partyId);
        if ($candidate === null || array_intersect(['AUDITOR_CONFLICT', 'AUDITOR_BLOCKED'], $this->dispatch->reasons($candidate, now()->toDateTimeImmutable())) !== []) {
            throw new CommandRejection('AUDITOR_INDEPENDENCE_REVIEW_REQUIRED', 403);
        }

        return [$record, $candidate, $profile];
    }

    /** @return array<string, mixed> */
    public function findOperation(int $userId, int $contextRevision, string $command, string $requestId): array
    {
        if (! in_array($command, ['assignment.accept', 'assignment.decline', 'conflict.declare'], true)) {
            throw new CommandRejection('OPERATION_NOT_FOUND', 404);
        }
        $partyId = $this->identities->forUser($userId)['party']['id'] ?? throw new IdentityViolation('IDENTITY_NOT_LINKED');

        return $this->journal->find('party:'.$partyId, $command, $requestId, function (string $type, string $id) use ($userId, $contextRevision, $partyId): void {
            if ($type !== 'audit.assignment') {
                throw new CommandRejection('OPERATION_NOT_FOUND', 404);
            }
            $this->scope($userId, $contextRevision, $this->businessId($id, $partyId), false, function (array $context) use ($id, $partyId): void {
                if ($context['actor_party_id'] !== $partyId) {
                    throw new CommandRejection('OPERATION_NOT_FOUND', 404);
                }
                $this->participant(AuditAssignment::query()->lockForUpdate()->findOrFail($id), $partyId, false);
            }, [$partyId]);
        });
    }

    public function advanceDue(int $limit): int
    {
        if ($limit < 1 || $limit > 1000) {
            throw new CommandRejection('AUDIT_BATCH_LIMIT_INVALID', 422);
        }
        $count = 0;
        $due = AuditAssignment::query()->where('status', 'offered')->where('accept_by', '<=', now('UTC')->format('Y-m-d\TH:i:s\Z'))->orderBy('accept_by')->orderBy('id')->limit($limit)->get();
        foreach ($due as $offer) {
            try {
                $count += $this->scope(null, null, $offer->business_id, false, function (array $context, array $candidates) use ($offer): int {
                    $record = AuditAssignment::query()->lockForUpdate()->findOrFail($offer->id);
                    if ($record->status !== 'offered' || $record->state['accept_by'] > now('UTC')->format('Y-m-d\TH:i:s\Z')) {
                        return 0;
                    }
                    $state = $this->offer($record->state, $context, $candidates);
                    $this->persist($record, $state, null, 'audit.assignment.expire', 'Offer expired without acceptance.', $candidates, $context);

                    return 1;
                });
            } catch (Throwable $exception) {
                Log::error('AUDIT_OFFER_ADVANCE_FAILED', ['assignment_id' => $offer->id, 'exception_type' => $exception::class]);
            }
        }

        return $count;
    }

    public function requestMonthly(string $businessId, ?string $period = null): ?string
    {
        return $this->scope(null, null, $businessId, true, function (array $context, array $candidates) use ($businessId, $period): ?string {
            $existing = AuditAssignment::query()->where('business_id', $businessId)->orderByDesc('id')->lockForUpdate()->first();
            $candidates = $this->finish($existing, null, $candidates, $context);
            $month = now('Africa/Kigali')->startOfMonth();
            // A month a caller opened early (staging) is not this month's own dispatch.
            $dispatched = AuditAssignment::query()->where('business_id', $businessId)->where('created_at', '>=', $month->utc())->get(['id', 'state'])
                ->contains(fn (AuditAssignment $record): bool => $record->state['kind'] === 'routine' && ! isset($record->state['period'])
                    && AuditEngagementState::purpose($record->state) === AuditEngagementState::PURPOSE_MONTHLY);
            // A month named by the caller is opened beside this month's own dispatch, never over an open
            // engagement, and never twice for the same month.
            $opened = $period !== null && AuditAssignment::query()->where('business_id', $businessId)->where('status', '!=', 'withdrawn')->get(['id', 'state'])
                ->contains(fn (AuditAssignment $record): bool => AuditEngagementState::purpose($record->state) === AuditEngagementState::PURPOSE_MONTHLY
                    && AuditEngagementState::period($record->state) === $period);
            // A month opened early (staging) waits after staff withdraw this month's latest engagement, so the Flash audit
            // or statement review the withdraw panel offers can be requested in its place (QA #1040).
            $staffWithdrew = $period !== null && $existing !== null && $existing->status === 'withdrawn'
                && $existing->updated_at !== null && ! $existing->updated_at->lt($month->utc());
            if (($existing !== null && ! self::finished($existing)) || ($dispatched && $period === null) || $opened || $staffWithdrew) {
                return null;
            }
            $record = new AuditAssignment;
            $record->forceFill(['business_id' => $businessId, 'revision' => 0]);
            $start = $this->states->start('routine', now()->toDateTimeImmutable());
            $state = $this->offer($period === null ? $start : [...$start, 'period' => $period], $context, $candidates);
            $period ??= $month->subMonth()->format('Y-m');
            $this->persist($record, $state, null, 'audit.assignment.schedule', 'Monthly audit for '.$period.'.', $candidates, $context);
            $this->notices->record($context['business']['entity_party_id'], PartyNoticeKind::BusinessReportingWindowOpen, [
                'business' => (string) $context['business']['profile']['name'], 'business_id' => $businessId, 'period' => $period,
                'closes_at' => (string) $this->window->dueAt($period),
            ], 'business-reporting-window:'.$businessId.':'.$period, $this->audience->recipients($businessId));

            return $record->id;
        });
    }

    public function requestFlash(string $businessId): ?string
    {
        return $this->scope(null, null, $businessId, true, function (array $context, array $candidates) use ($businessId): ?string {
            $existing = AuditAssignment::query()->where('business_id', $businessId)->orderByDesc('id')->lockForUpdate()->first();
            $candidates = $this->finish($existing, null, $candidates, $context);
            if ($existing !== null && ! self::finished($existing)) {
                return null;
            }
            $record = new AuditAssignment;
            $record->forceFill(['business_id' => $businessId, 'revision' => 0]);
            // Unannounced (BR-48): unlike the monthly audit, the Business is not told it is coming.
            $state = $this->offer($this->states->start('flash', now()->toDateTimeImmutable()), $context, $candidates);
            $this->persist($record, $state, null, 'audit.assignment.schedule', 'Flash audit drawn at random.', $candidates, $context);

            return $record->id;
        });
    }

    public function requestArrears(string $businessId, string $instalmentId): ?string
    {
        return $this->scope(null, null, $businessId, true, function (array $context, array $candidates) use ($businessId, $instalmentId): ?string {
            $existing = AuditAssignment::query()->where('business_id', $businessId)->orderByDesc('id')->lockForUpdate()->first();
            $candidates = $this->finish($existing, null, $candidates, $context);
            $visited = AuditAssignment::query()->where('business_id', $businessId)->get(['id', 'state'])
                ->contains(fn (AuditAssignment $record): bool => ($record->state['arrears_instalment'] ?? null) === $instalmentId);
            if (($existing !== null && ! self::finished($existing)) || $visited) {
                return null;
            }
            $record = new AuditAssignment;
            $record->forceFill(['business_id' => $businessId, 'revision' => 0]);
            $state = [...$this->states->start('flash', now()->toDateTimeImmutable(), AuditEngagementState::PURPOSE_ARREARS), 'arrears_instalment' => $instalmentId];
            $this->persist($record, $this->offer($state, $context, $candidates), null, 'audit.assignment.schedule', 'Late visit: a repayment is 7 days overdue.', $candidates, $context);

            return $record->id;
        });
    }

    /** @return array<string, mixed> */
    public function advance(int $actorId, string $assignmentId, int $expectedRevision, string $requestId): array
    {
        $this->staff->check($actorId, 'audit.assignments.manage');

        return $this->scope($actorId, null, $this->businessId($assignmentId), false,
            function (array $context, array $candidates) use ($actorId, $assignmentId, $expectedRevision, $requestId): array {
                $record = AuditAssignment::query()->lockForUpdate()->findOrFail($assignmentId);

                return $this->journal->execute('staff:'.$actorId, $actorId, 'audit.assignment.advance', $requestId, 'audit.assignment', $assignmentId,
                    ['expected_revision' => $expectedRevision], function (): void {}, function () use ($record, $context, $candidates, $actorId, $expectedRevision): OperationResult {
                        $this->revision($record, $expectedRevision);
                        $state = $record->state;
                        $now = now('UTC')->format('Y-m-d\TH:i:s\Z');
                        if ($state['status'] !== 'offered' || $state['accept_by'] === null || $state['accept_by'] > $now) {
                            throw new CommandRejection('ASSIGNMENT_NOT_EXPIRED');
                        }
                        $state = $this->offer($state, $context, $candidates);
                        $this->persist($record, $state, $actorId, 'audit.assignment.advance', 'Offer expired without acceptance.', $candidates, $context);

                        return new OperationResult('ASSIGNMENT_ADVANCED', ['assignment_id' => $record->id], $record->revision);
                    });
            });
    }

    /** @return array{id: string, revision: int, kind: string, purpose: string, status: string, complete_by: string|null}|null */
    public function openEngagement(string $businessId): ?array
    {
        $open = AuditAssignment::query()->where('business_id', $businessId)->orderByDesc('id')->first();

        return $open === null || in_array($open->status, ['completed', 'closed', 'withdrawn'], true) ? null
            : ['id' => $open->id, 'revision' => $open->revision, 'kind' => $open->state['kind'], 'purpose' => AuditEngagementState::purpose($open->state), 'status' => $open->status,
                'complete_by' => $open->state['complete_by'], 'requested_at' => $open->state['original_dispatch_at'],
                'offered_at' => $open->state['offered_at'], 'accept_by' => $open->state['accept_by'], 'accepted_at' => $open->state['accepted_at'],
                'partner' => $open->state['party_id'] === null ? null : (string) (DB::table('users')->where('party_id', $open->state['party_id'])->orderBy('id')->value('name') ?? ''),
                'partner_id' => $open->state['party_id'], 'tried' => count($open->state['tried'])];
    }

    public function purpose(string $assignmentId): string
    {
        return AuditEngagementState::purpose(AuditAssignment::query()->findOrFail($assignmentId)->state);
    }

    public function requireAccepted(string $assignmentId): void
    {
        if (AuditAssignment::query()->whereKey($assignmentId)->value('status') !== 'accepted') {
            throw new CommandRejection('ASSIGNMENT_NOT_ACCEPTED', 403);
        }
    }

    /** @param AcceptedAssignment $assignment */
    public function completeStatementReview(array $assignment, string $verificationId, int $userId): bool
    {
        $record = AuditAssignment::query()->lockForUpdate()->findOrFail($assignment['id']);
        if (AuditEngagementState::purpose($record->state) !== AuditEngagementState::PURPOSE_STATEMENT_REVIEW || ! $this->done($record, $assignment['business_revision'])) {
            return false;
        }
        // Runs inside statement.verify under the Business, Party and assignment locks it already holds; it dispatches nothing.
        $this->version($record, $this->states->complete($record->state, now()->toDateTimeImmutable()), $userId, 'audit.assignment.complete', $verificationId,
            ['business_revision' => $assignment['business_revision'], 'mandate_version' => $assignment['mandate_version'], 'candidates' => []]);

        return true;
    }

    /** @param AcceptedAssignment $assignment */
    public function completeFlashVisit(array $assignment, string $visitId, int $userId): bool
    {
        $record = AuditAssignment::query()->lockForUpdate()->findOrFail($assignment['id']);
        if ($record->status !== 'accepted' || $record->state['kind'] !== 'flash' || ! $this->visited($record)) {
            return false;
        }
        $this->version($record, $this->states->complete($record->state, now()->toDateTimeImmutable()), $userId, 'audit.assignment.complete', 'Flash audit visit '.$visitId.' sealed.',
            ['business_revision' => $assignment['business_revision'], 'mandate_version' => $assignment['mandate_version'], 'candidates' => []]);

        return true;
    }

    /** A Flash engagement whose on-site visit its own partner sealed. */
    private function visited(AuditAssignment $record): bool
    {
        return $record->state['kind'] === 'flash' && FlashAuditVisit::query()->where('assignment_id', $record->id)
            ->where('party_id', $record->party_id)->where('stage', 'sealed')->exists();
    }

    public function lastClosed(string $businessId): bool
    {
        return AuditAssignment::query()->where('business_id', $businessId)->orderByDesc('id')->value('status') === 'closed';
    }

    public function workPublished(string $assignmentId): bool
    {
        return $this->published(AuditAssignment::query()->findOrFail($assignmentId));
    }

    public function dispatchBlocker(int $actorId, string $assignmentId): ?string
    {
        $this->staff->check($actorId, 'audit.assignments.manage');

        return $this->scope($actorId, null, $this->businessId($assignmentId), false, function (array $context, array $candidates) use ($assignmentId): ?string {
            $now = now()->toDateTimeImmutable();
            $district = $this->businessDistrict($context['business']['id'], $context['business']['profile']['district']);
            if ($district === '') {
                return 'AUDIT_DISTRICT_MISSING';
            }
            $nearby = $this->covering($district);
            if ($nearby === []) {
                return 'AUDIT_NO_PARTNER_IN_DISTRICT';
            }
            $covering = array_filter($candidates, fn (array $candidate): bool => in_array($candidate['id'], $nearby, true));
            $tried = AuditAssignment::query()->findOrFail($assignmentId)->state['tried'];
            $available = array_values(array_filter($covering, fn (array $candidate): bool => ! in_array($candidate['id'], $tried, true)));

            if (! $context['current']) {
                return 'AUDIT_NO_ELIGIBLE_PARTNER';
            }
            if ($this->dispatch->select($available, $now) !== null) {
                return null;
            }

            return $this->dispatch->select(array_values($covering), $now) === null
                ? 'AUDIT_NO_ELIGIBLE_PARTNER' : 'AUDIT_ALL_ELIGIBLE_OFFERED';
        });
    }

    public function nearbyPartners(int $actorId, string $businessId): array
    {
        $this->staff->check($actorId, 'audit.assignments.manage');

        return $this->scope($actorId, null, $businessId, false, function (array $context, array $candidates) use ($businessId): array {
            $nearby = $this->covering($this->businessDistrict($businessId, $context['business']['profile']['district']));
            $names = DB::table('users')->whereIn('party_id', $nearby)->orderBy('id')->get(['party_id', 'name'])->unique('party_id')->pluck('name', 'party_id');
            $reviews = AuditorIndependenceReview::query()->where('business_id', $businessId)->whereIn('party_id', $nearby)->get()->keyBy('party_id');
            $now = now()->toDateTimeImmutable();
            $byId = array_column($candidates, null, 'id');
            // Dispatch never offers the open audit again to a partner it already went to, so staff see that too.
            $open = AuditAssignment::query()->where('business_id', $businessId)->whereIn('status', ['operations', 'offered', 'accepted'])->first();
            $tried = $open === null ? [] : array_values(array_diff($open->state['tried'], [(string) $open->party_id]));
            $partners = array_map(function (string $partyId) use ($names, $reviews, $context, $byId, $now, $tried): array {
                $review = $reviews->get($partyId);
                $candidate = $byId[$partyId] ?? null;
                $blockers = $candidate === null ? ['AUDITOR_ROLE_INACTIVE'] : $this->dispatch->reasons($candidate, $now);

                // Why dispatch would pass this partner over right now, so staff can see who can take the audit.
                return ['party_id' => $partyId, 'name' => (string) ($names[$partyId] ?? ''),
                    'declared' => $review !== null && $this->independence->isCurrent($review->state, $context['business']['mandate_version']),
                    'blockers' => in_array($partyId, $tried, true) ? [...$blockers, 'AUDITOR_ALREADY_OFFERED'] : $blockers];
            }, $nearby);
            usort($partners, fn (array $left, array $right): int => strcmp($left['name'], $right['name']) ?: strcmp($left['party_id'], $right['party_id']));

            return $partners;
        });
    }

    /**
     * The partner's independence for the job they accept (Erastus, 4 Dec 2026): their first job at a
     * Business, or the first since its mandate changed, needs their full declaration; a later one needs
     * their one-tick "nothing has changed". Either is kept as a new version. Returns the candidate's
     * conflict facts as the new declaration leaves them, so dispatch checks them before accepting.
     *
     * @param  AuditContext  $context
     * @param  array<string, mixed>|null  $independence
     * @return array{financial_interest: bool, current_role_tie: bool, role_tie_ended_at: string|null, family_or_business_conflict: bool, unresolved_conflict: bool}
     */
    private function recordAcceptDeclaration(string $businessId, string $partyId, int $userId, array $context, ?array $independence): array
    {
        $review = AuditorIndependenceReview::query()->where('business_id', $businessId)->where('party_id', $partyId)->lockForUpdate()->first();
        $mandate = $context['business']['mandate_version'];
        $now = now()->toDateTimeImmutable();
        $tie = $context['role_ties'][$partyId] ?? null;
        $answers = $independence['answers'] ?? null;
        if (is_array($answers)) {
            $note = $independence['note'] ?? '';
            $state = $this->independence->declare($review?->state, $answers, $mandate, $tie['current'] ?? false, is_string($note) ? $note : '', $now);
            $this->saveDeclaration($review, $businessId, $partyId, $userId, $state, 'declared', is_string($note) && trim($note) !== '' ? $note : 'Declared by the Audit Partner.');
        } elseif (($independence['confirmed'] ?? null) === true && $review !== null && $this->independence->isCurrent($review->state, $mandate)) {
            $state = $this->independence->confirm($review->state, $mandate, $now);
            $this->saveDeclaration($review, $businessId, $partyId, $userId, $state, 'confirmed', 'Confirmed nothing has changed.');
        } else {
            throw new CommandRejection('AUDITOR_INDEPENDENCE_DECLARATION_REQUIRED', 422, data: ['declared' => $review !== null]);
        }
        $facts = $state['facts'];
        $conflicted = AuditConflictDeclaration::query()->where('business_id', $businessId)->where('party_id', $partyId)->exists();

        return [...$facts, 'current_role_tie' => $facts['current_role_tie'] || ($tie['current'] ?? false),
            'role_tie_ended_at' => $tie === null ? $facts['role_tie_ended_at'] : max($tie['ended_at'], $facts['role_tie_ended_at']),
            'unresolved_conflict' => $facts['unresolved_conflict'] || $conflicted];
    }

    /**
     * A conflict the partner declares on a job also goes on their declaration for the Business, so it
     * shows as their latest answers and keeps dispatch from offering them its audits.
     *
     * @param  AuditContext  $context
     */
    private function recordConflictDeclaration(string $businessId, string $partyId, int $userId, array $context, string $kind, string $reason): void
    {
        $review = AuditorIndependenceReview::query()->where('business_id', $businessId)->where('party_id', $partyId)->lockForUpdate()->first();
        $state = ['facts' => $this->independence->withConflict($this->independence->declared($review?->state), $kind),
            'mandate_version' => $context['business']['mandate_version'], 'checked_at' => now('UTC')->format('Y-m-d\TH:i:s\Z'),
            'evidence_reference' => AuditorIndependence::CONFLICT];
        $this->saveDeclaration($review, $businessId, $partyId, $userId, $state, 'conflict', $reason);
    }

    /**
     * @param  IndependenceState  $state
     * @param  'declared'|'confirmed'|'conflict'  $kind
     */
    private function saveDeclaration(?AuditorIndependenceReview $review, string $businessId, string $partyId, int $userId, array $state, string $kind, string $reason): AuditorIndependenceReview
    {
        $record = $review ?? new AuditorIndependenceReview;
        $record->forceFill(['business_id' => $businessId, 'party_id' => $partyId, 'revision' => ($review->revision ?? 0) + 1, 'state' => $state])->save();
        (new AuditorIndependenceVersion)->forceFill(['review_id' => $record->id, 'revision' => $record->revision,
            'snapshot' => ['id' => $record->id, 'business_id' => $businessId, 'party_id' => $partyId, 'revision' => $record->revision, 'state' => $state,
                'source' => 'partner', 'kind' => $kind],
            'actor_user_id' => $userId, 'reason' => $reason, 'policy_version' => self::DECLARATION_POLICY])->save();

        return $record;
    }

    /** @return array<string, mixed> */
    public function declareIndependence(int $userId, int $contextRevision, string $businessId, int $expectedRevision, array $answers, string $note, string $requestId): array
    {
        $partyId = $this->actorPartyId($userId);
        if (! AuditorIndependenceReview::query()->where('business_id', $businessId)->where('party_id', $partyId)->exists()) {
            throw new CommandRejection('AUDITOR_INDEPENDENCE_NOT_FOUND', 404);
        }

        return $this->scope($userId, $contextRevision, $businessId, false,
            function (array $context) use ($userId, $businessId, $partyId, $expectedRevision, $answers, $note, $requestId): array {
                return $this->journal->execute('party:'.$partyId, $userId, 'audit.independence.declare', $requestId, 'business', $businessId,
                    ['expected_revision' => $expectedRevision, 'answers' => $answers, 'note' => $note], function (): void {},
                    function () use ($context, $userId, $businessId, $partyId, $expectedRevision, $answers, $note): OperationResult {
                        $review = AuditorIndependenceReview::query()->where('business_id', $businessId)->where('party_id', $partyId)->lockForUpdate()->firstOrFail();
                        if ($review->revision !== $expectedRevision) {
                            throw new CommandRejection('VERSION_CONFLICT', 409, $review->revision);
                        }
                        $state = $this->independence->declare($review->state, $answers, $context['business']['mandate_version'],
                            $context['role_ties'][$partyId]['current'] ?? false, $note, now()->toDateTimeImmutable());
                        // A conflict on a job they hold is declared on that job, which hands it on.
                        $open = AuditAssignment::query()->where('business_id', $businessId)->where('party_id', $partyId)->whereIn('status', ['offered', 'accepted'])->first(['id']);
                        if ($open !== null && $this->dispatch->hasConflict($state['facts'], now()->toDateTimeImmutable())) {
                            throw new CommandRejection('AUDITOR_INDEPENDENCE_OPEN_JOB', 409, data: ['assignment_id' => $open->id]);
                        }
                        $record = $this->saveDeclaration($review, $businessId, $partyId, $userId, $state, 'declared', trim($note) === '' ? 'Updated by the Audit Partner.' : $note);

                        return new OperationResult('AUDITOR_INDEPENDENCE_DECLARED', ['business_id' => $businessId], $record->revision);
                    });
            }, [$partyId]);
    }

    /**
     * Compliance's veto (Erastus, 4 Dec 2026): block a partner from a Business's audits, lift that
     * block, or flag their declaration there as false (which also blocks them), each with a reason.
     * A block takes an audit they are offered or hold there away from them and offers it on.
     *
     * @return array<string, mixed>
     */
    public function rule(int $actorId, string $businessId, string $partyId, string $kind, string $reason, string $requestId): array
    {
        $this->staff->check($actorId, 'audit.partners.verify');
        if (! in_array($kind, ['block', 'unblock', 'false_declaration'], true)) {
            throw new CommandRejection('AUDITOR_RULING_INVALID', 422);
        }

        return $this->scope($actorId, null, $businessId, false, function (array $context, array $candidates) use ($actorId, $businessId, $partyId, $kind, $reason, $requestId): array {
            return $this->journal->execute('staff:'.$actorId, $actorId, 'audit.independence.'.$kind, $requestId, 'business', $businessId,
                ['party_id' => $partyId, 'reason' => $reason], function (): void {},
                function () use ($context, $candidates, $actorId, $businessId, $partyId, $kind, $reason): OperationResult {
                    $this->states->reason($reason);
                    if ($this->candidate($candidates, $partyId) === null) {
                        throw new CommandRejection('AUDITOR_NOT_FOUND', 404);
                    }
                    $blocked = $this->blockedAt($businessId, [$partyId]) !== [];
                    if ($kind === 'unblock' && ! $blocked) {
                        throw new CommandRejection('AUDITOR_NOT_BLOCKED', 409);
                    }
                    if ($kind === 'false_declaration' && ! AuditorIndependenceReview::query()->where('business_id', $businessId)->where('party_id', $partyId)->exists()) {
                        throw new CommandRejection('AUDITOR_INDEPENDENCE_NOT_FOUND', 404);
                    }
                    $ruling = new AuditorIndependenceRuling;
                    $ruling->forceFill(['business_id' => $businessId, 'party_id' => $partyId, 'kind' => $kind, 'reason' => $reason, 'actor_user_id' => $actorId])->save();
                    $record = AuditAssignment::query()->where('business_id', $businessId)->where('party_id', $partyId)->whereIn('status', ['offered', 'accepted'])->lockForUpdate()->first();
                    if ($kind !== 'unblock' && $record !== null) {
                        if ($record->status === 'accepted') {
                            $this->reports->withdrawForOperations($record->id, $partyId, $actorId);
                        }
                        $others = array_map(fn (array $candidate): array => $candidate['id'] === $partyId ? [...$candidate, 'blocked' => true] : $candidate, $candidates);
                        $this->persist($record, $this->offer($record->state, $context, $others), $actorId, 'audit.independence.'.$kind, $reason, $others, $context);
                    }

                    return new OperationResult('AUDITOR_INDEPENDENCE_RULED', ['ruling_id' => $ruling->id, 'kind' => $kind,
                        'assignment_id' => $record?->id], 0);
                });
        });
    }

    /**
     * A partner's declarations and compliance's rulings at Businesses, newest first: every version,
     * so staff see what was declared when (Erastus, 4 Dec 2026). With a Business, only that one.
     *
     * @return list<array{business_id: string, business: string, revision: int, current: bool, answers: array{financial_interest: bool, role_tie: bool, family_or_business: bool, other: bool}, conflict: bool, blocked: bool, flagged: bool, versions: list<array{revision: int, kind: string, source: string, answers: array{financial_interest: bool, role_tie: bool, family_or_business: bool, other: bool}, note: string, at: string, by: string}>, rulings: list<array{kind: string, reason: string, at: string, by: string}>}>
     */
    public function declarations(string $partyId, ?string $businessId = null, int $limit = 50): array
    {
        $reviews = AuditorIndependenceReview::query()->where('party_id', $partyId)->when($businessId !== null, fn (Builder $query) => $query->where('business_id', $businessId))
            ->orderByDesc('updated_at')->orderByDesc('id')->limit($limit)->get();
        $businessIds = array_values(array_unique([...$reviews->pluck('business_id')->all(),
            ...AuditorIndependenceRuling::query()->where('party_id', $partyId)->when($businessId !== null, fn (Builder $query) => $query->where('business_id', $businessId))->pluck('business_id')->all()]));
        $businesses = DB::table('business_profiles')->whereIn('id', $businessIds)->get(['id', DB::raw("profile->>'name' AS name"), 'mandate_version'])->keyBy('id');
        $versions = AuditorIndependenceVersion::query()->whereIn('review_id', $reviews->pluck('id'))->orderByDesc('revision')->get()->groupBy('review_id');
        $rulings = AuditorIndependenceRuling::query()->where('party_id', $partyId)->whereIn('business_id', $businessIds)->orderByDesc('created_at')->orderByDesc('id')->get()->groupBy('business_id');
        $names = DB::table('users')->whereIn('id', [...$versions->flatten()->pluck('actor_user_id')->all(), ...$rulings->flatten()->pluck('actor_user_id')->all()])->pluck('name', 'id');
        $now = now()->toDateTimeImmutable();
        $rows = [];
        foreach ($businessIds as $id) {
            $review = $reviews->firstWhere('business_id', $id);
            $business = $businesses->get($id);
            $facts = $this->independence->declared($review?->state);
            $ruled = $rulings->get($id) ?? collect();
            $rows[] = ['business_id' => $id, 'business' => (string) ($business->name ?? ''), 'revision' => $review->revision ?? 0,
                'current' => $review !== null && $business !== null && $this->independence->isCurrent($review->state, (int) $business->mandate_version),
                'answers' => self::answers($facts), 'conflict' => $this->dispatch->hasConflict($facts, $now),
                'blocked' => $this->blockedAt($id, [$partyId]) !== [], 'flagged' => $ruled->contains('kind', 'false_declaration'),
                'versions' => $review === null ? [] : array_values(($versions->get($review->id) ?? collect())->map(fn (AuditorIndependenceVersion $version): array => [
                    'revision' => $version->revision, 'kind' => $version->snapshot['kind'] ?? 'reviewed', 'source' => $version->snapshot['source'] ?? 'staff',
                    'answers' => self::answers($version->snapshot['state']['facts']), 'note' => $version->reason,
                    'at' => $version->snapshot['state']['checked_at'], 'by' => (string) ($names[$version->actor_user_id] ?? '')])->all()),
                'rulings' => array_values($ruled->map(fn (AuditorIndependenceRuling $ruling): array => ['kind' => $ruling->kind, 'reason' => $ruling->reason,
                    'at' => $ruling->created_at->utc()->format('Y-m-d\TH:i:s\Z'), 'by' => (string) ($names[$ruling->actor_user_id] ?? '')])->all())];
        }

        return $rows;
    }

    /**
     * The four answers a partner gives, from the conflict facts their declaration holds.
     *
     * @param  Facts  $facts
     * @return array{financial_interest: bool, role_tie: bool, family_or_business: bool, other: bool}
     */
    private static function answers(array $facts): array
    {
        return ['financial_interest' => $facts['financial_interest'], 'role_tie' => $facts['current_role_tie'] || $facts['role_tie_ended_at'] !== null,
            'family_or_business' => $facts['family_or_business_conflict'], 'other' => $facts['unresolved_conflict']];
    }

    /**
     * The partners compliance has blocked from this Business's audits: their latest ruling there is a
     * block or a false-declaration flag, not a lift (Erastus, 4 Dec 2026). A flag stays on their record.
     *
     * @param  list<string>  $partyIds
     * @return list<string>
     */
    private function blockedAt(string $businessId, array $partyIds): array
    {
        $latest = [];
        foreach (AuditorIndependenceRuling::query()->where('business_id', $businessId)->whereIn('party_id', $partyIds)->orderBy('created_at')->orderBy('id')
            ->get(['party_id', 'kind']) as $ruling) {
            $latest[$ruling->party_id] = $ruling->kind !== 'unblock';
        }

        return array_map(strval(...), array_keys(array_filter($latest)));
    }

    /**
     * The partners who accept audits in the district, in party order (Erastus, 24 Nov 2026: a
     * partner can audit a Business when its district is one they accept).
     *
     * @return list<string>
     */
    private function covering(string $district): array
    {
        if ($district === '') {
            return [];
        }

        return array_values(AuditorProfile::query()->orderBy('party_id')->get()
            ->filter(fn (AuditorProfile $profile): bool => AuditorDispatch::covers($this->profiles->normalize($profile->state)['districts'], $district))
            ->map(fn (AuditorProfile $profile): string => $profile->party_id)->all());
    }

    /**
     * The district audit dispatch matches a Business on: its registered address as its mandate keeps
     * it current, or the district it was onboarded with until it saves one.
     */
    private function businessDistrict(string $businessId, string $onboarded): string
    {
        $contact = BusinessContactVersion::query()->where('business_id', $businessId)->orderByDesc('version')->first();
        $district = $contact?->payload['district'] ?? null;

        return is_string($district) && $district !== '' ? $district : $onboarded;
    }

    /** @return OperationsCase */
    public function operationsCase(int $actorId, string $assignmentId): array
    {
        $this->staff->check($actorId, 'audit.assignments.manage');

        return $this->scope($actorId, null, $this->businessId($assignmentId), false, function () use ($assignmentId): array {
            $record = AuditAssignment::query()->lockForUpdate()->findOrFail($assignmentId);
            $state = $record->state;
            $reviews = AuditReport::query()->join('audit_report_publications as publication', 'publication.audit_report_id', '=', 'audit_reports.id')
                ->where('audit_reports.assignment_id', $assignmentId)->whereIn('publication.policy_version', MonthlyReportReview::REVIEW_POLICIES)
                ->orderBy('audit_reports.id')->get(['audit_reports.id', 'publication.status']);

            return ['audit_reviews' => array_values($reviews->map(fn (AuditReport $report): array => ['report_id' => $report->id, 'status' => $report->status])->all()), 'id' => $record->id, 'business_id' => $record->business_id, 'revision' => $record->revision, 'kind' => $state['kind'],
                'status' => $state['status'], 'original_dispatch_at' => $state['original_dispatch_at'], 'complete_by' => $state['complete_by'],
                'attempt' => $state['attempt'], 'operations_reason' => $state['operations_reason'], 'closed_at' => $state['closed_at'] ?? null,
                'allowed_actions' => $this->states->operationsActions($state, now()->toDateTimeImmutable())];
        }, []);
    }

    /** @return array<string, mixed> */
    public function resolve(int $actorId, string $assignmentId, int $expectedRevision, string $decision, string $reason, string $requestId): array
    {
        $this->staff->check($actorId, 'audit.assignments.manage');

        if (! in_array($decision, ['redispatch', 'close', 'withdraw'], true)) {
            throw new CommandRejection('ASSIGNMENT_RESOLUTION_INVALID', 422);
        }

        return $this->scope($actorId, null, $this->businessId($assignmentId), false,
            function (array $context, array $candidates) use ($actorId, $assignmentId, $expectedRevision, $decision, $reason, $requestId): array {
                $record = AuditAssignment::query()->lockForUpdate()->findOrFail($assignmentId);
                $command = 'audit.assignment.'.$decision;

                return $this->journal->execute('staff:'.$actorId, $actorId, $command, $requestId, 'audit.assignment', $assignmentId,
                    ['expected_revision' => $expectedRevision, 'reason' => $reason], function (): void {},
                    function () use ($record, $context, $candidates, $actorId, $expectedRevision, $command, $decision, $reason): OperationResult {
                        $this->revision($record, $expectedRevision);
                        $this->states->reason($reason);
                        $now = now()->toDateTimeImmutable();
                        if ($decision === 'withdraw') {
                            return $this->withdraw($record, $actorId, $reason, $candidates, $context);
                        }
                        if ($record->status !== 'operations') {
                            throw new CommandRejection('ASSIGNMENT_NOT_IN_OPERATIONS');
                        }
                        if (! in_array($command, $this->states->operationsActions($record->state, $now), true)) {
                            throw new CommandRejection('AUDIT_DISPATCH_EXHAUSTED');
                        }
                        $state = $decision === 'close' ? $this->states->close($record->state, $now) : $this->offer($record->state, $context, $candidates);
                        $this->persist($record, $state, $actorId, $command, $reason, $candidates, $context);

                        return new OperationResult(match ($state['status']) {
                            'closed' => 'ASSIGNMENT_CLOSED', 'offered' => 'ASSIGNMENT_REDISPATCHED', default => 'ASSIGNMENT_REDISPATCH_PENDING',
                        }, ['assignment_id' => $record->id], $record->revision);
                    });
            }, $decision === 'redispatch' ? null : []);
    }

    /**
     * Withdraw an audit that can't finish (#489): one waiting on Audit Operations, or a Flash audit past
     * its deadline with no sealed report, which is what Admin Exceptions lists. The partner's open
     * drafts are withdrawn with it, and the Business can be audited again.
     *
     * @param  list<Candidate>  $candidates
     * @param  AuditContext  $context
     */
    private function withdraw(AuditAssignment $record, int $actorId, string $reason, array $candidates, array $context): OperationResult
    {
        if ($record->status !== 'operations' && ! $this->overdue->isFlashOverdue($record->id, now())) {
            throw new CommandRejection('ASSIGNMENT_NOT_WITHDRAWABLE');
        }
        if ($record->party_id !== null) {
            $this->reports->withdrawForOperations($record->id, $record->party_id, $actorId);
        }
        $this->persist($record, $this->states->withdraw($record->state, now()->toDateTimeImmutable()), $actorId, 'audit.assignment.withdraw', $reason, $candidates, $context);

        return new OperationResult('ASSIGNMENT_WITHDRAWN', ['assignment_id' => $record->id], $record->revision);
    }

    /** A completed or withdrawn audit no longer holds the Business: a new one may be requested. */
    private static function finished(AuditAssignment $record): bool
    {
        return in_array($record->status, ['completed', 'withdrawn'], true);
    }

    /** @return array<string, mixed> */
    public function findResolutionOperation(int $actorId, string $command, string $requestId): array
    {
        $this->staff->check($actorId, 'audit.assignments.manage');

        if (! in_array($command, ['audit.assignment.redispatch', 'audit.assignment.close', 'audit.assignment.withdraw'], true)) {
            throw new CommandRejection('OPERATION_NOT_FOUND', 404);
        }

        return $this->journal->find('staff:'.$actorId, $command, $requestId, function (string $type, string $id) use ($actorId): void {
            if ($type !== 'audit.assignment') {
                throw new CommandRejection('OPERATION_NOT_FOUND', 404);
            }
            $this->operationsCase($actorId, $id);
        });
    }

    /**
     * Business -> actor -> sorted Parties -> sorted profiles -> shared engagement catalog -> independence.
     * Responses lock assignment then journal; new requests lock journal then look up the assignment.
     * The Business lock serializes both paths. Participant reads/acceptance lock only their candidate.
     * The Party lock serializes capacity across Businesses and all logins for that Auditor.
     *
     * @template TResult
     *
     * @param  Closure(AuditContext, list<Candidate>): TResult  $operation
     * @param  list<string>|null  $candidateIds
     * @return TResult
     */
    private function scope(?int $userId, ?int $contextRevision, string $businessId, bool $requireVerified, Closure $operation, ?array $candidateIds = null): mixed
    {
        $ids = $candidateIds ?? array_values(AuditorProfile::query()->orderBy('party_id')->get(['party_id'])->map(fn (AuditorProfile $profile): string => $profile->party_id)->all());

        return $this->businesses->withAudit($userId, $contextRevision, $businessId, $ids, $requireVerified,
            function (array $context) use ($ids, $operation): mixed {
                $profiles = AuditorProfile::query()->whereIn('party_id', $ids)->orderBy('party_id')->lockForUpdate()->get();

                return $this->engagements->withCurrentAcceptances($ids, function (array $acceptances) use ($context, $ids, $profiles, $operation): mixed {
                    $businessId = $context['business']['id'];
                    $district = $this->businessDistrict($businessId, $context['business']['profile']['district']);
                    $weekly = $this->acceptedThisWeek($ids);
                    $reviews = AuditorIndependenceReview::query()->where('business_id', $businessId)->whereIn('party_id', $ids)->orderBy('party_id')->lockForUpdate()->get()->keyBy('party_id');
                    [$activeCounts, $reports] = $this->workload($businessId, $ids);
                    $lastOffers = AuditAssignmentVersion::query()->selectRaw('DISTINCT ON (party_id) party_id, snapshot')->whereIn('party_id', $ids)->where('status', 'offered')->orderBy('party_id')->orderByDesc('id')->get()->keyBy('party_id');
                    $conflicted = AuditConflictDeclaration::query()->where('business_id', $businessId)->pluck('party_id')->all();
                    $blocked = $this->blockedAt($businessId, $ids);
                    $candidates = [];
                    foreach ($profiles as $profile) {
                        if (! in_array($profile->party_id, $context['candidate_ids'], true)) {
                            continue;
                        }
                        $facts = $this->independence->declared($reviews->get($profile->party_id)?->state);
                        $state = $this->profiles->normalize($profile->state);
                        $tie = $context['role_ties'][$profile->party_id] ?? null;
                        $last = $lastOffers->get($profile->party_id);
                        $candidates[] = ['engagement' => $acceptances[$profile->party_id] ?? null, 'id' => $profile->party_id, 'standing' => $state['standing'], 'accepting' => $state['accepting'],
                            'active_count' => $activeCounts[$profile->party_id] ?? 0,
                            'consecutive_reports' => $this->consecutive($reports, $profile->party_id),
                            'last_assigned_at' => $last === null ? null : $last->snapshot['state']['offered_at'],
                            'districts' => $state['districts'], 'business_district' => $district,
                            'accepted_this_week' => $weekly[$profile->party_id] ?? 0, 'max_jobs_per_week' => $state['max_jobs_per_week'],
                            ...$facts, 'current_role_tie' => $facts['current_role_tie'] || ($tie['current'] ?? false),
                            'role_tie_ended_at' => $tie === null ? $facts['role_tie_ended_at'] : max($tie['ended_at'], $facts['role_tie_ended_at']),
                            'unresolved_conflict' => $facts['unresolved_conflict'] || in_array($profile->party_id, $conflicted, true),
                            'blocked' => in_array($profile->party_id, $blocked, true)];
                    }

                    return $operation($context, $candidates);
                });
            });
    }

    /**
     * How many offers each partner accepted since Monday in Kigali, which their weekly limit caps.
     *
     * @param  list<string>  $partyIds
     * @return array<string, int>
     */
    private function acceptedThisWeek(array $partyIds): array
    {
        $monday = now('Africa/Kigali')->startOfWeek()->utc();

        /** @var array<string, int> $counts */
        $counts = AuditAssignmentVersion::query()->whereIn('party_id', $partyIds)->where('status', 'accepted')->where('created_at', '>=', $monday)
            ->get(['assignment_id', 'party_id'])->unique(fn (AuditAssignmentVersion $version): string => $version->assignment_id.'|'.$version->party_id)
            ->countBy('party_id')->all();

        return $counts;
    }

    /**
     * @param  list<string>  $partyIds
     * @return array{array<string, int>, list<string>}
     */
    private function workload(string $businessId, array $partyIds): array
    {
        $activeCounts = AuditAssignment::query()->whereIn('party_id', $partyIds)->where('status', 'accepted')->get(['party_id'])->countBy('party_id')->all();
        // Rotation (OD-06) counts report engagements only: a statement review is not a report, and
        // neither is an on-site Flash visit to a business with no application to audit.
        $visits = FlashAuditVisit::query()->whereIn('assignment_id', AuditAssignment::query()->where('business_id', $businessId)->select('id'))
            ->pluck('assignment_id')->flip()->all();
        $reports = array_values(AuditAssignment::query()->where('business_id', $businessId)->where('status', 'completed')
            ->orderByDesc('completed_at')->orderByDesc('id')->get()
            ->filter(fn (AuditAssignment $report): bool => AuditEngagementState::purpose($report->state) === AuditEngagementState::PURPOSE_MONTHLY
                && ! isset($visits[$report->id]))
            ->take(3)->map(fn (AuditAssignment $report): string => $report->party_id ?? '')->all());

        return [$activeCounts, $reports];
    }

    /** @param list<string> $reports */
    private function consecutive(array $reports, string $partyId): int
    {
        $count = 0;
        foreach ($reports as $report) {
            if ($report !== $partyId) {
                break;
            }
            $count++;
        }

        return $count;
    }

    /**
     * @param  State  $state
     * @param  AuditContext  $context
     * @param  list<Candidate>  $candidates
     * @return State
     */
    private function offer(array $state, array $context, array $candidates): array
    {
        $available = array_values(array_filter($candidates, fn (array $candidate): bool => ! in_array($candidate['id'], $state['tried'], true)));

        return $this->states->offer($state, $context['current'] ? $this->dispatch->select($available, now()->toDateTimeImmutable()) : null, now()->toDateTimeImmutable());
    }

    /**
     * @param  list<Candidate>  $candidates
     * @return Candidate|null
     */
    private function candidate(array $candidates, string $partyId): ?array
    {
        foreach ($candidates as $candidate) {
            if ($candidate['id'] === $partyId) {
                return $candidate;
            }
        }

        return null;
    }

    private function participant(AuditAssignment $record, string $partyId, bool $current, bool $completed = false): void
    {
        if (! in_array($partyId, $record->state['tried'], true)) {
            throw new CommandRejection('ASSIGNMENT_NOT_FOUND', 404);
        }
        if ($current && ($record->party_id !== $partyId || ! in_array($record->status, $completed ? ['offered', 'accepted', 'completed'] : ['offered', 'accepted'], true))) {
            if ($record->status === 'withdrawn' && $this->heldWhenWithdrawn($record, $partyId)) {
                throw new CommandRejection('ASSIGNMENT_WITHDRAWN', 409);
            }
            // The partner's verified statement review is done, not lost: their old link says so (#511).
            if ($record->status === 'completed' && $record->party_id === $partyId
                && AuditEngagementState::purpose($record->state) === AuditEngagementState::PURPOSE_STATEMENT_REVIEW) {
                throw new CommandRejection('STATEMENT_REVIEW_COMPLETED', 409);
            }
            $offer = AuditAssignmentVersion::query()->where('assignment_id', $record->id)->where('party_id', $partyId)
                ->where('status', 'offered')->orderByDesc('revision')->first(['revision']);
            $exit = $offer === null ? null : AuditAssignmentVersion::query()->where('assignment_id', $record->id)
                ->where('revision', '>', $offer->revision)->orderBy('revision')->first(['command']);
            if ($exit !== null && in_array($exit->command, ['audit.assignment.expire', 'audit.assignment.advance'], true)) {
                throw new CommandRejection('ASSIGNMENT_ACCEPTANCE_EXPIRED');
            }
            throw new CommandRejection('ASSIGNMENT_NOT_FOUND', 404);
        }
    }

    /** Whether the partner held this audit when Audit Operations withdrew it, so their old link can say so (#506). */
    private function heldWhenWithdrawn(AuditAssignment $record, string $partyId): bool
    {
        $withdrawal = AuditAssignmentVersion::query()->where('assignment_id', $record->id)
            ->where('command', 'audit.assignment.withdraw')->orderByDesc('revision')->value('revision');

        return AuditAssignmentVersion::query()->where('assignment_id', $record->id)->where('revision', '<', $withdrawal)
            ->orderByDesc('revision')->value('party_id') === $partyId;
    }

    private function actorPartyId(int $userId): string
    {
        return $this->identities->forUser($userId)['party']['id'] ?? throw new IdentityViolation('IDENTITY_NOT_LINKED');
    }

    private function businessId(string $id, ?string $participantId = null): string
    {
        $record = AuditAssignment::query()->find($id) ?? throw new CommandRejection('ASSIGNMENT_NOT_FOUND', 404);
        if ($participantId !== null) {
            $this->participant($record, $participantId, false);
        }

        return $record->business_id;
    }

    private function revision(AuditAssignment $record, int $expected): void
    {
        if ($record->revision !== $expected) {
            throw new CommandRejection('VERSION_CONFLICT', 409, $record->revision);
        }
    }

    /**
     * @param  State  $state
     * @param  list<Candidate>  $candidates
     * @param  AuditContext  $context
     */
    private function persist(AuditAssignment $record, array $state, ?int $actorId, string $command, ?string $reason, array $candidates, array $context): void
    {
        $offered = $state['status'] === 'offered' && $state['party_id'] !== null && $state['accept_by'] !== null
            && ($record->status !== 'offered' || $record->party_id !== $state['party_id'] || $record->state['offered_at'] !== $state['offered_at']);
        $stranded = $state['status'] === 'operations' && $record->status !== 'operations';
        $acceptedFlash = $state['status'] === 'accepted' && $record->status === 'offered' && $state['kind'] === 'flash';
        $this->version($record, $state, $actorId, $command, $reason,
            ['business_revision' => $context['business']['revision'], 'mandate_version' => $context['business']['mandate_version'], 'candidates' => $candidates]);
        if ($offered) {
            $this->notices->record((string) $state['party_id'], PartyNoticeKind::AuditorJobOffered, ['type' => $state['kind'],
                'business' => (string) $context['business']['profile']['name'], 'location' => (string) $context['business']['profile']['district'],
                'accept_by' => (string) $state['accept_by'], 'assignment_id' => $record->id], 'audit-job-offered:'.$record->id.':'.$record->revision);
        }
        if ($stranded) {
            // Staff hear at once when dispatch finds nobody (Erastus, 3 Dec 2026), once the move is committed.
            $assignmentId = $record->id;
            $businessId = $context['business']['id'];
            $business = (string) $context['business']['profile']['name'];
            DB::afterCommit(fn () => $this->alerts->needsPartner($assignmentId, $businessId, $business, $state['kind'], $state['complete_by']));
        }
        if ($acceptedFlash) {
            // Staff hear when a partner takes a Flash audit, the first step of its visit (#925).
            $assignmentId = $record->id;
            $businessId = $context['business']['id'];
            $business = (string) $context['business']['profile']['name'];
            $partner = (string) (DB::table('users')->where('id', $actorId)->value('name') ?? 'Audit Partner');
            $due = is_string($state['complete_by'] ?? null)
                ? 'Visit due by '.CarbonImmutable::parse($state['complete_by'])->setTimezone('Africa/Kigali')->format('j M Y, H:i').' CAT.' : '';
            DB::afterCommit(function () use ($assignmentId, $businessId, $business, $partner, $due): void {
                try {
                    $this->alerts->flashVisit($assignmentId, $businessId, $business, $partner, 'accepted', null, $due);
                } catch (Throwable $failure) {
                    report($failure);
                }
            });
        }
    }

    /**
     * @param  State  $state
     * @param  array{business_revision: int, mandate_version: int, candidates: list<Candidate>}  $basis
     */
    private function version(AuditAssignment $record, array $state, ?int $actorId, string $command, ?string $reason, array $basis): void
    {
        $record->forceFill(['revision' => $record->revision + 1, 'state' => $state, 'status' => $state['status'], 'party_id' => $state['party_id'], 'accept_by' => $state['accept_by'],
            'completed_at' => $state['completed_at'] ?? null])->save();
        (new AuditAssignmentVersion)->forceFill(['assignment_id' => $record->id, 'revision' => $record->revision, 'party_id' => $state['party_id'], 'status' => $state['status'],
            'snapshot' => $this->snapshot($record), 'selection_basis' => $basis, 'actor_user_id' => $actorId, 'command' => $command,
            'reason' => $reason, 'policy_version' => 'engineering-2026-09-23.4'])->save();
    }

    /**
     * @param  list<Candidate>  $candidates
     * @param  AuditContext  $context
     * @return list<Candidate>
     */
    private function finish(?AuditAssignment $record, ?int $actorId, array $candidates, array $context): array
    {
        if ($record === null || ! $this->done($record, $context['business']['revision'])) {
            return $candidates;
        }
        $this->persist($record, $this->states->complete($record->state, now()->toDateTimeImmutable()), $actorId, 'audit.assignment.complete', null, $candidates, $context);
        // The existing Business and candidate Party locks protect this reread through the next offer.
        [$activeCounts, $reports] = $this->workload($context['business']['id'], array_column($candidates, 'id'));

        return array_map(fn (array $candidate): array => [...$candidate, 'active_count' => $activeCounts[$candidate['id']] ?? 0,
            'consecutive_reports' => $this->consecutive($reports, $candidate['id'])], $candidates);
    }

    /**
     * The accepted engagement's work is done. A statement review is done by its own partner's current
     * verification; any other engagement by its published report.
     */
    private function done(AuditAssignment $record, int $businessRevision): bool
    {
        return AuditEngagementState::purpose($record->state) === AuditEngagementState::PURPOSE_STATEMENT_REVIEW ? $this->reviewed($record, $businessRevision) : ($this->published($record) || ($record->status === 'accepted' && $this->visited($record)));
    }

    /**
     * The newest statement verification was appended under this accepted assignment by its partner at
     * its accepted revision and the current Business revision, and is still current. It needs no report
     * and no application.
     */
    private function reviewed(AuditAssignment $record, int $businessRevision): bool
    {
        $latest = $record->status === 'accepted' ? $this->reviews->latestVerification($record->business_id) : null;
        if ($latest === null || $latest['assignment_id'] !== $record->id || $latest['actor_party_id'] !== $record->party_id) {
            return false;
        }

        return $latest['current'] && $latest['assignment']['revision'] === $record->revision
            && $latest['assignment']['business_revision'] === $businessRevision && $this->retainsVerification($latest['assignment']);
    }

    /**
     * The accepted engagement's report is done: its newest report is sealed and published, and no
     * amendment draft is open. Until then a new request resumes it.
     */
    private function published(AuditAssignment $record): bool
    {
        if ($record->status !== 'accepted') {
            return false;
        }
        $reports = AuditReport::query()->where('assignment_id', $record->id)->where('author_party_id', $record->party_id);
        $newest = (clone $reports)->whereNotExists(fn (Query $query): Query => $query->selectRaw('1')->from('audit_reports as amendments')
            ->whereColumn('amendments.amends_id', 'audit_reports.id'))->orderByDesc('created_at')->orderByDesc('id')->first(['id', 'status']);

        return $newest !== null && $newest->status === 'sealed' && ! (clone $reports)->where('status', 'draft')->exists()
            && AuditReportPublication::query()->where('audit_report_id', $newest->id)->where('status', 'published')->exists();
    }

    /** @return Assignment */
    private function snapshot(AuditAssignment $record): array
    {
        return ['id' => $record->id, 'business_id' => $record->business_id, 'revision' => $record->revision, 'state' => $record->state];
    }
}
