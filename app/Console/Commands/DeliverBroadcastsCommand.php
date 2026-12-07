<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Application\Operations\DeliverBroadcasts;
use Illuminate\Console\Command;

class DeliverBroadcastsCommand extends Command
{
    protected $signature = 'broadcasts:deliver {--limit=500 : Maximum notices to deliver (1-5000)}';

    protected $description = 'Deliver waiting broadcast notices by app and email';

    public function handle(DeliverBroadcasts $broadcasts): int
    {
        $limit = filter_var($this->option('limit'), FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 5000]]);
        if ($limit === false) {
            $this->error('The limit must be an integer from 1 to 5000.');

            return self::INVALID;
        }
        $this->info('Delivered '.$broadcasts->handle($limit).' broadcast notices.');

        return self::SUCCESS;
    }
}
