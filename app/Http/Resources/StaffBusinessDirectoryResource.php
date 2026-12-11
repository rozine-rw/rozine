<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Str;

/**
 * The designed Business directory (`admin/parties`, kind business) from live records: the four
 * figures, the chips with their counts, the sector and sort filters, the first sixty matches and one
 * Business's 360. Fields the platform does not record yet are not invented: no capacity read exists,
 * so capacity is null; no arrears or freeze read exists, so health reads the onboarding stage, frozen is null
 * and the only chip is All. The policy strip shows who may apply (`PlatformPolicies::businesses()`).
 * A viewer who verifies Businesses may onboard one; the notice after it says whether its representative
 * can open the Business app yet.
 * Until an arrears read exists, a
 * Business's status is its onboarding stage. A Business with no rated note reads as not rated yet, and the average is of published scores only. A viewer who manages
 * audit assignments sees the audit open on the Business and, in the console, may request a Flash audit
 * when none is open or redispatch one that waits on Audit Operations, sees a Flash audit past its
 * 24-hour deadline as overdue, and sees whether the Business's
 * statements are ready for a factual review, with the request bound to that readiness.
 *
 * @phpstan-import-type DirectoryRow from \App\Application\Business\Contracts\BusinessDirectoryStore
 * @phpstan-import-type Counts from \App\Application\Business\Contracts\BusinessDirectoryStore
 * @phpstan-import-type Detail from \App\Application\Business\Contracts\BusinessDirectoryStore
 * @phpstan-import-type Engagement from \App\Application\Auditor\GetBusinessAuditEngagement
 * @phpstan-import-type Declaration from \App\Application\Auditor\Contracts\AuditAssignmentStore
 * @phpstan-import-type PartnerSummary from \App\Application\Auditor\GetBusinessAuditEngagement
 * @phpstan-import-type Readiness from \App\Application\Evidence\Contracts\StatementStore
 * @phpstan-import-type Visit from \App\Application\Auditor\Contracts\FlashAuditVisitStore as FlashVisit
 * @phpstan-import-type Fields from StaffAccountFreezeResource
 *
 * @phpstan-type Page array{
 *     rows: list<DirectoryRow>, matching: int, counts: Counts, active_notes: int, raised: string, average_score: string|null,
 *     sectors: list<string>, chip: string, sort: string, sector: string, search: string, business: Detail|null,
 *     readiness?: list<array{code: string, status: string, triggered_on: string, due_on: string|null, met_on: string|null}>|null, monitors?: array<string, mixed>|null, audit?: array{engagement: Engagement|null, closed: bool, declaration?: Declaration|null, partners: PartnerSummary, statements: Readiness, visit?: array{assignment_id: string, visit: FlashVisit}|null, past_visits?: list<array{assignment_id: string, visit: FlashVisit}>, red_flag?: bool}|null,
 *     roles: list<string>, permissions: list<string>, policy: list<array{key: string, value: string}>,
 *     onboarded?: array{business_id: string, representative: string, business_access: bool}|null, onboarding_sectors?: list<string>,
 *     onboarding_prefill?: array{name: string, rdb_code: string, representative_email: string}|null, onboarding_request_closed?: bool,
 *     freeze?: Fields|null
 * }
 */
class StaffBusinessDirectoryResource extends JsonResource
{
    /** The frame names the most privileged role the viewer holds. */
    private const ROLES = ['superadmin', 'compliance', 'approver', 'analyst'];

    /** How each record in a Business's history reads in its 360. */
    private const COMMANDS = [
        'business.authority.configure' => ['Authority recorded', 'blue'], 'business.authority.revoke' => ['Authority revoked', 'red'],
        'campaign.publish' => ['Note published', 'green'], 'campaign.cancel' => ['Note cancelled', 'red'],
        'campaign.expire' => ['Note closed unfunded at its deadline', 'amber'],
        'campaign.failed_closing' => ['Funded note closed after failure', 'red'],
        'campaign.disburse' => ['Note disbursed', 'blue'], 'note.repay' => ['Repayment received', 'green'],
        'report.publish' => ['Evidence re-verified', 'purple'],
        'audit.request' => ['Audit requested', 'blue'], 'audit.accept' => ['Audit accepted', 'blue'],
        'statement.figures_saved' => ['Figures saved', 'blue'],
        'visit.check_in' => ['Partner checked in', 'blue'], 'visit.fieldwork' => ['Fieldwork finished', 'blue'],
        'visit.findings' => ['Findings recorded', 'blue'], 'visit.seal' => ['Visit sealed', 'green'], 'visit.red_flag' => ['Red flag: visit sealed', 'red'],
    ];

