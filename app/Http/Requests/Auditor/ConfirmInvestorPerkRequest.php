<?php

declare(strict_types=1);

namespace App\Http\Requests\Auditor;

use Illuminate\Foundation\Http\FormRequest;

/** The partner confirms a drafted perk with their authenticator code (BRS v4.1 PRK-R02). */
class ConfirmInvestorPerkRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return ['code' => ['required', 'string', 'regex:/^\d{6}$/D']];
    }

    /** @return array<string, array<int, string>> */
    public function messages(): array
    {
        return ['code.required' => 'Enter the 6-digit code from your authenticator app.', 'code.regex' => 'Enter the 6-digit code from your authenticator app.'];
    }
}
