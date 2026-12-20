<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Business\CreateBusinessApplication;
use App\Application\Business\EvaluateBusinessApplication;
use App\Application\Business\FindBusinessOperation;
use App\Application\Business\GetApplicationLifecycle;
use App\Application\Business\GetBusinessApplicationPage;
use App\Application\Business\GetBusinessHome;
use App\Application\Business\ListBusinessApplications;
use App\Application\Business\ProjectBusinessApplicationOperation;
use App\Application\Business\SaveBusinessApplication;
use App\Application\Business\SubmitBusinessApplication;
use App\Application\Evidence\GetStatementEvidence;
use App\Application\Identity\AuthorizeActiveRole;
use App\Application\Operations\ChangePlatformPolicies;
use App\Application\Operations\PlatformPolicies;
use App\Http\Requests\Business\CreateApplicationRequest;
use App\Http\Requests\Business\EvaluateApplicationRequest;
use App\Http\Requests\Business\ListApplicationsRequest;
use App\Http\Requests\Business\SaveApplicationRequest;
use App\Http\Requests\Business\ShowApplicationOperationRequest;
use App\Http\Requests\Business\ShowApplicationRequest;
use App\Http\Requests\Business\SubmitApplicationRequest;
use App\Http\Resources\BusinessApplicationResource;
use App\Http\Resources\BusinessApplicationsResource;
use App\Http\Resources\BusinessHomeResource;
use App\Http\Resources\BusinessStatementsResource;
use App\Http\Resources\OperationResource;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BusinessApplicationController extends Controller
{
    public function __construct(private AuthorizeActiveRole $identity, private ProjectBusinessApplicationOperation $outcomes) {}

    public function index(ListApplicationsRequest $request, ListBusinessApplications $action): BusinessApplicationsResource
    {
        $userId = (int) $request->user()?->getAuthIdentifier();
        $expected = $request->validated('identity_context_revision');
        $context = $this->identity->context($userId, 'business', $expected === null ? null : (int) $expected);

        return new BusinessApplicationsResource($action->handle($userId, $context['context_revision'],
            $request->validated('before'), (int) ($request->validated('limit') ?? 20)));
    }

    /**
     * The web page draws the wizard over the business's real Home, as the design does, with the business's statements
     * so step 1 can take the next upload; the bearer read stays Home-free and reads statements from their own route. The raise
     * step offers the terms a new note may run under the founders' table in force.
     */
    public function show(ShowApplicationRequest $request, GetBusinessApplicationPage $page, GetBusinessHome $home, GetStatementEvidence $statements,
        ChangePlatformPolicies $policies, GetApplicationLifecycle $lifecycle): Response|BusinessApplicationResource
    {
        $userId = (int) $request->user()?->getAuthIdentifier();
        $revision = (int) ($request->validated('identity_context_revision') ?? $this->identity->context($userId, 'business')['context_revision']);
        $business = (string) $request->route('business');
        $resource = new BusinessApplicationResource($page->handle($userId, $revision, $business, (string) $request->route('application')));
        if ($request->routeIs('api.*')) {
            return $resource;
        }

        $props = $resource->resolve($request);
        if ($props['step'] === 'submitted' && $props['submission'] !== null) {
            $application = $props['application']['id'];
            $progress = $lifecycle->handle($userId, $revision, $business, $application);
            $campaign = $progress['campaign_id'];
            $props['submission']['lifecycle'] = ['stage' => $progress['stage'], 'link' => ['method' => 'get', 'url' => $campaign === null
                ? route('business.applications.publish.show', compact('business', 'application'), false)
                : route('business.campaigns.show', compact('business', 'campaign'), false)]];
        }

        return Inertia::render('business/apply', [...$props,
            'statements' => (new BusinessStatementsResource(['business_id' => $business, 'manifest' => $statements->handle($userId, $revision, $business)]))->toArray($request),
            'home' => (new BusinessHomeResource($home->handle($userId, $revision, $business)))->toArray($request),
            'terms' => PlatformPolicies::terms($policies->values())]);
    }

    public function create(CreateApplicationRequest $request, CreateBusinessApplication $action): OperationResource
    {
        $result = $action->handle((int) $request->user()?->getAuthIdentifier(), (int) $request->validated('identity_context_revision'),
            (string) $request->route('business'), (int) $request->validated('expected_revision'), (string) $request->validated('request_id'));

        return $this->present($request, $result);
    }

    public function save(SaveApplicationRequest $request, SaveBusinessApplication $action): OperationResource
    {
        $term = $request->validated('term_months');
        $result = $action->handle((int) $request->user()?->getAuthIdentifier(), (int) $request->validated('identity_context_revision'),
            (string) $request->route('business'), (string) $request->route('application'), (int) $request->validated('expected_revision'),
            ['title' => (string) $request->validated('title'), 'target' => $request->validated('target'), 'term_months' => $term === null ? null : (int) $term,
                'use_of_funds' => $request->validated('use_of_funds'), 'story' => (string) $request->validated('story')],
            $request->validated('step'), (string) $request->validated('request_id'));

        return $this->present($request, $result);
    }

    public function evaluate(EvaluateApplicationRequest $request, EvaluateBusinessApplication $action): OperationResource
    {
        $result = $action->handle((int) $request->user()?->getAuthIdentifier(), (int) $request->validated('identity_context_revision'),
            (string) $request->route('business'), (string) $request->route('application'), (int) $request->validated('expected_revision'),
            $request->validated('accepted_principal'), (string) $request->validated('request_id'),
            ['target' => (string) $request->validated('target'), 'term_months' => (int) $request->validated('term_months'),
                'evidence_version' => (string) $request->validated('evidence_version')]);

        return $this->present($request, $result);
    }

    public function submit(SubmitApplicationRequest $request, SubmitBusinessApplication $action): OperationResource
    {
        $result = $action->handle((int) $request->user()?->getAuthIdentifier(), (int) $request->validated('identity_context_revision'),
            (string) $request->route('business'), (string) $request->route('application'), (int) $request->validated('expected_revision'),
            [...$request->safe()->except(['identity_context_revision', 'expected_revision', 'request_id']),
                'quote_revision' => (int) $request->validated('quote_revision'), 'signature_name' => (string) $request->validated('signature_name'),
                'terms' => $request->boolean('terms'), 'privacy' => $request->boolean('privacy')], (string) $request->validated('request_id'));

        return $this->present($request, $result);
    }

    public function operation(ShowApplicationOperationRequest $request, FindBusinessOperation $action, BusinessPublicationController $publications): OperationResource
    {
        $result = $action->handle((int) $request->user()?->getAuthIdentifier(), (int) $request->validated('identity_context_revision'),
            (string) $request->validated('command'), (string) $request->route('request_id'));

        if ($request->validated('command') === 'campaign.cancel') {
            return $publications->presentCancellation($request, $result);
        }

        return $request->validated('command') === 'application.publish' ? $publications->present($request, $result) : $this->present($request, $result);
    }

    /** @param array<string, mixed> $result */
    private function present(Request $request, array $result): OperationResource
    {
        $result = $this->outcomes->handle((int) $request->user()?->getAuthIdentifier(), $request->integer('identity_context_revision'), $result);
        if ($result['status'] === 'completed') {
            $result['data'] = BusinessApplicationResource::commandData($request, $result['data']);
        }
        if ($request->routeIs('api.*') && ! $request->user()?->tokenCan('business:command')) {
            $result['allowed_actions'] = [];
        }

        return new OperationResource($result);
    }
}
