<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Application\Auditor\PublishedAuditEngagementTerms;
use App\Application\Auditor\RecordAuditEngagementTerms;
use App\Domain\Identity\IdentityViolation;
use App\Domain\Operations\CommandRejection;
use App\Models\AuditEngagementRelease;
use Illuminate\Console\Command;
use Ramsey\Uuid\Uuid;

/**
 * Publishes Rozine's own engagement terms from `resources/legal/auditor` as the current release,
 * through the same compliance authority as `auditor:engagement-terms`. Running it again once that
 * version is published changes nothing, so it is safe to repeat after a lost answer.
 */
class PublishAuditEngagementTermsCommand extends Command
{
    protected $signature = 'auditor:publish-engagement-terms {actor : Current compliance staff account ID} {--approval-reference=BRS-v4.1 : Approval the wording rests on} {--reason=Publish the Audit Partner engagement terms drafted from BRS v4.1 : Why this release is published}';

    protected $description = "Publish Rozine's Audit Partner Master Services Agreement and Agreed Procedures as the current engagement terms";

    public function handle(RecordAuditEngagementTerms $action, PublishedAuditEngagementTerms $terms): int
    {
        $version = PublishedAuditEngagementTerms::VERSION;
        if (AuditEngagementRelease::query()->where('version', $version)->exists()) {
            $this->components->info('AUDIT_ENGAGEMENT_TERMS_ALREADY_PUBLISHED: '.$version);

            return self::SUCCESS;
        }
        $revision = (int) (AuditEngagementRelease::query()->max('revision') ?? 0);
        $requestId = Uuid::uuid5(Uuid::NAMESPACE_URL, 'rozine:audit-engagement-terms:'.$version.':'.$revision)->toString();

        try {
            $result = $action->handle((int) $this->argument('actor'), $revision, 'active', $version, $terms->documents(), false,
                (string) $this->option('approval-reference'), (string) $this->option('reason'), $requestId);
        } catch (IdentityViolation|CommandRejection $exception) {
            $this->components->error($exception->reason);

            return self::FAILURE;
        }

        if ($result['status'] !== 'completed') {
            $this->components->error($result['code'].' (revision: '.($result['revision'] ?? 'unavailable').')');

            return self::FAILURE;
        }

        /** @var array{release_id: string, sha256: string} $data */
        $data = $result['data'];
        $this->components->info((string) $result['code']);
        $this->line('version='.$version.' release='.$data['release_id'].' revision='.$result['revision'].' sha256='.$data['sha256']);

        return self::SUCCESS;
    }
}
