<?php

declare(strict_types=1);

namespace App\Application\Identity;

use App\Application\Auditor\PublishedAuditEngagementTerms;
use App\Application\Auditor\RecordAuditEngagementTerms;
use App\Application\Identity\Contracts\ConsentCatalog;
use App\Domain\Identity\IdentityViolation;
use App\Domain\Identity\LegalText;
use App\Domain\Operations\CommandRejection;
use Ramsey\Uuid\Uuid;
use RuntimeException;

/**
 * Publishes the legal texts kept in `resources/legal` (16 Dec 2026): the Terms and Privacy Notice with
 * the raise risk disclosures as the consent release, and the Audit Partner engagement terms. A deploy
 * only ships the files; a compliance staff member publishes them, from App Control or the console
 * commands, so every environment, production included, follows the same step and names who did it.
 * Publishing a version that is already live changes nothing, so a repeat after a lost answer is safe.
 * A Super-admin may also edit each text on App Control: the newest saved or shipped wording is what a
 * set publishes, and publishing the consent set also makes the edited Disclaimers live.
 *
 * @phpstan-import-type VersionEntry from \App\Application\Identity\Contracts\LegalTextVersions
 *
 * @phpstan-type LegalTextDocument array{key: string, title: string, version: string, body: string, html: string, live: bool, history: list<VersionEntry>}
 * @phpstan-type LegalTextRow array{key: 'consent'|'auditor_terms', pending: bool, repository: list<array{kind: string, version: string}>, live: list<array{kind: string, version: string}>, documents: list<LegalTextDocument>}
 * @phpstan-type PublishResult array{status: 'completed'|'rejected', code: string, detail: string}
 */
