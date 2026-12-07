<?php

declare(strict_types=1);

namespace App\Http\Requests\Staff;

use Illuminate\Foundation\Http\FormRequest;

class ListRepaymentsRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request. Staff authority is checked by the read.
     */
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, list<mixed>> */
    public function rules(): array
    {
        return ['q' => ['sometimes', 'nullable', 'string', 'max:120']];
    }
}
