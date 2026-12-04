<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Identity\RecoverAccount;
use App\Http\Requests\Staff\ChangeAccountEmailRequest;
use App\Http\Requests\Staff\ResetAccountTwoFactorRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

/**
 * Account recovery from a user's drawer on the Users page (#822; BRS ADM-R03): reset a locked-out
 * person's two-factor sign-in, or change their sign-in email to one they can reach, each with a
 * written reason recorded with the staff member's name (`accounts.recover`). A refusal comes back
 * on the reason field so the drawer's confirmation stage shows it; success returns to the account, whose identity history now
 * shows the change.
 */
class StaffAccountRecoveryController extends Controller
{
    private const array MESSAGES = [
        'REASON_REQUIRED' => 'Write the reason. It is recorded with your name.',
        'EMAIL_INVALID' => 'Enter a valid email address.',
        'EMAIL_UNCHANGED' => 'This is already the account’s email. Enter the new one.',
        'EMAIL_TAKEN' => 'Another account already uses this email.',
        'USER_NOT_FOUND' => 'This account no longer exists.',
        'ACCOUNT_CLOSED' => 'This account is closed, so it cannot be recovered.',
        'ACCOUNT_IS_STAFF' => 'Staff accounts are recovered from the Staff page, not here.',
        'OWN_ACCOUNT' => 'You cannot recover your own account. Ask another Super-admin.',
        'TWO_FACTOR_NOT_SET' => 'This account has no two-factor sign-in to reset.',
        'IDEMPOTENCY_CONFLICT' => 'This was already sent with different details. Refresh the page and start again.',
    ];

    public function resetTwoFactor(ResetAccountTwoFactorRequest $request, RecoverAccount $recoveries, string $user): RedirectResponse
    {
        $this->settle($recoveries->resetTwoFactor((int) $request->user()?->getAuthIdentifier(), (int) $user,
            (string) $request->validated('reason'), (string) $request->validated('request_id')),
            'Two-factor sign-in reset. The person was signed out and emailed to set it up again.');

        return redirect()->route('staff.users.index', ['user' => $user]);
    }

    public function changeEmail(ChangeAccountEmailRequest $request, RecoverAccount $recoveries, string $user): RedirectResponse
    {
        $this->settle($recoveries->changeEmail((int) $request->user()?->getAuthIdentifier(), (int) $user, (string) $request->validated('email'),
            (string) $request->validated('reason'), (string) $request->validated('request_id')),
            'Sign-in email changed. Both addresses were emailed, and the new one must be confirmed at the next sign-in.');

        return redirect()->route('staff.users.index', ['user' => $user]);
    }

    /** @param  array{status: string, code: string, data: array<string, mixed>}  $result */
    private function settle(array $result, string $success): void
    {
        if ($result['status'] !== 'completed') {
            throw ValidationException::withMessages(['reason' => [self::MESSAGES[$result['code']] ?? 'We could not record this. Try again.']]);
        }
        Inertia::flash('toast', ['type' => 'success', 'message' => __($success)]);
    }
}
