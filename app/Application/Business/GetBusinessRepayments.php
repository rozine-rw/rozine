<?php

declare(strict_types=1);

namespace App\Application\Business;

use App\Application\Business\Contracts\HeldVisitDocuments;
use App\Application\Business\Contracts\NoteInstalmentPayments;
use App\Application\Business\Contracts\ServicingStatements;
use App\Application\Business\Contracts\VisitReadyTicks;
use App\Application\Primary\Contracts\RetainedNoteSchedules;
use App\Application\Primary\RetainedNoteInstalment;
use App\Domain\Auditor\VisitReadyChecklist;
use Carbon\CarbonImmutable;

/**
 * Repayments over Business Home. Where servicing runs (UAT's money simulation), `statement` is the
 * Business's repaying note: what each instalment was paid, what is due and payable now, and its
 * recent repayments. Otherwise nothing is due or payable, and
 * what the Business can see is each issued Note's schedule as it was issued: every instalment's
 * Kigali due date and its principal and return, the equal monthly amount the Business pays (BRS
 * glossary, "Instalment"). It carries no paid amounts, late fees or current claim. The Notes are
 * the Business's own funded raises from Home, read under its current authority.
 *
 * From D−14 before the next instalment falls due, the reminder carries the visit-ready checklist
 * (BRS v3 VIS-R03): what the CPA will ask for on the monthly visit, generated from its steps,
 * with the items the Business has ticked as ready. Certificates the CPA already holds, valid on the
 * day the visit is sealed by, are not asked for again.
 *
 * A Business may service more than one note at once (#1143). `repaying` lists each one not yet
 * repaid, with its state and next due date, and `note` picks which one `statement` is (QA #1248):
 * an issued note of this Business, or else the Business's current statement.
 *
 * @phpstan-type Money array{currency: 'RWF', amount: string}
 * @phpstan-type IssuedInstalment array{index: int, due_on: string, principal: Money, return: Money, total: Money}
 * @phpstan-type IssuedSchedule array{note_id: string, title: string, effective_date: string|null, principal: Money, return: Money, total: Money, instalments: list<IssuedInstalment>}
 */
final readonly class GetBusinessRepayments
{
    public function __construct(private GetBusinessHome $home, private RetainedNoteSchedules $schedules, private VisitReadyChecklist $checklist, private VisitReadyTicks $ticks,
        private HeldVisitDocuments $held, private ServicingStatements $statements, private NoteInstalmentPayments $payments) {}

    /** @return array<string, mixed> */
    public function handle(int $userId, int $contextRevision, string $businessId, ?string $noteId = null): array
    {
        $home = $this->home->handle($userId, $contextRevision, $businessId);
        $issued = [];
        foreach ($home['raises']['notes'] as $note) {
            $schedule = in_array($note['status'], ['funded', 'completed'], true) ? $this->schedules->find((string) $note['campaign_id']) : null;
            if ($schedule === null || $schedule->businessId !== (string) $home['entry']['business_id']) {
                continue;
            }
            $issued[] = ['note_id' => $schedule->campaignId, 'title' => (string) $note['title'], 'effective_date' => $schedule->closing->effectiveDate,
                'principal' => self::money($schedule->principal), 'return' => self::money($schedule->businessReturn), 'total' => self::money($schedule->businessGross),
                'instalments' => array_map(fn (RetainedNoteInstalment $row): array => ['index' => $row->index, 'due_on' => $row->dueDate,
                    'principal' => self::money($row->principal), 'return' => self::money($row->businessReturn), 'total' => self::money($row->businessGross)], $schedule->instalments)];
        }

        $paid = [];
        foreach ($issued as $schedule) {
            $paid[$schedule['note_id']] = array_keys($this->payments->paidOn($schedule['note_id']));
        }
        $today = CarbonImmutable::now('Africa/Kigali')->toDateString();
        $upcoming = array_filter(array_merge([], ...array_map(fn (array $schedule): array => array_column(array_filter($schedule['instalments'],
            fn (array $row): bool => ! in_array($row['index'], $paid[$schedule['note_id']], true)), 'due_on'), $issued)),
            fn (string $dueOn): bool => $dueOn >= $today);
        $business = (string) $home['entry']['business_id'];
        $visitReady = $upcoming === [] ? null : $this->checklist->forInstalment(min($upcoming), $today,
            $this->held->held($business, VisitReadyChecklist::visitBy(min($upcoming))));
        if ($visitReady !== null) {
            $visitReady['ticked'] = $this->ticks->ticked($business, $visitReady['due_on']);
        }

        $statements = [];
        foreach ($issued as $schedule) {
            $statement = $this->statements->forNote($business, $schedule['note_id'], CarbonImmutable::now('Africa/Kigali'));
            if ($statement !== null) {
                $statements[strtolower($schedule['note_id'])] = $statement;
            }
        }
        $repaying = array_values(array_map(fn (array $statement): array => ['id' => $statement['note']['id'], 'title' => $statement['note']['title'],
            'state' => $statement['servicing']['state'], 'next_due_on' => $statement['servicing']['next']['due_on'] ?? null],
            array_filter($statements, fn (array $statement): bool => $statement['servicing']['state'] !== 'repaid')));

        return [...$home, 'issued' => $issued, 'paid_instalments' => $paid, 'visit_ready' => $visitReady, 'repaying' => $repaying,
            'statement' => $statements[strtolower($noteId ?? '')] ?? $this->statements->current($business)];
    }

    /** @return array{currency: 'RWF', amount: string} */
    private static function money(string $amount): array
    {
        return ['currency' => 'RWF', 'amount' => $amount];
    }
}
