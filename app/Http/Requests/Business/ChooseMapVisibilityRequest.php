<?php

declare(strict_types=1);

namespace App\Http\Requests\Business;

use Illuminate\Foundation\Http\FormRequest;

/** The business's map choice (BRS v4.1 MAP-R01). Whether the actor may change it is decided on the server. */
class ChooseMapVisibilityRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return ['map_visibility' => ['required', 'string', 'in:exact,district,hidden'], 'identity_context_revision' => ['sometimes', 'integer', 'min:0']];
    }
}
