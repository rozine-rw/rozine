<?php

declare(strict_types=1);

namespace App\Http\Requests\Auditor;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** One step of a Flash audit's on-site visit. The visit's own rules check the fields of each step. */
class FlashVisitStepRequest extends FormRequest
{
    public const array ACTIONS = ['check_in', 'save_fieldwork', 'complete_fieldwork', 'findings', 'seal', 'no_access'];

    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'action' => ['required', 'string', Rule::in(self::ACTIONS)],
            'expected_revision' => ['required', 'integer', 'min:0'],
            'latitude' => ['nullable', 'numeric'],
            'longitude' => ['nullable', 'numeric'],
            'accuracy' => ['nullable', 'numeric'],
            'stock_counted' => ['nullable', 'string', 'max:20'],
            'stock_declared' => ['nullable', 'string', 'max:20'],
            'stock_note' => ['nullable', 'string', 'max:1000'],
            'ledgers' => ['nullable', 'string', Rule::in(['reconciled', 'exceptions'])],
            'ledgers_note' => ['nullable', 'string', 'max:1000'],
            'outcome' => ['nullable', 'string', 'max:20'],
            'summary' => ['nullable', 'string', 'max:2000'],
            'reason' => ['nullable', 'string', 'max:20'],
            'note' => ['nullable', 'string', 'max:1000'],
            'confirm' => ['nullable', 'boolean'],
        ];
    }

    /** @return array<string, mixed> */
    public function stepInput(): array
    {
        /** @var array<string, mixed> $input */
        $input = $this->safe()->except(['action', 'expected_revision']);
        foreach (['stock_note', 'ledgers_note', 'summary', 'note'] as $text) {
            $input[$text] = (string) ($input[$text] ?? '');
        }
        if (array_key_exists('confirm', $input)) {
            $input['confirm'] = $this->boolean('confirm');
        }

        return $input;
    }
}
