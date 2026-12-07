<x-mail::message>
# {{ $acknowledge ? __('A complaint is waiting to be acknowledged') : __('A complaint is past its 48 hours') }}

<x-mail::notice tone="warning">
{{ $acknowledge ? __('Rozine acknowledges every complaint within 4 hours. This one has not been acknowledged yet.') : __('Rozine resolves every complaint within 48 hours, or tells the customer why and when. This one is still open.') }}
</x-mail::notice>

<x-mail::details :rows="$details" />

{{ $acknowledge ? __('Open it in the admin console and acknowledge it, or answer it.') : __('Open it in the admin console. Resolve it, tell the customer why it is taking longer and when to expect an answer, or escalate it.') }}

<x-mail::button :url="$url">
{{ __('Open the complaint') }}
</x-mail::button>
</x-mail::message>
