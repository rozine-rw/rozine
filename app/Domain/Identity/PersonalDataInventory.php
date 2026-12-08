<?php

declare(strict_types=1);

namespace App\Domain\Identity;

use DateTimeImmutable;

/**
 * The personal-data inventory (BRS v4.2 OD-33, CMP-R02; Law N° 058/2021): every kind of personal
 * data Rozine holds about a person, where it is kept, why, and how long. It drives both answers to
 * a person's request: the copy lists every category, and a deletion erases each category marked
 * `erase` while keeping each category the law makes Rozine keep, until its retention ends.
 *
 * Retention (proposed default, OD-33): records that anti-money-laundering, tax and capital-market
 * rules require (identity checks, money, investments, roles, consents, complaints and the audit
 * trail) are kept for {@see self::RETENTION_YEARS} years after the account closes, the longest
 * period those rules set. Compliance confirms the schedule with counsel before go-live.
 *
 * @phpstan-type Category array{key: string, where: list<string>, on_erase: 'erase'|'keep', retention: 'until_erased'|'after_closure'}
 */
final class PersonalDataInventory
{
    /** Years a kept record stays after the account closes. */
    public const RETENTION_YEARS = 10;

    /** Days Rozine has to answer a request (Law N° 058/2021). */
    public const ANSWER_DAYS = 30;

    /** Days the person can download their copy once it is ready. */
    public const COPY_DAYS = 7;

    /** @var list<Category> */
    private const CATEGORIES = [
        ['key' => 'account', 'where' => ['users'], 'on_erase' => 'erase', 'retention' => 'until_erased'],
        ['key' => 'security', 'where' => ['sessions', 'account_devices', 'passkeys', 'personal_access_tokens', 'password_reset_tokens'],
            'on_erase' => 'erase', 'retention' => 'until_erased'],
        ['key' => 'preferences', 'where' => ['role_bookmarks', 'nearby_alert_consents'], 'on_erase' => 'erase', 'retention' => 'until_erased'],
        ['key' => 'waitlist', 'where' => ['pulse_signups'], 'on_erase' => 'erase', 'retention' => 'until_erased'],
        ['key' => 'identity', 'where' => ['investor_verifications', 'investor_verification_documents', 'verified_person_identities',
            'released_person_identities', 'screening_cases'], 'on_erase' => 'keep', 'retention' => 'after_closure'],
        ['key' => 'money', 'where' => ['investor_wallets', 'investor_funding_methods', 'wallet_deposit_intents', 'ledger_entries'],
            'on_erase' => 'keep', 'retention' => 'after_closure'],
        ['key' => 'investments', 'where' => ['primary_reservations', 'primary_holdings', 'automatic_investing_settings', 'automatic_commitments'],
            'on_erase' => 'keep', 'retention' => 'after_closure'],
        ['key' => 'roles', 'where' => ['role_memberships', 'role_applications', 'auditor_profiles', 'institutional_investors'],
            'on_erase' => 'keep', 'retention' => 'after_closure'],
        ['key' => 'consents', 'where' => ['legal_consents', 'investor_risk_acknowledgements', 'nearby_alerts'], 'on_erase' => 'keep',
            'retention' => 'after_closure'],
        ['key' => 'messages', 'where' => ['complaints', 'complaint_messages', 'party_notices'], 'on_erase' => 'keep', 'retention' => 'after_closure'],
        ['key' => 'activity', 'where' => ['identity_audit_events', 'map_usage'], 'on_erase' => 'keep', 'retention' => 'after_closure'],
    ];

    /** @return list<Category> */
    public static function categories(): array
    {
        return self::CATEGORIES;
    }

    /** @return list<string> */
    public static function erased(): array
    {
        return array_values(array_column(array_filter(self::CATEGORIES, fn (array $category): bool => $category['on_erase'] === 'erase'), 'key'));
    }

    /** @return list<string> */
    public static function kept(): array
    {
        return array_values(array_column(array_filter(self::CATEGORIES, fn (array $category): bool => $category['on_erase'] === 'keep'), 'key'));
    }

    /** The day a kept record may be erased, for an account closed at this instant. */
    public static function keptUntil(DateTimeImmutable $closedAt): DateTimeImmutable
    {
        return $closedAt->modify('+'.self::RETENTION_YEARS.' years');
    }

    /** When a request received at this instant must be answered by. */
    public static function dueAt(DateTimeImmutable $receivedAt): DateTimeImmutable
    {
        return $receivedAt->modify('+'.self::ANSWER_DAYS.' days');
    }

    /** `PDR-` and the last eight characters of the request's identifier, upper-cased. */
    public static function reference(string $id): string
    {
        return 'PDR-'.strtoupper(substr($id, -8));
    }
}
