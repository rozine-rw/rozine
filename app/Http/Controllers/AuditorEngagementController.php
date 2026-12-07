<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Auditor\AcceptAuditEngagementTerms;
use App\Application\Auditor\FindAuditEngagementOperation;
use App\Application\Auditor\GetAuditEngagementTerms;
use App\Application\Auditor\ListAuditJobs;
use App\Application\Auditor\PublishedAuditEngagementTerms;
use App\Application\Identity\AuthorizeActiveRole;
use App\Http\Requests\Auditor\AcceptEngagementTermsRequest;
use App\Http\Resources\AuditorEngagementResource;
use App\Http\Resources\AuditorJobsResource;
use App\Http\Resources\OperationResource;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The Auditor engagement terms. The web agreement page renders the Resource as flat Inertia props,
 * beside the Auditor app's own navigation and its open-offers badge; the versioned API returns the
 * same Resource in its JSON `data` envelope. Acceptance and its operation lookup are JSON on both
 * surfaces.
 */
class AuditorEngagementController extends Controller
{
    public function __construct(private AuthorizeActiveRole $identity) {}

    public function show(Request $request, GetAuditEngagementTerms $terms, ListAuditJobs $jobs): Response|AuditorEngagementResource
    {
        [$userId, $revision] = $this->readContext($request);
        $page = $terms->handle($userId, $revision);
        $resource = new AuditorEngagementResource([...$page, 'document_html' => PublishedAuditEngagementTerms::documentsHtml($page['release']),
            'identity_context_revision' => $revision]);
        if ($request->routeIs('api.*')) {
            return $resource;
        }
        /** @var array{links: array<string, mixed>} $page */
        $page = $resource->resolve($request);

        return Inertia::render('auditor/engagement', [...$page, 'open_jobs' => AuditorJobsResource::openJobs($jobs->handle($userId, $revision)),
            'links' => [...Arr::except(AuditorJobsResource::links($request), ['operation']), ...$page['links']]]);
    }

    /**
     * One engagement document of the current release on a page of its own, rendered in full for
     * reading and printing. With no current release there is nothing to read.
     */
    public function document(Request $request, GetAuditEngagementTerms $terms, ListAuditJobs $jobs): Response
    {
        [$userId, $revision] = $this->readContext($request);
        $kind = (string) $request->route('kind');
        /** @var array{release: array{version: string, procedure_version: string, sha256: string, synthetic: bool, documents: array<string, array{title: string, body: string, sha256: string}>}|null, acceptance: array<string, mixed>|null} $page */
        $page = $terms->handle($userId, $revision);
        abort_if($page['release'] === null, 404);
        $release = $page['release'];
        $document = $release['documents'][$kind];

        return Inertia::render('auditor/engagement-document', ['kind' => $kind,
            'document' => ['title' => $document['title'], 'sha256' => $document['sha256'], 'html' => PublishedAuditEngagementTerms::html($document['body'])],
            'version' => $release['version'], 'procedure_version' => $release['procedure_version'], 'synthetic' => $release['synthetic'],
            'accepted' => $page['acceptance'] !== null,
            'open_jobs' => AuditorJobsResource::openJobs($jobs->handle($userId, $revision)),
            'links' => [...Arr::except(AuditorJobsResource::links($request), ['operation']),
                'engagement' => ['url' => route('auditor.engagement.show', [], false), 'method' => 'get']]]);
    }

    public function accept(AcceptEngagementTermsRequest $request, AcceptAuditEngagementTerms $terms): OperationResource
    {
        return new OperationResource($terms->handle((int) $request->user()?->getAuthIdentifier(),
            (int) $request->validated('identity_context_revision'), (string) $request->validated('release_id'),
            (int) $request->validated('expected_revision'), (string) $request->validated('sha256'),
            $request->boolean('accepted'), (string) $request->validated('request_id')));
    }

    public function operation(Request $request, FindAuditEngagementOperation $operations): OperationResource
    {
        [$userId, $revision] = $this->readContext($request);

        return new OperationResource($operations->handle($userId, $revision, (string) $request->route('request_id')));
    }

    /** @return array{int, int} */
    private function readContext(Request $request): array
    {
        abort_if($request->routeIs('api.*') && ! $request->user()?->tokenCan('auditor:read'), 403);
        $userId = (int) $request->user()?->getAuthIdentifier();

        return [$userId, (int) $this->identity->context($userId, 'auditor')['context_revision']];
    }
}
