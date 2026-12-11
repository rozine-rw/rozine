<?php

declare(strict_types=1);

namespace App\Application\Operations;

use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Operations\Contracts\CmaAlerts;

/**
 * The CMA alert outbox (BRS v4.2 ADM-R07), newest first, read under `primary.view` beside the
 * sandbox measures, which the CMA supervisor seat holds read-only.
 *
 * @phpstan-import-type Alert from CmaAlerts
 */
final readonly class BrowseCmaAlerts
{
    public const int LIMIT = 50;

    public function __construct(private CmaAlerts $alerts, private AuthorizeStaffPermission $staff) {}

    /** @return list<Alert> */
    public function handle(int $actorId): array
    {
        $this->staff->check($actorId, 'primary.view');

        return $this->alerts->latest(self::LIMIT);
    }
}