    /** A note's tone beside its state in the 360's list. */
    private const NOTE_TONES = ['active' => 'green', 'funded' => 'blue', 'repaying' => 'green', 'completed' => 'grey', 'failed' => 'red'];

    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var Page $page */
        $page = $this->resource;
        $prefix = $request->routeIs('api.*') ? 'api.v1.' : '';
        $link = fn (array $query): array => ['url' => route($prefix.'staff.businesses.index', $query, false), 'method' => 'get'];
        $money = fn (string $amount): array => ['currency' => 'RWF', 'amount' => $amount];
        $filters = array_filter(['q' => $page['search'], 'sector' => $page['sector'], 'sort' => $page['sort'] === 'raised' ? '' : $page['sort']],
            fn (string $value): bool => $value !== '');
        $position = array_filter([...$filters, 'chip' => $page['chip'] === 'all' ? '' : $page['chip']], fn (string $value): bool => $value !== '');
        $counts = $page['counts'];
        $name = (string) $request->user()?->name;
        $sectors = $page['sectors'] === [] ? [] : [['key' => 'sector', 'value' => $page['sector'] === '' ? 'all' : $page['sector'],
            'options' => [['value' => 'all', 'label' => 'All sectors'], ...array_map(fn (string $sector): array => ['value' => $sector, 'label' => $sector], $page['sectors'])]]];

