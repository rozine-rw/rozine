<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Identity\FreezeAccount;
use App\Http\Requests\Staff\FreezeAccountRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

/**
 * Freeze and release an account from its 360 (#812; BRS KYC-R04, CMP-R01, plan L10), each with a
 * written reason recorded with the staff member's name (`accounts.freeze`). A refusal comes back on
 * the reason field so the confirmation stage shows it; success returns to the 360, which reads
 * again, with a toast saying what changed.
 */
class StaffAccountFreezeController extends Controller
{
    private const array MESSAGES = [
        'REASON_REQUIRED' => 'Write the reason. It is recorded with your name.',
        'PARTY_NOT_FOUND' => 'This account no longer exists.',
        'ACCOUNT_ALREADY_FROZEN' => 'This account is already frozen. Refresh the page.',
        'ACCOUNT_NOT_FROZEN' => 'This account is not frozen. Refresh the page.',
    ];

    private const array DONE = [
        'ACCOUNT_FROZEN' => 'Account frozen. Deposits, investing, trading, withdrawals and new raises are stopped.',
        'ACCOUNT_RELEASED' => 'Account reactivated. Everything the freeze stopped works again.',
    ];

    public function freeze(FreezeAccountRequest $request, FreezeAccount $freezes, string $party): RedirectResponse
    {
        return $this->answer($freezes->freeze((int) $request->user()?->getAuthIdentifier(), $party, (string) $request->validated('reason'),
            (string) $request->validated('request_id')));
    }

    public function release(FreezeAccountRequest $request, FreezeAccount $freezes, string $party): RedirectResponse
    {
        return $this->answer($freezes->release((int) $request->user()?->getAuthIdentifier(), $party, (string) $request->validated('reason'),
            (string) $request->validated('request_id')));
    }

    /** @param  array{status: string, code: string, data: array<string, mixed>}  $result */
    private function answer(array $result): RedirectResponse
    {
        if ($result['status'] !== 'completed') {
            throw ValidationException::withMessages(['reason' => [self::MESSAGES[$result['code']] ?? 'We could not record this. Try again.']]);
        }
        Inertia::flash('toast', ['type' => 'success', 'message' => __(self::DONE[$result['code']] ?? 'Done.')]);

        return back();
    }
}
