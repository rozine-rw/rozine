<?php

declare(strict_types=1);

namespace App\Http\Requests\Staff;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Resetting an account's two-factor sign-in (#822): the written reason and the request id that names
 * one effect. The permission and which accounts can be recovered are decided on the server.
 */
class ResetAccountTwoFactorRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return ['reason' => ['required', 'string', 'max:1000'], 'request_id' => ['required', 'uuid']];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['reason.required' => 'Write the reason. It is recorded with your name.', 'reason.max' => 'Keep the reason under 1,000 characters.'];
    }
}
