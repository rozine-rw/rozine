<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Auditor\BrowseAuditorDirectory;
use App\Application\Auditor\GetAuditorCoverage;
use App\Application\Auditor\ListAuditorDeclarations;
use App\Application\Auditor\RecordAuditorStanding;
use App\Application\Auditor\RuleAuditorIndependence;
use App\Application\Identity\Contracts\AccountFreezes;
use App\Application\Identity\GetStaffAccess;
use App\Application\Identity\ReviewRoleApplications;
use App\Http\Requests\Staff\DecideAuditorLicenceRequest;
use App\Http\Requests\Staff\ListAuditorDirectoryRequest;
use App\Http\Requests\Staff\RuleAuditorIndependenceRequest;
use App\Http\Resources\OperationResource;
use App\Http\Resources\StaffAuditorDirectoryResource;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The designed Audit Partner network (`audit.partners.verify`): every partner with their standing
 * and engagements, and one partner's 360, where staff verify or reject a licence submission with a
 * reason through the existing accreditation review. A recorded refusal returns to the reason stage.
 * The 360 also shows the partner's registered address and the districts they accept, which audit
 * dispatch matches a Business's district against (Erastus, 24 Nov 2026: no office verification).
 */
class StaffAuditorDirectoryController extends Controller
{
    /** The design's directory shows the first sixty matches and says how many more there are. */
    private const LIMIT = 60;

    /** The accreditation rules' version, as the review records it. */
    private const POLICY_VERSION = 'engineering-2026-09-23.4';

    /** Refusals in the words the reason stage shows. */
    private const MESSAGES = [
        'VERSION_CONFLICT' => "This partner's record changed since you opened it. Review it again.",
        'ACCREDITATION_SUBMISSION_STALE' => 'This licence submission is no longer waiting for review.',
        'ACCREDITATION_SUBMISSION_EXPIRED' => 'This certificate has already expired. Reject it so the partner can submit a current one.',
        'IDEMPOTENCY_CONFLICT' => 'That request was already used for different details. Try again.',
    ];

    private const RULING_MESSAGES = [
        'AUDITOR_NOT_FOUND' => 'This partner was not found.',
        'AUDITOR_NOT_BLOCKED' => 'This partner is not blocked at that business.',
        'AUDITOR_INDEPENDENCE_NOT_FOUND' => 'This partner has not declared at that business yet.',
        'IDEMPOTENCY_CONFLICT' => 'That request was already used for different details. Try again.',
    ];

    public function __construct(private BrowseAuditorDirectory $directory, private AccountFreezes $freezes, private ListAuditorDeclarations $declarations) {}

    public function index(ListAuditorDirectoryRequest $request, GetStaffAccess $access, GetAuditorCoverage $coverage, ReviewRoleApplications $applications): Response|StaffAuditorDirectoryResource
    {
        return $this->page($request, $access, $coverage, $applications, null);
    }

    /**
     * One Audit Partner's full-page workspace (Erastus, 3 Dec 2026): the same 360, licence decision,
     * coverage and freeze as the directory's drawer, laid out on their own page. The licence queue's
     * approve and reject open it on that decision. A partner the viewer can't see is not found.
     */
    public function show(ListAuditorDirectoryRequest $request, GetStaffAccess $access, GetAuditorCoverage $coverage, ReviewRoleApplications $applications,
        string $auditor): Response
    {
        /** @var Response $page */
        $page = $this->page($request, $access, $coverage, $applications, $auditor);

        return $page;
    }

