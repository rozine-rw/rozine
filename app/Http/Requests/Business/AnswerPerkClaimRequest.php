<?php

declare(strict_types=1);

namespace App\Http\Requests\Business;

use Illuminate\Foundation\Http\FormRequest;

/** The owner's one answer to a perk claim, for example a receipt number (BRS v4.1 PRK-R06). */
class AnswerPerkClaimRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return ['answer' => ['required', 'string', 'max:300']];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['answer.required' => 'Write your answer, for example a receipt number.', 'answer.max' => 'Keep the answer to 300 characters.'];
    }
}
