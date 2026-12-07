<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * A Business's notices for its bell panel, in the same shape as the Investor's: each notice's kind
 * and facts for the client to word, the link to the screen that already holds its record, and the
 * action that marks it read.
 *
 * @phpstan-import-type Notice from \App\Application\Identity\Contracts\PartyNotices
 */
class BusinessNoticesResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var array{unread: int, notices: list<Notice>, business_id: string} $inbox */
        $inbox = $this->resource;
        $prefix = $request->routeIs('api.*') ? 'api.v1.' : '';
        $business = $inbox['business_id'];

        return ['unread' => $inbox['unread'], 'server_time' => now()->toIso8601String(),
            'notices' => array_map(fn (array $notice): array => [...$notice,
                'link' => ['url' => match ($notice['kind']) {
                    'business.application_approved' => route($prefix.'business.applications.publish.show',
                        ['business' => $business, 'application' => (string) $notice['facts']['application_id']], false),
                    'business.application_closed' => route('business.show', ['business' => $business], false),
                    'business.report_sealed', 'business.report_review_closing' => route($prefix.'business.audit-reports.show',
                        ['business' => $business, 'report' => (string) $notice['facts']['report_id']], false),
                    'business.raise_refresh_due' => route($prefix.'business.applications.publish.show',
                        ['business' => $business, 'application' => (string) $notice['facts']['application_id']], false),
                    'business.raise_expired', 'business.raise_funded', 'business.raise_opened', 'business.raise_cancelled_missed_final', 'business.disbursement_sent' => route($prefix.'business.campaigns.show', ['business' => $business, 'campaign' => (string) $notice['facts']['campaign_id']], false),
                    'business.reporting_window_open' => route('business.audit-prep', ['business' => $business], false),
                    'business.waitlist_joined', 'business.waitlist_rescheduled', 'business.waitlist_released' => route('business.show', ['business' => $business], false),
                    'business.readiness_stage_changed', 'business.readiness_requirement_due', 'business.readiness_requirement_closing',
                    'business.readiness_requirement_overdue' => route('business.readiness', ['business' => $business], false),
                    'business.visit_ready_open', 'business.visit_ready_reminder' => route('business.repayments.show', ['business' => $business], false),
                    'business.repayment_received' => route($prefix.'business.wallet.show', ['business' => $business, 'receipt' => (string) $notice['facts']['repayment_id']], false),
                    'support.complaint_acknowledged', 'support.complaint_answered', 'support.complaint_resolved' => route('business.profile', ['business' => $business, 'section' => 'support'], false),
                    default => route($prefix.'business.wallet.show', ['business' => $business], false),
                }, 'method' => 'get'],
                'read_action' => $notice['read'] ? null
                    : ['url' => route($prefix.'business.notices.read', ['business' => $business, 'notice' => $notice['id']], false), 'method' => 'post'],
            ], $inbox['notices']),
            'actions' => ['read_all' => $inbox['unread'] === 0 ? null : ['url' => route($prefix.'business.notices.read_all', ['business' => $business], false), 'method' => 'post']]];
    }
}
