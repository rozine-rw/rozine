<?php

declare(strict_types=1);

namespace App\Application\Operations\Contracts;

/**
 * Tells a founder that a policy change waits for their decision, and the proposer and every other
 * founder when someone approves or refuses one.
 *
 * @phpstan-import-type Waiting from PolicyChangeStore
 *
 * @phpstan-type Decided array{user_id: int, key: string, from_value: int, to_value: int, decided_by: string, decision: 'approve'|'reject', outcome: string, reason: string}
 */
interface PolicyChangeAlerts
{
    /** @param  Waiting  $notice */
    public function waiting(array $notice): void;

    /** @param  Decided  $notice */
    public function decided(array $notice): void;
}
