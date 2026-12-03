<?php

declare(strict_types=1);

namespace App\Http\Requests\Staff;

use Illuminate\Foundation\Http\FormRequest;

/**
 * A broadcast (#823): who receives it, its subject and message, the written reason and the request
 * id that names one send. The permission is decided on the server.
 */
class SendBroadcastRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return ['audience' => ['required', 'string', 'in:everyone,investor,business,auditor'], 'subject' => ['required', 'string', 'max:120'],
            'body' => ['required', 'string', 'max:2000'], 'reason' => ['required', 'string', 'max:1000'], 'request_id' => ['required', 'uuid']];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['reason.required' => 'Write the reason. It is recorded with your name.', 'reason.max' => 'Keep the reason under 1,000 characters.'];
    }
}
