<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Identity\GetStaffAccess;
use App\Application\Operations\BrowsePrimaryMarket;
use App\Application\Primary\ReadAutomaticInvestingAdoption;
use App\Http\Requests\Staff\ListPrimaryMarketRequest;
use App\Http\Resources\StaffPrimaryMarketResource;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The designed Primary Market Monitor (`primary.view`): every raise still filling with its fill,
 * investors and days left, searched. Raises fill or fail on their own clock, so nothing here can
 * feature, pause, fill or fail one. Below the raises, how investors set up automatic investing
 * (BRS v4.1 ADM-R09), as aggregates only.
 */
class StaffPrimaryMarketController extends Controller
{
    /** The design shows a first page and opens the rest on request. */
    private const LIMIT = 50;

    public function __invoke(ListPrimaryMarketRequest $request, BrowsePrimaryMarket $market, GetStaffAccess $access,
        ReadAutomaticInvestingAdoption $adoption): Response|StaffPrimaryMarketResource
    {
        $actorId = (int) $request->user()?->getAuthIdentifier();
        $from = $request->validated('from');
        $to = $request->validated('to');
        $page = $market->handle($actorId, $from === null ? null : (string) $from, $to === null ? null : (string) $to);
        $staff = $access->handle($actorId);

        $resource = new StaffPrimaryMarketResource([...$page, 'adoption' => $adoption->handle(), 'search' => trim((string) $request->validated('q', '')),
            'limit' => (int) $request->validated('limit', self::LIMIT), 'roles' => $staff['roles'], 'permissions' => $staff['allowed_actions']]);

        return $request->routeIs('api.*') ? $resource : Inertia::render('admin/primary-market', $resource->resolve($request));
    }
}
