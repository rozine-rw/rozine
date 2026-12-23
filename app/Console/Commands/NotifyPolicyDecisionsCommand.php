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
    protected $description = 'E-mail founders about waiting policy changes, and proposers and founders about each decision, retrying any that failed';

    public function handle(NotifyPolicyDecisions $decisions): int
    {
        $this->info('Sent '.$decisions->handle().' policy change e-mails.');

        return self::SUCCESS;
    }
}
