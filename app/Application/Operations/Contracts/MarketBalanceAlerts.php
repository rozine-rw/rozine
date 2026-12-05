<?php

declare(strict_types=1);

namespace App\Application\Operations\Contracts;

/** E-mails every console user when a market balance figure turns red (BRS v4.1 ADM-R10, NTF-R01). */
interface MarketBalanceAlerts
{
    /**
     * @param  list<string>  $turnedRed  the figures that turned red today
     * @param  array<string, mixed>  $figures  the day's figures
     */
    public function send(array $turnedRed, array $figures): void;
}
