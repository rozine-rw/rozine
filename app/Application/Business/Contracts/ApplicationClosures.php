<?php

declare(strict_types=1);

namespace App\Application\Business\Contracts;

interface ApplicationClosures
{
    /**
     * Closes, oldest first, up to `$limit` submitted applications that were never released and whose
     * release the current gates refuse for good (#820), and tells each Business why.
     *
     * @return int how many closed
     */
    public function closeUnreleasable(int $limit): int;
}
