<?php

declare(strict_types=1);

namespace App\Http\Requests\Staff;

use Illuminate\Foundation\Http\FormRequest;

/** `complaint.escalate` input only. The permission, the level's order and the reason are decided on the server. */
class EscalateComplaintRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return ['request_id' => ['required', 'uuid'], 'level' => ['present', 'nullable', 'string', 'max:40'], 'reason' => ['present', 'nullable', 'string', 'max:4000']];
    }
}
