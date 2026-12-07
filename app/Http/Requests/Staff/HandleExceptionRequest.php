<?php

declare(strict_types=1);

namespace App\Http\Requests\Staff;

use Illuminate\Foundation\Http\FormRequest;

/** `exception.assign`, `exception.escalate` and `exception.resolve` input only. The permission, the owner and the text are decided on the server. */
class HandleExceptionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return ['request_id' => ['required', 'uuid'], 'owner' => ['sometimes', 'nullable'], 'reason' => ['sometimes', 'nullable', 'string', 'max:2000']];
    }
}
