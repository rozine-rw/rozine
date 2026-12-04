<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Application\Auditor\Contracts\AuditDispatchAlerts;
use App\Application\Operations\Contracts\OverdueAudits;
use Illuminate\Console\Command;

/**
 * Raises the BRS v4.1 AUD-R07 alert: e-mails the staff who manage audit assignments once for each
 * Flash audit still unfinished at its 24-hour clock. The audit also stays listed in Admin Exceptions.
 * Which audits were alerted is kept in the database, not the cache, because deploys clear the cache.
 */
class AlertOverdueFlashAudits extends Command
{
    /** @var string */
    protected $signature = 'audits:alert-overdue-flash';

    /** @var string */
    protected $description = 'E-mail Audit Operations once for each Flash audit unfinished after 24 hours';

    public function handle(OverdueAudits $audits, AuditDispatchAlerts $alerts): int
    {
        $sent = 0;
        $now = now();
        foreach ($audits->flashOverdue($now) as $audit) {
            if (! $audits->claimFlashOverdueAlert($audit['id'], $now)) {
                continue;
            }
            $alerts->flashOverdue($audit['id'], $audit['business_id'], $audit['business'], $audit['partner'], $audit['due_at']);
            $sent++;
        }
        $this->info('Alerted '.$sent.' overdue Flash audits.');

        return self::SUCCESS;
    }
}
