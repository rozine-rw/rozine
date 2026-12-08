<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Operations\PausePlatform;
use App\Domain\Operations\PlatformSwitch;
use App\Http\Requests\Staff\PausePlatformRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

/**
 * The finer halts on App Control (BRS v4.2 OD-30 under ADM-R02): pause new raises, new sign-ups,
 * withdrawals or one business, and resume it, each with a written reason recorded with the staff
 * member's name (`platform.pause`). A refusal comes back on the reason field so the confirmation
 * stage shows it; success returns to App Control with a toast saying what changed.
 */
class StaffPlatformPauseController extends Controller
{
    private const array MESSAGES = [
        'REASON_REQUIRED' => 'Write the reason. It is recorded with your name.',
        'BUSINESS_NOT_FOUND' => 'This business no longer exists.',
        'ALREADY_PAUSED' => 'This is already paused. Refresh the page.',
        'PAUSE_NOT_FOUND' => 'This pause no longer exists. Refresh the page.',
        'NOT_PAUSED' => 'This has already been resumed. Refresh the page.',
    ];

    /** What pausing each switch stops, for the toast. */
    private const array PAUSED = [
        'new_raises' => 'New raises paused. No raise is published or opened; open raises keep their commitments and their 30-day clock.',
        'sign_ups' => 'New sign-ups paused. People who already have an account keep using Rozine.',
        'withdrawals' => 'Withdrawals paused. Withdrawals already requested are still paid.',
        'business' => 'Business paused. It can\'t start a raise and takes no new investments; commitments already made and the raise\'s 30-day clock are kept.',
    ];

    public function pause(PausePlatformRequest $request, PausePlatform $pauses): RedirectResponse
    {
        $switch = PlatformSwitch::from((string) $request->validated('switch'));
        $business = $request->validated('business_id');

        return $this->answer($pauses->pause((int) $request->user()?->getAuthIdentifier(), $switch,
            $switch === PlatformSwitch::Business && is_string($business) ? $business : null,
            (string) $request->validated('reason'), (string) $request->validated('request_id')));
    }

    public function resume(PausePlatformRequest $request, PausePlatform $pauses, string $pause): RedirectResponse
    {
        return $this->answer($pauses->resume((int) $request->user()?->getAuthIdentifier(), $pause, (string) $request->validated('reason'),
            (string) $request->validated('request_id')));
    }

    /** @param  array{status: string, code: string, data: array<string, mixed>}  $result */
    private function answer(array $result): RedirectResponse
    {
        if ($result['status'] !== 'completed') {
            throw ValidationException::withMessages(['reason' => [self::MESSAGES[$result['code']] ?? 'We could not record this. Try again.']]);
        }
        $message = $result['code'] === 'PLATFORM_PAUSED' ? self::PAUSED[(string) ($result['data']['switch'] ?? '')] ?? 'Paused.'
            : 'Resumed. Everything the pause stopped works again.';
        Inertia::flash('toast', ['type' => 'success', 'message' => __($message)]);

        return to_route('staff.sections.show', ['section' => 'app-control']);
    }
}
