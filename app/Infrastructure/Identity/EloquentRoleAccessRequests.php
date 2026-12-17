<?php

declare(strict_types=1);

namespace App\Infrastructure\Identity;

use App\Application\Identity\AuthorizeStaffPermission;
use App\Application\Identity\BrowseRoleAccessRequests;
use App\Application\Identity\Contracts\IdentityRepository;
use App\Application\Identity\Contracts\PartyNotices;
use App\Application\Identity\Contracts\RoleAccessRequests;
use App\Application\Operations\Contracts\OperationJournal;
use App\Domain\Identity\IdentityViolation;
use App\Domain\Identity\PartyNoticeKind;
use App\Domain\Identity\RoleAccess;
use App\Domain\Operations\CommandRejection;
use App\Domain\Operations\OperationResult;
use App\Models\RoleAccessRequest;
use App\Models\RoleAccessRequestDecline;
use App\Models\RoleMembership;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Query\Builder;
use Illuminate\Database\Query\JoinClause;
use Illuminate\Support\Facades\DB;

/**
 * The role access request adapter (#616). A request is journaled under the person's own Party and
 * written once; the Party's row is locked while it is checked, so two tabs never send the same role
 * twice. The permitted input keeps only a digest of the details, which are personal data. Staff who
 * grant the role may decline an open request (#620): the decline is a row of its own, journaled under
 * the staff member, and the person is told why in the app and by e-mail.
 *
 * @phpstan-import-type StaffRow from RoleAccessRequests
 */
final class EloquentRoleAccessRequests implements RoleAccessRequests
{
    /** The longest decline reason, in characters. */
    public const REASON_MAX_LENGTH = 1000;

    public function __construct(private IdentityRepository $identities, private RoleAccess $roles, private OperationJournal $journal,
        private AuthorizeStaffPermission $staff, private PartyNotices $notices) {}

    public function sent(int $userId): array
    {
        $partyId = User::query()->whereKey($userId)->value('party_id');
        if (! is_string($partyId)) {
            return [];
        }
        $sent = [];
        foreach (RoleAccessRequest::query()->where('party_id', $partyId)->get() as $row) {
            /** @var 'business'|'auditor' $role */
            $role = $row->role;
            $sent[$role] = $row->created_at->toIso8601String();
        }

        return $sent;
    }

    public function request(int $userId, string $requestId, string $role, array $details): array
    {
        try {
            $partyId = $this->requestableParty($userId, $role);

            return $this->journal->execute('party:'.$partyId, $userId, 'identity.access.request', $requestId, 'party', $partyId,
                ['role' => $role, 'details_sha256' => hash('sha256', (string) json_encode($details))],
                function () use ($userId, $role): void {
                    $this->requestableParty($userId, $role);
                },
                function (string $operationId) use ($partyId, $role, $details): OperationResult {
                    DB::table('parties')->where('id', $partyId)->lockForUpdate()->value('id');
                    if (RoleAccessRequest::query()->where('party_id', $partyId)->where('role', $role)->exists()) {
                        throw new CommandRejection('ACCESS_REQUEST_ALREADY_SENT');
                    }
                    $row = new RoleAccessRequest;
                    $row->forceFill(['party_id' => $partyId, 'role' => $role, ...$details,
                        'operation_id' => $operationId, 'created_at' => now('UTC')])->save();

                    return new OperationResult('ACCESS_REQUEST_SENT', ['role' => $role, 'sent_at' => $row->created_at->toIso8601String()], 1);
                });
        } catch (CommandRejection $rejection) {
            // Refused outside the journal's own record (no Party to journal under, or a request id
            // reused with other details), in the journal's shape.
            return ['status' => 'rejected', 'code' => $rejection->reason, 'http_status' => $rejection->status];
        }
    }

    public function decline(int $actorId, string $accessRequestId, string $reason, string $requestId): array
    {
        $reason = trim($reason);
        if ($reason === '' || mb_strlen($reason) > self::REASON_MAX_LENGTH) {
            return ['status' => 'rejected', 'code' => 'DECLINE_REASON_REQUIRED', 'http_status' => 422];
        }
        $role = RoleAccessRequest::query()->whereKey($accessRequestId)->value('role');
        if (! is_string($role)) {
            return ['status' => 'rejected', 'code' => 'ACCESS_REQUEST_NOT_FOUND', 'http_status' => 404];
        }
        try {
            return DB::transaction(fn (): array => $this->staff->handle($actorId, BrowseRoleAccessRequests::PERMISSIONS[$role],
                fn (): array => $this->journal->execute('staff:'.$actorId, $actorId, 'identity.access.decline', $requestId, 'role.access_request', $accessRequestId,
                    ['reason' => $reason], static function (): void {},
                    fn (string $operationId): OperationResult => $this->declined($actorId, $accessRequestId, $reason, $operationId))), 3);
        } catch (CommandRejection $rejection) {
            return ['status' => 'rejected', 'code' => $rejection->reason, 'http_status' => $rejection->status];
        } catch (IdentityViolation $violation) {
            return ['status' => 'rejected', 'code' => $violation->reason, 'http_status' => $violation->status];
        }
    }

