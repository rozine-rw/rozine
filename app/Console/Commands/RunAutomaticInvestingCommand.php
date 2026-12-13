<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Application\Operations\Contracts\PlatformFeatures;
use App\Application\Primary\RunAutomaticInvesting;
use App\Domain\Operations\PlatformFeature;
use Illuminate\Console\Command;

class RunAutomaticInvestingCommand extends Command
{
    /** @var string */
    protected $signature = 'primary:auto-invest';

    /** @var string */
    protected $description = 'Place waiting main-wallet money into open raises for investors with automatic investing on (BRS v4.1 INV-R04)';

    public function handle(RunAutomaticInvesting $engine, PlatformFeatures $features): int
    {
        if (app()->environment('production') && config('app.automatic_investing_in_production') !== true) {
            $this->info('Automatic investing is off in production.');

            return self::SUCCESS;
        }
        if (! $features->enabled(PlatformFeature::AutomaticInvesting)) {
            $this->info('Automatic investing is switched off on App Control.');

            return self::SUCCESS;
        }
        $result = $engine->handle();
        $this->info("Placed {$result['units']} units in {$result['commitments']} commitments across {$result['raises']} raises; {$result['failures']} failed; {$result['standby']} units on standby.");

        return self::SUCCESS;
    }
}
