<?php

declare(strict_types=1);

namespace App\Http\Controllers\Settings;

use App\Application\Identity\HandlePersonalDataRequests;
use App\Http\Controllers\Controller;
use App\Http\Controllers\StaffPersonalDataController;
use App\Http\Requests\Settings\PersonalDataRequestRequest;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

/**
 * Your personal data, on the profile settings page (BRS v4.2 OD-33; Law N° 058/2021): ask for a
 * copy of everything Rozine holds about you, or for it to be deleted, and download the copy once
 * Compliance releases it. Compliance answers within 30 days.
 */
class PersonalDataController extends Controller
{
    private const array MESSAGES = [
        'REQUEST_ALREADY_OPEN' => 'You already asked for this. We will answer by :due.',
        'IDEMPOTENCY_CONFLICT' => 'This was already sent. Refresh the page.',
        'ACCOUNT_CLOSED' => 'This account is closed.',
    ];

    public function store(PersonalDataRequestRequest $request, HandlePersonalDataRequests $requests): RedirectResponse
    {
        $kind = $request->validated('kind') === 'erasure' ? 'erasure' : 'export';
        $result = $requests->open((int) $request->user()?->getAuthIdentifier(), $kind, (string) $request->validated('request_id'));
        if ($result['status'] !== 'completed') {
            throw ValidationException::withMessages(['kind' => [__(self::MESSAGES[$result['code']] ?? 'We could not send this. Try again.',
                ['due' => CarbonImmutable::parse((string) ($result['data']['due_at'] ?? 'now'))->setTimezone('Africa/Kigali')->format('j M Y')])]]);
        }
        Inertia::flash('toast', ['type' => 'success', 'message' => __($kind === 'export'
            ? 'Request sent. We will e-mail you when your copy is ready, within 30 days.'
            : 'Request sent. Compliance will delete your data within 30 days and e-mail you.')]);

        return to_route('profile.edit');
    }

    /** Your copy, while it is open for download. */
    public function copy(Request $request, HandlePersonalDataRequests $requests): Response
    {
        $copy = $requests->copyForPerson((int) $request->user()?->getAuthIdentifier());
        abort_if($copy === null, 404);

        return StaffPersonalDataController::download($copy);
    }
}