final readonly class PublishLegalTexts
{
    /** The version of the raise risk disclosures below, drafted from BRS v4.1 and the Terms (section 5). */
    public const string DISCLOSURES_VERSION = 'raise-risk-2026-12-20';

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
        'raise-platform-fee' => 'If your quote shows a platform fee, it is deducted at payout. If the fee is waived, you receive the full amount raised. You repay the full amount raised.',
    ];

    public function __construct(
        private ConsentCatalog $catalog,
        private RecordConsentRelease $consent,
        private PublishedAuditEngagementTerms $terms,
        private RecordAuditEngagementTerms $engagements,
        private LegalTextLibrary $texts,
    ) {}

    /**
     * Each legal text set: the versions in this release of the code, the versions live now, and
     * whether publishing would change anything.
     *
     * @return list<LegalTextRow>
     */
    public function board(): array
    {
        $documents = [self::document('terms'), self::document('privacy')];
        /** @var array{documents: list<array{kind: string, version: string}>, disclosures: list<array{key: string, version: string}>, synthetic: bool}|null $current */
        $current = $this->catalog->withCurrent(fn (?array $release): ?array => $release);
        $repository = [...array_map(fn (array $document): array => ['kind' => $document['kind'], 'version' => $document['version']], $documents),
            ['kind' => 'disclosures', 'version' => self::DISCLOSURES_VERSION]];
        // Live versions in the same order as the repository's, so the two lines read side by side.
        $published = $current === null || $current['synthetic'] ? [] : [...array_column($current['documents'], 'version', 'kind'),
            'disclosures' => (string) ($current['disclosures'][0]['version'] ?? '')];
        $live = array_values(array_map(fn (array $row): array => ['kind' => $row['kind'], 'version' => $published[$row['kind']]],
            array_filter($repository, fn (array $row): bool => isset($published[$row['kind']]))));
        $versions = $this->terms->recordedVersions();
        $auditorVersion = $this->terms->version();

        return [
            ['key' => 'consent', 'pending' => $current === null || ! self::isCurrent($current, $documents) || $this->texts->unpublished('consent'),
                'repository' => $repository, 'live' => $live, 'documents' => $this->documents('consent')],
            ['key' => 'auditor_terms', 'pending' => ! in_array($auditorVersion, $versions, true),
                'repository' => [['kind' => 'engagement_terms', 'version' => $auditorVersion]],
                'live' => $versions === [] ? [] : [['kind' => 'engagement_terms', 'version' => $versions[array_key_last($versions)]]],
                'documents' => $this->documents('auditor_terms')],
        ];
    }

    /**
     * Publishes one set as it stands in this release of the code.
     *
     * @param  'consent'|'auditor_terms'  $key
     * @return PublishResult
     */
    public function publish(int $actorId, string $key, string $approvalReference, string $reason): array
    {
        $result = $key === 'consent' ? $this->publishConsent($actorId, $approvalReference, $reason) : $this->publishAuditorTerms($actorId, $approvalReference, $reason);
        // The saved drafts just sent are live now; a repeat after a lost answer marks them too.
        if ($result['status'] === 'completed' && $this->texts->markPublished($actorId, $key)) {
            return ['status' => 'completed', 'code' => 'LEGAL_TEXTS_PUBLISHED', 'detail' => $result['detail']];
        }

        return $result;
    }

    /**
     * Each text of a set as a Super-admin reads and edits it: its newest wording, whether that wording
     * is live, and its saved versions.
     *
     * @return list<LegalTextDocument>
     */
    private function documents(string $set): array
    {
        return array_map(function (LegalText $text): array {
            $draft = $this->texts->draft($text);

            return ['key' => $text->value, 'title' => $text->title(), 'version' => $draft['version'], 'body' => $draft['body'],
                'html' => PublishedAuditEngagementTerms::html($draft['body']), 'live' => $draft['published'], 'history' => $this->texts->history($text)];
        }, LegalText::inSet($set));
    }

    /**
     * One legal page as a consent document: its version from the page's header line, its whole text,
     * and its opening section as the summary shown beside it.
     *
     * @return array{kind: string, version: string, body: string, summary: list<array{heading: string, body: string}>}
     */
    public static function document(string $kind): array
    {
        $text = LegalText::tryFrom($kind);
        $body = $text === null ? '' : app(LegalTextLibrary::class)->draft($text)['body'];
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

    /** @return PublishResult */
    private function publishConsent(int $actorId, string $approvalReference, string $reason): array
    {
        $documents = [self::document('terms'), self::document('privacy')];
        $disclosures = array_map(fn (string $key, string $text): array => ['key' => $key, 'version' => self::DISCLOSURES_VERSION, 'text' => $text],
            array_keys(self::DISCLOSURES), array_values(self::DISCLOSURES));
        /** @var array{revision: int, documents: list<array{kind: string, version: string}>, disclosures: list<array{key: string, version: string}>, synthetic: bool}|null $current */
        $current = $this->catalog->withCurrent(fn (?array $release): ?array => $release);
        if ($current !== null && self::isCurrent($current, $documents)) {
            return ['status' => 'completed', 'code' => 'CONSENT_RELEASE_ALREADY_PUBLISHED', 'detail' => self::DISCLOSURES_VERSION];
        }
        // A withdrawn release is not current, so its revision comes back with the conflict; publish once more on it.
        $revision = $current['revision'] ?? 0;
        for ($attempt = 0; ; $attempt++) {
            $requestId = Uuid::uuid5(Uuid::NAMESPACE_URL, 'rozine:consent-release:'.self::DISCLOSURES_VERSION.':'.$revision)->toString();
            try {
                $result = $this->consent->handle($actorId, $revision, 'active', $documents, $disclosures, false, $approvalReference, $reason, $requestId);
            } catch (IdentityViolation|CommandRejection $exception) {
                if ($attempt === 0 && $exception instanceof CommandRejection && $exception->reason === 'VERSION_CONFLICT' && $exception->revision !== null) {
                    $revision = $exception->revision;

                    continue;
                }

                return ['status' => 'rejected', 'code' => $exception->reason, 'detail' => $exception->reason];
            }
            if ($attempt === 0 && $result['status'] !== 'completed' && $result['code'] === 'VERSION_CONFLICT' && is_int($result['revision'] ?? null)) {
                $revision = $result['revision'];

                continue;
            }
            break;
        }

        if ($result['status'] !== 'completed') {
            return ['status' => 'rejected', 'code' => (string) $result['code'], 'detail' => $result['code'].' (revision: '.($result['revision'] ?? 'unavailable').')'];
        }

        /** @var array{release: array{id: string}} $data */
        $data = $result['data'];

        return ['status' => 'completed', 'code' => (string) $result['code'], 'detail' => 'release='.$data['release']['id'].' revision='.$result['revision']];
    }

    /** @return PublishResult */
    private function publishAuditorTerms(int $actorId, string $approvalReference, string $reason): array
    {
        $version = $this->terms->version();
        $revision = $this->terms->expectedRevision();
        if ($revision === null) {
            return ['status' => 'completed', 'code' => 'AUDIT_ENGAGEMENT_TERMS_ALREADY_PUBLISHED', 'detail' => $version];
        }
        $requestId = Uuid::uuid5(Uuid::NAMESPACE_URL, 'rozine:audit-engagement-terms:'.$version.':'.$revision)->toString();

        try {
            $result = $this->engagements->handle($actorId, $revision, 'active', $version, $this->terms->documents(), false, $approvalReference, $reason, $requestId);
        } catch (IdentityViolation|CommandRejection $exception) {
            return ['status' => 'rejected', 'code' => $exception->reason, 'detail' => $exception->reason];
        }

        if ($result['status'] !== 'completed') {
            return ['status' => 'rejected', 'code' => (string) $result['code'], 'detail' => $result['code'].' (revision: '.($result['revision'] ?? 'unavailable').')'];
        }

        /** @var array{release_id: string, sha256: string} $data */
        $data = $result['data'];

        return ['status' => 'completed', 'code' => (string) $result['code'],
            'detail' => 'version='.$version.' release='.$data['release_id'].' revision='.$result['revision'].' sha256='.$data['sha256']];
    }

    /**
     * @param  array{documents: list<array{kind: string, version: string}>, disclosures: list<array{key: string, version: string}>, synthetic: bool}  $release
     * @param  list<array{kind: string, version: string, body: string, summary: list<array{heading: string, body: string}>}>  $documents
     */
    private static function isCurrent(array $release, array $documents): bool
    {
        if ($release['synthetic']) {
            return false;
        }
        $versions = array_column($release['documents'], 'version', 'kind');
        foreach ($documents as $document) {
            if (($versions[$document['kind']] ?? null) !== $document['version']) {
                return false;
            }
        }

        $published = array_column($release['disclosures'], 'version', 'key');
        $wanted = array_fill_keys(array_keys(self::DISCLOSURES), self::DISCLOSURES_VERSION);
        ksort($published);
        ksort($wanted);

        return $published === $wanted;
    }
}
