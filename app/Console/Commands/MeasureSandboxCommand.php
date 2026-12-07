<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Application\Operations\MeasureSandbox;
use Illuminate\Console\Command;

/**
 * Works out the CMA sandbox measures (BRS v4.1 ADM-R12) and keeps them as this Kigali week's values.
 */
class MeasureSandboxCommand extends Command
{
    /** @var string */
    protected $signature = 'sandbox:measures';

    /** @var string */
    protected $description = 'Work out the CMA sandbox measures for this week';

    public function handle(MeasureSandbox $measures): int
    {
        $values = $measures->handle();
        $this->info(sprintf('Measured %d of %d sandbox measures.', count(array_filter($values, fn (?float $value): bool => $value !== null)), count($values)));

        return self::SUCCESS;
    }
}
