<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Application\Identity\NotifyComplaintBreaches;
use Illuminate\Console\Command;

class NotifyComplaintBreachesCommand extends Command
{
    /** @var string */
    protected $signature = 'complaints:notify-breaches';

    /** @var string */
    protected $description = 'E-mail complaint handlers once about each complaint past its 4-hour or 48-hour clock';

    public function handle(NotifyComplaintBreaches $breaches): int
    {
        $this->info('Told staff about '.$breaches->handle().' complaint breaches.');

        return self::SUCCESS;
    }
}
