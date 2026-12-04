<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * The Auditor Profile page (auditor-filing-v1, MVP-AUDITOR-SCR profile): the accreditation facts
 * and `allowed_actions` exactly as `AccreditationView` presents them, with the links and command
 * targets the page may use. Jobs done counts the partner's filed reports and the open-offers
 * badge comes from their work as Jobs reads it; the on-time share is their own track record. Facts
 * without a record yet stay null — the partner's firm and professional body and the
 * quality score — so the page
 * leaves them out rather than showing a stand-in. Every section of the design's menu is linked:
 * contact carries the account's own email, security whether two-factor sign-in is on, and legal
 * the engagement terms the partner accepted, and earnings the partner's platform fee shares; the
 * payout account, telemetry and the academy have no read yet and show an empty state.
 *
 * @phpstan-type Accreditation array{contract_version: string, identity_context_revision: int, server_time: string, standing: array<string, mixed>, accreditation: array{submission: array{status: string, id?: string}}&array<string, mixed>, availability: array<string, mixed>, allowed_actions: list<string>}
 *
 * @phpstan-import-type Summary from \App\Application\Auditor\GetAuditEngagementSummary
 * @phpstan-import-type AuditApplication from \App\Application\Business\Contracts\BusinessApplicationStore
 * @phpstan-import-type Earnings from \App\Application\Auditor\Contracts\AuditorEarningsStore
 * @phpstan-import-type Declaration from \App\Application\Auditor\Contracts\AuditAssignmentStore
 * @phpstan-import-type TrackRecord from \App\Application\Auditor\Contracts\AuditorFiledReportStore
 *
 * @phpstan-type Page array{accreditation: Accreditation, certificate_id: string|null, name: string, email: string, two_factor: bool, section: string, engagement: Summary, jobs: array{data: list<AuditApplication>, next_cursor: string|null}, filed: int, track_record?: TrackRecord, earnings: Earnings, independence?: list<Declaration>}
 */
class AuditorProfileResource extends JsonResource
{
    /** The design's Profile sections (Auditor.dc.html L3528–3536), in its menu order. */
    public const SECTIONS = ['earnings', 'contact', 'accreditation', 'payout', 'availability', 'independence', 'telemetry', 'security', 'learn', 'legal'];

    /** The everyday names a link may use for a section: personal details, the academy and the terms. */
    private const ALIASES = ['personal' => 'contact', 'academy' => 'learn', 'terms' => 'legal'];

    /** Where a request for no section, or an unknown one, lands. */
    private const DEFAULT_SECTION = 'accreditation';

    /** A syntactically valid request ID, swapped for the literal token the page fills in. */
    private const REQUEST_ID_PLACEHOLDER = '00000000-0000-0000-0000-000000000000';

    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var Page $page */
        $page = $this->resource;
        $data = $page['accreditation'];
        $prefix = $request->routeIs('api.*') ? 'api.v1.auditor.' : 'auditor.';
        $submission = $data['accreditation']['submission'];

        return [
            'contract_version' => $data['contract_version'],
            'identity_context_revision' => $data['identity_context_revision'],
            'server_time' => $data['server_time'],
            'allowed_actions' => $data['allowed_actions'],
            'engagement' => (new AuditorEngagementSummaryResource($page['engagement']))->resolve($request),
            'section' => in_array($section = self::ALIASES[$page['section']] ?? $page['section'], self::SECTIONS, true) ? $section : self::DEFAULT_SECTION,
            'auditor' => ['name' => $page['name'], 'firm' => null, 'accreditation' => null, 'avatar_url' => null, 'since_year' => $page['track_record']['since_year'] ?? null],
            'quality_score' => null,
            'on_time_pct' => $page['track_record']['on_time_pct'] ?? null,
            'jobs_done' => $page['filed'],
            'earnings' => AuditorPortfolioResource::earnings($page['earnings']),
            'contact' => ['email' => $page['email'], 'phone' => null, 'address' => $address = $data['availability']['address'] ?? null,
                'address_line' => is_array($address) ? self::addressLine($address) : null, 'update' => self::action($prefix.'address.update')],
            'provinces' => (array) config('rwanda.districts', []),
            'security' => ['two_factor' => $page['two_factor']],
            'accreditation' => $data['accreditation'],
            'standing' => $data['standing'],
            'availability' => [...$data['availability'], 'update' => self::action($prefix.'availability.update')],
            // The partner's own independence declarations, which they may change at any time (Erastus, 4 Dec 2026).
            'independence' => array_map(fn (array $declaration): array => ['business_id' => $declaration['business_id'], 'business' => $declaration['business'],
                'revision' => $declaration['revision'], 'current' => $declaration['current'], 'answers' => $declaration['answers'], 'conflict' => $declaration['conflict'],
                'blocked' => $declaration['blocked'], 'declared_at' => $declaration['versions'][0]['at'] ?? null,
                'update' => $prefix === 'auditor.' ? ['url' => route('auditor.independence.declare', ['business' => $declaration['business_id']], false), 'method' => 'post'] : null],
                array_values(array_filter($page['independence'] ?? [], fn (array $declaration): bool => $declaration['revision'] > 0))),
            'actions' => [
                'submit' => self::action($prefix.'accreditation.submit'),
                'renew' => self::action($prefix.'accreditation.renew'),
                'withdraw' => self::action($prefix.'accreditation.withdraw'),
            ],
            'open_jobs' => AuditorJobsResource::openJobs($page['jobs']),
            'links' => [
                'home' => self::link('auditor.home'),
                'jobs' => self::link('auditor.jobs.index'),
                'portfolio' => self::link('auditor.portfolio.index'),
                'profile' => self::link('auditor.profile'),
                'launcher' => self::link('dashboard'),
                'sections' => array_combine(self::SECTIONS, array_map(fn (string $section): array => $section === self::DEFAULT_SECTION
                    ? self::link('auditor.profile') : self::link('auditor.profile', ['section' => $section]), self::SECTIONS)),
                'security_settings' => self::link('security.edit'),
                'operation' => self::operationLink($prefix),
                'certificate' => $page['certificate_id'] === null ? null
                    : self::link($prefix.'accreditation.certificates.show', ['certificate' => $page['certificate_id']]),
                'submitted_certificate' => $submission['status'] === 'pending' && isset($submission['id'])
                    ? self::link($prefix.'accreditation.certificates.show', ['certificate' => $submission['id']]) : null,
            ],
        ];
    }

    /**
     * The Profile section a completed command continues to.
     *
     * @return array{url: string, method: 'get'}
     */
    public static function next(string $section): array
    {
        return self::link('auditor.profile', $section === self::DEFAULT_SECTION ? [] : ['section' => $section]);
    }

    /**
     * @param  array<string, string>  $parameters
     * @return array{url: string, method: 'get'}
     */
    private static function link(string $name, array $parameters = []): array
    {
        return ['url' => route($name, $parameters, false), 'method' => 'get'];
    }

    /** @return array{url: string, method: 'post'} */
    private static function action(string $name): array
    {
        return ['url' => route($name, [], false), 'method' => 'post'];
    }

    /**
     * The lookup for a recorded accreditation or availability command, with the literal token the
     * page fills in; Home shares it for its dispatch switch.
     *
     * @return array{url: string, method: 'get'}
     */
    public static function operationLink(string $prefix): array
    {
        $url = route($prefix.'operations.show', ['request_id' => self::REQUEST_ID_PLACEHOLDER], false);

        return ['url' => str_replace(self::REQUEST_ID_PLACEHOLDER, '{request_id}', $url), 'method' => 'get'];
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
