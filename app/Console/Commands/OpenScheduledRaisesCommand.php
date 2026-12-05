<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Application\Primary\OpenScheduledRaises;
use Illuminate\Console\Command;

class OpenScheduledRaisesCommand extends Command
{
    /** @var string */
    protected $signature = 'raises:open-scheduled';

    /** @var string */
    protected $description = 'Open scheduled raises, in approval order, once automatic-investing money is ready for them (BRS v4.1 NOTE-R03)';

    public function handle(OpenScheduledRaises $scheduler): int
    {
        $result = $scheduler->handle();
        $this->info("Opened {$result['opened']} scheduled raises; {$result['waiting']} still waiting; asked {$result['refresh_requested']} for fresh statements.");

        return self::SUCCESS;
    }
}
