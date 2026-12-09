<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Auditor\FindAuditAssignmentOperation;
use App\Application\Auditor\GetAssignmentAuditReport;
use App\Application\Auditor\GetAuditEngagementSummary;
use App\Application\Auditor\GetAuditorProfile;
use App\Application\Auditor\GetAuditSiteContact;
use App\Application\Auditor\GetAuditStatementReview;
use App\Application\Auditor\GetFlashAuditVisit;
use App\Application\Auditor\GetOwnAuditConflict;
use App\Application\Auditor\ListAuditJobs;
use App\Application\Auditor\ListOwnAuditConflicts;
use App\Application\Auditor\ProjectAuditAssignmentOperation;
use App\Application\Auditor\RespondToAuditAssignment;
use App\Application\Business\GetAuditApplication;
use App\Application\Evidence\GetAuditStatements;
use App\Application\Identity\AuthorizeActiveRole;
use App\Application\Map\ManageBusinessSites;
use App\Application\Perks\ManageInvestorPerks;
use App\Application\Perks\ReviewPerkClaims;
use App\Http\Requests\Auditor\ListAuditJobsRequest;
use App\Http\Requests\Auditor\RespondToAssignmentRequest;
use App\Http\Requests\Auditor\ShowAuditorOperationRequest;
use App\Http\Resources\AuditorConflictsResource;
use App\Http\Resources\AuditorFileResource;
use App\Http\Resources\AuditorJobsResource;
use App\Http\Resources\InvestorPerkResource;
use App\Http\Resources\OperationResource;
use App\Http\Resources\PerkClaimResource;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** @phpstan-import-type AuditApplication from \App\Application\Business\Contracts\BusinessApplicationStore */
class AuditorJobsController extends Controller
{
    public function __construct(private AuthorizeActiveRole $identity, private GetOwnAuditConflict $conflicts, private ProjectAuditAssignmentOperation $outcomes, private GetAuditEngagementSummary $engagements, private GetAuditStatementReview $statementReview) {}

    public function index(ListAuditJobsRequest $request, ListAuditJobs $jobs, GetAuditorProfile $profile): Response|AuditorJobsResource
    {
        [$userId, $revision] = $this->reader($request);
        $limit = (int) $request->validated('limit', 25);
        $resource = new AuditorJobsResource([...$jobs->handle($userId, $revision, $request->validated('before'), $limit),
            'identity_context_revision' => $revision, 'limit' => $limit, 'engagement' => $this->engagements->handle($userId, $revision),
            'coverage' => AuditorJobsResource::coverage($profile->handle($userId, $revision)['state'])]);

        return $request->routeIs('api.*') ? $resource : Inertia::render('auditor/jobs', $resource->resolve($request));
    }

    public function show(Request $request, GetAuditApplication $application, ListAuditJobs $jobs, GetAssignmentAuditReport $reports, GetAuditStatements $statements, GetFlashAuditVisit $visits, GetAuditSiteContact $site, ManageBusinessSites $sites, ManageInvestorPerks $perks, ReviewPerkClaims $claims): Response|AuditorFileResource
    {
        [$userId, $revision] = $this->reader($request);
        $background = $jobs->handle($userId, $revision);
        $record = $application->openOrCompleted($userId, $revision, (string) $request->route('assignment'));
        $engagement = $this->engagements->handle($userId, $revision);
        $working = $record['work']['assignment']['status'] === 'accepted' && $engagement['status'] === 'current';
        $canStart = $working && ($record['application']['status'] ?? null) === 'submitted';
        $report = $canStart ? $reports->handle($userId, $revision, $record['work']['assignment']['id']) : null;
        $sealed = $record['work']['assignment']['status'] === 'completed';
        // The statements on file open to the partner once the work is theirs, and stay once it is sealed (QA #929); an offer shows none.
        $statementFile = $working || $sealed ? $statements->handle($userId, $revision, $record['work']['assignment']['id']) : null;
        // A Flash audit with no audit report to start (no submitted application to bind one to) is worked as an on-site visit.
        $visit = ($working || $sealed) && $record['work']['assignment']['kind'] === 'flash' && ! $canStart
            ? $visits->handle($userId, $revision, $record['work']['assignment']['id']) : null;
        // Only a sealed on-site visit reopens its completed job; a filed report has its own page.
        abort_if($sealed && ($visit === null || $visit['sealed_at'] === null), 404);
        // A repeat visit reads what the business's earlier on-site visits found, and their red flags.
        $earlier = $working || $sealed ? $visits->earlierAtBusiness($userId, $revision, $record['work']['assignment']['id']) : [];
        $resource = new AuditorFileResource(['record' => $record, 'earlier' => $earlier, 'report' => $report, 'can_start' => $canStart && $report === null, 'documents' => $statementFile['evidence']['documents'] ?? null, 'review' => $this->statementReview->handle($userId, $revision, $statementFile),
            'jobs' => [...$background, 'identity_context_revision' => $revision, 'limit' => 25, 'engagement' => $engagement]]);

        if ($request->routeIs('api.*')) {
            return $resource;
        }
        $assignmentId = $record['work']['assignment']['id'];

        return Inertia::render('auditor/file', [...$resource->resolve($request),
            ...AuditorFileResource::onsite($visit, $working ? $site->handle($userId, $revision, $assignmentId) : null, $assignmentId),
            ...AuditorFileResource::pins($working ? $sites->forAuditor($userId, $revision, $assignmentId) : null, $assignmentId),
            // BRS v4.1 PRK-R02: the partner confirms the business's drafted perk on site.
            'perks' => $working ? InvestorPerkResource::forAuditor($assignmentId, $perks->forAuditor($userId, $revision, $assignmentId)) : null,
            // PRK-R06 / VIS-R01 step 15: claims to mark Upheld or Not upheld, and pauses to lift.
            'perk_check' => $working ? PerkClaimResource::forPartner($assignmentId, $claims->check($userId, $revision, $assignmentId)) : null]);
    }

