<x-mail::message>
# {{ $flash ? __('A Flash audit has no Audit Partner') : __('An audit has no Audit Partner') }}

<x-mail::notice tone="warning">
{{ __('Dispatch could not find an Audit Partner who can take this audit, so it is waiting on Audit Operations.') }}
{{ $flash ? __('Its 24-hour clock is already running.') : '' }}
</x-mail::notice>

<x-mail::details :rows="$details" />

{{ __('Open the business in the admin console. Its Audit panel lists each partner in the district and why they can\'t take it, so you can fix that and redispatch.') }}

<x-mail::button :url="$url">
{{ __('Open the business') }}
</x-mail::button>
</x-mail::message>
