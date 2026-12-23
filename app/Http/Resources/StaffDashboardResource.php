<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * The designed Operations Center (`admin/today`) from live records. Every figure is read, never
 * estimated:
 *
 * - Total capital raised and the treasury's capital invested: the principal of every issued Holding;
 *   the chart buckets the same principal by its issue time.
 * - Active businesses: Business profiles under an active mandate in force now.
 * - Verified Investors and KYC awaiting review: the Investor directory's verified count and its
 *   submitted, not yet verified, identity submissions.
 * - Outstanding notes and the lifecycle: published campaigns live, funded and repaying (issued);
 *   failed ones closed unfunded or failed to close their disbursement; submitted is the
 *   applications queue.
 * - Applications pending and the pending list: the staff applications queue's pending tab, read only
 *   for `applications.review`; anyone else sees a dash and no rows.
 * - Disbursed: disbursements that closed with issued notes. The Payments badge counts those that
 *   automatic payment has not queued yet (held or blocked), for whoever may view disbursements.
 *
 * - Reconciliation breaks: every break open now, oldest first, for whoever may view reconciliation;
 *   anyone else sees them as not tracked. Nothing can be assigned or escalated yet, so no break has
 *   an owner or an action.
 *
 * - Policy decisions: the waiting policy changes the viewer has still to decide, opening Policies, for
 *   a founder only; anyone else gets no tile.
 *
 * - Live activity: the six newest ledger postings, each opening its ledger entry, for whoever may
 *   view the ledger; anyone else sees it as not tracked.
 *
 * - Sector exposure: issued principal per Business industry with its note count, at risk while one
 *   of its notes is on watch.
 *
 * - Portfolio health: issued notes by their newest monthly report, healthy or on watch, each with
 *   its whole-percent share (watch takes the rounding). Distress is not recorded yet, so it is null.
 *
 * The platform does not record a treasury position, default rate, secondary volume, note health,
 * late or at-risk notes or collections yet, so
 * those are sent as null and the console shows them as not tracked.
 *
 * @phpstan-import-type OpenBreak from \App\Application\Operations\BrowseReconciliation
 * @phpstan-import-type Entry from \App\Application\Operations\Contracts\LedgerJournal
 *
 * @phpstan-type Bar array{label: string, amount: string, height_pct: int}
 * @phpstan-type Dashboard array{
 *     figures: array{capital_raised: string, active_businesses: int, disbursements_waiting: int, disbursed: string,
 *         notes: array{live: int, funded: int, repaying: int, failed: int}},
 *     matured: int|null, verified_investors: int, kyc_awaiting: int, applications_pending: int|null, frozen_accounts: int, complaints_late: int|null, policy_decisions: int|null, pending: list<array<string, mixed>>,
 *     sectors: list<array{sector: string, principal: string, notes: int, campaigns: list<string>, at_risk: bool}>,
 *     health: array{total: int, healthy: int, watch: int, distressed: null},
 *     capital: array{from: string|null, to: string|null, grain: string, bars: list<Bar>}
 * }
 * @phpstan-type Page array{dashboard: Dashboard, breaks: list<OpenBreak>|null, activity: list<Entry>|null, roles: list<string>, permissions: list<string>}
 */
class StaffDashboardResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var Page $page */
        $page = $this->resource;
        $board = $page['dashboard'];
        $figures = $board['figures'];
        $permissions = $page['permissions'];
        $prefix = $request->routeIs('api.*') ? 'api.v1.' : '';
        $nav = (new StaffNavigationResource($permissions))->resolve($request);
        $money = fn (string $amount): array => ['currency' => 'RWF', 'amount' => $amount];
        $count = fn (int $value): array => ['kind' => 'count', 'value' => $value];
        $notes = $figures['notes'];
        $health = $board['health'];
        $healthyPct = $health['total'] === 0 ? 0 : intdiv($health['healthy'] * 100, $health['total']);
        $reviews = in_array('applications.review', $permissions, true);
        $funnel = ['submitted' => $board['applications_pending'], 'live' => $notes['live'], 'funded' => $notes['funded'],
            'repaying' => $notes['repaying'], 'matured' => $board['matured'], 'failed' => $notes['failed']];
        $widest = max([0, ...array_filter($funnel, fn (?int $stage): bool => $stage !== null)]);
        $stageLinks = ['submitted' => $nav['applications'], 'live' => $nav['primary_market'], 'funded' => $nav['exceptions'] === null ? $nav['raise_flow']
                : ['url' => route($prefix.'staff.exceptions.index', ['kind' => 'disbursement'], false), 'method' => 'get'],
            'repaying' => $nav['notes'] ?? $nav['primary_market'], 'matured' => $nav['notes'] ?? $nav['primary_market'], 'failed' => $nav['primary_market']];

        return ['contract_version' => 'staff-dashboard-v1', 'server_time' => now()->toIso8601String(),
            'viewer' => (new StaffViewerResource($page['roles']))->resolve($request), 'nav' => $nav,
            'badges' => ['applications' => $reviews ? $board['applications_pending'] : null,
                'disbursements' => in_array('disbursements.view', $permissions, true) ? $figures['disbursements_waiting'] : null],
            'search' => '',
            'kpis' => [['key' => 'capital_raised', 'value' => ['kind' => 'money', 'value' => $money($figures['capital_raised'])]],
                ['key' => 'active_businesses', 'value' => $count($figures['active_businesses'])],
                ['key' => 'verified_investors', 'value' => $count($board['verified_investors'])],
                ['key' => 'outstanding_notes', 'value' => $count($notes['live'] + $notes['funded'] + $notes['repaying'])],
                ['key' => 'treasury_position', 'value' => null], ['key' => 'default_rate', 'value' => null], ['key' => 'secondary_volume', 'value' => null]],
            'attention' => [['key' => 'applications_pending', 'count' => $board['applications_pending'], 'link' => $nav['applications']],
                ['key' => 'kyc_awaiting', 'count' => $board['kyc_awaiting'], 'link' => $nav['investors'] === null ? null
                    : ['url' => route($prefix.'staff.investors.index', ['chip' => 'pending'], false), 'method' => 'get']],
                ['key' => 'notes_late', 'count' => null, 'link' => null], ['key' => 'notes_default_risk', 'count' => null, 'link' => null],
                ['key' => 'frozen_accounts', 'count' => $board['frozen_accounts'], 'link' => $board['frozen_accounts'] > 0 ? $nav['staff'] : null],
                ['key' => 'complaints_late', 'count' => $board['complaints_late'], 'link' => $nav['complaints']],
                ...($board['policy_decisions'] === null ? [] : [['key' => 'policy_decisions', 'count' => $board['policy_decisions'], 'link' => $nav['policies']]])],
            'breaks' => $page['breaks'] === null ? null : array_map(fn (array $break): array => ['id' => $break['id'], 'reference' => $break['reference'],
                'description' => StaffReconciliationResource::describe($break), 'gap' => $money($break['amount']), 'opened_at' => $break['opened_at'],
                'age_days' => $break['age_days'], 'owner' => $break['owner'], 'actions' => (object) []], $page['breaks']),
            'capital_raised' => self::capitalRaised($board['capital']),
            'portfolio_health' => ['total' => $health['total'], 'healthy' => ['count' => $health['healthy'], 'pct' => $healthyPct],
                'watch' => ['count' => $health['watch'], 'pct' => $health['total'] === 0 ? 0 : 100 - $healthyPct], 'distressed' => null],
            'activity' => self::activity($page['activity'], $prefix),
            // Each stage with notes in it opens the list behind its count (QA #1033): a funded raise waits for its payout in the Risk Center, which says why and since when.
            'funnel' => array_map(fn (string $stage, ?int $value): array => ['stage' => $stage, 'count' => $value,
                'width_pct' => $value === null || $widest === 0 ? 0 : intdiv($value * 100, $widest),
                'link' => $value === null || $value === 0 ? null : $stageLinks[$stage]], array_keys($funnel), $funnel),
            'pending_applications' => array_map(fn (array $entry): array => ['id' => (string) $entry['id'], 'business' => (string) $entry['business'],
                'requested' => $entry['requested'], 'rating' => $entry['rating'],
                'link' => $reviews ? ['url' => route($prefix.'staff.applications.index', ['application' => $entry['id']], false), 'method' => 'get'] : null],
                $board['pending']),
            'sector_exposure' => array_map(fn (array $sector): array => ['sector' => $sector['sector'], 'outstanding' => $money($sector['principal']),
                'notes' => $sector['notes'], 'at_risk' => $sector['at_risk']], $board['sectors']),
            'treasury' => ['invested' => $money($figures['capital_raised']), 'disbursed' => $money($figures['disbursed']),
                'platform_net' => null, 'paid_to_investors' => null],
            'collections' => null];
    }

    /**
     * @param  list<Entry>|null  $entries
     * @return list<array<string, mixed>>|null
     */
    public static function activity(?array $entries, string $prefix = ''): ?array
    {
        return $entries === null ? null : array_map(function (array $entry) use ($prefix): array {
            $row = StaffLedgerResource::row($entry, ['url' => route($prefix.'staff.ledger.index', ['entry' => $entry['id']], false), 'method' => 'get']);

            return ['id' => $row['id'], 'kind' => $row['kind'], 'summary' => $row['from'].' → '.$row['to'], 'amount' => $row['amount'], 'at' => $row['at'],
                'link' => $row['link']];
        }, $entries);
    }

    /** @param  array{from: string|null, to: string|null, grain: string, bars: list<Bar>}  $capital
     * @return array<string, mixed>
     */
    public static function capitalRaised(array $capital): array
    {
        return [...$capital, 'bars' => array_map(fn (array $bar): array => ['label' => $bar['label'],
            'amount' => ['currency' => 'RWF', 'amount' => $bar['amount']], 'height_pct' => $bar['height_pct']], $capital['bars'])];
    }
}
