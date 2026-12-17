<?php

declare(strict_types=1);

namespace App\Application\Identity\Contracts;

use App\Domain\Identity\LegalText;

/**
 * The versions of the legal texts edited in the app (16 Dec 2026). A save needs `legal.texts.edit`
 * (Super-admins) and is journalled on the staff member as `legal.text.edit`, so a replayed request
 * saves once. A version is published once, when its set is published.
 *
 * @phpstan-type SavedVersion array{id: string, text: string, version: string, body: string, published: bool}
 * @phpstan-type VersionEntry array{id: string, version: string, body: string, note: string, saved_by: string, saved_at: string, published_at: string|null}
 * @phpstan-type SaveResult array{status: string, code: string, data: array<string, mixed>}
 */
interface LegalTextVersions
{
    /**
     * The newest saved version of each text that has one, keyed by text.
     *
     * @return array<string, SavedVersion>
     */
    public function latest(): array;

    /**
     * The newest published version of each text that has one, keyed by text.
     *
     * @return array<string, SavedVersion>
     */
    public function latestPublished(): array;

    /**
     * The text's saved versions, newest first.
     *
     * @return list<VersionEntry>
     */
    public function history(LegalText $text, int $limit): array;

    /**
     * Every version name the text has been saved under.
     *
     * @return list<string>
     */
    public function versions(LegalText $text): array;

    /**
     * Saves each wording as a new version of its text under one version name, with the note.
     *
     * @param  array<string, string>  $bodies  wording keyed by text
     * @return SaveResult
     */
    public function save(int $staffUserId, string $version, array $bodies, string $note, string $requestId): array;

    /**
     * Marks these saved versions published by the staff member; one already published stays as it was.
     *
     * @param  list<string>  $ids
     */
    public function publish(int $staffUserId, array $ids): void;
}
