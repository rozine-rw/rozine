<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Business\DiscardBusinessApplication;
use App\Application\Operations\RefusalAsFieldError;
use App\Domain\Operations\CommandRejection;
use App\Http\Requests\Business\DiscardApplicationRequest;
use Illuminate\Http\RedirectResponse;

/**
 * Discards an open raise application draft the Business cannot or will not continue (QA #1152), then
 * returns to the Business home, where Apply starts a new one. Refusals show on the page as an error.
 */
class BusinessApplicationDraftController extends Controller
{
    /** @var array<string, string> */
    private const array MESSAGES = [
        'ACTION_FORBIDDEN' => 'You do not have permission to discard this application.',
        'MANDATE_REQUIRED' => 'You do not have permission to discard this application.',
        'APPLICATION_NOT_FOUND' => 'This application is no longer open.',
        'APPLICATION_NOT_EDITABLE' => 'This application was submitted, so it can no longer be discarded.',
        'VERSION_CONFLICT' => 'This application changed since you opened it. Reload the page and try again.',
    ];

    public function destroy(DiscardApplicationRequest $request, DiscardBusinessApplication $action): RedirectResponse
    {
        $business = (string) $request->route('business');
        RefusalAsFieldError::run(function () use ($request, $action, $business): void {
            $result = $action->handle((int) $request->user()?->getAuthIdentifier(), (int) $request->validated('identity_context_revision'), $business,
                (string) $request->route('application'), (int) $request->validated('expected_revision'), (string) $request->validated('request_id'));
            if ($result['status'] !== 'completed') {
                throw new CommandRejection((string) $result['code'], (int) $result['http_status']);
            }
        }, 'application', self::MESSAGES);

        return to_route('business.show', ['business' => $business]);
    }
}
