<?php

declare(strict_types=1);

namespace App\Http\Requests\Auditor;

/** Domain option/reason validation belongs inside the journal, including empty explanations. */
class RespondToAssignmentRequest extends AuditorCommandRequest
{
    /** @return array<string, list<string>> */
    protected function commandRules(): array
    {
        return ['kind' => ['nullable', 'string', 'max:100'], 'reason_code' => ['nullable', 'string', 'max:100'], 'reason' => ['nullable', 'string', 'max:10000'],
            // Accepting carries the partner's independence declaration, or their "nothing has changed" (Erastus, 4 Dec 2026).
            'independence' => ['nullable', 'array:answers,note,confirmed'], 'independence.answers' => ['sometimes', 'array:financial_interest,role_tie,family_or_business,other'],
            'independence.answers.financial_interest' => ['required_with:independence.answers', 'boolean:strict'],
            'independence.answers.role_tie' => ['required_with:independence.answers', 'boolean:strict'],
            'independence.answers.family_or_business' => ['required_with:independence.answers', 'boolean:strict'],
            'independence.answers.other' => ['required_with:independence.answers', 'boolean:strict'],
            'independence.note' => ['nullable', 'string', 'max:2000'], 'independence.confirmed' => ['sometimes', 'boolean:strict']];
    }
}
