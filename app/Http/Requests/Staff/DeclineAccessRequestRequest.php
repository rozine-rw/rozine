<?php

declare(strict_types=1);

namespace App\Http\Requests\Staff;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Staff decline a launcher access request (#620): the reason the person is sent and the request id
 * that names one effect. Whether the staff member may decline it is decided on the server.
 */
class DeclineAccessRequestRequest extends FormRequest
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
        return ['reason.required' => 'Write the reason. The person is sent it, and it is recorded with your name.',
            'reason.max' => 'Keep the reason under 1,000 characters.'];
    }
}
