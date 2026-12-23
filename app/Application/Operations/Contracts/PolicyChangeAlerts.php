<?php

declare(strict_types=1);

namespace App\Application\Operations\Contracts;

/**
 * E-mails a founder that a policy change waits for their decision, or the proposer and every other
 * founder that someone approved or refused one.
 *
 * @phpstan-import-type Notice from PolicyChangeStore
 */
interface PolicyChangeAlerts
{
    /**
     * Whether the mail went out; a failed send is reported and tried again on the next run.
     *
     * @param  Notice  $notice
     */
    public function deliver(array $notice): bool;
}
