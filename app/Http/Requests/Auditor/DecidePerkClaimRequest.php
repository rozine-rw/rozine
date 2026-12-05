<?php

declare(strict_types=1);

namespace App\Http\Requests\Auditor;

use Illuminate\Foundation\Http\FormRequest;

/** The partner marks a perk claim Upheld or Not upheld (BRS v4.1 PRK-R06). */
class DecidePerkClaimRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return ['decision' => ['required', 'string', 'in:upheld,not_upheld']];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['decision.required' => 'Choose Upheld or Not upheld.', 'decision.in' => 'Choose Upheld or Not upheld.'];
    }
}
