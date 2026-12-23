<x-mail::message>
# {{ $headline }}

<x-mail::details :rows="$details" />

{{ $next }}

<x-mail::button :url="$url">
{{ __('Open Policies') }}
</x-mail::button>
</x-mail::message>
