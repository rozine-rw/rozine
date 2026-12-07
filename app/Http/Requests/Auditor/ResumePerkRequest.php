<?php

declare(strict_types=1);

namespace App\Http\Requests\Auditor;

use Illuminate\Foundation\Http\FormRequest;

/** The partner confirms staff are briefed and the code is displayed before a paused perk resumes (BRS v4.1 PRK-R06). */
class ResumePerkRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return ['briefed' => ['accepted'], 'displayed' => ['accepted']];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['briefed.accepted' => 'Confirm the staff are briefed.', 'displayed.accepted' => 'Confirm the counter code is displayed.'];
    }
}