    private function page(ListAuditorDirectoryRequest $request, GetStaffAccess $access, GetAuditorCoverage $coverage, ReviewRoleApplications $applications,
        ?string $workspace): Response|StaffAuditorDirectoryResource
    {
        $actorId = (int) $request->user()?->getAuthIdentifier();
        /** @var 'all'|'active'|'pending'|'licence_expired' $chip */
        $chip = (string) $request->validated('chip', 'all');
        $search = trim((string) $request->validated('q', ''));
        $selected = $workspace ?? $request->validated('auditor');
        $staff = $access->handle($actorId);
        $partner = $selected === null ? null : $this->directory->partner($actorId, (string) $selected);
        abort_if($workspace !== null && $partner === null, 404);

        $directory = $this->directory->directory($actorId, $chip, $search, self::LIMIT);
        $resource = new StaffAuditorDirectoryResource([...$directory,
            'chip' => $chip, 'search' => $search, 'partner' => $partner,
            'coverage' => $partner === null || ! in_array('audit.partners.verify', $staff['allowed_actions'], true)
                ? null : $coverage->handle($actorId, $partner['row']['party_id']),
            'independence' => $partner === null || ! in_array('audit.partners.verify', $staff['allowed_actions'], true)
                ? null : $this->declarations->partner($actorId, $partner['row']['party_id']),
            'decide' => $request->validated('decide'),
            'freeze' => $partner === null ? null : ['freeze' => $this->freezes->current($partner['row']['party_id']), 'trail' => $this->freezes->trail($partner['row']['party_id'])],
            'frozen' => $this->freezes->frozen(array_column($directory['rows'], 'party_id')),
            'roles' => $staff['roles'], 'permissions' => $staff['allowed_actions']]);

        if ($request->routeIs('api.*')) {
            return $resource;
        }
        if ($workspace !== null) {
            return Inertia::render('admin/party-workspace', [...$resource->resolve($request),
                'links' => ['directory' => ['url' => route('staff.auditors.index', [], false), 'method' => 'get']]]);
        }
        $tab = (string) $request->query('kyb', 'submitted');
        $selectedApplication = $request->query('application');

        return Inertia::render('admin/parties', [...$resource->resolve($request), ...$applications->page($actorId, 'auditor',
            in_array('audit.partners.verify', $staff['allowed_actions'], true), $tab, is_string($selectedApplication) ? $selectedApplication : null),
            'applications_close' => route('staff.auditors.index', ['kyb' => $tab])]);
    }

    /**
     * Verify or reject the waiting licence. The reviewer states the register check in their reason as
     * they decide, so the check is recorded at this moment and its reference is this decision.
     */
    public function decide(DecideAuditorLicenceRequest $request, RecordAuditorStanding $standing): RedirectResponse|OperationResource
    {
        $partyId = (string) $request->route('party');
        $requestId = (string) $request->validated('request_id');
        $result = $standing->handle((int) $request->user()?->getAuthIdentifier(), $partyId, (int) $request->validated('expected_revision'),
            (string) $request->route('decision'), (string) $request->validated('submission_id'), now('UTC')->format('Y-m-d\TH:i:s\Z'),
            'admin-console:'.$requestId, (string) $request->validated('reason'), $requestId);
        if ($request->routeIs('api.*')) {
            return OperationResource::fromResult($result, self::POLICY_VERSION);
        }
        if ($result['status'] !== 'completed') {
            throw ValidationException::withMessages(['reason' => [self::MESSAGES[$result['code']] ?? 'We could not record this decision. Try again.']]);
        }

        return redirect()->route('staff.auditors.show', ['auditor' => $partyId]);
    }

    /**
     * Compliance's veto (Erastus, 4 Dec 2026): block the partner from one Business's audits, lift the
     * block, or flag their declaration there as false. A job they hold there moves on to the next partner.
     */
    public function rule(RuleAuditorIndependenceRequest $request, RuleAuditorIndependence $rulings): RedirectResponse
    {
        $partyId = (string) $request->route('auditor');
        $result = $rulings->handle((int) $request->user()?->getAuthIdentifier(), (string) $request->route('business'), $partyId,
            (string) $request->validated('kind'), (string) $request->validated('reason'), (string) $request->validated('request_id'));
        if ($result['status'] !== 'completed') {
            throw ValidationException::withMessages(['independence' => [self::RULING_MESSAGES[$result['code']] ?? 'We could not record this ruling. Try again.']]);
        }

        return redirect()->route('staff.auditors.show', ['auditor' => $partyId]);
    }
}
