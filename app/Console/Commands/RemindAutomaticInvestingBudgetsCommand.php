<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Application\Operations\Contracts\PlatformFeatures;
use App\Application\Primary\RemindAutomaticInvestingBudgets;
use App\Domain\Operations\PlatformFeature;
use Illuminate\Console\Command;

class RemindAutomaticInvestingBudgetsCommand extends Command
{
    /** @var string */
    protected $signature = 'primary:remind-budgets';

    /** @var string */
    protected $description = 'Remind investors with automatic investing on to top up to their monthly budget (BRS v4.1 INV-R04)';

    public function handle(RemindAutomaticInvestingBudgets $reminders, PlatformFeatures $features): int
    {
        if (app()->environment('production') && config('app.automatic_investing_in_production') !== true) {
            $this->info('Automatic investing is off in production.');

            return self::SUCCESS;
        }
        if (! $features->enabled(PlatformFeature::AutomaticInvesting)) {
            $this->info('Automatic investing is switched off on App Control.');

            return self::SUCCESS;
        }
        $this->info('Reminded '.$reminders->handle().' investors to top up.');

        return self::SUCCESS;
    }
}
