<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Identity\GetStaffAccess;
use App\Application\Operations\BrowseStaffTasks;
use App\Http\Requests\Staff\ListStaffTasksRequest;
use App\Http\Resources\StaffTasksResource;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Tasks (`admin.open`; Erastus, 23 Dec 2026): what is needed from the viewer, from each role and from
 * each staff member, every one opening the page where it is handled. Nothing is decided here.
 */
class StaffTaskController extends Controller
{
    /** The page lists the first fifty and opens the rest on request. */
    private const LIMIT = 50;

    public function __invoke(ListStaffTasksRequest $request, BrowseStaffTasks $tasks, GetStaffAccess $access): Response
    {
        $actorId = (int) $request->user()?->getAuthIdentifier();
        $board = $tasks->handle($actorId);
        $staff = $access->handle($actorId);

        return Inertia::render('admin/tasks', (new StaffTasksResource([...$board, 'for' => (string) $request->validated('for', 'me'), 'viewer_id' => $actorId,
            'search' => trim((string) $request->validated('q', '')), 'limit' => (int) $request->validated('limit', self::LIMIT),
            'roles' => $staff['roles'], 'permissions' => $staff['allowed_actions']]))->resolve($request));
    }
}
