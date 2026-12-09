<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @phpstan-import-type AuditApplication from \App\Application\Business\Contracts\BusinessApplicationStore
 * @phpstan-import-type Summary from \App\Application\Auditor\GetAuditEngagementSummary
 * @phpstan-import-type State from \App\Domain\Auditor\AccreditationProfile
 *
 * @phpstan-type Coverage array{accepting: bool, districts: list<string>, max_jobs_per_week: int}
 * @phpstan-type Page array{data: list<AuditApplication>, next_cursor: string|null, identity_context_revision: int, limit: int, engagement: Summary, coverage?: Coverage}
 *
 * `coverage` is what dispatch matches the partner on: whether they accept audits, the districts
 * they accept and their weekly limit. The file's background list carries none, so it reads null there.
 */
class AuditorJobsResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var Page $page */
        $page = $this->resource;
        $eligible = [];
        $assigned = [];
        $monthly = ['windows' => [], 'reports' => [], 'desk_reviews' => []];
        foreach ($page['data'] as $record) {
            $job = self::job($record);
            if ($job['state'] === 'offered') {
                $eligible[] = [...$job, 'sector' => self::sector($record['work']['business']['industry']),
                    'offered_at' => $record['work']['assignment']['offered_at'], 'requested' => self::money($record['application']['target'] ?? null),
                    'term_months' => $record['application']['term_months'] ?? null, 'dscr' => null, 'map' => null,
                    'link' => self::link('auditor.jobs.show', ['assignment' => $job['id']]), 'actions' => self::actions($request, $job['id'])];
            } else {
                $report = $record['work']['report'] ?? null;
                $assigned[] = [...array_diff_key($job, ['independence' => true]), 'step' => null, 'steps' => null,
                    'status' => ($report['status'] ?? null) === 'sealed' ? 'awaiting_cosign'
                        : ($job['deadline'] !== null && $job['deadline']['due_at'] <= now('UTC')->format('Y-m-d\TH:i:s\Z') ? 'overdue' : 'in_progress'),
                    'link' => self::link('auditor.jobs.show', ['assignment' => $job['id']])];
                // A statement review is not a monthly visit, so it has no window or report to sort (#511).
                if ($job['kind'] === 'monthly' && $record['work']['assignment']['purpose'] === 'monthly') {
                    $monthly = self::monthly($monthly, $record, $job);
                }
            }
        }

        return [...self::envelope($page['identity_context_revision']), 'flash_hours' => 24,
            'engagement' => (new AuditorEngagementSummaryResource($page['engagement']))->resolve($request), 'coverage' => $page['coverage'] ?? null,
            'eligible' => $eligible, 'assigned' => $assigned, 'monthly' => array_merge(...array_values($monthly)) === [] ? null : $monthly,
            'decline_options' => self::declineOptions(), 'outcome' => null, 'links' => self::links($request),
            'pagination' => self::pagination($request, 'jobs.index', $page['next_cursor'], $page['limit'])];
    }

    /**
     * Sorts one monthly visit the partner holds into the design's monthly section (L245–318): a
     * window not yet opened, a report on the clock (sealed by the window's due date, then awaiting
     * the Business's co-signature), or a report the Business disputed, which sits read-only under
     * desk review until Rozine resolves it. Cash flow figures are not stated here; the report
     * itself shows them once its statements step reads them.
     *
     * @param  array{windows: list<array<string, mixed>>, reports: list<array<string, mixed>>, desk_reviews: list<array<string, mixed>>}  $monthly
     * @param  AuditApplication  $record
     * @param  array{id: string, business: string, deadline: array{due_at: string}|null}  $job
     * @return array{windows: list<array<string, mixed>>, reports: list<array<string, mixed>>, desk_reviews: list<array<string, mixed>>}
     */
    private static function monthly(array $monthly, array $record, array $job): array
    {
        $report = $record['work']['report'] ?? null;
        $period = $record['work']['assignment']['period'];
        $month = $period === null ? null : $period.'-01';
        $title = $record['application']['title'] ?? '';
        $note = $title === '' ? $job['business'] : $title;
        if ($report === null) {
            $monthly['windows'][] = ['id' => $job['id'], 'note_title' => $note, 'note_id' => null, 'business' => $job['business'],
                'month' => $month, 'link' => self::link('auditor.jobs.show', ['assignment' => $job['id']])];
        } elseif (in_array($report['publication_status'], ['disputed', 'escalated'], true)) {
            $monthly['desk_reviews'][] = ['id' => $report['id'], 'business' => $job['business'], 'month' => $month,
                'status' => $report['publication_status'], 'variance_pct' => $report['variance_pct'] ?? null, 'proofs' => $report['proofs'] ?? 0,
                'link' => self::link('auditor.reports.show', ['report' => $report['id']])];
        } else {
            $due = $report['due_at'] ?? null;
            $sealed = $report['status'] === 'sealed';
            $monthly['reports'][] = ['id' => $report['id'], 'business' => $job['business'], 'sector' => self::sector($record['work']['business']['industry']),
                'note_title' => $note, 'due_on' => $due, 'status' => $sealed ? 'awaiting_cosign'
                    : ($due !== null && $due <= now('UTC')->format('Y-m-d\TH:i:s\Z') ? 'overdue' : 'in_progress'),
                'inflow' => null, 'outflow' => null, 'cover' => null, 'link' => self::link('auditor.reports.show', ['report' => $report['id']])];
        }

        return $monthly;
    }

    /**
     * @param  State  $state
     * @return Coverage
     */
    public static function coverage(array $state): array
    {
        return ['accepting' => $state['accepting'], 'districts' => $state['districts'], 'max_jobs_per_week' => $state['max_jobs_per_week']];
    }

    /** @return array<string, mixed> */
    public static function envelope(int $contextRevision): array
    {
        return ['contract_version' => 'auditor-filing-v1', 'identity_context_revision' => $contextRevision,
            'server_time' => now()->toIso8601String(), 'allowed_actions' => []];
    }

    /**
     * @param  AuditApplication  $record
     * @return array{id: string, revision: int, kind: string, purpose: string, business: string, district: string, state: string, deadline: array{due_at: string}|null, accept_by: string|null, complete_by: string|null, reassigned_from: null, allowed_actions: list<string>, independence: array<string, mixed>|null}
     */
    public static function job(array $record): array
    {
        $assignment = $record['work']['assignment'];
        $accepted = $assignment['status'] === 'accepted';
        // A completed job (a sealed on-site visit) is the partner's work, not an offer: no clock to accept by.
        $held = $accepted || $assignment['status'] === 'completed';
        $due = $assignment['kind'] === 'flash' ? $assignment['complete_by'] : $assignment['visit_by'];

        return ['id' => $assignment['id'], 'revision' => $assignment['revision'], 'kind' => $assignment['kind'] === 'routine' ? 'monthly' : 'flash',
            // A statement review is a routine engagement too, but a desk review: the card names it as such (QA #1001).
            'purpose' => $assignment['purpose'],
            'business' => $record['work']['business']['name'], 'district' => $record['work']['business']['district'],
            'state' => $held ? 'assigned' : 'offered', 'deadline' => $accepted && $due !== null ? ['due_at' => $due] : null,
            'accept_by' => $held ? null : $assignment['accept_by'], 'complete_by' => $assignment['complete_by'],
            'reassigned_from' => null, 'allowed_actions' => $assignment['allowed_actions'],
            // What accepting asks of the partner: their declaration, or one tick that nothing has changed (Erastus, 4 Dec 2026).
            'independence' => $held ? null : ($assignment['independence'] ?? null)];
    }

    /**
     * A finding's whole-number figures grouped for reading: "38000000" reads "38,000,000" and
     * "-1600000" reads "-1,600,000". Only the displayed sentence changes; the sealed values and
     * their digest do not. Anything else, such as an observed status, is left as it is.
     *
     * @param  array<string, mixed>  $values
     * @return array<string, mixed>
     */
    public static function figures(array $values): array
    {
        return array_map(function (mixed $value): mixed {
            if (! is_string($value) || preg_match('/^-?\d+$/', $value) !== 1) {
                return $value;
            }
            $digits = ltrim($value, '-');

            return ($digits === $value ? '' : '-').preg_replace('/\B(?=(\d{3})+(?!\d))/', ',', $digits);
        }, $values);
    }

    /** @return array{currency: 'RWF', amount: string}|null */
    public static function money(?string $amount): ?array
    {
        return $amount === null ? null : ['currency' => 'RWF', 'amount' => $amount];
    }

    public static function sector(string $industry): ?string
    {
        $sector = strtolower(trim($industry));

        return in_array($sector, ['agriculture', 'logistics', 'manufacturing', 'retail', 'energy', 'technology', 'services'], true) ? $sector : null;
    }

    /** @return list<array{code: string, label: string, requires_explanation: bool}> */
    public static function declineOptions(): array
    {
        return [
            ['code' => 'unavailable', 'label' => __('Unavailable'), 'requires_explanation' => false],
            ['code' => 'capacity', 'label' => __('At capacity'), 'requires_explanation' => false],
            ['code' => 'location', 'label' => __('Location'), 'requires_explanation' => false],
            ['code' => 'other', 'label' => __('Other'), 'requires_explanation' => true],
        ];
    }

    /** @return array<string, array{url: string, method: 'post'}> */
    public static function actions(Request $request, string $assignmentId): array
    {
        $actions = [];
        foreach (['accept', 'decline', 'conflict'] as $decision) {
            $actions[$decision] = ['url' => route(self::prefix($request).'jobs.'.$decision, ['assignment' => $assignmentId], false), 'method' => 'post'];
        }

        return $actions;
    }

    /** @return array<string, array{url: string, method: 'get'}|null> */
    public static function links(Request $request): array
    {
        $placeholder = '00000000-0000-0000-0000-000000000000';
        $operation = self::link(self::prefix($request).'jobs.operations.show', ['request_id' => $placeholder]);
        $operation['url'] = str_replace($placeholder, '{request_id}', $operation['url']);

        return ['home' => $request->routeIs('api.*') ? null : self::link('auditor.home'), 'jobs' => self::link(self::prefix($request).'jobs.index'),
            'portfolio' => $request->routeIs('api.*') ? null : self::link('auditor.portfolio.index'),
            'profile' => self::link(self::prefix($request).'profile'), 'launcher' => self::link($request->routeIs('api.*') ? 'api.v1.identity.show' : 'dashboard'),
            'conflicts' => self::link(self::prefix($request).'conflicts.index'), 'operation' => $operation];
    }

    /**
     * Open offers on a read of the partner's work, for the Jobs tab badge. They are counted only
     * when the read holds all of that work (no next page); otherwise the count is 0 and the badge
     * stays hidden, so a page's share is never shown as the total.
     *
     * @param  array{data: list<AuditApplication>, next_cursor: string|null}  $work
     */
    public static function openJobs(array $work): int
    {
        return $work['next_cursor'] !== null ? 0
            : count(array_filter($work['data'], fn (array $record): bool => $record['work']['assignment']['status'] !== 'accepted'));
    }

    /** @return array{next: array{url: string, method: 'get'}|null} */
    public static function pagination(Request $request, string $route, ?string $cursor, int $limit): array
    {
        return ['next' => $cursor === null ? null : self::link(self::prefix($request).$route, ['before' => $cursor, 'limit' => $limit])];
    }

    /**
     * @param  array<string, string|int>  $parameters
     * @return array{url: string, method: 'get'}
     */
    public static function link(string $route, array $parameters = []): array
    {
        return ['url' => route($route, $parameters, false), 'method' => 'get'];
    }

    private static function prefix(Request $request): string
    {
        return $request->routeIs('api.*') ? 'api.v1.auditor.' : 'auditor.';
    }
}
