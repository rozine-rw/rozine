<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Http\Controllers\StaffSectionController;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Route;

/**
 * The live Admin console sections for a viewer's staff permissions, keyed as the console frame
 * names them. The staff home and every console page build their navigation here. A live section
 * (a queue or a directory) is linked wherever the viewer holds the permission its page checks;
 * every other design section links to its pending page, so the sidebar always matches the design.
 * The server still authorizes each visit.
 */
class StaffNavigationResource extends JsonResource
{
    /**
     * The Dashboard and Staff & Roles are for every enabled staff member (`admin.open`). Activity &
     * Audit names participants and their identity decisions, so it takes the supervisory
     * `investors.verify` that already reads Investors' identity history, as does Users, which lists
     * every account with its roles and KYC state.
     *
     * @var array<string, array{permission: string, route: string}>
     */
    private const SECTIONS = [
        'today' => ['permission' => 'admin.open', 'route' => 'staff.dashboard'],
        // What each staff member and role has waiting (Erastus, 23 Dec 2026), for every staff member.
        'tasks' => ['permission' => 'admin.open', 'route' => 'staff.tasks.index'],
        'staff' => ['permission' => 'admin.open', 'route' => 'staff.staff.index'],
        'events' => ['permission' => 'activity.view', 'route' => 'staff.events.index'],
        'investors' => ['permission' => 'investors.verify', 'route' => 'staff.investors.index'],
        'users' => ['permission' => 'investors.verify', 'route' => 'staff.users.index'],
        // Institutions are reviewed with business KYB, so whoever verifies Businesses sees them (27 Nov 2026).
        'institutions' => ['permission' => 'businesses.verify', 'route' => 'staff.institutions.index'],
        'businesses' => ['permission' => 'businesses.view', 'route' => 'staff.businesses.index'],
        'auditors' => ['permission' => 'audit.partners.verify', 'route' => 'staff.auditors.index'],
        'applications' => ['permission' => 'applications.review', 'route' => 'staff.applications.index'],
        'disbursements' => ['permission' => 'disbursements.view', 'route' => 'staff.disbursements.index'],
        'reconciliation' => ['permission' => 'reconciliation.view', 'route' => 'staff.reconciliation.index'],
        'ledger' => ['permission' => 'ledger.view', 'route' => 'staff.ledger.index'],
        'exceptions' => ['permission' => 'exceptions.view', 'route' => 'staff.exceptions.index'],
        'primary_market' => ['permission' => 'primary.view', 'route' => 'staff.primary-market.index'],
        // BRS v4.1 ADM-R10: whether investor money and business raises are in balance.
        'market_balance' => ['permission' => 'primary.view', 'route' => 'staff.market-balance.index'],
        'notes' => ['permission' => 'primary.view', 'route' => 'staff.notes.index'],
        'payments' => ['permission' => 'payments.view', 'route' => 'staff.payments.index'],
        'repayments' => ['permission' => 'payments.view', 'route' => 'staff.repayments.index'],
        // Arrears and defaults sit in the Risk Center, from the same servicing read (#815).
        'arrears' => ['permission' => 'payments.view', 'route' => 'staff.arrears.index'],
        'coverage' => ['permission' => 'audit.partners.verify', 'route' => 'staff.coverage.index'],
        'audits' => ['permission' => 'audit.reports.view', 'route' => 'staff.audits.index'],
        'reports' => ['permission' => 'audit.reports.view', 'route' => 'staff.reports.index'],
        'complaints' => ['permission' => 'complaints.answer', 'route' => 'staff.complaints.index'],
        // BRS v4.2 OD-33: personal-data copy and deletion requests, with the data inventory.
        'personal_data' => ['permission' => 'personal_data.handle', 'route' => 'staff.personal-data.index'],
        'system_health' => ['permission' => 'health.view', 'route' => 'staff.system-health.index'],
        // BRS v4.1 ADM-R13: map, nearby alerts and perks, with the market's other figures.
        'map_perks' => ['permission' => 'primary.view', 'route' => 'staff.map-perks.index'],
        // BRS v4.1 ADM-R11: how fast raises fill and pay out, and where they slow down.
        'raise_flow' => ['permission' => 'primary.view', 'route' => 'staff.raise-flow.index'],
        // BRS v4.1 ADM-R12: every measure promised to the CMA, with its target and 12-week trend.
        'sandbox_measures' => ['permission' => 'primary.view', 'route' => 'staff.sandbox-measures.index'],
    ];

    /** @return array<string, array{url: string, method: string}|null> */
    public function toArray(Request $request): array
    {
        /** @var list<string> $permissions */
        $permissions = $this->resource;
        $prefix = $request->routeIs('api.*') ? 'api.v1.' : '';
        $links = ['launcher' => ['url' => route('dashboard', [], false), 'method' => 'get']];
        foreach (self::SECTIONS as $section => $source) {
            // A web-only screen (Notes) has no API route, so a token sees no link to it.
            $links[$section] = in_array($source['permission'], $permissions, true) && Route::has($prefix.$source['route'])
                ? ['url' => route($prefix.$source['route'], [], false), 'method' => 'get'] : null;
        }

        // Every other design section opens its pending page until its screen is wired. Payments is
        // the Payment Center, else the disbursement queue (hidden for anyone who sees neither), Finance is reconciliation, Risk Center the exceptions, Compliance the investor identity review
        // queue and Messaging its History tab, for whoever may see them. These are web pages, so
        // they keep web URLs.
        $pendingPage = fn (string $slug): array => ['url' => route('staff.sections.show', ['section' => $slug], false), 'method' => 'get'];
        $pending = [];
        foreach (StaffSectionController::SECTIONS as $slug => $section) {
            $pending[$section] = $pendingPage($slug);
        }
        // KYC is decided in the Users drawer only (Erastus, 23 Nov 2026), so the web Compliance link opens
        // the Users list filtered to identities waiting for review; the API keeps its review queue.
        $compliance = in_array('investors.verify', $permissions, true)
            ? ['url' => $prefix === '' ? route('staff.users.index', ['kyc' => 'in_review'], false)
                : route($prefix.'staff.investor-verifications.index', [], false), 'method' => 'get'] : $pendingPage('compliance');
        // The staging mail testers page exists only on staging (the `uat` isolation profile), for
        // whoever may manage the list; it sits in the console group of the sidebar.
        $mailTesters = $prefix === '' && app()->environment(['staging', 'uat']) && in_array('staging.mail.testers.manage', $permissions, true)
            ? ['url' => route('staff.staging-mail-testers.index', [], false), 'method' => 'get'] : null;

        return [...$links, ...array_diff_key($pending, $links),
            'payments' => $links['payments'] ?? $links['disbursements'] ?? null, 'finance' => $pendingPage('finance'),
            'risk' => $links['exceptions'] ?? $pendingPage('risk'), 'compliance' => $compliance,
            'messaging' => in_array('messaging.view', $permissions, true)
                ? ['url' => route($prefix.'staff.messaging.index', [], false), 'method' => 'get'] : $pendingPage('messaging'),
            'mail_testers' => $mailTesters,
            // The old Business and Auditor access requests page (#616) is retired from the console:
            // business KYB is decided on Businesses and auditor licences on Auditors (Erastus, 23 Nov 2026).
            'access_requests' => null];
    }
}
