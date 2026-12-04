<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Auditor\BrowseAuditOperations;
use App\Application\Identity\GetStaffAccess;
use App\Http\Requests\Staff\ListAuditOperationsRequest;
use App\Http\Resources\StaffAuditOperationsResource;
use Inertia\Inertia;
use Inertia\Response;

/** The Audit operations board (`audit.reports.view`): every audit in play, each opening its Business's own page. */
class StaffAuditOperationsController extends Controller
{
    public function __invoke(ListAuditOperationsRequest $request, BrowseAuditOperations $audits, GetStaffAccess $access): Response
    {
        $actorId = (int) $request->user()?->getAuthIdentifier();
        $board = $audits->handle($actorId);
        $staff = $access->handle($actorId);

        return Inertia::render('admin/audits', (new StaffAuditOperationsResource([...$board, 'tab' => (string) $request->validated('tab', 'needs_action'),
            'roles' => $staff['roles'], 'permissions' => $staff['allowed_actions']]))->resolve($request));
    }
}
