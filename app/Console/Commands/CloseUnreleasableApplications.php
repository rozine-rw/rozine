<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Application\Business\CloseUnreleasableApplications as CloseApplications;
use Illuminate\Console\Command;

class CloseUnreleasableApplications extends Command
{
    protected $signature = 'applications:close-unreleasable {--limit=100 : Maximum applications to check (1-1000)}';

    protected $description = 'Close submitted applications whose release the current gates refuse for good, and tell each Business why';

    public function handle(CloseApplications $applications): int
    {
        $limit = filter_var($this->option('limit'), FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 1000]]);
        if ($limit === false) {
            $this->error('The limit must be an integer from 1 to 1000.');

            return self::INVALID;
        }
        $this->info('Closed '.$applications->handle($limit).' applications.');

        return self::SUCCESS;
    }
}
