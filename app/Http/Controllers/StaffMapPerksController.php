<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Identity\GetStaffAccess;
use App\Application\Map\MapPerkMeasures;
use App\Http\Resources\StaffMapPerksResource;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Admin's map, alerts and perks page (BRS v4.1 ADM-R13), read under `primary.view`: whether the
 * map, nearby alerts and perks bring investors back. Aggregates only.
 */
class StaffMapPerksController extends Controller
{
    public function __invoke(Request $request, MapPerkMeasures $measures, GetStaffAccess $access): Response
    {
        $actorId = (int) $request->user()?->getAuthIdentifier();
        $figures = $measures->handle($actorId);
        $staff = $access->handle($actorId);

        return Inertia::render('admin/map-perks', (new StaffMapPerksResource(['measures' => $figures, 'roles' => $staff['roles'],
            'permissions' => $staff['allowed_actions']]))->resolve($request));
    }
}
