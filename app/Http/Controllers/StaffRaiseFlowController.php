<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Identity\GetStaffAccess;
use App\Application\Operations\ReadRaiseFlow;
use App\Http\Resources\StaffRaiseFlowResource;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Admin's raise flow page (BRS v4.1 ADM-R11), read under `primary.view`: how fast raises fill and
 * pay out, and where they slow down, with the raises behind every figure.
 */
class StaffRaiseFlowController extends Controller
{
    public function __invoke(Request $request, ReadRaiseFlow $flow, GetStaffAccess $access): Response
    {
        $actorId = (int) $request->user()?->getAuthIdentifier();
        $figures = $flow->handle($actorId);
        $staff = $access->handle($actorId);

        return Inertia::render('admin/raise-flow', (new StaffRaiseFlowResource(['flow' => $figures, 'roles' => $staff['roles'],
            'permissions' => $staff['allowed_actions']]))->resolve($request));
    }
}
