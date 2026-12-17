<?php

declare(strict_types=1);

namespace App\Application\Identity;

use App\Application\Auditor\Contracts\AuditEngagementStore;
use App\Application\Identity\Contracts\LegalTextVersions;
use App\Domain\Identity\IdentityViolation;
use App\Domain\Identity\LegalText;
use App\Domain\Operations\CommandRejection;

/**
 * Each legal text's wording (Erastus, 16 Dec 2026): the file this release of the code ships, and the
 * versions a Super-admin saved on App Control. A version name is the text's prefix and a Kigali date,
 * with `-2`, `-3` for more on one day, so names in order are versions in order and the newer of the
 * file and the saved versions wins. The draft is the newest of them all, the one a set publishes; the
 * live wording is the newest of the file and the published versions, the one people agree to.
 *
 * @phpstan-import-type SaveResult from LegalTextVersions
 * @phpstan-import-type VersionEntry from LegalTextVersions
 *
 * @phpstan-type Wording array{id: string|null, version: string, body: string, published: bool}
 */
final class LegalTextLibrary
{
    /** The most saved versions a text's history lists. */
    public const int HISTORY_LIMIT = 10;

    /** @var array<string, array{version: string, body: string}> */
    private array $shipped = [];

    /** @var array<string, array{id: string, text: string, version: string, body: string, published: bool}>|null */
    private ?array $published = null;

    public function __construct(private LegalTextVersions $versions, private AuditEngagementStore $engagements) {}

    /**
     * The text as this release of the code ships it.
     *
     * @return array{version: string, body: string}
     */
    public function shipped(LegalText $text): array
    {
        return $this->shipped[$text->value] ??= (function () use ($text): array {
            $body = (string) file_get_contents(resource_path('legal/'.$text->file()));

            return ['version' => (string) LegalText::versionOf($body), 'body' => $body];
        })();
    }

    /**
     * The newest wording, saved or shipped: what editing starts from and what publishing the set sends.
     *
     * @return Wording
     */
    public function draft(LegalText $text): array
    {
        return self::newer($this->shipped($text), $this->versions->latest()[$text->value] ?? null);
    }

    /**
     * The wording people read and agree to: the newest of the shipped file and the published versions.
     *
     * @return Wording
     */
    public function live(LegalText $text): array
    {
        $this->published ??= $this->versions->latestPublished();

        return self::newer($this->shipped($text), $this->published[$text->value] ?? null);
    }

    /** Whether any text of the set has a saved version newer than the shipped file that is not published yet. */
    public function unpublished(string $set): bool
    {
        foreach (LegalText::inSet($set) as $text) {
            $draft = $this->draft($text);
            if ($draft['id'] !== null && ! $draft['published']) {
                return true;
            }
        }

        return false;
    }

    /** Marks the set's saved drafts published, once their set is published; says whether there were any. */
    public function markPublished(int $staffUserId, string $set): bool
    {
        $ids = [];
        foreach (LegalText::inSet($set) as $text) {
            $draft = $this->draft($text);
            if ($draft['id'] !== null && ! $draft['published']) {
                $ids[] = $draft['id'];
            }
        }
        $this->versions->publish($staffUserId, $ids);
        $this->published = null;

        return $ids !== [];
    }

    /**
     * The text's saved versions, newest first.
     *
     * @return list<VersionEntry>
     */
    public function history(LegalText $text): array
    {
        return $this->versions->history($text, self::HISTORY_LIMIT);
    }

    /**
     * Saves the edited wording as a new version of the text. Its `Version` line is renamed to the new
     * version, which is the text's prefix and today's Kigali date; an Audit Partner text's partner
     * text is saved again under the same version, since the two are one release.
     *
     * @return SaveResult
     */
    public function edit(int $staffUserId, string $key, string $body, string $note, string $requestId): array
    {
        $text = LegalText::from($key);
        $body = rtrim(str_replace("\r\n", "\n", $body))."\n";
        $draft = $this->draft($text);
        if (LegalText::versionOf($body) === null) {
            return ['status' => 'rejected', 'code' => 'VERSION_LINE_MISSING', 'data' => []];
        }
        if (LegalText::withVersion($body, $draft['version']) === $draft['body']) {
            return ['status' => 'rejected', 'code' => 'NOTHING_CHANGED', 'data' => []];
        }
        $version = $this->nextVersion($text);
        $bodies = [$text->value => LegalText::withVersion($body, $version)];
        $sibling = $text->sibling();
        if ($sibling !== null) {
            $bodies[$sibling->value] = LegalText::withVersion($this->draft($sibling)['body'], $version);
        }
        try {
            return $this->versions->save($staffUserId, $version, $bodies, $note, $requestId);
        } catch (IdentityViolation|CommandRejection $exception) {
            return ['status' => 'rejected', 'code' => $exception->reason, 'data' => []];
        }
    }

    /** The next free version name of the text (and its partner text), newer than every one so far. */
    private function nextVersion(LegalText $text): string
    {
        $texts = array_filter([$text, $text->sibling()]);
        $taken = $text->isAuditorTerms() ? $this->engagements->catalog()['versions'] : [];
        foreach ($texts as $each) {
            $taken = [...$taken, ...$this->versions->versions($each), $this->draft($each)['version']];
        }
        $base = $text->versionPrefix().'-'.now('Africa/Kigali')->format('Y-m-d');
        usort($taken, strnatcmp(...));
        $latest = $taken[array_key_last($taken)];
        if (strnatcmp($base, $latest) > 0) {
            return $base;
        }
        // Today's name is taken (or a later one exists): count on from the newest name.
        preg_match('/^(.*-\d{4}-\d{2}-\d{2})(?:-(\d+))?$/', $latest, $match);

        return ($match[1] ?? $latest).'-'.((int) ($match[2] ?? 1) + 1);
    }

    /**
     * The newer of the shipped file and a saved version, by version name.
     *
     * @param  array{version: string, body: string}  $shipped
     * @param  array{id: string, text: string, version: string, body: string, published: bool}|null  $saved
     * @return Wording
     */
    private static function newer(array $shipped, ?array $saved): array
    {
        return $saved !== null && strnatcmp($saved['version'], $shipped['version']) >= 0
            ? ['id' => $saved['id'], 'version' => $saved['version'], 'body' => $saved['body'], 'published' => $saved['published']]
            : ['id' => null, 'version' => $shipped['version'], 'body' => $shipped['body'], 'published' => true];
    }
}
