<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Auditor\BrowseAuditCoverage;
use App\Application\Identity\GetStaffAccess;
use App\Http\Requests\Staff\ListCoverageRequest;
use App\Http\Resources\StaffCoverageResource;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Partner coverage (`audit.partners.verify`): every district of Rwanda, with the partners dispatch
 * could reach there and the audits still open, searched; one district opens the partners who accept
 * it and why each can or cannot take an audit now. Nothing here dispatches, reassigns or suspends.
 */
class StaffCoverageController extends Controller
{
    public function __invoke(ListCoverageRequest $request, BrowseAuditCoverage $coverage, GetStaffAccess $access): Response|StaffCoverageResource
    {
        $actorId = (int) $request->user()?->getAuthIdentifier();
        $districts = $coverage->handle($actorId);
        $staff = $access->handle($actorId);

        $resource = new StaffCoverageResource(['districts' => $districts, 'search' => trim((string) $request->validated('q', '')),
            'district' => trim((string) $request->validated('district', '')), 'roles' => $staff['roles'], 'permissions' => $staff['allowed_actions']]);

        return $request->routeIs('api.*') ? $resource : Inertia::render('admin/coverage', $resource->resolve($request));
    }
}
