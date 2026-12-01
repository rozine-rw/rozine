<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Business\Contracts\BusinessDirectoryStore;
use App\Application\Identity\GetStaffAccess;
use App\Application\Operations\BrowseStaffServicing;
use App\Http\Requests\Staff\ListRepaymentsRequest;
use App\Http\Resources\StaffRepaymentsBoardResource;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Arrears and defaults in the Risk Center (`payments.view`, #815, BRS COL-R01 to R06, plan FR-409):
 * the repaying notes that are late, or whose servicing cannot be read, with the policy stage now
 * due (late, escalation at day 7, legal demand at day 30, default at day 31), PAR30 against its
 * 1.5% threshold and PD as not calibrated, from the same `staff-servicing-read-v1` snapshot as
 * Repayments. Read-only: nothing here charges, escalates or defaults a note.
 */
class StaffArrearsController extends Controller
{
    public function __invoke(ListRepaymentsRequest $request, BrowseStaffServicing $servicing, GetStaffAccess $access, BusinessDirectoryStore $directory): Response
    {
        $actorId = (int) $request->user()?->getAuthIdentifier();
        $read = $servicing->handle($actorId);
        $staff = $access->handle($actorId);
        /** @var list<array<string, mixed>> $notes */
        $notes = $read['notes'];

        $resource = new StaffRepaymentsBoardResource([...$read, 'board' => 'arrears',
            'business_names' => $directory->names(array_values(array_map(fn (array $note): string => (string) $note['business_id'], $notes))), 'search' => trim((string) $request->validated('q', '')),
            'roles' => $staff['roles'], 'permissions' => $staff['allowed_actions']]);

        return Inertia::render('admin/servicing', $resource->resolve($request));
    }
}
