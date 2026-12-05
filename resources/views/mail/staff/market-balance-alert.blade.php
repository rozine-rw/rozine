<x-mail::message>
# {{ __('A market balance figure turned red') }}

<x-mail::notice tone="warning">
{{ __('Investor money and business raises are out of balance. Open the market balance screen to see what it means and what the team does.') }}
</x-mail::notice>

<x-mail::details :rows="$details" />

<x-mail::button :url="$url">
{{ __('Open market balance') }}
</x-mail::button>
</x-mail::message>
