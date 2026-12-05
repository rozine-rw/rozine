<?php

declare(strict_types=1);

namespace App\Application\Operations\Contracts;

use DateTimeInterface;

/** The internal arrears alert (BRS v4.1 ADM-R08): one e-mail a Kigali day to every console user. */
interface Par30Alerts
{
    /** Marks the Kigali day as alerted; false when that day's alert already went out. */
    public function claim(string $kigaliDate, string $percent, DateTimeInterface $at): bool;

    /** E-mails every enabled console user, Superadmins included. */
    public function send(string $percent, string $thresholdPercent, string $sandboxTargetPercent): void;
}
