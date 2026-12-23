<?php

declare(strict_types=1);

namespace App\Http\Requests\Business;

use Illuminate\Foundation\Http\FormRequest;

/** `business.wallet.withdraw` input only. Business, wallet, charge, terms and provider are resolved on the server. */
class BusinessWithdrawRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null && (! $this->routeIs('api.*')
            || ($this->user()->tokenCan('business:read') && $this->user()->tokenCan('business:command')));
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return ['request_id' => ['required', 'uuid'], 'identity_context_revision' => ['required', 'integer', 'min:0'],
            'amount' => ['required', 'array:currency,amount'], 'amount.currency' => ['required', 'string', 'in:RWF'],
            'amount.amount' => ['required', 'string', 'regex:/^[0-9]{1,15}$/D'], 'method_id' => ['required', 'ulid'],
            'fee' => ['sometimes', 'array:currency,amount'], 'fee.currency' => ['required_with:fee', 'string', 'in:RWF'],
            'fee.amount' => ['required_with:fee', 'string', 'regex:/^[0-9]{1,15}$/D']];
    }
}
