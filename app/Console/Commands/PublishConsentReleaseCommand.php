<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Application\Identity\RecordConsentRelease;
use App\Domain\Identity\IdentityViolation;
use App\Domain\Operations\CommandRejection;
use App\Models\ConsentRelease;
use Illuminate\Console\Command;
use Ramsey\Uuid\Uuid;
use RuntimeException;

/**
 * Publishes Rozine's own Terms and Privacy Notice from `resources/legal`, with the risk disclosures a
 * Business signs when it applies for a raise, as the current consent release (QA #1026). It replaces
 * a seeded test release, whose texts are fixtures. Running it again once this release is current
 * changes nothing, so it is safe to repeat after a lost answer.
 */
class PublishConsentReleaseCommand extends Command
{
    /** The version of the raise risk disclosures below, drafted from BRS v4.1 and the Terms (section 5). */
    public const string DISCLOSURES_VERSION = 'raise-risk-2026-12-08';

    /**
     * What a Business accepts before it signs its raise, in BRS v4.1's words.
     *
     * @var array<string, string>
     */
    public const array DISCLOSURES = [
        'raise-fixed-return' => 'The return on this raise is fixed for the whole term. Repaying early does not reduce it.',
        'raise-repay-in-full' => 'Your business must repay every instalment in full on its due date, whatever happens to it. Late charges are added to a late instalment, and a note still unpaid on day 31 is in default and legal recovery starts under Rwandan law.',
        'raise-monthly-checks' => 'While the note is outstanding, a CPA verifies your figures every month and may visit unannounced, and each sealed report is published to your investors.',
        'raise-may-not-fill' => 'If the raise does not reach 100% within 30 days, every investor is refunded, nothing is paid out to you, and you can apply again only after 60 days.',
        'raise-platform-fee' => 'A 2% platform fee is deducted when the raise is paid out to you. You repay the full amount raised.',
    ];

    protected $signature = 'consent:publish-release {actor : Current compliance staff account ID} {--approval-reference=BRS-v4.1 : Approval the wording rests on} {--reason=Publish the Terms, Privacy Notice and raise risk disclosures drafted from BRS v4.1 : Why this release is published}';

    protected $description = "Publish Rozine's Terms, Privacy Notice and raise risk disclosures as the current consent release";

    public function handle(RecordConsentRelease $action): int
    {
        $documents = [self::document('terms'), self::document('privacy')];
        $disclosures = array_map(fn (string $key, string $text): array => ['key' => $key, 'version' => self::DISCLOSURES_VERSION, 'text' => $text],
            array_keys(self::DISCLOSURES), array_values(self::DISCLOSURES));
        $current = ConsentRelease::query()->orderByDesc('revision')->first();
        if ($current !== null && self::isCurrent($current, $documents)) {
            $this->components->info('CONSENT_RELEASE_ALREADY_PUBLISHED: '.self::DISCLOSURES_VERSION);

            return self::SUCCESS;
        }
        $revision = (int) ($current->revision ?? 0);
        $requestId = Uuid::uuid5(Uuid::NAMESPACE_URL, 'rozine:consent-release:'.self::DISCLOSURES_VERSION.':'.$revision)->toString();

        try {
            $result = $action->handle((int) $this->argument('actor'), $revision, 'active', $documents, $disclosures, false,
                (string) $this->option('approval-reference'), (string) $this->option('reason'), $requestId);
        } catch (IdentityViolation|CommandRejection $exception) {
            $this->components->error($exception->reason);

            return self::FAILURE;
        }

        if ($result['status'] !== 'completed') {
            $this->components->error($result['code'].' (revision: '.($result['revision'] ?? 'unavailable').')');

            return self::FAILURE;
        }

        /** @var array{release: array{id: string}} $data */
        $data = $result['data'];
        $this->components->info((string) $result['code']);
        $this->line('release='.$data['release']['id'].' revision='.$result['revision']);

        return self::SUCCESS;
    }

    /**
     * One legal page as a consent document: its version from the page's header line, its whole text,
     * and its opening section as the summary shown beside it.
     *
     * @return array{kind: string, version: string, body: string, summary: list<array{heading: string, body: string}>}
     */
    public static function document(string $kind): array
    {
        $body = (string) file_get_contents(resource_path('legal/'.$kind.'.md'));
        if (preg_match('/^Version `([^`]+)`/m', $body, $version) !== 1) {
            throw new RuntimeException('CONSENT_DOCUMENT_VERSION_MISSING: '.$kind);
        }
        $sections = preg_split('/^## /m', $body) ?: [];
        $intro = trim((string) preg_replace('/^#.*$|^Version .*$/m', '', $sections[0] ?? ''));
        $first = isset($sections[1]) ? explode("\n", $sections[1], 2) : null;
        $summary = $first === null || $kind === 'privacy'
            ? [['heading' => $kind === 'terms' ? 'Terms and Conditions' : 'Privacy Notice', 'body' => $intro]]
            : [['heading' => trim($first[0]), 'body' => trim($first[1] ?? '')]];

        return ['kind' => $kind, 'version' => $version[1], 'body' => $body, 'summary' => $summary];
    }

    /** @param list<array{kind: string, version: string, body: string, summary: list<array{heading: string, body: string}>}> $documents */
    private static function isCurrent(ConsentRelease $release, array $documents): bool
    {
        if ($release->status !== 'active' || $release->synthetic) {
            return false;
        }
        /** @var list<array{kind: string, version: string}> $published */
        $published = $release->documents;
        /** @var list<array{key: string, version: string}> $disclosures */
        $disclosures = $release->disclosures;
        $versions = array_column($published, 'version', 'kind');
        foreach ($documents as $document) {
            if (($versions[$document['kind']] ?? null) !== $document['version']) {
                return false;
            }
        }

        $published = array_column($disclosures, 'version', 'key');
        $wanted = array_fill_keys(array_keys(self::DISCLOSURES), self::DISCLOSURES_VERSION);
        ksort($published);
        ksort($wanted);

        return $published === $wanted;
    }
}
