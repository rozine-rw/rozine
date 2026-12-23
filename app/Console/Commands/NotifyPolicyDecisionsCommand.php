<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Application\Operations\NotifyPolicyDecisions;
use Illuminate\Console\Command;

class NotifyPolicyDecisionsCommand extends Command
{
    /** @var string */
    protected $signature = 'policies:notify-decisions';

    /** @var string */
    protected $description = 'E-mail each founder once about each waiting policy change they have not decided';

    public function handle(NotifyPolicyDecisions $decisions): int
    {
        $this->info('Told founders about '.$decisions->handle().' waiting policy changes.');

        return self::SUCCESS;
    }
}
