<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Identity\GetStaffAccess;
use App\Application\Operations\BrowseLedger;
use App\Application\Operations\BrowseOperationsDashboard;
use App\Application\Operations\BrowseReconciliation;
use App\Application\Operations\BrowseStaffTasks;
use App\Application\Operations\RaiseInternalArrearsAlert;
use App\Http\Requests\Staff\ShowStaffDashboardRequest;
use App\Http\Resources\StaffDashboardResource;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The designed Operations Center (`admin.open`): every enabled staff member's console home, with
 * the platform's headline figures, the queues that need a human and capital raised over the
 * chosen window, the open reconciliation breaks and the newest ledger postings for whoever may view
 * them. Figures the platform does not record yet read as not tracked. While PAR30 is at or above 3%
 * every console user sees the internal arrears alert (BRS v4.1 ADM-R08) at the top.
 */
class StaffDashboardController extends Controller
{
    public function __invoke(
        ShowStaffDashboardRequest $request, BrowseOperationsDashboard $dashboard, BrowseReconciliation $reconciliation, BrowseLedger $ledger, GetStaffAccess $access,
        RaiseInternalArrearsAlert $arrears, BrowseStaffTasks $tasks,
    ): Response|StaffDashboardResource {
        $actorId = (int) $request->user()?->getAuthIdentifier();
        $staff = $access->requiring($actorId, 'admin.open');
        $from = $request->validated('from');
        $to = $request->validated('to');
        $from = $from === null ? null : (string) $from;
        $to = $to === null ? null : (string) $to;
        $includeActivity = $request->routeIs('api.*');
        $resolvePage = function () use ($dashboard, $reconciliation, $ledger, $staff, $actorId, $from, $to, $includeActivity): array {
            $board = $dashboard->handle($actorId, $from, $to);
            $breaks = in_array('reconciliation.view', $staff['allowed_actions'], true) ? $reconciliation->handle($actorId)['breaks'] : null;
            $activity = $includeActivity && in_array('ledger.view', $staff['allowed_actions'], true) ? $ledger->latest($actorId, 6) : null;

            return ['dashboard' => $board, 'breaks' => $breaks, 'activity' => $activity, 'roles' => $staff['roles'],
                'permissions' => $staff['allowed_actions']];
        };

        if ($request->routeIs('api.*')) {
            return new StaffDashboardResource($resolvePage());
        }

        $resolved = null;
        $resolveResource = function () use ($request, $resolvePage, &$resolved): array {
            return $resolved ??= (new StaffDashboardResource($resolvePage()))->resolve($request);
        };
        $props = [];
        foreach (['contract_version', 'server_time', 'viewer', 'nav', 'badges', 'search', 'kpis', 'attention', 'breaks',
            'portfolio_health', 'funnel', 'pending_applications', 'sector_exposure', 'treasury', 'collections'] as $key) {
            $props[$key] = fn () => $resolveResource()[$key];
        }
        $props['activity'] = Inertia::defer(function () use ($ledger, $staff, $actorId): ?array {
            return StaffDashboardResource::activity(in_array('ledger.view', $staff['allowed_actions'], true)
                ? $ledger->latest($actorId, 6) : null);
        }, rescue: true);
        // The Tasks badge reads every queue the viewer may read, so it follows the page.
        $props['tasks_waiting'] = Inertia::defer(fn (): int => $tasks->mine($actorId), 'tasks', rescue: true);
        $props['capital_raised'] = function () use ($dashboard, $actorId, $from, $to, &$resolved): array {
            return $resolved['capital_raised'] ?? StaffDashboardResource::capitalRaised($dashboard->capitalRaised($actorId, $from, $to));
        };

        $props['par30_alert'] = function () use ($arrears, $staff): ?array {
            $alert = $arrears->current();

            return $alert === null ? null : [...$alert, 'link' => in_array('payments.view', $staff['allowed_actions'], true)
                ? ['url' => route('staff.arrears.index', [], false), 'method' => 'get'] : null];
        };

        return Inertia::render('admin/today', $props);
    }
}
