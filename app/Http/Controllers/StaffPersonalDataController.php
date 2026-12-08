<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Identity\GetStaffAccess;
use App\Application\Identity\HandlePersonalDataRequests;
use App\Http\Requests\Staff\AnswerPersonalDataRequestRequest;
use App\Http\Requests\Staff\ListPersonalDataRequestsRequest;
use App\Http\Requests\Staff\LogPersonalDataRequestRequest;
use App\Http\Resources\StaffPersonalDataResource;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Personal data (BRS v4.2 OD-33; Law N° 058/2021), for Compliance (`personal_data.handle`): every
 * request for a copy of a person's data or for its deletion, with its 30-day clock, and the data
 * inventory saying what is held, where, why and for how long. A request opens in a drawer, where
 * Compliance downloads the copy to check it, releases it to the person, deletes the data where
 * retention allows, or refuses with a reason. Compliance also logs requests made outside the app.
 */
class StaffPersonalDataController extends Controller
{
    /** Refusals, in the words the console shows. */
    private const array MESSAGES = [
        'PERSON_NOT_FOUND' => 'No account signs in with that e-mail.',
        'PERSON_IS_STAFF' => 'This is a staff account. Staff data is handled by Staff & Roles, not here.',
        'REQUEST_ALREADY_OPEN' => 'This person already has an open request of this kind.',
        'IDEMPOTENCY_CONFLICT' => 'This was already sent with different details. Try again.',
        'NOTE_TOO_LONG' => 'Keep the note under 2,000 characters.',
        'REQUEST_NOT_FOUND' => 'This request no longer exists.',
        'REQUEST_ANSWERED' => 'This request is already answered. Refresh the page.',
        'OPEN_ITEMS' => 'The account still has open items, so its data cannot be deleted yet. Settle them or refuse the request with the reason.',
        'REASON_REQUIRED' => 'Write the reason. The person is sent it, and it is recorded with your name.',
        'REASON_TOO_LONG' => 'Keep the reason under 2,000 characters.',
    ];

    private const array DONE = [
        'PERSONAL_DATA_REQUEST_RECEIVED' => 'Request logged. It is due in 30 days.',
        'PERSONAL_DATA_COPY_READY' => 'Copy released. The person can download it for 7 days and was e-mailed.',
        'PERSONAL_DATA_ERASED' => 'Data deleted. The records the law keeps stay until their retention ends. The person was e-mailed.',
        'PERSONAL_DATA_REQUEST_REFUSED' => 'Request refused. The person was e-mailed the reason.',
        'PERSONAL_DATA_REQUEST_ANSWERED' => 'This request is answered.',
    ];

    public function index(ListPersonalDataRequestsRequest $request, HandlePersonalDataRequests $requests, GetStaffAccess $access): Response
    {
        $actorId = (int) $request->user()?->getAuthIdentifier();
        $queue = $requests->queue($actorId);
        $staff = $access->handle($actorId);

        return Inertia::render('admin/personal-data', (new StaffPersonalDataResource([...$queue, 'search' => trim((string) $request->validated('q', '')),
            'open' => $request->validated('request'), 'roles' => $staff['roles'], 'permissions' => $staff['allowed_actions']]))->resolve($request));
    }

    public function log(LogPersonalDataRequestRequest $request, HandlePersonalDataRequests $requests): RedirectResponse
    {
        $kind = $request->validated('kind') === 'erasure' ? 'erasure' : 'export';
        $result = $requests->log((int) $request->user()?->getAuthIdentifier(), (string) $request->validated('email'), $kind,
            $request->validated('note'), (string) $request->validated('request_id'));
        $this->answered($result, $result['code'] === 'PERSON_NOT_FOUND' || $result['code'] === 'PERSON_IS_STAFF' ? 'email' : 'note');

        return redirect()->route('staff.personal-data.index', ['request' => $result['data']['id'] ?? null]);
    }

    /** The copy of everything held about the request's person, as JSON, for Compliance to check. */
    public function copy(Request $request, HandlePersonalDataRequests $requests, string $dataRequest): HttpResponse
    {
        return self::download($requests->copyForStaff((int) $request->user()?->getAuthIdentifier(), $dataRequest));
    }

    public function complete(AnswerPersonalDataRequestRequest $request, HandlePersonalDataRequests $requests, string $dataRequest): RedirectResponse
    {
        $this->answered($requests->complete((int) $request->user()?->getAuthIdentifier(), $dataRequest, (string) $request->validated('request_id')), 'reason');

        return redirect()->route('staff.personal-data.index', ['request' => $dataRequest]);
    }

    public function refuse(AnswerPersonalDataRequestRequest $request, HandlePersonalDataRequests $requests, string $dataRequest): RedirectResponse
    {
        $this->answered($requests->refuse((int) $request->user()?->getAuthIdentifier(), $dataRequest, (string) $request->validated('reason'),
            (string) $request->validated('request_id')), 'reason');

        return redirect()->route('staff.personal-data.index', ['request' => $dataRequest]);
    }

    /**
     * A personal-data copy as a JSON download that is never cached.
     *
     * @param  array<string, mixed>  $copy
     */
    public static function download(array $copy): HttpResponse
    {
        return response(json_encode($copy, JSON_THROW_ON_ERROR | JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), 200, [
            'Content-Type' => 'application/json; charset=UTF-8', 'Cache-Control' => 'private, no-store',
            'Content-Disposition' => 'attachment; filename="rozine-personal-data-'.strtolower((string) $copy['reference']).'.json"']);
    }

    /**
     * A refusal comes back as a form error on the given field; a completed answer flashes a toast.
     *
     * @param  array{status: string, code: string, data: array<string, mixed>}  $result
     */
    private function answered(array $result, string $field): void
    {
        if ($result['status'] !== 'completed') {
            throw ValidationException::withMessages([$field => [__(self::MESSAGES[$result['code']] ?? 'We could not record this. Try again.')]]);
        }
        Inertia::flash('toast', ['type' => 'success', 'message' => __(self::DONE[$result['code']] ?? 'Done.')]);
    }
}
