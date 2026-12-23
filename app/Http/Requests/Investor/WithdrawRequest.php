<?php

declare(strict_types=1);

namespace App\Http\Requests\Investor;

use Illuminate\Foundation\Http\FormRequest;

/**
 * `wallet.withdraw` input only: `source` names the main wallet (the default) or the Sale proceeds
 * wallet (LED-R07). Party, wallet, terms, provider charge and provider are resolved on the server.
 */
class WithdrawRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null && (! $this->routeIs('api.*')
            || ($this->user()->tokenCan('investor:read') && $this->user()->tokenCan('investor:command')));
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return ['request_id' => ['required', 'uuid'], 'identity_context_revision' => ['required', 'integer', 'min:0'],
            'amount' => ['required', 'array:currency,amount'], 'amount.currency' => ['required', 'string', 'in:RWF'],
            'amount.amount' => ['required', 'string', 'regex:/^[0-9]{1,15}$/D'], 'method_id' => ['required', 'ulid'],
            'source' => ['sometimes', 'string', 'in:main,sale_proceeds'], 'fee' => ['sometimes', 'array:currency,amount'],
            'fee.currency' => ['required_with:fee', 'string', 'in:RWF'], 'fee.amount' => ['required_with:fee', 'string', 'regex:/^[0-9]{1,15}$/D']];
    }
}
