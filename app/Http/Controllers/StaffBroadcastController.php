<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Operations\SendBroadcast;
use App\Http\Requests\Staff\SendBroadcastRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

/**
 * Send a broadcast from the Messaging page's Campaigns tab (#823; BRS SEC-R08, SBX-R02): a
 * subject and message to every account or one audience, with a written reason recorded with the
 * staff member's name (`messaging.broadcast`). A refusal comes back on the reason field so the
 * confirmation stage shows it; success returns to the Campaigns tab, which lists it.
 */
class StaffBroadcastController extends Controller
{
    private const array MESSAGES = [
        'REASON_REQUIRED' => 'Write the reason. It is recorded with your name.',
        'AUDIENCE_INVALID' => 'Choose who receives this message.', 'RECIPIENT_NOT_FOUND' => 'No open account uses that email. Check the address.',
        'SUBJECT_REQUIRED' => 'Write a subject of at most 120 characters.',
        'BODY_REQUIRED' => 'Write the message, at most 2,000 characters.',
        'IDEMPOTENCY_CONFLICT' => 'This was already sent with different details. Refresh the page and start again.',
    ];

    public function __invoke(SendBroadcastRequest $request, SendBroadcast $broadcasts): RedirectResponse
    {
        $result = $broadcasts->handle((int) $request->user()?->getAuthIdentifier(), (string) $request->validated('audience'), (string) $request->validated('subject'),
            (string) $request->validated('body'), (string) $request->validated('reason'), (string) $request->validated('request_id'),
            $request->validated('audience') === 'account' ? (string) $request->validated('recipient') : null);
        if ($result['status'] !== 'completed') {
            throw ValidationException::withMessages(['reason' => [self::MESSAGES[$result['code']] ?? 'We could not send this. Try again.']]);
        }
        Inertia::flash('toast', ['type' => 'success', 'message' => __('Broadcast sent. It goes out to :count accounts over the next few minutes.',
            ['count' => (int) ($result['data']['recipients'] ?? 0)])]);

        return redirect()->route('staff.messaging.index', ['tab' => 'campaigns']);
    }
}
