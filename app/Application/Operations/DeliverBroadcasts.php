<?php

declare(strict_types=1);

namespace App\Application\Operations;

use App\Application\Operations\Contracts\Broadcasts;

/** Delivers waiting broadcast notices in batches, oldest broadcast first (#823). */
final readonly class DeliverBroadcasts
{
    public function __construct(private Broadcasts $broadcasts) {}

    public function handle(int $limit): int
    {
        return $this->broadcasts->deliver($limit);
    }
}
