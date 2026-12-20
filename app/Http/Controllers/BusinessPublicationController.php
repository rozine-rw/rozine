<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Business\GetApplicationLifecycle;
use App\Application\Business\GetBusinessHome;
use App\Application\Business\ManageBusinessCampaigns;
use App\Application\Identity\AuthorizeActiveRole;
use App\Application\Operations\ReadChanges;
use App\Http\Requests\Business\CancelCampaignRequest;
use App\Http\Requests\Business\PublishApplicationRequest;
use App\Http\Requests\Business\ShowApplicationRequest;
use App\Http\Resources\BusinessCampaignResource;
use App\Http\Resources\BusinessHomeResource;
use App\Http\Resources\BusinessPublicationResource;
use App\Http\Resources\OperationResource;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BusinessPublicationController extends Controller
{
    public function __construct(private ManageBusinessCampaigns $campaigns, private AuthorizeActiveRole $identity, private GetBusinessHome $home) {}

    public function show(ShowApplicationRequest $request): Response|BusinessPublicationResource
    {
        $publication = $this->campaigns->publishPage((int) $request->user()?->getAuthIdentifier(), $this->context($request),
            (string) $request->route('business'), (string) $request->route('application'));
        $resource = new BusinessPublicationResource($publication);

        return $request->routeIs('api.*') ? $resource : Inertia::render('business/publish', $this->overHome($request, [
            ...$resource->resolve($request),
            'stage' => $publication['listing'] === null ? GetApplicationLifecycle::beforeListing($publication) : null,
        ]));
    }

    public function publish(PublishApplicationRequest $request): OperationResource
    {
        $result = $this->campaigns->publish((int) $request->user()?->getAuthIdentifier(), (int) $request->validated('identity_context_revision'),
            (string) $request->route('business'), (string) $request->route('application'), (int) $request->validated('expected_application_revision'),
            (string) $request->validated('fee_disclosure_version'), (string) $request->validated('request_id'));

        return $this->present($request, $result);
    }

    /** The beacon cursor is taken before the facts, so every change they could miss is still ahead of it. */
    public function campaign(ShowApplicationRequest $request, ReadChanges $changes): Response|BusinessCampaignResource
    {
        $cursor = $changes->cursor((int) $request->user()?->getAuthIdentifier());
        $resource = new BusinessCampaignResource([...$this->campaigns->campaign((int) $request->user()?->getAuthIdentifier(), $this->context($request),
            (string) $request->route('business'), (string) $request->route('campaign')), 'changes_cursor' => $cursor]);

        return $request->routeIs('api.*') ? $resource : Inertia::render('business/campaign', $this->overHome($request, $resource->resolve($request)));
    }

    public function cancel(CancelCampaignRequest $request): OperationResource
    {
        $result = $this->campaigns->cancel((int) $request->user()?->getAuthIdentifier(), (int) $request->validated('identity_context_revision'),
            (string) $request->route('business'), (string) $request->route('campaign'), (int) $request->validated('expected_campaign_revision'),
            $request->validated('reason'), (string) $request->validated('request_id'));

        return $this->presentCancellation($request, $result);
    }

    /** @param array<string, mixed> $result */
    public function presentCancellation(Request $request, array $result): OperationResource
    {
        $data = $result['data'];
        $current = null;
        if (isset($data['campaign_id'], $data['business_id'])) {
            $current = (new BusinessCampaignResource($this->campaigns->campaign((int) $request->user()?->getAuthIdentifier(), $request->integer('identity_context_revision'),
                $data['business_id'], $data['campaign_id'])))->resolve($request);
        }
        if (isset($data['receipt'])) {
            $data['receipt']['link'] = BusinessPublicationResource::lookup($request, $request->integer('identity_context_revision'), $data['receipt']['request_id'], 'campaign.cancel');
        }

        return new OperationResource([...$result, 'data' => ['receipt' => $data['receipt'] ?? null, 'current' => $current, 'next' => null],
            'allowed_actions' => $current['allowed_actions'] ?? []]);
    }

    /** @param array<string, mixed> $result */
    public function present(Request $request, array $result): OperationResource
    {
        $data = $result['data'];
        $current = null;
        $next = null;
        if (isset($data['application_id'], $data['business_id'])) {
            $current = (new BusinessPublicationResource($this->campaigns->publishPage((int) $request->user()?->getAuthIdentifier(), $request->integer('identity_context_revision'),
                $data['business_id'], $data['application_id'])))->resolve($request);
            $next = $current['listing']['campaign'] ?? null;
            $data['receipt']['link'] = BusinessPublicationResource::lookup($request, $request->integer('identity_context_revision'), $data['receipt']['request_id']);
        }

        return new OperationResource([...$result, 'data' => ['receipt' => $data['receipt'] ?? null, 'current' => $current, 'next' => $next],
            'allowed_actions' => $current['allowed_actions'] ?? []]);
    }

    /**
     * A web sheet is drawn over the business's real Home, as the design does; the bearer read stays Home-free.
     *
     * @param  array<string, mixed>  $page
     * @return array<string, mixed>
     */
    private function overHome(ShowApplicationRequest $request, array $page): array
    {
        return [...$page, 'home' => (new BusinessHomeResource($this->home->handle((int) $request->user()?->getAuthIdentifier(), $this->context($request),
            (string) $request->route('business'))))->toArray($request)];
    }

    private function context(ShowApplicationRequest $request): int
    {
        return (int) ($request->validated('identity_context_revision')
            ?? $this->identity->context((int) $request->user()?->getAuthIdentifier(), 'business')['context_revision']);
    }
}
