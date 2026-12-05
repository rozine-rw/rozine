<?php

declare(strict_types=1);

namespace App\Http\Requests\Business;

use Illuminate\Foundation\Http\FormRequest;

/** Drafts the raise's investor perk (BRS v4.1 PRK-R02). The perk's own rules check each field. */
class DraftInvestorPerkRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'request_id' => ['required', 'uuid'],
            'identity_context_revision' => ['sometimes', 'integer', 'min:1'],
            'kind' => ['nullable', 'string', 'max:10'],
            'percent' => ['nullable', 'integer'],
            'max_per_use' => ['nullable', 'string', 'max:20'],
            'fixed_amount' => ['nullable', 'string', 'max:20'],
            'uses_per_month' => ['nullable', 'integer'],
            'items' => ['nullable', 'array', 'max:10'],
            'items.*.name' => ['nullable', 'string', 'max:200'],
            'items.*.price' => ['nullable', 'string', 'max:20'],
        ];
    }

    /** @return array<string, mixed> */
    public function perkInput(): array
    {
        return $this->safe()->only(['kind', 'percent', 'max_per_use', 'fixed_amount', 'uses_per_month', 'items']);
    }
}
