<?php

declare(strict_types=1);

namespace App\Http\Requests\Investor;

use Illuminate\Foundation\Http\FormRequest;

/**
 * The phone says which of the Investor's businesses it is within 500 m of, in its order, and
 * nothing about where it is (BRS v4.1 MAP-R04).
 */
class ReportNearbyRequest extends FormRequest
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
            'businesses' => ['required', 'array', 'min:1', 'max:50'],
            'businesses.*' => ['required', 'string', 'regex:/^[0-9a-z]{26}$/'],
        ];
    }
}
