<?php

declare(strict_types=1);

namespace App\Actions\Fortify;

use App\Application\Identity\RegisterIdentity;
use App\Application\Operations\Contracts\PlatformPauses;
use App\Concerns\LegalConsentValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Domain\Identity\SandboxNotice;
use App\Domain\Operations\PlatformSwitch;
use App\Models\User;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use Laravel\Fortify\Contracts\CreatesNewUsers;

class CreateNewUser implements CreatesNewUsers
{
    use LegalConsentValidationRules, ProfileValidationRules;

    public function __construct(private RegisterIdentity $registerIdentity, private PlatformPauses $pauses) {}

    /**
     * Validate and create a newly registered user.
     *
     * @param  array<string, mixed>  $input
     */
    public function create(array $input): User
    {
        // OD-30: while staff pause new sign-ups nobody new can create an account.
        if ($this->pauses->paused(PlatformSwitch::SignUps)) {
            throw ValidationException::withMessages(['email' => [__('New sign-ups are paused for now. Please try again later.')]]);
        }
        Validator::make($input, [
            ...$this->profileRules(),
            // QA #747: the match is checked on the confirmation field, so a short password and a mismatch both show at once.
            'password' => ['required', 'string', Password::default()],
            'password_confirmation' => ['required', 'same:password'],
            'sandbox_notice_version' => ['required', 'string', Rule::in([SandboxNotice::VERSION])],
            'sandbox_notice_sha256' => ['required', 'string', Rule::in([SandboxNotice::sha256()])],
            ...$this->legalConsentRules(),
        ], [...array_fill_keys(['sandbox_notice_version.required', 'sandbox_notice_version.string', 'sandbox_notice_version.in',
            'sandbox_notice_sha256.required', 'sandbox_notice_sha256.string', 'sandbox_notice_sha256.in'],
            'Read and acknowledge the sandbox notice before you sign up.'), ...$this->legalConsentMessages(),
            'password_confirmation.required' => 'Confirm your password.', 'password_confirmation.same' => "The passwords don't match."])->validate();

        return User::query()->findOrFail($this->registerIdentity->handle(
            (string) $input['name'],
            (string) $input['email'],
            (string) $input['password'],
            (string) $input['sandbox_notice_version'],
            (string) $input['sandbox_notice_sha256'],
            (array) $input['legal_documents'],
        ));
    }
}
