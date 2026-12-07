<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Business\LeaveBusinessWaitlist;
use App\Application\Identity\AuthorizeActiveRole;
use App\Application\Operations\RefusalAsFieldError;
use App\Http\Requests\Business\ShowBusinessHomeRequest;
use Illuminate\Http\RedirectResponse;

class BusinessWaitlistController extends Controller
{
    /** The Business leaves the waitlist (BRS v4.1 UW-R07) and returns to Home. */
    public function leave(ShowBusinessHomeRequest $request, AuthorizeActiveRole $identity, LeaveBusinessWaitlist $action): RedirectResponse
    {
        $userId = (int) $request->user()?->getAuthIdentifier();
        $business = (string) $request->route('business');
        $revision = (int) ($request->validated('identity_context_revision') ?? $identity->context($userId, 'business')['context_revision']);
        RefusalAsFieldError::run(fn () => $action->handle($userId, $revision, $business), 'waitlist',
            ['WAITLIST_NOT_WAITING' => 'This business is no longer on the waitlist.']);

        return redirect()->route('business.show', ['business' => $business]);
    }
}
