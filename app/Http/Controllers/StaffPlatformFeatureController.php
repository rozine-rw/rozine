<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Operations\SwitchPlatformFeatures;
use App\Http\Requests\Staff\SwitchPlatformFeatureRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

/**
 * The CMA sandbox's feature switches on App Control (13 Dec 2026): turn a held-back feature on or
 * off with a written reason recorded with the staff member's name (`platform.pause`). A refusal
 * comes back on the reason field so the confirmation stage shows it; success returns to App Control
 * with a toast saying what changed.
 */
class StaffPlatformFeatureController extends Controller
{
    private const array MESSAGES = [
        'REASON_REQUIRED' => 'Write the reason. It is recorded with your name.',
        'ALREADY_ON' => 'This is already on. Refresh the page.',
        'ALREADY_OFF' => 'This is already off. Refresh the page.',
    ];

    public function update(SwitchPlatformFeatureRequest $request, SwitchPlatformFeatures $features): RedirectResponse
    {
        $result = $features->set((int) $request->user()?->getAuthIdentifier(), (string) $request->validated('feature'), $request->boolean('enabled'),
            (string) $request->validated('reason'), (string) $request->validated('request_id'));
        if ($result['status'] !== 'completed') {
            throw ValidationException::withMessages(['reason' => [self::MESSAGES[$result['code']] ?? 'We could not record this. Try again.']]);
        }
        Inertia::flash('toast', ['type' => 'success', 'message' => __($result['code'] === 'FEATURE_ON'
            ? 'Switched on. New work uses this feature from now on.' : 'Switched off. Work already under way carries on; nothing new starts.')]);

        return to_route('staff.sections.show', ['section' => 'app-control', 'tab' => 'sandbox']);
    }
}