    public function forStaff(array $roles): array
    {
        /** @var list<StaffRow> $rows */
        $rows = array_values(RoleAccessRequest::query()->whereIn('role_access_requests.role', $roles)
            ->join('users', 'users.party_id', '=', 'role_access_requests.party_id')
            // A closed account holds no role (#746): its old requests leave the staff list. A Party with
            // several open accounts shows each request once, under its first open account.
            ->whereRaw('users.id = (SELECT min(u.id) FROM users u WHERE u.party_id = role_access_requests.party_id AND u.closed_at IS NULL)')
            ->join('parties', 'parties.id', '=', 'role_access_requests.party_id')
            ->leftJoin('role_memberships', function (JoinClause $join): void {
                $join->on('role_memberships.party_id', '=', 'role_access_requests.party_id')
                    ->on('role_memberships.role', '=', 'role_access_requests.role');
            })
            ->leftJoin('role_access_request_declines', 'role_access_request_declines.role_access_request_id', '=', 'role_access_requests.id')
            ->leftJoin('users as decliners', 'decliners.id', '=', 'role_access_request_declines.actor_user_id')
            ->orderByRaw('(role_memberships.status is not null or role_access_request_declines.id is not null)')
            ->orderByDesc('role_access_requests.created_at')->orderByDesc('role_access_requests.id')
            ->get(['role_access_requests.*', 'users.name as requester_name', 'users.email as requester_email', 'role_memberships.status as outcome',
                'role_memberships.updated_at as handled_at', 'parties.verified_at as identity_verified_at', 'role_access_request_declines.reason as decline_reason',
                'role_access_request_declines.created_at as declined_at', 'decliners.name as decliner_name'])
            ->map(fn (RoleAccessRequest $row): array => self::staffRow($row))->all());

        return $rows;
    }

    public function onboardingPrefill(string $requestId): ?array
    {
        $row = RoleAccessRequest::query()->whereKey($requestId)->where('role_access_requests.role', 'business')
            ->join('users', 'users.party_id', '=', 'role_access_requests.party_id')
            ->whereNotExists(fn (Builder $query) => $query->from('role_memberships')
                ->whereColumn('role_memberships.party_id', 'role_access_requests.party_id')->where('role_memberships.role', 'business'))
            ->whereNotExists(fn (Builder $query) => $query->from('role_access_request_declines')
                ->whereColumn('role_access_request_declines.role_access_request_id', 'role_access_requests.id'))
            ->first(['role_access_requests.organization', 'role_access_requests.reference', 'users.email as requester_email']);

        return $row === null ? null : ['name' => $row->organization, 'rdb_code' => $row->reference ?? '',
            'representative_email' => (string) $row->getAttribute('requester_email')];
    }

    /**
     * Writes the one decline of a request that is still open, under a lock on the requester's Party so
     * a grant and a decline never both land, and tells the person why. Refused once the person holds
     * that role or the request was declined already.
     */
    private function declined(int $actorId, string $accessRequestId, string $reason, string $operationId): OperationResult
    {
        $request = RoleAccessRequest::query()->findOrFail($accessRequestId);
        DB::table('parties')->where('id', $request->party_id)->lockForUpdate()->value('id');
        if (RoleMembership::query()->where('party_id', $request->party_id)->where('role', $request->role)->exists()
            || RoleAccessRequestDecline::query()->where('role_access_request_id', $request->id)->exists()) {
            throw new CommandRejection('ACCESS_REQUEST_HANDLED', 409);
        }
        $decline = new RoleAccessRequestDecline;
        $decline->forceFill(['role_access_request_id' => $request->id, 'reason' => $reason, 'actor_user_id' => $actorId,
            'operation_id' => $operationId, 'created_at' => now('UTC')])->save();
        // The person reads the reason where they read every onboarding decision, and corrects their details on a new application.
        $this->notices->record($request->party_id, PartyNoticeKind::RoleApplicationRejected, [
            'role' => $request->role, ...($request->role === 'business' && $request->organization !== '' ? ['company' => $request->organization] : []),
            'note' => $reason], 'role-access-request:'.$request->id.':declined');

        return new OperationResult('ACCESS_REQUEST_DECLINED', ['role' => $request->role, 'declined_at' => $decline->created_at->toIso8601String()], 1);
    }

    /** @return array<string, mixed> */
    private static function staffRow(RoleAccessRequest $row): array
    {
        $membership = $row->getAttribute('outcome');
        $reason = $row->getAttribute('decline_reason');
        $declined = $membership === null && $reason !== null;

        return ['id' => $row->id, 'role' => $row->role, 'name' => (string) $row->getAttribute('requester_name'),
            'email' => (string) $row->getAttribute('requester_email'), 'organization' => $row->organization, 'reference' => $row->reference,
            'phone' => $row->phone, 'note' => $row->note, 'sent_at' => $row->created_at->toIso8601String(),
            'outcome' => $declined ? 'declined' : $membership, 'handled_at' => self::instant($row->getAttribute($declined ? 'declined_at' : 'handled_at')),
            'identity_verified' => $row->getAttribute('identity_verified_at') !== null,
            'declined' => $reason === null ? null : ['reason' => (string) $reason, 'by' => (string) $row->getAttribute('decliner_name')]];
    }

    /** A raw timestamp column as an ISO 8601 instant, or null. */
    private static function instant(mixed $value): ?string
    {
        return $value === null ? null : CarbonImmutable::parse((string) $value)->toIso8601String();
    }

    /**
     * The person's own verified Party, when the role is one they may ask for; refused otherwise.
     *
     * @param  'business'|'auditor'  $role
     */
    private function requestableParty(int $userId, string $role): string
    {
        $identity = $this->identities->forUser($userId);
        $party = $identity['party'];
        $access = $this->roles->evaluate($identity['email_verified'], $party['kind'] ?? null, $party['verified'] ?? false, $identity['memberships']);
        if ($party === null || ! in_array($access['code'], ['IDENTITY_READY', 'ROLE_MEMBERSHIP_REQUIRED'], true)
            || ! in_array($role, $this->roles->requestable($identity['memberships']), true)) {
            throw new CommandRejection('ACCESS_REQUEST_UNAVAILABLE', 403);
        }

        return $party['id'];
    }
}
