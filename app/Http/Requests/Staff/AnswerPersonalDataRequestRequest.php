<?php

declare(strict_types=1);

namespace App\Http\Requests\Staff;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Compliance completes or refuses a personal-data request: the request id that names one effect,
 * and for a refusal the reason the person is sent. The permission is decided on the server.
 */
class AnswerPersonalDataRequestRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return ['reason' => [$this->routeIs('staff.personal-data.refuse') ? 'required' : 'nullable', 'string', 'max:2000'], 'request_id' => ['required', 'uuid']];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['reason.required' => 'Write the reason. The person is sent it, and it is recorded with your name.',
            'reason.max' => 'Keep the reason under 2,000 characters.'];
    }
}
