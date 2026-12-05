<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Business\GetBusinessHome;
use App\Application\Business\GetBusinessMarket;
use App\Application\Business\GetBusinessProfile;
use App\Application\Business\GetBusinessReadiness;
use App\Application\Business\GetBusinessRepayments;
use App\Application\Business\GetBusinessReports;
use App\Application\Identity\AuthorizeActiveRole;
use App\Application\Identity\LegalDocuments;
use App\Application\Identity\ListBusinessComplaints;
use App\Application\Map\ManageBusinessSites;
use App\Http\Requests\Business\ShowBusinessHomeRequest;
use App\Http\Resources\BusinessAuditPrepResource;
use App\Http\Resources\BusinessHomeResource;
use App\Http\Resources\BusinessMapResource;
use App\Http\Resources\BusinessMarketResource;
use App\Http\Resources\BusinessProfileResource;
use App\Http\Resources\BusinessRatingResource;
use App\Http\Resources\BusinessReadinessResource;
use App\Http\Resources\BusinessReportsResource;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The Business app's own pages for one business: Home, its Reports, Readiness, Market and Profile
 * tabs, and the Rating and audit-prep sheets drawn over Home. Reports, Readiness, Market, Profile,
 * Rating and audit prep are web pages only: the bearer transport has no such read yet.
 */
class BusinessHomeController extends Controller
{
    public function __construct(private AuthorizeActiveRole $identity) {}

    /** On the web, Today also reads each issued Note's next instalment and an open visit-ready checklist (QA #579). */
    public function show(ShowBusinessHomeRequest $request, GetBusinessHome $home, GetBusinessRepayments $repayments): Response|BusinessHomeResource
    {
        $read = $request->routeIs('api.*') ? $home : $repayments;
        $resource = new BusinessHomeResource($read->handle($this->userId($request), $this->revision($request), (string) $request->route('business')));

        return $request->routeIs('api.*') ? $resource : Inertia::render('business/home', $resource->resolve($request));
    }

    public function rating(ShowBusinessHomeRequest $request, GetBusinessHome $home): Response
    {
        $resource = new BusinessRatingResource($home->handle($this->userId($request), $this->revision($request), (string) $request->route('business')));

        return Inertia::render('business/rating', $resource->resolve($request));
    }

    /** With no monthly audit open there is nothing to get ready for, so a stale link lands on Home. */
    public function auditPrep(ShowBusinessHomeRequest $request, GetBusinessHome $home): Response|RedirectResponse
    {
        $business = (string) $request->route('business');
        $data = $home->handle($this->userId($request), $this->revision($request), $business);
        if ($data['audit_window'] === null) {
            return to_route('business.show', ['business' => $business]);
        }

        return Inertia::render('business/audit-prep', (new BusinessAuditPrepResource($data))->resolve($request));
    }

    public function reports(ShowBusinessHomeRequest $request, GetBusinessReports $reports): Response
    {
        $resource = new BusinessReportsResource($reports->handle($this->userId($request), $this->revision($request), (string) $request->route('business')));

        return Inertia::render('business/reports', $resource->resolve($request));
    }

    public function readiness(ShowBusinessHomeRequest $request, GetBusinessReadiness $readiness): Response
    {
        $resource = new BusinessReadinessResource($readiness->handle($this->userId($request), $this->revision($request), (string) $request->route('business')));

        return Inertia::render('business/readiness', $resource->resolve($request));
    }

    public function market(ShowBusinessHomeRequest $request, GetBusinessMarket $market): Response
    {
        $resource = new BusinessMarketResource($market->handle($this->userId($request), $this->revision($request), (string) $request->route('business')));

        return Inertia::render('business/market', $resource->resolve($request));
    }

    /**
     * The bare Profile URL lands on the menu (a wide screen opens Company information beside it);
     * `profile/{section}` opens that section on a phone too.
     */
    public function profile(ShowBusinessHomeRequest $request, GetBusinessProfile $profile, ListBusinessComplaints $complaints, LegalDocuments $legal, ManageBusinessSites $sites): Response
    {
        $section = $request->route('section');
        $business = (string) $request->route('business');
        $read = $profile->handle($this->userId($request), $this->revision($request), $business);
        $resource = new BusinessProfileResource([...$read,
            'complaints' => $complaints->handle($this->userId($request), $this->revision($request), $business),
            'section' => is_string($section) ? $section : 'company', 'landing' => $section === null,
            'legal' => is_string($section) ? $legal->pageFor($section) : null,
            'two_factor' => $request->user()?->hasEnabledTwoFactorAuthentication() === true,
            'login_alerts' => $request->user()?->getAttribute('login_alerts') !== false]);

        return Inertia::render('business/profile', [...$resource->resolve($request),
            'map' => BusinessMapResource::present($sites->forOwner($business), $read['can_update_contact'], $business)]);
    }

    private function userId(ShowBusinessHomeRequest $request): int
    {
        return (int) $request->user()?->getAuthIdentifier();
    }

    private function revision(ShowBusinessHomeRequest $request): int
    {
        return (int) ($request->validated('identity_context_revision') ?? $this->identity->context($this->userId($request), 'business')['context_revision']);
    }
}
