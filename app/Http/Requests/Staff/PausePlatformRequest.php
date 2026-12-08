<?php

declare(strict_types=1);

namespace App\Http\Requests\Staff;

use App\Domain\Operations\PlatformSwitch;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * A pause or resume of a platform switch (BRS v4.2 OD-30): the written reason, the request id that
 * names one effect, and for a pause the switch and, for one business, which. The permission is
 * decided on the server.
 */
class PausePlatformRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, list<mixed>> */
    public function rules(): array
    {
        return ['reason' => ['required', 'string', 'max:1000'], 'request_id' => ['required', 'uuid'],
            'switch' => [Rule::requiredIf($this->routeIs('staff.platform.pause')), 'string', Rule::enum(PlatformSwitch::class)],
            'business_id' => ['required_if:switch,business', 'nullable', 'string', 'regex:/^[0-9A-Za-z]{26}$/']];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['reason.required' => 'Write the reason. It is recorded with your name.', 'reason.max' => 'Keep the reason under 1,000 characters.',
            'business_id.required_if' => 'Choose the business to pause.'];
    }
}
