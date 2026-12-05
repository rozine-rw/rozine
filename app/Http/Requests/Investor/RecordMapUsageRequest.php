<?php

declare(strict_types=1);

namespace App\Http\Requests\Investor;

use Illuminate\Foundation\Http\FormRequest;

/** One use of the Portfolio map (BRS v4.1 ADM-R13): what was used, never where. */
class RecordMapUsageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'kind' => ['required', 'string', 'in:opened,raising,deal'],
            'campaign_id' => ['required_if:kind,deal', 'nullable', 'string', 'regex:/^[0-9A-Za-z]{26}$/'],
        ];
    }
}
