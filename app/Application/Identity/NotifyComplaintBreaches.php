<?php

declare(strict_types=1);

namespace App\Application\Identity;

use App\Application\Identity\Contracts\ComplaintAlerts;
use App\Application\Identity\Contracts\Complaints;
use Carbon\CarbonImmutable;

/**
 * Tells staff who handle complaints, once, about each clock a complaint passes (BRS v4.1 CMP-R03):
 * not acknowledged within 4 hours, or not resolved within 48. Run every few minutes by the scheduler.
 */
final readonly class NotifyComplaintBreaches
{
    public function __construct(private Complaints $complaints, private ComplaintAlerts $alerts) {}

    /** How many breaches staff were told about. */
    public function handle(): int
    {
        $breaches = $this->complaints->recordBreaches(CarbonImmutable::now('UTC'));
        foreach ($breaches as $breach) {
            $this->alerts->breached($breach);
        }

        return count($breaches);
    }
}
