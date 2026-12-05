<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Application\Evidence\RequestStatementReviewAutomatically;
use Illuminate\Console\Command;

class RequestStatementReviews extends Command
{
    /** @var string */
    protected $signature = 'audits:request-statement-reviews';

    /** @var string */
    protected $description = 'Ask an Audit Partner to verify the statement figures businesses saved that nobody has been asked to verify yet';

    public function handle(RequestStatementReviewAutomatically $reviews): int
    {
        $this->info('Requested '.$reviews->sweep().' statement reviews.');

        return self::SUCCESS;
    }
}