    public function conflicts(ListAuditJobsRequest $request, ListOwnAuditConflicts $conflicts): Response|AuditorConflictsResource
    {
        [$userId, $revision] = $this->reader($request);
        $limit = (int) $request->validated('limit', 25);
        $resource = new AuditorConflictsResource([...$conflicts->handle($userId, $revision, $request->validated('before'), $limit),
            'identity_context_revision' => $revision, 'limit' => $limit]);

        return $request->routeIs('api.*') ? $resource : Inertia::render('auditor/conflicts', $resource->resolve($request));
    }

    public function conflict(Request $request): Response|AuditorConflictsResource
    {
        [$userId, $revision] = $this->reader($request);
        $resource = new AuditorConflictsResource(['data' => [$this->conflicts->handle($userId, $revision, (string) $request->route('assignment'))],
            'next_cursor' => null, 'identity_context_revision' => $revision, 'limit' => 25]);

        return $request->routeIs('api.*') ? $resource : Inertia::render('auditor/conflicts', $resource->resolve($request));
    }

    public function respond(RespondToAssignmentRequest $request, RespondToAuditAssignment $action): OperationResource
    {
        $userId = (int) $request->user()?->getAuthIdentifier();
        $revision = (int) $request->validated('identity_context_revision');
        $decision = (string) $request->route('decision');
        $result = $action->handle($userId, $revision, (string) $request->route('assignment'), (int) $request->validated('expected_revision'),
            $decision, $request->validated('kind'), (string) $request->validated('reason', ''), (string) $request->validated('request_id'), $request->validated('reason_code'),
            $decision === 'accept' ? $request->validated('independence') : null);

        return $this->present($request, $result, $userId, $revision);
    }

    public function operation(ShowAuditorOperationRequest $request, FindAuditAssignmentOperation $action): OperationResource
    {
        [$userId, $revision] = $this->reader($request);

        return $this->present($request, $action->handle($userId, $revision, (string) $request->validated('command'), (string) $request->route('request_id')),
            $userId, $revision);
    }

    /** @return array{int, int} */
    private function reader(Request $request): array
    {
        abort_if($request->routeIs('api.*') && ! $request->user()?->tokenCan('auditor:read'), 403);
        $userId = (int) $request->user()?->getAuthIdentifier();

        return [$userId, (int) $this->identity->context($userId, 'auditor')['context_revision']];
    }

    /** @param array<string, mixed> $result */
    private function present(Request $request, array $result, int $userId, int $revision): OperationResource
    {
        $result = $this->outcomes->handle($userId, $revision, $result);
        $data = (array) $result['data'];
        $assignmentId = $data['assignment_id'] ?? null;
        $prefix = $request->routeIs('api.*') ? 'api.v1.auditor.' : 'auditor.';
        if ($result['status'] === 'completed') {
            $data['next'] = AuditorJobsResource::link($prefix.'jobs.index');
            if ($result['code'] === 'ASSIGNMENT_ACCEPTED' && is_string($assignmentId) && $result['allowed_actions'] !== []) {
                $data['next'] = AuditorJobsResource::link($prefix.'jobs.show', ['assignment' => $assignmentId]);
            } elseif ($result['code'] === 'CONFLICT_RECORDED' && is_string($assignmentId)) {
                $data['next'] = AuditorJobsResource::link($prefix.'conflicts.show', ['assignment' => $assignmentId]);
            }
        }

        return new OperationResource([...$result, 'data' => $data]);
    }
}
