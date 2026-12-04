<?php

declare(strict_types=1);

namespace App\Http\Requests\Staff;

use Illuminate\Foundation\Http\FormRequest;

/**
 * A broadcast (#823): who receives it (an audience, or one account by its email), its subject and message, the written reason and the request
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
        return ['audience' => ['required', 'string', 'in:everyone,investor,business,auditor,account'], 'recipient' => ['nullable', 'required_if:audience,account', 'string', 'email', 'max:255'],
            'subject' => ['nullable', 'string', 'max:120'],
            'body' => ['nullable', 'string', 'max:2000'], 'reason' => ['required', 'string', 'max:1000'], 'request_id' => ['required', 'uuid']];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['reason.required' => 'Write the reason. It is recorded with your name.', 'reason.max' => 'Keep the reason under 1,000 characters.',
            'recipient.required_if' => 'Write the email of the account to send it to.', 'recipient.email' => 'Write the email of the account to send it to.',
            'subject.max' => 'Write a subject of at most 120 characters.', 'body.max' => 'Write the message, at most 2,000 characters.'];
    }
}
