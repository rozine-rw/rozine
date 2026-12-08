<?php

declare(strict_types=1);

namespace App\Http\Controllers\Settings;

use App\Application\Identity\CloseAccount;
use App\Application\Identity\EmailVerificationCode;
use App\Application\Identity\HandlePersonalDataRequests;
use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\ProfileUpdateRequest;
use App\Http\Resources\AccountClosureResource;
use App\Http\Resources\PersonalDataRequestsResource;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    /**
     * Show the user's profile settings page, with the person's personal-data requests (BRS v4.2 OD-33).
     */
    public function edit(Request $request, CloseAccount $closure, HandlePersonalDataRequests $personalData): Response
    {
        $userId = (int) $request->user()?->getAuthIdentifier();

        return Inertia::render('settings/profile', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => $request->session()->get('status'),
            'closure' => (new AccountClosureResource($closure->standing($userId)))->resolve($request),
            'personalData' => (new PersonalDataRequestsResource($personalData->forPerson($userId)))->resolve($request),
        ]);
    }

    /**
     * Update the user's profile information.
     */
    public function update(ProfileUpdateRequest $request, EmailVerificationCode $codes): RedirectResponse
    {
        $request->user()->fill($request->validated());

        if ($request->user()->isDirty('email')) {
            $request->user()->changeEmail($request->user()->email);
            $codes->revoke($request->user()->id);
        }

        $request->user()->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Profile updated.')]);

        return to_route('profile.edit');
    }
}
