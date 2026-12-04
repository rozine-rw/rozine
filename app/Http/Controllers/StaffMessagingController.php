<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Identity\BrowseMessageHistory;
use App\Application\Identity\GetStaffAccess;
use App\Application\Operations\SendBroadcast;
use App\Http\Requests\Staff\ListMessageHistoryRequest;
use App\Http\Resources\StaffMessagingResource;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The designed Messaging & Automations page (`messaging.view`). Its History tab lists every notice
 * that went out, searched on the server; automations and templates are not editable yet. The
 * Campaigns tab lists Rozine's broadcasts, and Compliance and Super-admins send one there (#823).
 */
class StaffMessagingController extends Controller
{
    /** The newest fifty receipts; older ones open on request. */
    private const LIMIT = 50;

    public function __invoke(ListMessageHistoryRequest $request, BrowseMessageHistory $history, GetStaffAccess $access, SendBroadcast $broadcasts): Response|StaffMessagingResource
    {
        $actorId = (int) $request->user()?->getAuthIdentifier();
        $search = trim((string) $request->validated('q', ''));
        $before = $request->validated('before');
        $page = $history->handle($actorId, $search === '' ? null : $search, $before === null ? null : (string) $before, self::LIMIT);
        $staff = $access->handle($actorId);

        $resource = new StaffMessagingResource([...$page, 'search' => $search, 'paged' => $before !== null, 'roles' => $staff['roles'],
            'permissions' => $staff['allowed_actions'], 'tab' => (string) $request->validated('tab', 'history'), 'broadcasts' => $broadcasts->recent(self::LIMIT),
            'audience_sizes' => $broadcasts->audienceSizes()]);

        return $request->routeIs('api.*') ? $resource : Inertia::render('admin/messaging', $resource->resolve($request));
    }
}
