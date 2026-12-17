<x-mail::message audience="investor">
@if ($event === 'reopened')
# {{ $title === '' ? __('The resale market has reopened') : __('Resale has reopened') }}

{{ __('Compliance lifted the halt on :scope. You can list and buy commercial papers on resale again. Orders the halt cancelled stay cancelled, so list again if you still want to sell.', ['scope' => $scope]) }}
@elseif ($event === 'reservation_released')
# {{ __('Your reservation was released') }}

@if ($market_wide)
{{ __('Compliance halted the whole resale market, so your reservation of :units × minimum amount of :title ended. The cash it held is back in your wallet.', ['title' => $title, 'units' => $units]) }}
@else
{{ __('Compliance halted resale of :title, so your reservation of :units × minimum amount ended. The cash it held is back in your wallet.', ['title' => $title, 'units' => $units]) }}
@endif
@elseif ($event === 'listing_halted')
# {{ __('Your listing was cancelled') }}

@if ($market_wide)
{{ __('Compliance halted the whole resale market, so your listing of :units × minimum amount of :title was cancelled. You still hold that amount.', ['title' => $title, 'units' => $units]) }}
@else
{{ __('Compliance halted resale of :title, so your listing of :units × minimum amount was cancelled. You still hold that amount.', ['title' => $title, 'units' => $units]) }}
@endif
@else
# {{ __('Your listing was cancelled') }}

{{ __('Compliance cancelled your listing of :units × minimum amount of :title. You still hold that amount.', ['title' => $title, 'units' => $units]) }}
@endif

<x-mail::notice :tone="$event === 'reopened' ? 'success' : 'warning'">
{{ __('Reason: :reason', ['reason' => $reason]) }}
</x-mail::notice>

<x-mail::button :url="$url" color="investor">
{{ __('Open the Market') }}
</x-mail::button>
</x-mail::message>
