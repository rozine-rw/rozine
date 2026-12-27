<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * `BusinessHomeProps` for both transports. It shapes already authorized facts and adds real routes
 * only: a destination with no live route yet (withdraw) is null, as are Rating, Reports and
 * Profile on the bearer transport, which has no such read. Headroom is the engine's capacity on the
 * rated application less the raises signed since that quote, null before a rating; the on-time share counts only instalments actually paid, and a note repaid in full reads completed. The bell opens the Business's own notices with their real unread count.
 *
 * Today leads with the business's latest sealed audit report while it waits for co-signatures,
 * linked to its co-sign page, which rechecks authority. The pre-listing flash report has no other
 * way in from the web app. The bearer transport keeps reaching it from its business list. While a
 * monthly audit is open, Today also carries its window, linked to "Get ready for your audit" on the
 * web. An open draft with a signature on its current offer asks each signatory still to sign for
 * theirs, and tells everyone else on the mandate who it is waiting for. An open draft its evidence
 * does not yet qualify says what it is waiting on, so Today never reads "all caught up" over it.
 *
 * On the web, once a Note is issued Today names its next instalment, and from D−14 the visit-ready
 * checklist with how many items are ticked, both linked to Repayments (QA #579). Such a Note is
 * filed as repaying. The bearer transport carries neither: it has no Repayments read.
 */
class BusinessHomeResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var array<string, mixed> $data */
        $data = $this->resource;
        $entry = $data['entry'];
        $raises = $data['raises'];
        $business = (string) $entry['business_id'];
        $profile = $entry['profile'];
        $campaign = fn (string $id): array => self::link($request, 'business.campaigns.show', ['business' => $business, 'campaign' => $id]);
        $scheduled = $request->routeIs('api.*') ? [] : array_column($data['issued'] ?? [], 'note_id');
        $notes = array_map(fn (array $note): array => ['id' => $note['campaign_id'], 'title' => $note['title'],
            // An issued Note is repaying on every web page that shows the hub, not only where its schedule was read (QA #1152).
            'status' => $note['status'] === 'funded' && (in_array($note['campaign_id'], $scheduled, true)
                || (! $request->routeIs('api.*') && ($note['lifecycle'] ?? null) === 'issued')) ? 'repaying' : $note['status'],
            'created_at' => $note['created_at'], 'funded_pct' => $note['funded_pct'], 'investors' => $note['investors'], 'raised' => $note['raised'],
            'target' => $note['target'], 'link' => $campaign($note['campaign_id'])], $raises['notes']);
        $live = array_find($notes, fn (array $note): bool => $note['status'] === 'active');
        $allowed = $request->routeIs('api.*') && ! $request->user()?->tokenCan('business:command') ? [] : $entry['allowed_actions'];
        $draft = ($entry['application']['status'] ?? null) === 'draft' ? $entry['application']['id'] : null;
        $placeholder = '00000000-0000-0000-0000-000000000000';
        $wallet = fn (array $query = []): array => self::link($request, 'business.wallet.show', ['business' => $business, ...$query]);
        $report = $entry['audit_report'] ?? null;
        $cosign = $report === null || $report['status'] !== 'pending' || $request->routeIs('api.*') ? [] : [['kind' => 'audit_cosign', 'report_kind' => $report['kind'], 'cosign' => $report['cosign'] ?? false, 'due_at' => $report['due_at'] ?? null,
            'hours_left' => ($report['due_at'] ?? null) === null ? null : max(0, (int) ceil((strtotime($report['due_at']) - now()->getTimestamp()) / 3600)),
            'link' => self::link($request, 'business.audit-reports.show', ['business' => $business, 'report' => $report['id']])]];
        $signing = $entry['draft_signatures'] ?? null;
        $signature = $signing === null || $draft === null ? [] : [['kind' => $signing['viewer_signs'] ? 'application_signature' : 'application_awaiting',
            'title' => (string) $entry['draft_title'], 'pending' => $signing['pending'],
            'link' => self::link($request, 'business.applications.show', ['business' => $business, 'application' => $draft])]];
        $blocked = $entry['draft_blocked'] ?? null;
        $waiting = $blocked === null || $draft === null ? [] : [['kind' => 'application_blocked', 'title' => ($entry['draft_title'] ?? '') === '' ? null : $entry['draft_title'], 'code' => $blocked,
            'link' => self::link($request, 'business.applications.show', ['business' => $business, 'application' => $draft])]];
        $repayments = fn (?string $note = null): array => self::link($request, 'business.repayments.show',
            $note === null ? ['business' => $business] : ['business' => $business, 'note' => strtolower($note)]);
        $issued = $request->routeIs('api.*') ? [] : $data['issued'] ?? [];
        $today = CarbonImmutable::now('Africa/Kigali')->toDateString();
        $visit = $request->routeIs('api.*') ? null : $data['visit_ready'] ?? null;
        $ready = $visit === null ? [] : [['kind' => 'visit_ready', 'due_on' => $visit['due_on'], 'visit_from' => $visit['visit_from'], 'visit_by' => $visit['visit_by'],
            'ready' => count(array_intersect(array_column($visit['items'], 'key'), $visit['ticked'])), 'total' => count($visit['items']), 'link' => $repayments()]];
        $due = [];
        $statement = $request->routeIs('api.*') ? null : $data['statement'] ?? null;
        $paid = $statement === null ? [] : [strtolower((string) $statement['note']['id']) => array_column(array_filter($statement['schedule'],
            fn (array $row): bool => $row['status'] === 'paid'), 'index')];
        foreach ($issued as $schedule) {
            $settled = [...$paid[strtolower((string) $schedule['note_id'])] ?? [], ...$data['paid_instalments'][$schedule['note_id']] ?? []];
            $next = array_find($schedule['instalments'], fn (array $row): bool => $row['due_on'] >= $today && ! in_array($row['index'], $settled, true));
            if ($next !== null) {
                $due[] = ['kind' => 'repayment_due', 'amount' => $next['total'], 'note_title' => $schedule['title'], 'due_on' => $next['due_on'],
                    // Each paper's payment opens its own sheet (QA #1248).
                    'link' => $repayments((string) $schedule['note_id'])];
            }
        }
        usort($due, fn (array $left, array $right): int => strcmp($left['due_on'], $right['due_on']));
        $audit = $data['audit_window'] ?? null;
        $window = $audit === null || $request->routeIs('api.*') ? [] : [['kind' => 'audit_window', 'month' => $audit['period'], 'window_open' => true,
            'days_left' => $audit['days_left'], 'sealed_by' => $audit['seal_by'], 'link' => self::link($request, 'business.audit-prep', ['business' => $business])]];

        return ['business' => ['name' => $profile['name'], 'company_code' => $profile['company_code'], 'industry' => $profile['industry'], 'district' => $profile['district']],
            'rating' => $raises['rating'], 'wallet' => ['available' => $data['wallet']['available']], 'unread_notifications' => $data['unread_notices'],
            'live_raise' => $live === null ? null : ['title' => $live['title'], 'funded_pct' => $live['funded_pct'], 'investors' => $live['investors'],
                'raised' => $live['raised'], 'target' => $live['target'], 'link' => $live['link']],
            'today' => [...$cosign, ...$ready, ...$due, ...$signature, ...$waiting, ...$window, ...array_map(fn (array $released): array => ($released['scheduled'] ?? null) === null
                ? ['kind' => 'application_approved', 'title' => $released['title'], 'fee' => ['currency' => 'RWF', 'amount' => '0'],
                    'link' => self::link($request, 'business.applications.publish.show', ['business' => $business, 'application' => $released['application_id']])]
                // BRS v4.1 NOTE-R03: published, waiting for automatic-investing money to open.
                : ['kind' => 'raise_scheduled', 'title' => $released['title'], 'expected_on' => $released['scheduled']['expected_on'],
                    'position' => $released['scheduled']['position'], 'matched_pct' => $released['scheduled']['matched_pct'],
                    'link' => self::link($request, 'business.applications.publish.show', ['business' => $business, 'application' => $released['application_id']])], $raises['released'])],
            'capital' => [...$raises['capital'], 'repaid' => $data['wallet']['repaid'], 'on_time_pct' => $raises['on_time_pct'] ?? null],
            'notes' => $notes, 'headroom' => $raises['sizing']['headroom'] ?? null,
            'links' => ['home' => self::link($request, 'business.show', ['business' => $business]),
                'launcher' => ['url' => route($request->routeIs('api.*') ? 'api.v1.identity.show' : 'dashboard', [], false), 'method' => 'get'],
                ...self::tabs($request, $business), 'wallet' => $wallet(), 'deposit' => $wallet(['kind' => 'deposit']), 'withdraw' => null,
                'notifications' => self::link($request, 'business.notices.index', ['business' => $business]), 'rating' => $request->routeIs('api.*') ? null : self::link($request, 'business.rating', ['business' => $business]),
                'apply' => $draft === null ? null : self::link($request, 'business.applications.show', ['business' => $business, 'application' => $draft])],
            // BRS v4.1 REP-R03 / REP-R06: why a new raise cannot start yet, and from when it can.
            'repeat_wait' => $draft === null ? ($entry['repeat_wait'] ?? null) : null,
            // BRS v4.1 UW-R07: waiting for onboarding to resume, with its place and expected start date.
            'waitlist' => ($data['waitlist'] ?? null) === null ? null : ['position' => $data['waitlist']['position'],
                'expected_start_on' => $data['waitlist']['entry']['expected_start_on'], 'joined_at' => $data['waitlist']['entry']['joined_at'],
                'leave' => $request->routeIs('api.*') ? null : ['url' => route('business.waitlist.leave', ['business' => $business], false), 'method' => 'post']],
            'create_application' => $draft !== null || ! in_array('application.create', $allowed, true) ? null : [
                'action' => ['url' => route(self::prefix($request).'business.applications.create', ['business' => $business], false), 'method' => 'post'],
                'operation' => ['url' => str_replace($placeholder, '{request_id}', route(self::prefix($request).'business.applications.operations.show', ['request_id' => $placeholder], false)), 'method' => 'get'],
                'identity_context_revision' => $data['identity_context_revision'], 'expected_revision' => 0]];
    }

    /**
     * The Business shell's Reports, Readiness, Market and Profile tabs for one business, for every
     * Business page to share. All are web pages only, so on the bearer transport they stay null and hidden.
     *
     * @return array{reports: array{url: string, method: 'get'}|null, readiness: array{url: string, method: 'get'}|null, market: array{url: string, method: 'get'}|null, profile: array{url: string, method: 'get'}|null}
     */
    public static function tabs(Request $request, string $business): array
    {
        return $request->routeIs('api.*') ? ['reports' => null, 'readiness' => null, 'market' => null, 'profile' => null]
            : ['reports' => self::link($request, 'business.reports', ['business' => $business]), 'readiness' => self::link($request, 'business.readiness', ['business' => $business]),
                'market' => self::link($request, 'business.market', ['business' => $business]),
                'profile' => self::link($request, 'business.profile', ['business' => $business])];
    }

    /**
     * @param  array<string, string>  $parameters
     * @return array{url: string, method: 'get'}
     */
    public static function link(Request $request, string $name, array $parameters = []): array
    {
        return ['url' => route(self::prefix($request).$name, $parameters, false), 'method' => 'get'];
    }

    private static function prefix(Request $request): string
    {
        return $request->routeIs('api.*') ? 'api.v1.' : '';
    }
}
