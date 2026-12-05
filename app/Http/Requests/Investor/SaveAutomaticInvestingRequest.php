<?php

declare(strict_types=1);

namespace App\Http\Requests\Investor;

use App\Application\Primary\ManageAutomaticInvesting;
use Illuminate\Foundation\Http\FormRequest;

/** The Automatic investing settings form (BRS v4.1 INV-R04). Limits that depend on the investor are decided on the server. */
class SaveAutomaticInvestingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return ['enabled' => ['required', 'boolean'], 'monthly_budget' => ['required', 'integer', 'min:0', 'max:'.ManageAutomaticInvesting::MAX_BUDGET],
            'style' => ['required', 'string', 'in:steady,balanced,ambitious'], 'reinvest' => ['required', 'boolean'],
            'excluded_sectors' => ['present', 'array', 'max:'.ManageAutomaticInvesting::MAX_EXCLUDED_SECTORS], 'excluded_sectors.*' => ['nullable', 'string', 'max:80']];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['monthly_budget.required' => 'Enter a monthly budget.', 'monthly_budget.integer' => 'Enter the monthly budget in whole francs.',
            'monthly_budget.max' => 'Enter a monthly budget up to RWF 5,000,000,000.', 'style.in' => 'Choose Steady, Balanced or Ambitious.'];
    }
}
