<?php

declare(strict_types=1);

namespace App\Http\Requests\Staff;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Saving an edited legal text from App Control (16 Dec 2026): its whole new wording, the note on
 * what changed (sent as `reason`, recorded with the staff member's name) and the request id that
 * names one effect. The text comes from the route; the permission is decided on the server.
 */
class EditLegalTextRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, list<mixed>> */
    public function rules(): array
    {
        return ['body' => ['required', 'string', 'max:200000'], 'reason' => ['required', 'string', 'max:1000'], 'request_id' => ['required', 'uuid']];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['body.required' => 'The text cannot be empty.', 'body.max' => 'Keep the text under 200,000 characters.',
            'reason.required' => 'Say what changed. It is recorded with your name.', 'reason.max' => 'Keep the note under 1,000 characters.'];
    }
}
