<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Application\Business\PaceBusinessOnboarding;
use Illuminate\Console\Command;

class PaceBusinessOnboardingCommand extends Command
{
    /** @var string */
    protected $signature = 'onboarding:pace';

    /** @var string */
    protected $description = 'Pause or resume Business onboarding by the queue wait and release the waitlist in joining order (BRS v4.1 UW-R07)';

    public function handle(PaceBusinessOnboarding $pace): int
    {
        $result = $pace->handle();
        $this->info(($result['paused'] ? 'Onboarding paused' : 'Onboarding open')."; released {$result['released']}; {$result['waiting']} still waiting.");

        return self::SUCCESS;
    }
}
