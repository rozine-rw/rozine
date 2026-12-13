<?php

declare(strict_types=1);

namespace App\Http\Requests\Staff;

use App\Domain\Operations\PlatformFeature;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Turning one of the CMA sandbox's held-back features on or off (13 Dec 2026): the feature, on or
 * off, the written reason and the request id that names one effect. The permission is decided on
 * the server.
 */
class SwitchPlatformFeatureRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, list<mixed>> */
    public function rules(): array
    {
        return ['feature' => ['required', 'string', Rule::enum(PlatformFeature::class)], 'enabled' => ['required', 'boolean'],
            'reason' => ['required', 'string', 'max:1000'], 'request_id' => ['required', 'uuid']];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['reason.required' => 'Write the reason. It is recorded with your name.', 'reason.max' => 'Keep the reason under 1,000 characters.'];
    }
}
