<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Application\Identity\Contracts\ScreeningCases;
use Illuminate\Console\Command;

class ScreenParties extends Command
{
    protected $signature = 'screening:run';

    protected $description = 'Screen users, directors and beneficial owners against the sanctions and PEP lists, and open a case for each possible match';

    public function handle(ScreeningCases $screening): int
    {
        $this->info('Opened '.$screening->sweep().' screening cases.');

        return self::SUCCESS;
    }
}
