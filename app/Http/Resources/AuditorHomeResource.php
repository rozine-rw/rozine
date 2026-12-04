<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Auditor Home (auditor-filing-v1, design L86–203) from the reads the Auditor app already serves:
 * the accreditation facts and dispatch availability the Profile shows, the engagement summary, the
 * partner's work as Jobs reads it, and their filed reports. A fact with no record yet stays null
 * and the page shows it as unavailable or leaves it out — the firm and professional body and the
 * quality score — and a destination that does not exist yet (withdraw) is null, so its control
 * stays hidden. The bell opens the partner's own notices. Recent activity is the partner's own
 * filings and sealed on-site Flash visits, newest first, each filing with its weighted variance and
 * each visit with its outcome and link back to the sealed job. The on-time share, clock expiries and
 * average variance are the partner's own track record; the variance is flagged once it is off the
 * published tolerance of zero. The month's earnings are the Kigali month's platform fee shares from
 * the earnings statement, deals are the funded raises that credited the partner, and the wallet is
 * what is still owed to them, its statement the Profile's earnings section.
 *
 * @phpstan-import-type AuditApplication from \App\Application\Business\Contracts\BusinessApplicationStore
 * @phpstan-import-type Summary from \App\Application\Auditor\GetAuditEngagementSummary
 * @phpstan-import-type FiledReports from \App\Application\Auditor\Contracts\AuditorFiledReportStore
 * @phpstan-import-type Accreditation from AuditorProfileResource
 * @phpstan-import-type TrackRecord from \App\Application\Auditor\Contracts\AuditorFiledReportStore
 * @phpstan-import-type Earnings from \App\Application\Auditor\Contracts\AuditorEarningsStore
 * @phpstan-import-type SealedVisit from \App\Application\Auditor\Contracts\FlashAuditVisitStore
 *
 * @phpstan-type Home array{accreditation: Accreditation, name: string, engagement: Summary, jobs: array{data: list<AuditApplication>, next_cursor: string|null}, reports: FiledReports, visits?: array{count: int, data: list<SealedVisit>}, unread_notifications?: int, track_record?: TrackRecord, earnings: Earnings, pulse?: string}
 */
class AuditorHomeResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var Home $page */
        $page = $this->resource;
        $facts = $page['accreditation'];
        /** @var array{expires_on: string|null} $accreditation */
        $accreditation = $facts['accreditation'];
        /** @var array{eligible: list<array{district: string}>, assigned: list<array<string, mixed>>} $jobs */
        $jobs = (new AuditorJobsResource([...$page['jobs'], 'identity_context_revision' => $facts['identity_context_revision'],
            'limit' => 25, 'engagement' => $page['engagement']]))->resolve($request);
        $open = AuditorJobsResource::openJobs($page['jobs']);
        $variance = $page['track_record']['avg_variance_pct'] ?? null;

        return [
            'contract_version' => $facts['contract_version'],
            'identity_context_revision' => $facts['identity_context_revision'],
            'server_time' => $facts['server_time'],
            // Home offers one command, the dispatch switch; the accreditation commands live on Profile.
            'allowed_actions' => array_values(array_intersect($facts['allowed_actions'], ['availability.update'])),
            // The home is live (Erastus, 24 Nov 2026): it compares this fingerprint with `live` and reloads when they differ.
            'pulse' => $page['pulse'] ?? null,
            'live' => ['url' => route('auditor.home.version', [], false), 'method' => 'get'],
            'engagement' => (new AuditorEngagementSummaryResource($page['engagement']))->resolve($request),
            'auditor' => ['name' => $page['name'], 'firm' => null, 'accreditation' => null, 'avatar_url' => null, 'since_year' => $page['track_record']['since_year'] ?? null],
            'quality_score' => null,
            'earned_this_month' => AuditorPortfolioResource::earnings($page['earnings'])['this_month'],
            'active_deals' => $page['earnings']['deals'],
            'licence_expires_on' => $accreditation['expires_on'],
            'availability' => [...$facts['availability'], 'update' => ['url' => route('auditor.availability.update', [], false), 'method' => 'post']],
            // The flash audits dispatch offered this partner, all in districts they accept (Erastus, 24 Nov 2026).
            'nearby' => ['count' => $open, 'districts' => array_values(array_unique(array_column($jobs['eligible'], 'district')))],
            'in_progress' => $jobs['assigned'],
            'standing' => [...$facts['standing'], 'on_time_pct' => $page['track_record']['on_time_pct'] ?? null, 'avg_variance_pct' => $variance,
                'variance_flagged' => $page['track_record']['variance_flagged'] ?? false,
                'jobs_done' => $page['reports']['counts']['all'] + ($page['visits']['count'] ?? 0), 'clock_expiries' => $page['track_record']['clock_expiries'] ?? null],
            'activity' => self::activity($page['reports']['data'], $page['visits']['data'] ?? []),
            'wallet' => ['available' => AuditorJobsResource::money($page['earnings']['owed'])],
            'unread_notifications' => $page['unread_notifications'] ?? 0,
            'links' => [...AuditorJobsResource::links($request), 'operation' => AuditorProfileResource::operationLink('auditor.'),
                'statement' => ['url' => route('auditor.profile', ['section' => 'earnings'], false), 'method' => 'get'], 'withdraw' => null, 'notifications' => ['url' => route('auditor.notices', [], false), 'method' => 'get']],
        ];
    }

    /**
     * Filings and sealed visits, newest first, five at most as Home shows.
     *
     * @param  list<array{sealed_at: string, business: string, variance_pct: string|null}>  $reports
     * @param  list<SealedVisit>  $visits
     * @return list<array<string, mixed>>
     */
    private static function activity(array $reports, array $visits): array
    {
        $items = [...array_map(fn (array $report): array => ['kind' => 'report_filed', 'at' => $report['sealed_at'],
            'business' => $report['business'], 'variance_pct' => $report['variance_pct']], $reports),
            ...array_map(fn (array $visit): array => ['kind' => 'visit_sealed', 'at' => $visit['sealed_at'], 'business' => $visit['business'],
                'outcome' => $visit['outcome'], 'link' => ['url' => route('auditor.jobs.show', ['assignment' => $visit['assignment_id']], false), 'method' => 'get']], $visits)];
        usort($items, fn (array $a, array $b): int => strcmp((string) $b['at'], (string) $a['at']));

        return array_slice($items, 0, 5);
    }
}
