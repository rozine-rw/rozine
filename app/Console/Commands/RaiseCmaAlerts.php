<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Application\Operations\RaiseCmaAlerts as RaiseAlerts;
use Illuminate\Console\Command;

/** Puts the BRS v4.2 ADM-R07 alerts to the CMA in the outbox, once each. */
class RaiseCmaAlerts extends Command
{
    /** @var string */
    protected $signature = 'cma:raise-alerts';

    /** @var string */
    protected $description = 'Put an alert to the CMA in the outbox for each missed CPA deadline, reconciliation break and market halt';

    public function handle(RaiseAlerts $alerts): int
    {
        $this->info('Raised '.$alerts->handle(now()->toImmutable()).' CMA alerts.');

        return self::SUCCESS;
    }
}
