<?php

declare(strict_types=1);

namespace App\Domain\Identity;

use DateTimeImmutable;

/**
 * A complaint's rules (BRS v2.0 CMP-R03): it is acknowledged within 4 hours and resolved within 48
 * hours of being opened, or the customer is told why and when. Staff acknowledge it as its own step,
 * or by their first message; the staff message marked as the resolution closes it, after which nobody
 * can add to it. An open complaint is escalated to the Compliance Officer and then the board (BRS
 * v4.1), each with a written reason. Its reference is the readable part of its identifier.
 */
final class Complaint
{
    public const int ACKNOWLEDGE_HOURS = 4;

    public const int RESOLVE_HOURS = 48;

    public const int MAX_LENGTH = 2000;

    public const int REASON_MAX_LENGTH = 1000;

    /** Who an escalation goes to, in order (BRS v4.1 CMP-R03). */
    public const array ESCALATION_LEVELS = ['compliance_officer', 'board'];

    /** The text of a message as it is recorded: trimmed, and empty for anything but text. */
    public static function body(mixed $text): string
    {
        return is_string($text) ? trim($text) : '';
    }

    /** Why a message's text is refused, or null when it may be recorded. */
    public static function refusal(string $body): ?string
    {
        if ($body === '') {
            return 'Tell us what happened.';
        }

        return mb_strlen($body) > self::MAX_LENGTH ? 'Keep the message to '.number_format(self::MAX_LENGTH).' characters.' : null;
    }

    /** Why an escalation's reason is refused, or null when it may be recorded. */
    public static function reasonRefusal(string $reason): ?string
    {
        if ($reason === '') {
            return 'Write why it is escalated. It is recorded with your name.';
        }

        return mb_strlen($reason) > self::REASON_MAX_LENGTH ? 'Keep the reason to '.number_format(self::REASON_MAX_LENGTH).' characters.' : null;
    }

    /** `CMP-` and the last eight characters of the complaint's identifier, upper-cased. */
    public static function reference(string $id): string
    {
        return 'CMP-'.strtoupper(substr($id, -8));
    }

    /**
     * The deadlines a complaint opened now is held to, under the hours in force on the Policies page.
     *
     * @return array{acknowledge_by: DateTimeImmutable, resolve_by: DateTimeImmutable}
     */
    public static function clocks(DateTimeImmutable $openedAt, int $acknowledgeHours = self::ACKNOWLEDGE_HOURS, int $resolveHours = self::RESOLVE_HOURS): array
    {
        return ['acknowledge_by' => $openedAt->modify('+'.$acknowledgeHours.' hours'),
            'resolve_by' => $openedAt->modify('+'.$resolveHours.' hours')];
    }

    /**
     * Awaiting an answer until staff write; an acknowledgement alone does not answer it.
     *
     * @return 'awaiting'|'answered'|'resolved'
     */
    public static function status(bool $answered, bool $resolved): string
    {
        return $resolved ? 'resolved' : ($answered ? 'answered' : 'awaiting');
    }
}
