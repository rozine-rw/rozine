<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Identity\LegalDocuments;
use App\Application\Identity\ListInvestorComplaints;
use App\Application\Map\NearbyAlerts;
use App\Application\Primary\GetInvestorDeals;
use App\Application\Primary\GetInvestorProfile;
use App\Application\Primary\ManageAutomaticInvesting;
use App\Application\Wallet\LinkPayoutAccount;
use App\Application\Wallet\UnlinkPayoutAccount;
use App\Http\Requests\Investor\LinkPayoutAccountRequest;
use App\Http\Requests\Investor\SaveAutomaticInvestingRequest;
use App\Http\Requests\Investor\ShowProfileRequest;
use App\Http\Requests\Investor\UnlinkPayoutAccountRequest;
use App\Http\Resources\InvestorProfileResource;
use App\Http\Resources\InvestorVerifiedResource;
use Carbon\CarbonInterface;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The Investor Profile (`investor.profile`) and the "You're verified" page its verification row
 * opens once the identity is verified (`investor.verified`), web pages only. The account's own
 * name, email, creation date and whether two-factor sign-in is on come from the authenticated
 * user, as the Auditor profile reads its name. Linked accounts are linked and unlinked from the
 * profile with plain Inertia forms; a refusal comes back as form errors on the same section. The
 * Automatic investing section (Auto-Deploy for an institution, BRS v4.1 INV-R04) reads and saves the
 * investor's settings the same way.
 */
class InvestorProfileController extends Controller
{
    /** Refusals that are not about one field, in the words the page shows. */
    private const MESSAGES = [
        'POLICY_INPUT_REQUIRED' => 'Accounts cannot be linked yet. Try again later.',
        'SYNTHETIC_TESTER_REQUIRED' => 'Only approved testers can link accounts on this test site.',
        'PAYOUT_ACCOUNT_NOT_FOUND' => 'That account is no longer linked.',
    ];

    public function show(ShowProfileRequest $request, GetInvestorProfile $profile, ListInvestorComplaints $complaints, LegalDocuments $legal,
        ManageAutomaticInvesting $automation, NearbyAlerts $nearby): Response
    {
        $section = $request->validated('section') ?? 'overview';
        $context = $request->validated('identity_context_revision');
        $user = $request->user();
        /** @var CarbonInterface $joined */
        $joined = $user?->getAttribute('created_at');
        $facts = $profile->handle((int) $user?->getAuthIdentifier(), $context === null ? null : (int) $context);

        return Inertia::render('investor/profile', (new InvestorProfileResource([...$facts, 'section' => $section, 'legal_document' => $legal->pageFor((string) $section),
            'name' => (string) $user?->getAttribute('name'), 'email' => (string) $user?->getAttribute('email'), 'member_since' => $joined->toIso8601String(),
            'two_factor' => $user?->hasEnabledTwoFactorAuthentication() === true, 'login_alerts' => $user?->getAttribute('login_alerts') !== false,
            'complaints' => $complaints->handle((int) $user?->getAuthIdentifier()),
            'automation' => $section === 'automation' ? $automation->show((int) $user?->getAuthIdentifier()) : null,
            'nearby' => $section === 'alerts' ? $nearby->settings((int) $user?->getAuthIdentifier()) : null]))->resolve($request));
    }

    public function saveAutomation(SaveAutomaticInvestingRequest $request, ManageAutomaticInvesting $automation): RedirectResponse
    {
        $result = $automation->submit((int) $request->user()?->getAuthIdentifier(), ['enabled' => $request->boolean('enabled'),
            'monthly_budget' => $request->integer('monthly_budget'), 'style' => (string) $request->validated('style'), 'reinvest' => $request->boolean('reinvest'),
            'excluded_sectors' => array_values(array_map(strval(...), (array) $request->validated('excluded_sectors')))]);
        if ($result['status'] !== 'completed') {
            throw ValidationException::withMessages($result['field_errors'] === [] ? ['enabled' => ['We could not save your settings. Try again.']] : $result['field_errors']);
        }

        return redirect()->route('investor.profile', ['section' => 'automation']);
    }

    public function link(LinkPayoutAccountRequest $request, LinkPayoutAccount $action): RedirectResponse
    {
        return $this->answer($action->handle((int) $request->user()?->getAuthIdentifier(), (string) $request->validated('request_id'),
            $request->safe()->only(['type', 'network', 'bank', 'number'])));
    }

    public function unlink(UnlinkPayoutAccountRequest $request, string $method, UnlinkPayoutAccount $action): RedirectResponse
    {
        return $this->answer($action->handle((int) $request->user()?->getAuthIdentifier(), (string) $request->validated('request_id'), $method));
    }

    /** @param  array<string, mixed>  $result */
    private function answer(array $result): RedirectResponse
    {
        if ($result['status'] !== 'completed') {
            /** @var array<string, list<string>> $fields */
            $fields = $result['field_errors'];
            throw ValidationException::withMessages($fields === []
                ? ['number' => [self::MESSAGES[$result['code']] ?? 'We could not change your linked accounts. Try again.']]
                : $fields);
        }

        return redirect()->route('investor.profile', ['section' => 'linked']);
    }

    /** The wallet and the open deals; a person still being verified is sent back to their verification. */
    public function verified(Request $request, GetInvestorDeals $deals): Response|RedirectResponse
    {
        $page = $deals->page((int) $request->user()?->getAuthIdentifier(), null, []);
        if ($page['verification'] !== null) {
            return redirect()->route('investor.verification');
        }

        return Inertia::render('investor/verified', (new InvestorVerifiedResource($page))->resolve($request));
    }

    /** BRS v4.1 INV-R11: the investor cancels their standby on a raise in one tap, with no penalty. */
    public function cancelStandby(Request $request, string $standby, ManageAutomaticInvesting $automation): RedirectResponse
    {
        if (! $automation->cancelStandby((int) $request->user()?->getAuthIdentifier(), $standby)) {
            throw ValidationException::withMessages(['standby' => ['This standby has already ended.']]);
        }

        return redirect()->route('investor.profile', ['section' => 'automation']);
    }
}
