<?php

declare(strict_types=1);

namespace App\Http\Requests\Settings;

use App\Concerns\PasswordValidationRules;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

/**
 * A person's request for a copy of their data (`export`) or for its deletion (`erasure`), with the
 * request id that names one effect. Asking for deletion takes the account's password.
 */
class PersonalDataRequestRequest extends FormRequest
{
    use PasswordValidationRules;

    /** @return array<string, ValidationRule|array<mixed>|string> */
    public function rules(): array
    {
        return [
            'kind' => ['required', 'string', 'in:export,erasure'],
            'request_id' => ['required', 'uuid'],
            'password' => $this->input('kind') === 'erasure' ? $this->currentPasswordRules() : ['nullable'],
        ];
    }
}
