<?php

declare(strict_types=1);

namespace App\Domain\Auditor;

use App\Domain\Operations\CommandRejection;
use DateTimeImmutable;
use DateTimeZone;

/**
 * @phpstan-type Facts array{financial_interest: bool, current_role_tie: bool, role_tie_ended_at: string|null, family_or_business_conflict: bool, unresolved_conflict: bool}
 * @phpstan-type State array{facts: Facts, mandate_version: int, checked_at: string, evidence_reference: string}
 * @phpstan-type Answers array{financial_interest: bool, role_tie: bool, family_or_business: bool, other: bool}
 *
 * An Audit Partner declares their own independence from a Business before their first job there
 * (Erastus, 4 Dec 2026, BRS v4.1 AUD-R01): four questions, any of which answered yes is a conflict.
 * On each later job they confirm nothing has changed, and they may change their answers at any time.
 * A declaration made under an earlier mandate (a director or owner changed since) must be made again.
 */
final class AuditorIndependence
{
    /**
     * @param  State|null  $previous
     * @param  array<string, mixed>  $input
     * @return State
     */
    private function review(?array $previous, array $input, int $mandateVersion, bool $currentBusinessTie, string $checkedAt, string $reference, string $reason, DateTimeImmutable $now): array
    {
        $keys = ['financial_interest', 'current_role_tie', 'role_tie_ended_at', 'family_or_business_conflict', 'unresolved_conflict'];
        if (count($input) !== count($keys) || array_diff(array_keys($input), $keys) !== []) {
            throw new CommandRejection('AUDITOR_INDEPENDENCE_FACTS_INVALID', 422);
        }
        $checked = $this->timestamp($checkedAt);
        if ($mandateVersion < 1 || $checked === null || $checked > $now || ($previous !== null && $checkedAt < $previous['checked_at'])) {
            throw new CommandRejection('AUDITOR_INDEPENDENCE_TIME_INVALID', 422);
        }
        $ended = $input['role_tie_ended_at'];
        if ($ended !== null && (! is_string($ended) || ($date = $this->timestamp($ended)) === null || $date > $now)) {
            throw new CommandRejection('AUDITOR_INDEPENDENCE_FACTS_INVALID', 422);
        }
        foreach ([[$reference, 255], [$reason, 2000]] as [$text, $limit]) {
            if (! mb_check_encoding($text, 'UTF-8') || trim($text) === '' || mb_strlen($text) > $limit || preg_match('/[\p{Cc}\p{Cf}]/u', $text)) {
                throw new CommandRejection('AUDITOR_INDEPENDENCE_EVIDENCE_REQUIRED', 422);
            }
        }
        $currentRole = $this->flag($input, 'current_role_tie');

        return ['facts' => ['financial_interest' => $this->flag($input, 'financial_interest'),
            'current_role_tie' => $currentRole || $currentBusinessTie, 'role_tie_ended_at' => $ended,
            'family_or_business_conflict' => $this->flag($input, 'family_or_business_conflict'),
            'unresolved_conflict' => $this->flag($input, 'unresolved_conflict')],
            'mandate_version' => $mandateVersion, 'checked_at' => $checkedAt, 'evidence_reference' => $reference];
    }

    /** The evidence reference a partner's own declaration carries. */
    public const string DECLARED = 'partner-declaration';

    /** The evidence reference a conflict the partner declared on a job carries. */
    public const string CONFLICT = 'partner-conflict';

    /** The evidence reference a partner's one-tick "nothing has changed" confirmation carries. */
    public const string CONFIRMED = 'partner-confirmed-unchanged';

    /**
     * A partner's own declaration against the Business's current mandate. A role at the Business now or
     * within the last 24 months is one answer; a role the mandate shows is a tie whatever they answer.
     *
     * @param  State|null  $previous
     * @param  array<string, mixed>  $answers
     * @return State
     */
    public function declare(?array $previous, array $answers, int $mandateVersion, bool $currentBusinessTie, string $note, DateTimeImmutable $now): array
    {
        $keys = ['financial_interest', 'role_tie', 'family_or_business', 'other'];
        if (count($answers) !== count($keys) || array_diff(array_keys($answers), $keys) !== []) {
            throw new CommandRejection('AUDITOR_INDEPENDENCE_FACTS_INVALID', 422);
        }
        foreach ($keys as $key) {
            if (! is_bool($answers[$key])) {
                throw new CommandRejection('AUDITOR_INDEPENDENCE_FACTS_INVALID', 422);
            }
        }
        $note = trim((string) preg_replace('/\s+/u', ' ', $note));

        return $this->review($previous, ['financial_interest' => $answers['financial_interest'], 'current_role_tie' => $answers['role_tie'],
            'role_tie_ended_at' => null, 'family_or_business_conflict' => $answers['family_or_business'], 'unresolved_conflict' => $answers['other']],
            $mandateVersion, $currentBusinessTie, $this->stamp($now), self::DECLARED, $note === '' ? 'Declared by the Audit Partner.' : $note, $now);
    }

    /**
     * The partner's "nothing has changed" on a new job: the same answers, checked now. Only a current
     * declaration (under the Business's current mandate) can be confirmed.
     *
     * @param  State  $current
     * @return State
     */
    public function confirm(array $current, int $mandateVersion, DateTimeImmutable $now): array
    {
        if (! $this->isCurrent($current, $mandateVersion)) {
            throw new CommandRejection('AUDITOR_INDEPENDENCE_DECLARATION_REQUIRED', 422);
        }

        return [...$current, 'checked_at' => $this->stamp($now), 'evidence_reference' => self::CONFIRMED];
    }

    /** @param State|null $state */
    public function isCurrent(?array $state, int $mandateVersion): bool
    {
        return $state !== null && $state['mandate_version'] === $mandateVersion && $this->timestamp($state['checked_at']) !== null;
    }

    /**
     * The conflict facts dispatch applies: what the partner last declared, kept even after the mandate
     * changes (a declared conflict doesn't lapse because a director changed). No declaration is clear.
     *
     * @param  State|null  $state
     * @return Facts
     */
    public function declared(?array $state): array
    {
        return $state['facts'] ?? ['financial_interest' => false, 'current_role_tie' => false, 'role_tie_ended_at' => null,
            'family_or_business_conflict' => false, 'unresolved_conflict' => false];
    }

    /**
     * The answer a conflict declared on a job sets, so the partner's record shows it.
     *
     * @param  Facts  $facts
     * @return Facts
     */
    public function withConflict(array $facts, string $kind): array
    {
        return match ($kind) {
            'financial_interest' => [...$facts, 'financial_interest' => true],
            'role_tie' => [...$facts, 'current_role_tie' => true],
            'family_or_business' => [...$facts, 'family_or_business_conflict' => true],
            default => [...$facts, 'unresolved_conflict' => true],
        };
    }

    private function stamp(DateTimeImmutable $now): string
    {
        return $now->setTimezone(new DateTimeZone('UTC'))->format('Y-m-d\TH:i:s\Z');
    }

    /** @param array<string, mixed> $input */
    private function flag(array $input, string $key): bool
    {
        $value = $input[$key];
        if (! is_bool($value)) {
            throw new CommandRejection('AUDITOR_INDEPENDENCE_FACTS_INVALID', 422);
        }

        return $value;
    }

    private function timestamp(string $value): ?DateTimeImmutable
    {
        $date = DateTimeImmutable::createFromFormat('!Y-m-d\TH:i:s\Z', $value, new DateTimeZone('UTC'));

        return $date !== false && $date->format('Y-m-d\TH:i:s\Z') === $value ? $date : null;
    }
}
