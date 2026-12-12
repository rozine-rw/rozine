<?php

declare(strict_types=1);

namespace App\Application\Identity\Contracts;

/**
 * Requests for Business or Auditor access sent from the launcher (#616). A verified person sends at
 * most one per role, journaled under their Party; staff read them in the console and act with the
 * tools that grant the role, or decline it with a reason (#620). The sent request never changes;
 * whether it is still open is read from the Party's membership of that role and from its decline, so
 * it leaves the open queue as soon as staff create one or decline it.
 *
 * @phpstan-type Details array{organization: string, reference: string|null, phone: string|null, note: string|null}
 * @phpstan-type StaffRow array{id: string, role: 'business'|'auditor', name: string, email: string, organization: string,
 *     reference: string|null, phone: string|null, note: string|null, sent_at: string,
 *     outcome: 'pending'|'active'|'suspended'|'revoked'|'declined'|null, handled_at: string|null, identity_verified: bool,
 *     declined: array{reason: string, by: string}|null}
 */
interface RoleAccessRequests
{
    /**
     * When the person's Party sent each request, by role.
     *
     * @return array<'business'|'auditor', string>
     */
    public function sent(int $userId): array;

    /**
     * @param  'business'|'auditor'  $role
     * @param  Details  $details
     * @return array<string, mixed>
     */
    public function request(int $userId, string $requestId, string $role, array $details): array;

    /**
     * What an open Business request carries into "+ Onboard a business" (#627): the business name, the
     * RDB code and the requester's email. Null when no such request is open.
     *
     * @return array{name: string, rdb_code: string, representative_email: string}|null
     */
    public function onboardingPrefill(string $requestId): ?array;

    /**
     * Declines an open request (#620): one immutable decline with the reason the person is sent, for
     * staff who grant that role. The person is told in the app and by e-mail, and may apply again
     * from the launcher's card with corrected details. The journal's result shape.
     *
     * @return array<string, mixed>
     */
    public function decline(int $actorId, string $accessRequestId, string $reason, string $requestId): array;

    /**
     * The requests for the roles the staff member may act on: open ones (no membership of that role
     * and no decline yet) first, then handled ones, each newest first. A handled request's outcome is
     * the membership's status, or `declined` when staff declined it and the person holds no such role.
     *
     * @param  list<'business'|'auditor'>  $roles
     * @return list<StaffRow>
     */
    public function forStaff(array $roles): array;
}
