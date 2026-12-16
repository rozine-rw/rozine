<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Application\Identity\PublishLegalTexts;
use Illuminate\Console\Command;

/**
 * Publishes Rozine's own Terms and Privacy Notice from `resources/legal`, with the risk disclosures a
 * Business signs when it applies for a raise, as the current consent release (QA #1026). It replaces
 * a seeded test release, whose texts are fixtures. Running it again once this release is current
 * changes nothing, so it is safe to repeat after a lost answer. App Control's Legal texts card
 * publishes the same release without a terminal (16 Dec 2026).
 */
class PublishConsentReleaseCommand extends Command
{
    /** The version of the raise risk disclosures, as {@see PublishLegalTexts} publishes them. */
    public const string DISCLOSURES_VERSION = PublishLegalTexts::DISCLOSURES_VERSION;

    /** @var array<string, string> */
    public const array DISCLOSURES = PublishLegalTexts::DISCLOSURES;

    protected $signature = 'consent:publish-release {actor : Current compliance staff account ID} {--approval-reference=BRS-v4.1 : Approval the wording rests on} {--reason=Publish the Terms, Privacy Notice and raise risk disclosures drafted from BRS v4.1 : Why this release is published}';

    protected $description = "Publish Rozine's Terms, Privacy Notice and raise risk disclosures as the current consent release";

    public function handle(PublishLegalTexts $texts): int
    {
        $result = $texts->publish((int) $this->argument('actor'), 'consent', (string) $this->option('approval-reference'), (string) $this->option('reason'));
        if ($result['status'] !== 'completed') {
            $this->components->error($result['detail']);

            return self::FAILURE;
        }
        if ($result['code'] === 'CONSENT_RELEASE_ALREADY_PUBLISHED') {
            $this->components->info($result['code'].': '.$result['detail']);

            return self::SUCCESS;
        }
        $this->components->info($result['code']);
        $this->line($result['detail']);

        return self::SUCCESS;
    }

    /**
     * One legal page as a consent document.
     *
     * @return array{kind: string, version: string, body: string, summary: list<array{heading: string, body: string}>}
     */
    public static function document(string $kind): array
    {
        return PublishLegalTexts::document($kind);
    }
}
