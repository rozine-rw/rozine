<x-mail::message>
# {{ $headline }}

@if ($redFlag)
<x-mail::notice tone="warning">
{{ __('This is a red flag. The audit is listed under Needs action in Audit operations until you act on it.') }}
</x-mail::notice>
@endif

<x-mail::details :rows="$details" />

<x-mail::button :url="$url">
{{ __('Open Audit operations') }}
</x-mail::button>
</x-mail::message>
