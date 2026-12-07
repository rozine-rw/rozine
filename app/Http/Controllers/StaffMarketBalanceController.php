<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Identity\GetStaffAccess;
use App\Application\Operations\ReadMarketBalance;
use App\Http\Resources\StaffMarketBalanceResource;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** Admin's market balance screen (BRS v4.1 ADM-R10), read under `primary.view`. Nothing here changes anything. */
class StaffMarketBalanceController extends Controller
{
    public function __invoke(Request $request, ReadMarketBalance $balance, GetStaffAccess $access): Response
    {
        $actorId = (int) $request->user()?->getAuthIdentifier();
        $figures = $balance->handle($actorId);
        $staff = $access->handle($actorId);

        return Inertia::render('admin/market-balance', (new StaffMarketBalanceResource(['figures' => $figures, 'roles' => $staff['roles'],
            'permissions' => $staff['allowed_actions']]))->resolve($request));
    }
}
