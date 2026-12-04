<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Operations\CorrectLedgerEntry;
use App\Http\Requests\Staff\CorrectLedgerEntryRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

/**
 * Correct a ledger entry from its drawer (#814; BRS ADM-R02, GEN-R05, FEE-R03): a new entry linked
 * to it, with a written reason recorded with the staff member's name (`ledger.correct`). A refusal
 * comes back on the reason field so the confirmation stage shows it; success returns to the entry,
 * which now links its correction.
 */
class StaffLedgerCorrectionController extends Controller
{
    private const array MESSAGES = [
        'REASON_REQUIRED' => 'Write the reason. It is recorded with your name.',
        'DIRECTION_INVALID' => 'Choose whether to pay the customer or take money back.',
        'AMOUNT_INVALID' => 'Enter a whole RWF amount of at most 12 digits.',
        'LEDGER_ENTRY_NOT_FOUND' => 'This ledger entry no longer exists.',
        'ENTRY_ALREADY_CORRECTED' => 'This entry is already corrected. Refresh the page.',
        'BALANCE_TOO_LOW' => 'The wallet’s available balance is lower than this. Take back no more than it holds.',
    ];

    public function __invoke(CorrectLedgerEntryRequest $request, CorrectLedgerEntry $corrections, string $entry): RedirectResponse
    {
        $result = $corrections->handle((int) $request->user()?->getAuthIdentifier(), $entry, (string) $request->validated('direction'),
            (string) $request->validated('amount'), (string) $request->validated('reason'), (string) $request->validated('request_id'));
        if ($result['status'] !== 'completed') {
            throw ValidationException::withMessages(['reason' => [self::MESSAGES[$result['code']] ?? 'We could not record this. Try again.']]);
        }
        Inertia::flash('toast', ['type' => 'success', 'message' => __('Correction posted. It is linked to the entry it corrects.')]);

        return back();
    }
}
