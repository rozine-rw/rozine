<?php

declare(strict_types=1);

namespace App\Domain\Identity;

/**
 * Every legal text a superadmin can read and edit on App Control (Erastus, 16 Dec 2026): the Terms,
 * Privacy Notice and Disclaimers every person agrees to, and the Audit Partner Master Services
 * Agreement and Agreed Procedures. Each text opens with a `Version` line under its title; a saved edit
 * is a new version, and publishing it is a separate step. The two Audit Partner texts share one
 * version, so an edit to either gives both the new version.
 */
enum LegalText: string
{
    case Terms = 'terms';
    case Privacy = 'privacy';
    case Disclaimers = 'disclaimers';
    case MasterServices = 'master_services';
    case AgreedProcedures = 'agreed_procedures';

    /** The publishing set the text belongs to on App Control. */
    public function set(): string
    {
        return $this->isAuditorTerms() ? 'auditor_terms' : 'consent';
    }

    public function isAuditorTerms(): bool
    {
        return $this === self::MasterServices || $this === self::AgreedProcedures;
    }

    public function title(): string
    {
        return match ($this) {
            self::Terms => 'Terms and Conditions',
            self::Privacy => 'Privacy Notice',
            self::Disclaimers => 'Disclaimers',
            self::MasterServices => 'Audit Partner Master Services Agreement',
            self::AgreedProcedures => 'Agreed Procedures',
        };
    }

    /** The text as this release of the code ships it, under `resources/legal`. */
    public function file(): string
    {
        return match ($this) {
            self::MasterServices => 'auditor/master-services.md',
            self::AgreedProcedures => 'auditor/agreed-procedures.md',
            default => $this->value.'.md',
        };
    }

    /** What a new version's name starts with, before its Kigali date. */
    public function versionPrefix(): string
    {
        return $this->isAuditorTerms() ? 'auditor-terms' : $this->value;
    }

    /** The other text that shares this one's version, if any. */
    public function sibling(): ?self
    {
        return match ($this) {
            self::MasterServices => self::AgreedProcedures,
            self::AgreedProcedures => self::MasterServices,
            default => null,
        };
    }

    /**
     * The texts of one publishing set, in the order the board lists them.
     *
     * @return list<self>
     */
    public static function inSet(string $set): array
    {
        return array_values(array_filter(self::cases(), fn (self $text): bool => $text->set() === $set));
    }

    /** The version a text's `Version` line names, or null when it has none. */
    public static function versionOf(string $body): ?string
    {
        return preg_match('/^Version `([^`]+)`/m', $body, $match) === 1 ? $match[1] : null;
    }

    /** The text with its `Version` line naming `$version`; the line must already be there. */
    public static function withVersion(string $body, string $version): string
    {
        return (string) preg_replace('/^Version `[^`]+`/m', 'Version `'.$version.'`', $body, 1);
    }
}
