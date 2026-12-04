<?php

declare(strict_types=1);

namespace App\Application\Operations\Contracts;

use Closure;

/**
 * Working the exceptions queue (#813; BRS ADM-R04, LED-R05). Staff holding `exceptions.view` assign
 * an exception to an owner who also holds it, escalate it with a reason and resolve it with a
 * written resolution; resolving closes it for good. Every step is journaled under the staff
 * member, idempotent by its request id, and recorded with their name.
 *
 * @phpstan-type Kind 'variance'|'halt'|'audit'|'complaint'|'cart_release'|'disbursement'|'screening'
 * @phpstan-type Step array{actor: string, at: string, reason: string|null}
 * @phpstan-type State array{owner: array{id: int, name: string, at: string}|null, escalation: Step|null, resolution: Step|null}
 * @phpstan-type Owner array{id: int, name: string}
 */
interface ExceptionActions
{
    /**
     * Records one step on an exception that `$open` says is still open.
     *
     * @param  Kind  $kind
     * @param  'assign'|'escalate'|'resolve'  $action
     * @param  Closure(): bool  $open
     * @return array<string, mixed>
     */
    public function record(int $staffId, string $requestId, string $kind, string $subjectId, string $action, ?int $ownerId, ?string $note, Closure $open): array;

    /**
     * Each exception's handling so far, keyed `kind:subject`.
     *
     * @return array<string, State>
     */
    public function states(): array;

    /**
     * Who may own an exception: every enabled staff member holding `exceptions.view`, by name.
     *
     * @return list<Owner>
     */
    public function owners(): array;
}
