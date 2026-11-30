<?php

declare(strict_types=1);

namespace App\Application\Auditor;

use Illuminate\Support\Str;

/**
 * Rozine's own Audit Partner engagement terms, kept in the repository beside the Terms, Privacy
 * Notice and Disclaimers: the Master Services Agreement and the Agreed Procedures, drafted from
 * BRS v4.1 (AUD-R01–R08, FEE-R02, VIS-R01–R05, SEC-R10) with district dispatch (24 Nov 2026).
 * Changed wording is a new release, so it must carry a new version.
 */
final class PublishedAuditEngagementTerms
{
    public const string VERSION = 'auditor-terms-2026-11-30';

    /** @var array<string, array{title: string, file: string}> */
    private const array DOCUMENTS = [
        'master_services' => ['title' => 'Audit Partner Master Services Agreement', 'file' => 'master-services.md'],
        'agreed_procedures' => ['title' => 'Agreed Procedures', 'file' => 'agreed-procedures.md'],
    ];

    /** @return array{master_services: array{title: string, body: string}, agreed_procedures: array{title: string, body: string}} */
    public function documents(): array
    {
        $documents = [];
        foreach (self::DOCUMENTS as $kind => $document) {
            $documents[$kind] = ['title' => $document['title'], 'body' => (string) file_get_contents(resource_path('legal/auditor/'.$document['file']))];
        }

        /** @var array{master_services: array{title: string, body: string}, agreed_procedures: array{title: string, body: string}} $documents */
        return $documents;
    }

    /**
     * A retained document body as reading HTML. The body is Markdown; raw HTML in it is stripped and
     * single line breaks are kept, so earlier plain-text releases read as written.
     */
    public static function html(string $body): string
    {
        return (string) Str::markdown($body, ['html_input' => 'strip', 'allow_unsafe_links' => false, 'renderer' => ['soft_break' => "<br>\n"]]);
    }
}
