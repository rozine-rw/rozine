<?php

declare(strict_types=1);

namespace App\Application\Operations;

use App\Application\Operations\Contracts\CmaAlerts;
use App\Application\Operations\Contracts\OverdueAudits;
use App\Application\Operations\Contracts\ReconciliationStore;
use Brick\Math\BigInteger;
use Carbon\CarbonImmutable;

/**
 * BRS v4.2 ADM-R07: puts an alert to the CMA in the outbox, once each, for every Flash audit
 * unfinished at its 24-hour clock (a missed CPA deadline, AUD-R07), every open reconciliation break
 * (LED-R05) and every halt of the whole resale market (SEC-R08). A halt of one note is not a market
 * halt and raises none. Arrears are not alerted: they go in the monthly and quarterly reports.
 */
final readonly class RaiseCmaAlerts
{
    private const string ZONE = 'Africa/Kigali';

    public function __construct(private CmaAlerts $alerts, private OverdueAudits $audits, private ReconciliationStore $reconciliation) {}

    /** @return int how many alerts were raised now */
    public function handle(CarbonImmutable $now): int
    {
        $raised = 0;
        $time = fn (string $at): string => CarbonImmutable::parse($at)->setTimezone(self::ZONE)->format('j M Y H:i').' Kigali';
        foreach ($this->audits->flashOverdue($now) as $audit) {
            $raised += (int) $this->alerts->raise('cpa_deadline_missed', $audit['id'], 'Flash audit of '.$audit['business'].' not sealed by its 24-hour deadline ('
                .$time($audit['due_at']).'); '.($audit['partner'] === null ? 'no Audit Partner has accepted it.' : 'it is with '.$audit['partner'].'.'), $now);
        }
        foreach ($this->reconciliation->breaks($now) as $break) {
            $raised += (int) $this->alerts->raise('reconciliation_break', $break['id'], 'Reconciliation break '.$break['reference'].' on '
                .($break['account_id'] === 'deposits' ? 'deposit collections' : 'withdrawal payouts').': RWF '.self::francs($break['amount'])
                .' unexplained since '.$time($break['opened_at']).'.', $now);
        }
        foreach ($this->alerts->marketHalts() as $halt) {
            $raised += (int) $this->alerts->raise('market_halted', $halt['id'], 'Resale market halted at '.$time($halt['halted_at']).'. Reason: '.$halt['reason'], $now);
        }

        return $raised;
    }

    /** Whole francs with thousands separators, exact at any size. */
    private static function francs(string $amount): string
    {
        return strrev(implode(',', str_split(strrev((string) BigInteger::of($amount)->abs()), 3)));
    }
}
