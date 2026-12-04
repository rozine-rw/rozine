<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Operations\ConfirmScreeningMatch;
use App\Http\Requests\Staff\HandleExceptionRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

/**
 * Confirms a possible sanctions or PEP match as a true match from Exceptions (#817 QA; BRS KYC-R04):
 * the case closes, the person stays held and the account is frozen. Clearing a false positive is
 * the exception's own Resolve.
 */
class StaffScreeningMatchController extends Controller
{
    private const array MESSAGES = [
        'EXCEPTION_NOT_OPEN' => 'This match is no longer open. Refresh the page.',
        'SCREENING_CLEARANCE_REQUIRED' => 'Only Compliance confirms a sanctions or PEP match.',
    ];

    public function __invoke(HandleExceptionRequest $request, string $match, ConfirmScreeningMatch $confirm): RedirectResponse
    {
        $result = $confirm->handle((int) $request->user()?->getAuthIdentifier(), (string) $request->validated('request_id'), $match, $request->validated('reason'));
        if ($result['status'] !== 'completed') {
            /** @var array<string, list<string>> $fields */
            $fields = $result['field_errors'] ?? [];
            throw ValidationException::withMessages($fields === [] ? ['reason' => [self::MESSAGES[$result['code']] ?? 'We could not record this. Try again.']] : $fields);
        }
        Inertia::flash('toast', ['type' => 'success', 'message' => __('Match confirmed. The account is frozen and stays held.')]);

        return back();
    }
}