        return ['contract_version' => 'staff-business-directory-v1', 'server_time' => now()->toIso8601String(),
            'viewer' => ['id' => (string) $request->user()?->getAuthIdentifier(), 'name' => $name, 'email' => (string) $request->user()?->email,
                'initials' => StaffViewerResource::initials($name), 'role' => current(array_intersect(self::ROLES, $page['roles'])) ?: 'analyst'],
            'nav' => (new StaffNavigationResource($page['permissions']))->resolve($request),
            'badges' => ['applications' => null, 'disbursements' => null], 'search' => $page['search'], 'kind' => 'business', 'policy' => $page['policy'],
            'stats' => [['key' => 'total_businesses', 'value' => ['kind' => 'count', 'value' => $counts['all']]],
                ['key' => 'avg_rating', 'value' => ['kind' => 'text', 'value' => $page['average_score'] === null ? '—' : $page['average_score'].' / 5']],
                ['key' => 'active_notes', 'value' => ['kind' => 'count', 'value' => $page['active_notes']]],
                ['key' => 'capital_raised', 'value' => ['kind' => 'money', 'value' => $money($page['raised'])]]],
            // Health chips wait for an arrears and freeze read, so All is the only one.
            'chips' => [['key' => 'all', 'count' => $counts['all'], 'link' => $link($filters), 'active' => true]],
            'filters' => [...$sectors, ['key' => 'sort', 'value' => $page['sort'],
                'options' => [['value' => 'raised', 'label' => 'Sort: Capital raised'], ['value' => 'active_notes', 'label' => 'Sort: Active notes'],
                    ['value' => 'investors', 'label' => 'Sort: Investors'], ['value' => 'name', 'label' => 'Sort: Name (A–Z)']]]],
            'shown' => count($page['rows']), 'total' => $page['matching'],
            'onboard' => $prefix === '' && in_array('businesses.verify', $page['permissions'], true)
                ? ['url' => route('staff.businesses.onboard', [], false), 'method' => 'post', 'effective_at' => now('UTC')->format('Y-m-d\TH:i:s\Z'),
                    'sectors' => $page['onboarding_sectors'] ?? [], 'districts' => config('rwanda.districts'), 'latest_year' => now()->year,
                    'prefill' => $page['onboarding_prefill'] ?? null, 'request_closed' => $page['onboarding_request_closed'] ?? false] : null,
            'onboarded' => $page['onboarded'] ?? null,
            'directory' => ['kind' => 'business', 'rows' => array_map(fn (array $row): array => ['id' => $row['business_id'], 'name' => $row['name'],
                'sector' => $row['sector'], 'rating' => $row['rating'], 'active_notes' => $row['active_notes'], 'investors' => $row['investors'],
                'raised' => $money($row['raised']), 'capacity_used_pct' => null, 'health' => $row['stage'], 'frozen' => null, 'kyc' => $row['kyc'],
                'link' => $link([...$position, 'business' => $row['business_id']])], $page['rows'])],
            'party' => $page['business'] === null ? null : [...self::business($page['business'], $link($position), $prefix === ''),
                ...(new StaffAccountFreezeResource(['party_id' => $page['business']['party_id'], 'fields' => $page['freeze'] ?? null, 'permissions' => $page['permissions']]))->resolve($request),
                'readiness' => $page['readiness'] ?? [],
                // APP-D01 monitors (#821): prospectus gates, open raises with their clock and pauses, and the repeat wait. Read-only.
                // Shaped by GetStaffBusinessMonitors' Monitors type; kept loose here so the Page shape stays within PHPStan's array limits.
                'monitors' => $page['monitors'] ?? null,
                'audit' => ($page['audit'] ?? null) === null ? null : [...self::audit($page['audit']['engagement'], $page['audit']['closed'], $page['audit']['partners'], $page['audit']['statements'], $page['business']['row']['business_id'], $prefix === ''),
                    'declaration' => $page['audit']['declaration'] ?? null,
                    // The latest on-site Flash visit, its photos opening through the staff route.
                    'visit' => ($page['audit']['visit'] ?? null) === null ? null
                        : (new FlashAuditVisitResource(['visit' => $page['audit']['visit']['visit'], 'assignment_id' => $page['audit']['visit']['assignment_id'], 'staff' => true]))->resolve($request),
                    // Earlier visits stay reachable with their photos once a newer one is dispatched (#924).
                    'past_visits' => array_map(fn (array $past): array => (new FlashAuditVisitResource(['visit' => $past['visit'], 'assignment_id' => $past['assignment_id'], 'staff' => true]))->resolve($request),
                        $page['audit']['past_visits'] ?? []),
                    // Any red-flagged visit on record, not only the ones loaded above, keeps the badge on.
                    'red_flag' => $page['audit']['red_flag'] ?? false]]];
    }

    /**
     * @param  Engagement|null  $engagement
     * @param  PartnerSummary  $partners
     * @param  Readiness  $statements
     * @return array<string, mixed>
     */
    private static function audit(?array $engagement, bool $closed, array $partners, array $statements, string $businessId, bool $console): array
    {
        $allowed = $engagement === null ? [] : $engagement['allowed_actions'];
        $action = fn (string $decision, string $route): ?array => $console && $engagement !== null && in_array('audit.assignment.'.$decision, $allowed, true)
            ? ['url' => route($route, ['business' => $businessId, 'assignment' => $engagement['id']], false), 'method' => 'post'] : null;
        $reason = $engagement['operations_reason'] ?? null;

        // A statement review runs as a routine audit, but staff see it named for what it checks (#396).
        return ['engagement' => $engagement === null ? null : ['id' => $engagement['id'],
            'kind' => $engagement['purpose'] === 'statement_review' ? 'statement_review' : $engagement['kind'], 'status' => $engagement['status'],
            'revision' => $engagement['revision'], 'attempt' => $engagement['attempt'], 'operations_reason' => $reason,
            // A Flash audit with no sealed report by its 24-hour deadline is overdue (FR-303), whatever its status.
            'due_at' => $engagement['complete_by'], 'overdue' => $engagement['overdue'],
            // What happens next: when it was requested, the partner it is offered to or accepted by, and their deadline.
            'requested_at' => $engagement['requested_at'], 'partner' => $engagement['partner'], 'offered_at' => $engagement['offered_at'],
            'accept_by' => $engagement['accept_by'], 'accepted_at' => $engagement['accepted_at'], 'tried' => $engagement['tried']],
            // A Business whose last audit Audit Operations closed can't be sent a new one from here.
            'closed' => $engagement === null && $closed,
            'request_flash' => $console && $engagement === null && ! $closed ? ['url' => route('staff.businesses.audit.flash', ['business' => $businessId], false), 'method' => 'post'] : null,
            // Redispatch is offered only when a partner can take the audit now; otherwise it would change nothing.
            'redispatch' => $reason === 'AUDIT_PARTNER_AVAILABLE' ? $action('redispatch', 'staff.businesses.audit.redispatch') : null,
            'close' => $action('close', 'staff.businesses.audit.close'),
            // Withdraw ends only this audit (#489), unlike close, so the Business can be sent a new one.
            'withdraw' => $action('withdraw', 'staff.businesses.audit.withdraw'),
            'remedy' => $console && $reason === 'AUDIT_NO_PARTNER_IN_DISTRICT' ? ['url' => route('staff.auditors.index', [], false), 'method' => 'get'] : null,
            // Counts and grouped reasons for every partner covering the district, and a short list (Erastus, 4 Dec 2026).
            'partners' => [...$partners, 'items' => array_map(fn (array $partner): array => ['party_id' => $partner['party_id'], 'name' => $partner['name'],
                'declared' => $partner['declared'], 'blockers' => $partner['blockers']], $partners['items'])],
            'statement_review' => self::statementReview($statements, $businessId, $console)];
    }

    /**
     * Whether the Business's statements are ready for a factual review and why not. The request carries
     * the readiness it answers, so the server refuses it if the statements changed since.
     *
     * @param  Readiness  $statements
     * @return array<string, mixed>
     */
    private static function statementReview(array $statements, string $businessId, bool $console): array
    {
        $transcription = $statements['transcription'];

        return ['verified' => $statements['source_verified'], 'coverage' => $statements['coverage'],
            'reasons' => array_column($statements['reasons'], 'code'),
            'request' => $console && $transcription !== null && in_array('audit.statement_review.request', $statements['allowed_actions'], true)
                ? ['url' => route('staff.businesses.audit.statement-review', ['business' => $businessId], false), 'method' => 'post',
                    'binding' => ['expected_business_revision' => $statements['business_revision'], 'expected_mandate_version' => $statements['mandate_version'],
                        'expected_evidence_revision' => $statements['evidence_revision'], 'transcription_id' => $transcription['id'],
                        'transcription_sha256' => $transcription['sha256'], 'readiness_sha256' => $statements['readiness_sha256']]] : null];
    }

    /**
     * @param  Detail  $business
     * @param  array{url: string, method: string}  $close
     * @return array<string, mixed>
     */
    private static function business(array $business, array $close, bool $console): array
    {
        $row = $business['row'];

        return ['id' => $row['business_id'], 'kind' => 'business', 'name' => $row['name'],
            'subtitle' => implode(' · ', array_filter([$row['sector'], $row['company_code'] === null ? '' : (Str::startsWith(Str::upper($row['company_code']), 'RDB') ? $row['company_code'] : 'RDB '.$row['company_code']), $row['district']],
                fn (string $part): bool => $part !== '')),
            'health' => $row['stage'],
            'stats' => [['key' => 'active_notes', 'value' => ['kind' => 'count', 'value' => $row['active_notes']]],
                ['key' => 'investors', 'value' => ['kind' => 'count', 'value' => $row['investors']]],
                ['key' => 'raised', 'value' => ['kind' => 'money', 'value' => ['currency' => 'RWF', 'amount' => $row['raised']]]],
                ['key' => 'rating', 'value' => ['kind' => 'rating', 'value' => $row['rating']]]],
            'list' => ['key' => 'active_notes', 'rows' => array_map(fn (array $note): array => ['id' => $note['id'], 'title' => $note['title'],
                'tone' => self::NOTE_TONES[$note['status']], 'detail' => ['kind' => 'note_status', 'value' => $note['status']]], $business['notes'])],
            'history' => array_map(fn (array $entry): array => ['id' => $entry['id'], 'at' => $entry['at'], 'actor' => $entry['actor'],
                'action' => ['code' => $entry['command'], 'tone' => self::COMMANDS[$entry['command']][1],
                    'label' => self::COMMANDS[$entry['command']][0].($entry['subject'] === null ? '' : ' · '.$entry['subject'])],
                'reason' => $entry['reason']], $business['history']),
            'kyc' => ['state' => $row['kyc'], 'due_on' => null], 'licence' => null, 'freeze' => null, 'release_blocked' => null, 'restrictions' => [],
            // The console manages a Business on its own page; the drawer is a quick look that opens it.
            'links' => ['close' => $close, ...($console ? ['workspace' => ['url' => route('staff.businesses.show', ['business' => $row['business_id']], false), 'method' => 'get']] : [])],
            'actions' => (object) []];
    }
}
