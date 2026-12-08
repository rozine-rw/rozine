<x-mail::message>
@if ($outcome === 'ready')
# {{ __('Your data copy is ready') }}

{{ __('We prepared a copy of the personal data Rozine holds about you, as you asked in request :reference.', ['reference' => $reference]) }}

<x-mail::notice tone="neutral">
{{ __('Sign in and open Profile settings to download it. The download is open until :moment.', ['moment' => $until]) }}
</x-mail::notice>

<x-mail::button :url="$url">
{{ __('Download my data') }}
</x-mail::button>
@elseif ($outcome === 'erased')
# {{ __('Your personal data was deleted') }}

{{ __('As you asked in request :reference, your account is closed and your name, sign-in details, devices and preferences are deleted.', ['reference' => $reference]) }}

<x-mail::notice tone="warning">
{{ __('The law makes us keep your identity check, money and investment records, consents and complaints until :moment. They are locked away and erased after that.', ['moment' => $until]) }}
</x-mail::notice>
@else
# {{ __('We could not complete your request') }}

{{ __('Rozine Compliance looked at request :reference and could not complete it:', ['reference' => $reference]) }}

<x-mail::notice tone="warning">
{{ $reason }}
</x-mail::notice>

<x-mail::button :url="$url">
{{ __('Open profile settings') }}
</x-mail::button>
@endif

{{ __('Questions? Write to info@rozine.rw and quote :reference.', ['reference' => $reference]) }}
</x-mail::message>
