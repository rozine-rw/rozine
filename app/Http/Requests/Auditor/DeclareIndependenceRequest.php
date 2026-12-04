<?php

declare(strict_types=1);

namespace App\Http\Requests\Auditor;

use Illuminate\Foundation\Http\FormRequest;

/** An Audit Partner's changed independence declaration at a Business: the four answers and a note. */
class DeclareIndependenceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return ['expected_revision' => ['required', 'integer', 'min:1'], 'request_id' => ['required', 'uuid'],
            'answers' => ['required', 'array:financial_interest,role_tie,family_or_business,other'],
            'answers.financial_interest' => ['required', 'boolean:strict'], 'answers.role_tie' => ['required', 'boolean:strict'],
            'answers.family_or_business' => ['required', 'boolean:strict'], 'answers.other' => ['required', 'boolean:strict'],
            'note' => ['nullable', 'string', 'max:2000']];
    }
}
