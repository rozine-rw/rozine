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
 * Repayments (`payments.view`, #815): every repaying note with how late it is, what is still owed,
 * the policy stage now due and the portfolio's PAR30 against its 1.5% threshold, read from the
 * `staff-servicing-read-v1` snapshot. Nothing here collects, charges or escalates.
 */
class StaffRepaymentsController extends Controller
{
    public function __invoke(ListRepaymentsRequest $request, BrowseStaffServicing $servicing, GetStaffAccess $access, BusinessDirectoryStore $directory): Response
    {
        $actorId = (int) $request->user()?->getAuthIdentifier();
        $read = $servicing->handle($actorId);
        $staff = $access->handle($actorId);
        /** @var list<array<string, mixed>> $notes */
        $notes = $read['notes'];

        $resource = new StaffRepaymentsBoardResource([...$read, 'board' => 'repayments',
            'business_names' => $directory->names(array_values(array_map(fn (array $note): string => (string) $note['business_id'], $notes))), 'search' => trim((string) $request->validated('q', '')),
            'roles' => $staff['roles'], 'permissions' => $staff['allowed_actions']]);

        return Inertia::render('admin/servicing', $resource->resolve($request));
    }
}
