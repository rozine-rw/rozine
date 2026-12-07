<?php

declare(strict_types=1);

namespace App\Http\Requests\Investor;

use Illuminate\Foundation\Http\FormRequest;

/** A counter-code scan with the phone's position at that moment (BRS v4.1 PRK-R05). */
class ScanPerkCodeRequest extends FormRequest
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
            'code' => ['required', 'string', 'regex:/^[A-Za-z0-9]{32}$/D'],
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'accuracy' => ['required', 'numeric', 'min:0'],
            'perk_id' => ['nullable', 'string', 'regex:/^[0-9a-z]{26}$/'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['code.required' => 'Scan the counter code at the till.', 'code.regex' => 'This is not a Rozine counter code.',
            'latitude.required' => 'Allow location on this phone and try again.', 'longitude.required' => 'Allow location on this phone and try again.',
            'accuracy.required' => 'Allow location on this phone and try again.'];
    }
}
