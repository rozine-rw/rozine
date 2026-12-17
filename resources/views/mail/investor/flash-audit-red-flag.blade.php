<x-mail::message audience="investor">
# {{ __('Audit alert') }}

<x-mail::notice tone="warning">
{{ $finding }}
</x-mail::notice>

{{ __('This note is sealed by the Audit Partner who visited :business. Rozine is reviewing it. Your commercial paper\'s terms do not change, and we will tell you what happens next.', ['business' => $businessName]) }}

<x-mail::button :url="$url" color="investor">
{{ __('Open your portfolio') }}
</x-mail::button>
</x-mail::message>
