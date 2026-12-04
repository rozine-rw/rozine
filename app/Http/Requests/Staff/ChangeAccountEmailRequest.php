<?php

declare(strict_types=1);

namespace App\Http\Requests\Staff;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Changing an account's sign-in email (#822): the new address, the written reason and the request id
 * that names one effect. Whether the address is free is decided on the server.
 */
class ChangeAccountEmailRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return ['email' => ['required', 'string', 'max:255'], 'reason' => ['required', 'string', 'max:1000'], 'request_id' => ['required', 'uuid']];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['email.required' => 'Enter the new email address.', 'email.max' => 'Enter a valid email address.',
            'reason.required' => 'Write the reason. It is recorded with your name.', 'reason.max' => 'Keep the reason under 1,000 characters.'];
    }
}
