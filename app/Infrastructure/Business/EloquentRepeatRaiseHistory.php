<?php

declare(strict_types=1);

namespace App\Infrastructure\Business;

use App\Application\Business\Contracts\NoteInstalmentPayments;
use App\Application\Business\Contracts\RepeatRaiseHistory;
use App\Models\BusinessCampaignClosure;
use Illuminate\Support\Facades\DB;

/**
 * Notes are the Business's disbursed campaigns with their closing's due dates and the days their
 * instalments were paid. A failed raise is a campaign closed
 * because it expired or failed at closing (not one the Business cancelled).
 */
final class EloquentRepeatRaiseHistory implements RepeatRaiseHistory
{
    private const string ZONE = 'Africa/Kigali';

    public function __construct(private NoteInstalmentPayments $payments) {}

    public function forBusiness(string $businessId): array
    {
        $notes = [];
        $issued = DB::table('disbursements')->join('disbursement_closings', 'disbursement_closings.disbursement_id', '=', 'disbursements.id')
            ->where('disbursements.business_id', $businessId)->whereNotNull('disbursement_closings.due_dates')->orderBy('disbursements.business_campaign_id')
            ->get(['disbursements.business_campaign_id', 'disbursement_closings.due_dates']);
        foreach ($issued as $note) {
            /** @var list<string> $dueDates */
            $dueDates = json_decode((string) $note->due_dates, true);
            $paidOn = $this->payments->paidOn((string) $note->business_campaign_id);
            $notes[] = ['campaign_id' => (string) $note->business_campaign_id,
                'due_dates' => array_map(fn (string $due): string => substr($due, 0, 10), $dueDates), 'paid_on' => $paidOn];
        }
        $failed = [];
        foreach (BusinessCampaignClosure::query()->where('business_id', $businessId)->whereIn('phase', ['expired', 'failed_closing'])->get(['closed_at']) as $closure) {
            $failed[] = $closure->closed_at->setTimezone(self::ZONE)->toDateString();
        }

        return ['notes' => $notes, 'failed_raises' => $failed];
    }
}
