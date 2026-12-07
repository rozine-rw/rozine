<x-mail::message>
# {{ $subject }}

{{ $body }}

<x-mail::button :url="$url">
{{ __('Open Rozine') }}
</x-mail::button>

{{ __('This message went to every Rozine account it concerns. You do not need to reply.') }}
</x-mail::message>
