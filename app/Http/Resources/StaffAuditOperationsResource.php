<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * The Audit operations board: one row per audit in play, at the stage it is in. An audit no partner
 * has accepted is waiting to be offered, offered (with the partner's accept-by deadline) or with
 * Audit Operations because nobody can take it; an accepted one carries its report's state from the
 * register. A row past its due date and not yet sealed is late. Each row opens its Business's page,
 * where every audit decision is taken, for staff who may see Businesses, and may remind whoever
 * owes the next step as Reports oversight does.
 *
 * @phpstan-import-type RegisterRow from \App\Application\Auditor\Contracts\AuditReportRegisterStore
 * @phpstan-import-type WaitingRow from \App\Application\Auditor\Contracts\AuditReportRegisterStore
 *
 * @phpstan-type Page array{waiting: list<WaitingRow>, register: list<RegisterRow>, tab: string, roles: list<string>, permissions: list<string>}
 * @phpstan-type Row array{id: string, business_id: string, business: string, kind: 'flash'|'monthly', period: string|null, stage: string,
 *     auditor: string|null, due_at: string|null, accept_by: string|null, cosign_by: string|null, late: bool, owes: 'auditor'|'business'|null,
 *     reminded_at: string|null, remind: array{url: string, method: string}|null, statement_review: bool}
 */
class StaffAuditOperationsResource extends JsonResource
{
    /** The stages before a partner accepts. */
    private const array DISPATCHING = ['waiting', 'offered', 'needs_partner'];

    /** The stage of each audit no partner has accepted yet, by its assignment status. */
    private const array WAITING = ['pending' => 'waiting', 'offered' => 'offered', 'operations' => 'needs_partner'];

    /** The report states while the partner owes the next step. */
    private const array FIELDWORK = ['not_started', 'in_progress', 'overdue', 'returned'];

    /** The report states after the seal and before it is published. */
    private const array COSIGN = ['sealed', 'awaiting_cosign', 'disputed', 'escalated'];

    /** The stages that are finished. */
    private const array DONE = ['published', 'amended', 'withdrawn'];

    /** Each tab and the stages it lists; `needs_action` also lists every late row. */
    public const array TABS = [
        'needs_action' => ['needs_partner', 'overdue', 'returned', 'disputed', 'escalated'],
        'flash' => null,
        'dispatching' => self::DISPATCHING,
        'fieldwork' => self::FIELDWORK,
        'cosign' => self::COSIGN,
        'sealed' => ['published', 'amended'],
        'all' => null,
    ];

    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var Page $page */
        $page = $this->resource;
        $manage = in_array('audit.assignments.manage', $page['permissions'], true);
        $workspace = in_array('businesses.view', $page['permissions'], true);
        $now = CarbonImmutable::now();
        $late = fn (?string $due, string $stage): bool => $due !== null && ! in_array($stage, [...self::COSIGN, ...self::DONE], true) && CarbonImmutable::parse($due)->lessThan($now);

        /** @var list<Row> $rows */
        $rows = [];
        foreach ($page['waiting'] as $row) {
            $stage = self::WAITING[$row['status']];
            $rows[] = ['id' => $row['assignment_id'], 'business_id' => $row['business_id'], 'business' => $row['business'], 'kind' => $row['kind'],
                'period' => $row['period'], 'stage' => $stage, 'auditor' => $row['auditor'], 'due_at' => $row['due_at'], 'accept_by' => $row['accept_by'],
                'cosign_by' => null, 'late' => $late($row['due_at'], $stage), 'owes' => null, 'reminded_at' => null, 'remind' => null,
                'statement_review' => $row['statement_review']];
        }
        foreach ($page['register'] as $row) {
            $rows[] = ['id' => $row['assignment_id'], 'business_id' => $row['business_id'], 'business' => $row['business'], 'kind' => $row['kind'],
                'period' => $row['period'], 'stage' => $row['status'], 'auditor' => $row['auditor'], 'due_at' => $row['due_at'], 'accept_by' => null,
                'cosign_by' => $row['cosign_by'], 'late' => $late($row['due_at'], $row['status']), 'owes' => $row['owes'], 'reminded_at' => $row['reminded_at'],
                'remind' => $manage ? StaffAuditReportRegisterResource::remind($row['assignment_id'], $row['owes'], $row['reminded_at']) : null,
                'statement_review' => $row['statement_review']];
        }

        $in = fn (string $tab): array => array_values(array_filter($rows, fn (array $row): bool => match ($tab) {
            'needs_action' => $row['late'] || in_array($row['stage'], self::TABS['needs_action'], true),
            'flash' => $row['kind'] === 'flash' && ! in_array($row['stage'], self::DONE, true),
            'all' => true,
            default => in_array($row['stage'], self::TABS[$tab] ?? [], true),
        }));
        $present = fn (array $row): array => [
            'id' => $row['id'], 'business' => $row['business'], 'kind' => $row['kind'],
            // A statement review checks the figures the Business saved; the routine month it was opened under means nothing to staff (#968).
            'purpose' => $row['statement_review'] ? 'statement_review' : ($row['kind'] === 'flash' ? 'flash' : 'monthly'),
            'period' => $row['period'] === null || $row['statement_review'] ? null : $row['period'].'-01', 'stage' => $row['stage'], 'auditor' => $row['auditor'],
            'due_at' => $row['due_at'], 'accept_by' => $row['accept_by'], 'cosign_by' => $row['cosign_by'], 'late' => $row['late'],
            'owes' => $row['owes'], 'reminded_at' => $row['reminded_at'],
            'links' => ['workspace' => $workspace ? ['url' => route('staff.businesses.show', ['business' => $row['business_id']], false), 'method' => 'get'] : null,
                'remind' => $row['remind']]];
        $tab = array_key_exists($page['tab'], self::TABS) ? $page['tab'] : 'needs_action';

        return ['contract_version' => 'staff-audit-operations-v1', 'server_time' => now()->toIso8601String(),
            'viewer' => (new StaffViewerResource($page['roles']))->resolve($request),
            'nav' => (new StaffNavigationResource($page['permissions']))->resolve($request),
            'badges' => ['applications' => null, 'disbursements' => null], 'search' => '',
            'stats' => array_map(fn (string $key): array => ['key' => $key, 'value' => ['kind' => 'count', 'value' => count($in($key))]],
                ['needs_action', 'flash', 'dispatching', 'cosign']),
            'tabs' => array_map(fn (string $key): array => ['key' => $key, 'count' => count($in($key)),
                'link' => ['url' => route('staff.audits.index', $key === 'needs_action' ? [] : ['tab' => $key], false), 'method' => 'get'],
                'active' => $key === $tab], array_keys(self::TABS)),
            'rows' => array_map($present, $in($tab)),
            'links' => ['reports' => ['url' => route('staff.reports.index', [], false), 'method' => 'get']]];
    }
}
