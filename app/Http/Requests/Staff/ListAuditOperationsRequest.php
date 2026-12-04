<?php

declare(strict_types=1);

namespace App\Http\Requests\Staff;

use App\Http\Resources\StaffAuditOperationsResource;
use Illuminate\Foundation\Http\FormRequest;

/** The Audit operations board's tab: what needs staff, Flash Audits, dispatching, fieldwork, co-sign, sealed or everything. */
class ListAuditOperationsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return ['tab' => ['sometimes', 'string', 'in:'.implode(',', array_keys(StaffAuditOperationsResource::TABS))]];
    }
}
