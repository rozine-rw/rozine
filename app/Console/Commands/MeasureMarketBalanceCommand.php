<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Application\Operations\MeasureMarketBalance;
use Illuminate\Console\Command;

/** Calculates the day's market balance (BRS v4.1 ADM-R10), run every day at 06:00 Kigali. */
class MeasureMarketBalanceCommand extends Command
{
    /** @var string */
    protected $signature = 'market:balance';

    /** @var string */
    protected $description = 'Calculate the market balance and e-mail every console user when a figure turns red';

    public function handle(MeasureMarketBalance $measure): int
    {
        $figures = $measure->handle();
        $this->info('Market balance: '.(string) (data_get($figures, 'balance.balance') ?? 'no approved raises due').' ('.(string) data_get($figures, 'balance.status').').');

        return self::SUCCESS;
    }
}
