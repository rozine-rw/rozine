<?php

declare(strict_types=1);

namespace App\Http\Requests\Staff;

use Illuminate\Foundation\Http\FormRequest;

/** Compliance's ruling on one partner at one Business: block, lift the block, or flag a false declaration, with the reason kept. */
class RuleAuditorIndependenceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return ['request_id' => ['required', 'uuid'], 'kind' => ['required', 'string', 'in:block,unblock,false_declaration'],
            'reason' => ['required', 'string', 'max:2000']];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['reason.required' => 'Give the reason for this ruling.', 'reason.max' => 'Keep the reason under 2,000 characters.'];
    }
}
