<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Auditor\Contracts\PartnerPay;
use App\Http\Requests\Staff\FreezeAccountRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

/**
 * Hold and release an Audit Partner's pay from Finance (#824; BRS FEE-R02), each with a written
 * reason recorded with the staff member's name (`partners.pay.hold`). Nothing pays partners out
 * yet, so a hold records Treasury's decision for the payout run that will honour it. A refusal
 * comes back on the reason field; success returns to Finance with a toast.
 */
class StaffPartnerPayController extends Controller
{
    private const array MESSAGES = [
        'REASON_REQUIRED' => 'Write the reason. It is recorded with your name.',
        'PARTNER_NOT_OWED' => 'Rozine owes this partner nothing, so there is no pay to hold.',
        'PAY_ALREADY_HELD' => "This partner's pay is already on hold. Refresh the page.",
        'PAY_NOT_HELD' => "This partner's pay is not on hold. Refresh the page.",
    ];

    private const array DONE = [
        'PAY_HELD' => "Pay on hold. The partner's pay stays with Rozine until you release it.",
        'PAY_RELEASED' => "Hold released. The partner's pay goes out with the next payout run.",
    ];

    public function hold(FreezeAccountRequest $request, PartnerPay $pay, string $party): RedirectResponse
    {
        return $this->answer($pay->hold((int) $request->user()?->getAuthIdentifier(), $party, (string) $request->validated('reason'),
            (string) $request->validated('request_id')));
    }

    public function release(FreezeAccountRequest $request, PartnerPay $pay, string $party): RedirectResponse
    {
        return $this->answer($pay->release((int) $request->user()?->getAuthIdentifier(), $party, (string) $request->validated('reason'),
            (string) $request->validated('request_id')));
    }

    /** @param  array{status: string, code: string, data: array<string, mixed>}  $result */
    private function answer(array $result): RedirectResponse
    {
        if ($result['status'] !== 'completed') {
            throw ValidationException::withMessages(['reason' => [self::MESSAGES[$result['code']] ?? 'We could not record this. Try again.']]);
        }
        Inertia::flash('toast', ['type' => 'success', 'message' => __(self::DONE[$result['code']] ?? 'Done.')]);

        return back();
    }
}
