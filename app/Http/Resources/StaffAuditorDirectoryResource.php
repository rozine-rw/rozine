<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * The designed Audit Partner network (`admin/parties`, kind auditor) from live records: the four
 * figures, the chips with their counts, the first sixty matches and one partner's 360 with their
 * licence, engagements and accreditation history. A row's district is the district of the partner's
 * registered address (#824). Fields the platform does not record yet are not invented: no firm or
 * ICPAR member ID is captured, no report deadline is kept to judge on-time filing and no audit fee
 * has been paid, so those read null; no partner can be frozen. A licence waiting for review
 * carries verify and reject, which run the accreditation review that already exists. Every licence
 * waiting for review is also queued above the directory, as the design's ICPAR verification desk
 * (a first licence) and partner change requests (a renewal): approving or rejecting one opens that
 * partner's 360 on the decision's reason stage, since every decision carries a reason. A staff
 * freeze (#812) marks the row and its 360, where Compliance and Super-admins freeze or reactivate. The 360
 * shows the partner's registered address and the districts they accept, which dispatch matches a
 * Business's district against; nothing about it needs staff verification (Erastus, 24 Nov 2026). Staff who verify partners
 * also see every independence declaration the partner made, with its versions, and block, lift or flag one (4 Dec 2026).
 *
 * @phpstan-import-type DirectoryRow from \App\Application\Auditor\Contracts\AuditorDirectoryStore
 * @phpstan-import-type Counts from \App\Application\Auditor\Contracts\AuditorDirectoryStore
 * @phpstan-import-type Detail from \App\Application\Auditor\Contracts\AuditorDirectoryStore
 * @phpstan-import-type QueueEntry from \App\Application\Auditor\Contracts\AuditorDirectoryStore
 * @phpstan-import-type Fields from StaffAccountFreezeResource
 * @phpstan-import-type Declaration from \App\Application\Auditor\Contracts\AuditAssignmentStore
 *
 * @phpstan-type Page array{
 *     rows: list<DirectoryRow>, matching: int, counts: Counts, licences_expiring: int, active_audits: int, chip: string, search: string,
 *     queue: list<QueueEntry>, partner: Detail|null, freeze?: Fields|null, frozen?: list<string>, coverage?: array{accepting: bool, districts: list<string>, max_jobs_per_week: int, address: array<string, string>|null}|null, independence?: list<Declaration>|null, decide: 'approve'|'reject'|null, roles: list<string>, permissions: list<string>
 * }
 */
class StaffAuditorDirectoryResource extends JsonResource
{
    private const CHIPS = ['all', 'active', 'pending', 'licence_expired'];

    /** The frame names the most privileged role the viewer holds; every role here may verify partners. */
    private const ROLES = ['superadmin', 'compliance', 'approver'];

    /** How a partner's standing reads in the 360's header. */
    private const HEALTH = ['active' => 'active', 'pending' => 'licence_pending', 'licence_expired' => 'watch', 'suspended' => 'distressed'];

    /** How each accreditation event reads in the 360's activity. */
    private const EVENTS = [
        'submitted' => ['Submitted a licence for verification', 'blue'], 'renewal_submitted' => ['Submitted a licence renewal', 'blue'],
        'withdrawn' => ['Withdrew a licence submission', 'grey'], 'availability' => ['Changed availability for audits', 'grey'],
        'approved' => ['Licence verified', 'green'], 'rejected' => ['Licence rejected', 'red'],
        'suspended' => ['Standing suspended', 'red'], 'revoked' => ['Standing revoked', 'red'],
    ];

    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var Page $page */
        $page = $this->resource;
        $prefix = $request->routeIs('api.*') ? 'api.v1.' : '';
        $link = fn (array $query): array => ['url' => route($prefix.'staff.auditors.index', $query, false), 'method' => 'get'];
        $filters = array_filter(['q' => $page['search']], fn (string $value): bool => $value !== '');
        $position = array_filter([...$filters, 'chip' => $page['chip'] === 'all' ? '' : $page['chip']], fn (string $value): bool => $value !== '');
        $counts = $page['counts'];
        $name = (string) $request->user()?->name;
        $verify = ! $request->routeIs('api.*') || $request->user()?->tokenCan('staff:auditors:verify') === true;
        // The console reviews a licence on the partner's own page (Erastus, 3 Dec 2026); the API keeps the directory's 360.
        $review = fn (string $partyId, array $decide = []): array => $prefix === ''
            ? ['url' => route('staff.auditors.show', ['auditor' => $partyId, ...$decide], false), 'method' => 'get'] : $link([...$position, 'auditor' => $partyId, ...$decide]);

        return ['contract_version' => 'staff-auditor-directory-v1', 'server_time' => now()->toIso8601String(),
            'viewer' => ['id' => (string) $request->user()?->getAuthIdentifier(), 'name' => $name, 'email' => (string) $request->user()?->email,
                'initials' => StaffViewerResource::initials($name), 'role' => current(array_intersect(self::ROLES, $page['roles'])) ?: 'approver'],
            'nav' => (new StaffNavigationResource($page['permissions']))->resolve($request),
            'badges' => ['applications' => null, 'disbursements' => null], 'search' => $page['search'], 'kind' => 'auditor', 'policy' => [],
            'stats' => [['key' => 'active_partners', 'value' => ['kind' => 'count', 'value' => $counts['active']]],
                ['key' => 'pending_partners', 'value' => ['kind' => 'count', 'value' => $counts['pending']]],
                ['key' => 'active_audits', 'value' => ['kind' => 'count', 'value' => $page['active_audits']]],
                ['key' => 'licences_expiring', 'value' => ['kind' => 'count', 'value' => $page['licences_expiring']]]],
            'chips' => array_map(fn (string $chip): array => ['key' => $chip, 'count' => $counts[$chip], 'link' => $link([...$filters, ...($chip === 'all' ? [] : ['chip' => $chip])]),
                'active' => $chip === $page['chip']], self::CHIPS),
            'filters' => [], 'shown' => count($page['rows']), 'total' => $page['matching'],
            'directory' => ['kind' => 'auditor', 'rows' => array_map(fn (array $row): array => ['id' => $row['party_id'], 'name' => $row['name'],
                'firm' => null, 'licence' => $row['licence'], 'district' => $row['district'], 'active_engagements' => $row['active_engagements'],
                'on_time_pct' => null, 'share_mtd' => null, 'standing' => $row['standing'], 'frozen' => in_array($row['party_id'], $page['frozen'] ?? [], true),
                'link' => $link([...$position, 'auditor' => $row['party_id']])], $page['rows'])],
            'desk' => self::queue(array_filter($page['queue'], fn (array $entry): bool => ! $entry['renewal']), $review, $verify),
            'requests' => self::queue(array_filter($page['queue'], fn (array $entry): bool => $entry['renewal']), $review, $verify),
            'party' => $page['partner'] === null ? null : [...self::withFreeze(self::partner($page['partner'], $link($position), $verify ? $prefix : null, $page['decide'],
                $prefix === '' ? ['url' => route('staff.auditors.show', ['auditor' => $page['partner']['row']['party_id']], false), 'method' => 'get'] : null),
                (new StaffAccountFreezeResource(['party_id' => $page['partner']['row']['party_id'], 'fields' => $page['freeze'] ?? null, 'permissions' => $page['permissions']]))->resolve($request)),
                'coverage' => ($page['coverage'] ?? null) === null ? null : [...$page['coverage'],
                    'address_line' => $page['coverage']['address'] === null ? null : self::addressLine($page['coverage']['address'])],
                'independence' => ($page['independence'] ?? null) === null ? null : array_map(fn (array $row): array => [...$row,
                    'rule' => ['url' => route('staff.auditors.independence.rule', ['auditor' => $page['partner']['row']['party_id'], 'business' => $row['business_id']], false),
                        'method' => 'post']], $page['independence'])]];
    }

    /**
     * The licences waiting for review, oldest first, each opening its partner's 360 and, for a viewer
     * who may decide, that 360's approve or reject reason stage.
     *
     * @param  array<int, QueueEntry>  $entries
     * @param  Closure(string, array<string, string>=): array{url: string, method: string}  $review
     * @return list<array<string, mixed>>
     */
    private static function queue(array $entries, Closure $review, bool $verify): array
    {
        return array_values(array_map(fn (array $entry): array => ['id' => $entry['party_id'], 'name' => $entry['name'], 'licence' => $entry['licence'],
            'expires_on' => $entry['expires_on'], 'submitted_at' => $entry['submitted_at'],
            'links' => ['review' => $review($entry['party_id']),
                ...($verify ? ['approve' => $review($entry['party_id'], ['decide' => 'approve']),
                    'reject' => $review($entry['party_id'], ['decide' => 'reject'])] : [])]], $entries));
    }

    /**
     * @param  Detail  $partner
     * @param  array{url: string, method: string}  $close
     * @param  string|null  $prefix  the route prefix for licence decisions, or null when the viewer may not decide
     * @param  'approve'|'reject'|null  $decide  the decision the queue opened the 360 on, if any
     * @param  array{url: string, method: string}|null  $workspace  the partner's own page, in the console
     * @return array<string, mixed>
     */
    private static function partner(array $partner, array $close, ?string $prefix, ?string $decide, ?array $workspace): array
    {
        $row = $partner['row'];
        $licence = $partner['licence'];
        $waiting = $prefix !== null && $licence !== null && $licence['submission_id'] !== null;
        $decision = fn (string $decision): array => ['url' => route((string) $prefix.'staff.auditors.licence.'.$decision, ['party' => $row['party_id']], false), 'method' => 'post'];

        return ['id' => $row['party_id'], 'kind' => 'auditor', 'name' => $row['name'], 'subtitle' => $row['email'],
            'health' => self::HEALTH[$row['standing']],
            'stats' => [['key' => 'engagements', 'value' => ['kind' => 'count', 'value' => $row['active_engagements']]]],
            'list' => ['key' => 'engagements', 'rows' => array_map(fn (array $engagement): array => ['id' => $engagement['id'], 'title' => $engagement['business'],
                'tone' => 'blue', 'detail' => ['kind' => 'text', 'value' => $engagement['district']]], $partner['engagements'])],
            'history' => array_map(fn (array $entry): array => ['id' => $entry['id'], 'at' => $entry['at'], 'actor' => $entry['actor'],
                'action' => ['code' => 'accreditation.'.$entry['event'], 'label' => self::EVENTS[$entry['event']][0], 'tone' => self::EVENTS[$entry['event']][1]],
                'reason' => $entry['reason']], $partner['history']),
            'kyc' => null,
            'licence' => $licence === null ? null : ['member_id' => null, 'licence' => $licence['licence'], 'expires_on' => $licence['expires_on'],
                'district' => null, 'state' => $licence['state'],
                'review' => $licence['submission_id'] === null ? null : ['revision' => $licence['revision'], 'submission_id' => $licence['submission_id']]],
            'freeze' => null, 'release_blocked' => null, 'restrictions' => [], 'links' => ['close' => $close, ...($workspace === null ? [] : ['workspace' => $workspace])],
            'actions' => $waiting ? ['verify_licence' => $decision('approve'), 'reject_licence' => $decision('reject')] : (object) [],
            'stage' => $waiting && $decide !== null ? ($decide === 'approve' ? 'verify_licence' : 'reject_licence') : null];
    }

    /**
     * The partner's 360 with its freeze fields; the licence decisions and the freeze command sit side by side.
     *
     * @param  array<string, mixed>  $partner
     * @param  array<string, mixed>  $freeze
     * @return array<string, mixed>
     */
    private static function withFreeze(array $partner, array $freeze): array
    {
        $actions = [...(array) $partner['actions'], ...(array) $freeze['actions']];

        return [...$partner, ...$freeze, 'actions' => $actions === [] ? (object) [] : $actions];
    }

    /**
     * The address on one line, as the design shows it: street, cell, sector, district.
     *
     * @param  array<string, mixed>  $address
     */
    private static function addressLine(array $address): string
    {
        $parts = array_map(fn (string $field): string => is_string($address[$field] ?? null) ? trim($address[$field]) : '', ['street', 'cell', 'sector', 'district']);

        return implode(', ', array_values(array_filter($parts, fn (string $part): bool => $part !== '')));
    }
}
