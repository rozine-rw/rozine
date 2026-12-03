<x-mail::message>
# {{ __('A complaint was escalated to :to', ['to' => $to]) }}

<x-mail::details :rows="$details" />

{{ __('The reason is recorded on the complaint. Open it in the admin console to read it and the conversation.') }}

<x-mail::button :url="$url">
{{ __('Open the complaint') }}
</x-mail::button>
</x-mail::message>
