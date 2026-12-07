<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Application\Primary\RemindAutomaticInvestingBudgets;
use Illuminate\Console\Command;

class RemindAutomaticInvestingBudgetsCommand extends Command
{
    /** @var string */
    protected $signature = 'primary:remind-budgets';

    /** @var string */
    protected $description = 'Remind investors with automatic investing on to top up to their monthly budget (BRS v4.1 INV-R04)';

    public function handle(RemindAutomaticInvestingBudgets $reminders): int
    {
        if (app()->environment('production') && config('app.automatic_investing_in_production') !== true) {
            $this->info('Automatic investing is off in production.');

            return self::SUCCESS;
        }
        $this->info('Reminded '.$reminders->handle().' investors to top up.');

        return self::SUCCESS;
    }
}
