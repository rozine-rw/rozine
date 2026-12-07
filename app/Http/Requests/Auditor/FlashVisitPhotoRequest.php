<?php

declare(strict_types=1);

namespace App\Http\Requests\Auditor;

use App\Domain\Auditor\FlashFieldVisit;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** A photo taken with the in-app camera during a Flash audit, with the live location it was taken at. */
class FlashVisitPhotoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'photo' => ['required', 'file', 'mimetypes:image/jpeg,image/png,image/webp', 'max:'.intdiv(FlashFieldVisit::MAX_PHOTO_BYTES, 1000)],
            'label' => ['required', 'string', Rule::in(FlashFieldVisit::PHOTO_LABELS)],
            'latitude' => ['required', 'numeric'],
            'longitude' => ['required', 'numeric'],
            'accuracy' => ['required', 'numeric'],
            'captured_at' => ['required', 'string', 'max:40'],
        ];
    }
}
