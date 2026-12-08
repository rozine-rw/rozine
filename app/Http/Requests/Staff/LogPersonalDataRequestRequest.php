<?php

declare(strict_types=1);

namespace App\Http\Requests\Staff;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Compliance logs a personal-data request the person made outside the app: their sign-in e-mail,
 * what they asked for, an optional note in their words, and the request id. The permission is
 * decided on the server.
 */
class LogPersonalDataRequestRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return ['email' => ['required', 'string', 'email', 'max:255'], 'kind' => ['required', 'string', 'in:export,erasure'],
            'note' => ['nullable', 'string', 'max:2000'], 'request_id' => ['required', 'uuid']];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['email.required' => 'Write the e-mail the person signs in with.', 'email.email' => 'Write a valid e-mail address.',
            'note.max' => 'Keep the note under 2,000 characters.'];
    }
}
