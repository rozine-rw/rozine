<?php

declare(strict_types=1);

namespace App\Infrastructure\Identity;

use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Identity\Contracts\LegalTextVersions;
use App\Application\Operations\Contracts\OperationJournal;
use App\Domain\Identity\LegalText;
use App\Domain\Operations\OperationResult;
use App\Models\LegalTextVersion;
use DateTimeImmutable;
use DateTimeInterface;
use DateTimeZone;
use Illuminate\Support\Facades\DB;

/**
 * Legal text versions in `legal_text_versions`, saved by a Super-admin (`legal.texts.edit`) and
 * journalled on them as `legal.text.edit`, so a replayed request saves once.
 *
 * @phpstan-import-type SavedVersion from LegalTextVersions
 * @phpstan-import-type VersionEntry from LegalTextVersions
 */
final readonly class EloquentLegalTextVersions implements LegalTextVersions
{
    public function __construct(private AuthorizeStaffPermission $staff, private OperationJournal $journal) {}

    public function latest(): array
    {
        return $this->newest(false);
    }

    public function latestPublished(): array
    {
        return $this->newest(true);
    }

    public function history(LegalText $text, int $limit): array
    {
        $rows = DB::table('legal_text_versions')->leftJoin('users', 'users.id', '=', 'legal_text_versions.saved_by_user_id')
            ->where('legal_text_versions.text', $text->value)->orderByDesc('legal_text_versions.saved_at')->orderByDesc('legal_text_versions.id')
            ->limit($limit)->get(['legal_text_versions.*', 'users.name AS saved_by'])->all();

        return array_values(array_map(function (object $row): array {
            /** @var object{id: string, version: string, body: string, note: string, saved_by: string|null, saved_at: string, published_at: string|null} $row */
            return ['id' => $row->id, 'version' => $row->version, 'body' => $row->body, 'note' => $row->note, 'saved_by' => (string) $row->saved_by,
                'saved_at' => self::iso($row->saved_at), 'published_at' => $row->published_at === null ? null : self::iso($row->published_at)];
        }, $rows));
    }

    public function versions(LegalText $text): array
    {
        /** @var list<string> $versions */
        $versions = LegalTextVersion::query()->where('text', $text->value)->orderBy('saved_at')->pluck('version')->all();

        return $versions;
    }

    public function save(int $staffUserId, string $version, array $bodies, string $note, string $requestId): array
    {
        return DB::transaction(fn (): array => $this->staff->handle($staffUserId, 'legal.texts.edit',
            function () use ($staffUserId, $version, $bodies, $note, $requestId): array {
                $recorded = $this->journal->execute('staff:'.$staffUserId, $staffUserId, 'legal.text.edit', $requestId, 'legal_text', $version,
                    ['version' => $version, 'sha256' => array_map(fn (string $body): string => hash('sha256', $body), $bodies), 'note' => $note],
                    function (): void {},
                    function (string $operationId) use ($staffUserId, $version, $bodies, $note): OperationResult {
                        // One save at a time, so two edits never take the same version name; the table's
                        // unique (text, version) and its note check refuse anything else.
                        DB::select('SELECT pg_advisory_xact_lock(hashtextextended(?, 0))', ['legal-text-version']);
                        $ids = [];
                        foreach ($bodies as $text => $body) {
                            $row = new LegalTextVersion;
                            $row->forceFill(['text' => $text, 'version' => $version, 'body' => $body, 'sha256' => hash('sha256', $body),
                                'note' => trim($note), 'saved_by_user_id' => $staffUserId, 'operation_id' => $operationId, 'saved_at' => now('UTC')])->save();
                            $ids[$text] = $row->id;
                        }

                        return new OperationResult('LEGAL_TEXT_SAVED', ['version' => $version, 'ids' => $ids], 1);
                    });

                return ['status' => (string) $recorded['status'], 'code' => (string) $recorded['code'], 'data' => (array) $recorded['data']];
            }), 3);
    }

    public function publish(int $staffUserId, array $ids): void
    {
        LegalTextVersion::query()->whereIn('id', $ids)->whereNull('published_at')
            ->update(['published_by_user_id' => $staffUserId, 'published_at' => now('UTC')->format('Y-m-d H:i:s.uP')]);
    }

    /** @return array<string, SavedVersion> */
    private function newest(bool $published): array
    {
        $rows = DB::select('SELECT DISTINCT ON (text) id, text, version, body, published_at FROM legal_text_versions'
            .($published ? ' WHERE published_at IS NOT NULL' : '').' ORDER BY text, saved_at DESC, id DESC');
        $newest = [];
        foreach ($rows as $row) {
            /** @var object{id: string, text: string, version: string, body: string, published_at: string|null} $row */
            $newest[$row->text] = ['id' => $row->id, 'text' => $row->text, 'version' => $row->version, 'body' => $row->body,
                'published' => $row->published_at !== null];
        }

        return $newest;
    }

    private static function iso(string $at): string
    {
        return (new DateTimeImmutable($at))->setTimezone(new DateTimeZone('UTC'))->format(DateTimeInterface::ATOM);
    }
}
