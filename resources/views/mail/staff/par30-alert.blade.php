<x-mail::message>
# {{ __('Arrears have reached the internal alert') }}

<x-mail::notice tone="warning">
{{ __('Commercial papers more than 30 days late now hold at least 3% of principal outstanding. This alert repeats each day until PAR30 falls below 3%.') }}
</x-mail::notice>

<x-mail::details :rows="$details" />

<x-mail::button :url="$url">
{{ __('Open arrears and defaults') }}
</x-mail::button>
</x-mail::message>
