<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Application\Operations\RaiseInternalArrearsAlert;
use Illuminate\Console\Command;

/**
 * Raises the BRS v4.1 ADM-R08 internal arrears alert: at PAR30 ≥ 3% every console user is e-mailed,
 * once a Kigali day while it stays there. Which days were alerted is kept in the database.
 */
class AlertInternalArrears extends Command
{
    /** @var string */
    protected $signature = 'arrears:alert-par30';

    /** @var string */
    protected $description = 'E-mail every console user once a day while PAR30 is at or above 3%';

    public function handle(RaiseInternalArrearsAlert $alert): int
    {
        $this->info(match ($alert->handle()) {
            'below' => 'PAR30 is below 3% or not measurable: no alert.',
            'already_sent' => 'PAR30 is at or above 3%: today\'s alert already went out.',
            'sent' => 'PAR30 is at or above 3%: alerted every console user.',
        });

        return self::SUCCESS;
    }
}
