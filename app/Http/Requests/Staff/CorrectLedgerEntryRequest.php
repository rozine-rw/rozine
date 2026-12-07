<?php

declare(strict_types=1);

namespace App\Http\Requests\Staff;

use Illuminate\Foundation\Http\FormRequest;

/**
 * A ledger correction (#814): which way the money moves, how much, the written reason and the
 * request id that names one effect. The permission and the amount's limits are decided on the server.
 */
class CorrectLedgerEntryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return ['direction' => ['required', 'string', 'in:credit,debit'], 'amount' => ['required', 'string', 'max:20'],
            'reason' => ['required', 'string', 'max:1000'], 'request_id' => ['required', 'uuid']];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['direction.required' => 'Choose whether to pay the customer or take money back.', 'direction.in' => 'Choose whether to pay the customer or take money back.',
            'amount.required' => 'Enter the amount in whole RWF.', 'amount.max' => 'Enter the amount in whole RWF.',
            'reason.required' => 'Write the reason. It is recorded with your name.', 'reason.max' => 'Keep the reason under 1,000 characters.'];
    }
}
