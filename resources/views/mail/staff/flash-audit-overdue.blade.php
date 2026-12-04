<x-mail::message>
# {{ __('A Flash audit is overdue') }}

<x-mail::notice tone="warning">
{{ __('This Flash audit passed its 24-hour deadline without a sealed report. It is listed in Admin Exceptions until it is finished or withdrawn.') }}
</x-mail::notice>

<x-mail::details :rows="$details" />

<x-mail::button :url="$url">
{{ __('Open the business') }}
</x-mail::button>
</x-mail::message>
