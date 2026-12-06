<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Application\Business\ManageBusinessCampaigns;
use Illuminate\Console\Command;

class CancelMissedFinalRaisesCommand extends Command
{
    /** @var string */
    protected $signature = 'raises:cancel-missed-final';

    /** @var string */
    protected $description = 'Cancel open repeat raises, refunding every investor, once the current note\'s final instalment is missed (BRS v4.1 REP-R03, REP-R06)';

    public function handle(ManageBusinessCampaigns $campaigns): int
    {
        $this->info('Cancelled '.$campaigns->cancelMissedFinal().' repeat raises after a missed final instalment.');

        return self::SUCCESS;
    }
}
