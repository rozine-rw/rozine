<?php

declare(strict_types=1);

namespace App\Application\Primary;

use App\Application\Identity\Contracts\PartyNotices;
use App\Application\Operations\Contracts\PolicySettings;
use App\Application\Primary\Contracts\AutomaticInvestingStore;
use App\Application\Primary\Contracts\InvestorHoldings;
use App\Domain\Identity\PartyNoticeKind;
use Carbon\CarbonImmutable;

/**
 * The monthly budget reminder (BRS v4.1 INV-R04): from day 20 of the month, an investor with
 * automatic investing on whose deposits and payouts received this month, plus payouts still due this
 * month, are below their budget is reminded to add the difference, in-app and by e-mail. An
 * institution's reminders start on the founders' `institution_reminder_day` instead. Once a month at
 * most: the notice's event key is the Party and the month. No reminder once the budget is reached.
 */
final readonly class RemindAutomaticInvestingBudgets
{
    public function __construct(private AutomaticInvestingStore $store, private InvestorHoldings $holdings, private PolicySettings $policies,
        private PartyNotices $notices) {}

    /** @return int how many investors were reminded */
    public function handle(?CarbonImmutable $now = null): int
    {
        $today = ($now ?? CarbonImmutable::now())->setTimezone('Africa/Kigali');
        $institutionDay = $this->policies->value('institution_reminder_day');
        $reminded = 0;
        foreach ($this->store->enabled() as $investor) {
            $budget = $investor['settings']['monthly_budget'];
            $day = $investor['institution'] ? $institutionDay : ManageAutomaticInvesting::REMINDER_DAY;
            if ($budget <= 0 || $today->day < $day) {
                continue;
            }
            $received = $this->store->received($investor['party_id'], $today->startOfMonth()->utc()->format('Y-m-d H:i:s'));
            $due = $this->dueThisMonth($investor['user_id'], $today);
            if ($received + $due >= $budget) {
                continue;
            }
            $this->notices->record($investor['party_id'], PartyNoticeKind::BudgetReminder, ['budget' => (string) $budget, 'received' => (string) $received,
                'due' => (string) $due, 'gap' => (string) ($budget - $received - $due), 'currency' => 'RWF', 'month' => $today->format('Y-m'),
                'month_name' => $today->format('F Y')], 'budget-reminder:'.$investor['party_id'].':'.$today->format('Y-m'));
            $reminded++;
        }

        return $reminded;
    }

    /** Payouts the investor's notes still have due from today to the end of the month. */
    private function dueThisMonth(int $userId, CarbonImmutable $today): int
    {
        $from = $today->toDateString();
        $to = $today->endOfMonth()->toDateString();
        $due = 0;
        foreach ($this->holdings->forInvestor($userId) as $holding) {
            foreach ($holding['schedule'] as $instalment) {
                if ($instalment['due_on'] >= $from && $instalment['due_on'] <= $to) {
                    $due += (int) $instalment['principal']['amount'] + (int) $instalment['return']['amount'];
                }
            }
        }

        return $due;
    }
}
