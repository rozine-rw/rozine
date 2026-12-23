<x-mail::message>
# {{ __('A policy change is waiting for your decision') }}

<x-mail::details :rows="$details" />

{{ __('Nothing changes until both founders approve it. Open the Policies page to approve or refuse it, with your reason.') }}

<x-mail::button :url="$url">
{{ __('Open Policies') }}
</x-mail::button>
</x-mail::message>
