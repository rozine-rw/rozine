<?php

declare(strict_types=1);

namespace App\Application\Business;

use App\Application\Business\Contracts\ApplicationClosures;

final class CloseUnreleasableApplications
{
    public function __construct(private ApplicationClosures $closures) {}

    public function handle(int $limit): int
    {
        return $this->closures->closeUnreleasable($limit);
    }
}
