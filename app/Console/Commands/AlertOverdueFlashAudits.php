<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Application\Auditor\Contracts\AuditDispatchAlerts;
use App\Application\Operations\Contracts\OverdueAudits;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Cache;

/**
 * Raises the BRS v4.1 AUD-R07 alert: e-mails the staff who manage audit assignments once for each
 * Flash audit still unfinished at its 24-hour clock. The audit also stays listed in Admin Exceptions.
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
        foreach ($audits->flashOverdue(now()) as $audit) {
            if (! Cache::add('audits:flash-overdue-alert:'.$audit['id'], true, now()->addDays(30))) {
                continue;
            }
            $alerts->flashOverdue($audit['id'], $audit['business_id'], $audit['business'], $audit['partner'], $audit['due_at']);
            $sent++;
        }
        $this->info('Alerted '.$sent.' overdue Flash audits.');

        return self::SUCCESS;
    }
}
