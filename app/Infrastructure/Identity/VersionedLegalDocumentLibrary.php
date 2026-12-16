<?php

declare(strict_types=1);

namespace App\Infrastructure\Identity;

use App\Application\Identity\Contracts\LegalDocumentLibrary;
use App\Application\Identity\LegalTextLibrary;
use App\Domain\Identity\LegalDocument;
use App\Domain\Identity\LegalText;

/**
 * The Terms, Privacy Notice and Disclaimers people read and agree to (16 Dec 2026): the newest of
 * the file this release ships and the versions published from App Control. Publishing an edit gives
 * new wording and a new digest, so everyone is asked to agree again.
 */
final readonly class VersionedLegalDocumentLibrary implements LegalDocumentLibrary
{
    public function __construct(private LegalTextLibrary $texts) {}

    public function text(LegalDocument $document): string
    {
        return $this->texts->live(LegalText::from($document->value))['body'];
    }

    public function version(LegalDocument $document): string
    {
        return $this->texts->live(LegalText::from($document->value))['version'];
    }
}
