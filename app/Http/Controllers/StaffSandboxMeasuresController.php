<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Identity\GetStaffAccess;
use App\Application\Operations\BrowseCmaAlerts;
use App\Application\Operations\MeasureSandbox;
use App\Http\Resources\StaffSandboxMeasuresResource;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Admin's sandbox measures page (BRS v4.1 ADM-R12), read under `primary.view`, which the CMA
 * supervisor seat holds read-only: each measure promised to the CMA with its target, value, status
 * and 12-week trend, then the alerts raised to the CMA (BRS v4.2 ADM-R07), newest first.
 */
class StaffSandboxMeasuresController extends Controller
{
    public function __invoke(Request $request, MeasureSandbox $measures, BrowseCmaAlerts $alerts, GetStaffAccess $access): Response
    {
        $actorId = (int) $request->user()?->getAuthIdentifier();
        $figures = $measures->read($actorId);
        $staff = $access->handle($actorId);

        return Inertia::render('admin/sandbox-measures', (new StaffSandboxMeasuresResource(['measures' => $figures, 'cma_alerts' => $alerts->handle($actorId), 'roles' => $staff['roles'],
            'permissions' => $staff['allowed_actions']]))->resolve($request));
    }
}
