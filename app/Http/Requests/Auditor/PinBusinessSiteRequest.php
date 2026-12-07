<?php

declare(strict_types=1);

namespace App\Http\Requests\Auditor;

use Illuminate\Foundation\Http\FormRequest;

/** Pins a business site at the partner's live position (BRS v4.1 MAP-R01). The pin's own rules check each field. */
class PinBusinessSiteRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'request_id' => ['required', 'uuid'],
            'replaces' => ['nullable', 'string', 'regex:/^[0-9a-z]{26}$/'],
            'label' => ['nullable', 'string', 'max:200'],
            'street' => ['nullable', 'string', 'max:300'],
            'district' => ['nullable', 'string', 'max:40'],
            'latitude' => ['nullable', 'numeric'],
            'longitude' => ['nullable', 'numeric'],
            'accuracy' => ['nullable', 'numeric'],
            'sells_direct' => ['nullable', 'boolean'],
        ];
    }

    /** @return array<string, mixed> */
    public function pinInput(): array
    {
        /** @var array<string, mixed> $input */
        $input = $this->safe()->only(['label', 'street', 'district', 'latitude', 'longitude', 'accuracy']);
        $input['sells_direct'] = $this->has('sells_direct') && $this->input('sells_direct') !== null ? $this->boolean('sells_direct') : null;

        return $input;
    }
}
