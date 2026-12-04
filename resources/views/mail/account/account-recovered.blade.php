<x-mail::message>
@if ($kind === 'two_factor')
# {{ __('Your two-factor sign-in was reset') }}

<x-mail::notice tone="warning">
{{ __('Rozine support reset the two-factor sign-in on your account on :moment, after checking who you are.', ['moment' => $moment]) }}
</x-mail::notice>

{{ __('Sign in with your password and set up two-factor sign-in again. Every device was signed out.') }}
@else
# {{ __('Your sign-in email was changed') }}

<x-mail::notice tone="warning">
{{ __('Rozine support changed the sign-in email on your account to :email on :moment, after checking who you are.', ['email' => $email, 'moment' => $moment]) }}
</x-mail::notice>

{{ __('Sign in with the new email and confirm it with the code we send there. Every device was signed out.') }}
@endif

<x-mail::button :url="$url">
{{ __('Sign in') }}
</x-mail::button>

{{ __('If you did not ask Rozine support for this, contact us at once.') }}
</x-mail::message>
