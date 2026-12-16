<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Application\Identity\PublishLegalTexts;
use Illuminate\Console\Command;

/**
 * Publishes Rozine's own engagement terms from `resources/legal/auditor` as the current release,
 * through the same compliance authority as `auditor:engagement-terms`. Running it again once that
 * version is published changes nothing, so it is safe to repeat after a lost answer. App Control's
 * Legal texts card publishes the same release without a terminal (16 Dec 2026).
 */
class PublishAuditEngagementTermsCommand extends Command
{
    protected $signature = 'auditor:publish-engagement-terms {actor : Current compliance staff account ID} {--approval-reference=BRS-v4.1 : Approval the wording rests on} {--reason=Publish the Audit Partner engagement terms drafted from BRS v4.1 : Why this release is published}';

    protected $description = "Publish Rozine's Audit Partner Master Services Agreement and Agreed Procedures as the current engagement terms";

    public function handle(PublishLegalTexts $texts): int
    {
        $result = $texts->publish((int) $this->argument('actor'), 'auditor_terms', (string) $this->option('approval-reference'), (string) $this->option('reason'));
        if ($result['status'] !== 'completed') {
            $this->components->error($result['detail']);

            return self::FAILURE;
        }
        if ($result['code'] === 'AUDIT_ENGAGEMENT_TERMS_ALREADY_PUBLISHED') {
            $this->components->info($result['code'].': '.$result['detail']);

            return self::SUCCESS;
        }
        $this->components->info($result['code']);
        $this->line($result['detail']);

        return self::SUCCESS;
    }
}
