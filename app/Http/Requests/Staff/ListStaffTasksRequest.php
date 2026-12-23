<?php

declare(strict_types=1);

namespace App\Http\Requests\Staff;

use App\Domain\Identity\StaffPermission;
use Illuminate\Foundation\Http\FormRequest;

/** Whose tasks to list (`me`, `all`, a staff role or a staff member's id), the search and how many to show. */
class ListStaffTasksRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return ['for' => ['sometimes', 'string', 'regex:/^(me|all|'.implode('|', StaffPermission::roles()).'|[1-9][0-9]{0,17})$/D'],
            'q' => ['sometimes', 'nullable', 'string', 'max:120'], 'limit' => ['sometimes', 'integer', 'min:1', 'max:1000']];
    }
}
