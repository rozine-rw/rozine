<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Identity\GetStaffAccess;
use App\Application\Identity\ReviewInvestorVerifications;
use App\Application\Operations\ChangePlatformPolicies;
use App\Application\Operations\PlatformPolicies;
use App\Http\Requests\Staff\DecideInvestorVerificationRequest;
use App\Http\Requests\Staff\ListInvestorVerificationsRequest;
use App\Http\Resources\OperationResource;
use App\Http\Resources\StaffInvestorVerificationsResource;
use Closure;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\HeaderUtils;
use Symfony\Component\HttpFoundation\Response as FileResponse;

/**
 * Compliance's Investor identity review (`investors.verify`): the queue, one case with its private
 * documents, and approve or reject with a reason. A recorded refusal returns as a form error.
 */
class StaffInvestorVerificationController extends Controller
{
    /** Refusals in the words the review shows. */
    private const MESSAGES = [
        'VERSION_CONFLICT' => 'This case changed since you opened it. Review it again.',
        'VERIFICATION_NOT_SUBMITTED' => 'This case is no longer waiting for review.',
        'VERIFICATION_NOT_FOUND' => 'This case no longer exists.',
        'IDENTITY_VERIFIED_FOR_ANOTHER_PERSON' => 'This ID number is already verified for another person, so it cannot be approved. Reject the case so the person can check the ID they gave.',
        'SCREENING_MATCH' => 'A possible sanctions or PEP list match holds this case. Compliance clears it on Exceptions before it can be approved.',
        'SANDBOX_INVESTOR_LIMIT' => 'Rozine has reached the sandbox limit of verified investors, so this case stays in the queue. It can be approved once a place frees up.',
        'IDENTITY_RECONCILIATION_REQUIRED' => 'This account needs an identity operator: it has several accounts, or its Party already holds roles or another identity. It cannot be approved here.',
        'VERIFIED_PARTICIPANT_ACCOUNT_REQUIRED' => 'The account needs a verified email and cannot be a staff or operator account.',
        'IDEMPOTENCY_CONFLICT' => 'That request was already used for different details. Try again.',
        'VERIFICATION_DOCUMENT_REQUIRED' => 'A document on this case is missing, so it cannot be approved. Reject it so the person can upload it again.',
        'REVISION_ITEM_INVALID' => 'One of the ticked items is not on this case. Review it again.',
        'VERIFICATION_DOCUMENT_INTEGRITY_FAILED' => 'A document on this case no longer matches what was uploaded, so it cannot be approved. Reject it so the person can upload it again.',
    ];

    public function __construct(private ReviewInvestorVerifications $review) {}

    public function index(ListInvestorVerificationsRequest $request, GetStaffAccess $access, ChangePlatformPolicies $policies): Response|StaffInvestorVerificationsResource
    {
        $actorId = (int) $request->user()?->getAuthIdentifier();
        $queue = $this->review->queue($actorId, (string) $request->validated('tab', 'submitted'), trim((string) $request->validated('search', '')),
            $request->validated('before'), (int) $request->validated('limit', 25));
        $selected = $request->validated('verification');
        $staff = $access->handle($actorId);

        $resource = new StaffInvestorVerificationsResource([...$queue, 'policy' => PlatformPolicies::compliance($policies->values()),
            'review' => $selected === null ? null : $this->review->show($actorId, (string) $selected),
            'roles' => $staff['roles'], 'permissions' => $staff['allowed_actions']]);

        return $request->routeIs('api.*') ? $resource : Inertia::render('admin/investor-verifications', $resource->resolve($request));
    }

    public function document(Request $request): FileResponse
    {
        abort_if($request->routeIs('api.*') && ! $request->user()?->tokenCan('staff:investors:read'), 403);
        $document = $this->review->document((int) $request->user()?->getAuthIdentifier(), (string) $request->route('verification'), (string) $request->route('document'));

        // Every stored type is a signature-checked PDF, PNG or JPEG, so the reviewer may view it in place;
        // anything else asked for is a download. nosniff keeps the browser to the declared type.
        $disposition = $request->query('disposition') === 'inline' ? HeaderUtils::DISPOSITION_INLINE : HeaderUtils::DISPOSITION_ATTACHMENT;

        // The ASCII fallback may not carry '%' (Symfony refuses it); filename* keeps the original name.
        return response($document['content'], 200, [
            'Content-Type' => $document['media_type'],
            'Content-Disposition' => HeaderUtils::makeDisposition($disposition, $document['filename'], str_replace('%', '_', Str::ascii($document['filename'])) ?: 'document'),
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'no-store, private',
        ]);
    }

    public function approve(DecideInvestorVerificationRequest $request): RedirectResponse|OperationResource
    {
        return $this->answer($request, $this->review->approve(...$this->command($request)), fn (string $purpose): string => match ($purpose) {
            'auditor' => 'Identity and ICPAR licence approved. :name is now an Auditor.',
            'business' => 'Identity approved. :name can now ask for Business access.',
            default => 'Identity approved. :name can now invest.',
        });
    }

    public function reject(DecideInvestorVerificationRequest $request): RedirectResponse|OperationResource
    {
        /** @var list<array{key: string, note: string}> $items */
        $items = array_values(array_map(fn (array $item): array => ['key' => (string) $item['key'], 'note' => (string) ($item['note'] ?? '')],
            (array) $request->validated('items', [])));

        return $this->answer($request, $this->review->reject(...[...$this->command($request), $items]),
            'Sent back to :name. They have been emailed and see your reason and each item you ticked.');
    }

    /** @return array{int, string, int, string, string} */
    private function command(DecideInvestorVerificationRequest $request): array
    {
        return [(int) $request->user()?->getAuthIdentifier(), (string) $request->route('verification'),
            (int) $request->validated('expected_revision'), (string) $request->validated('reason'), (string) $request->validated('request_id')];
    }

    /**
     * The recorded decision goes back to where it was taken, with a confirmation naming the person,
     * so a reviewer working down a long queue sees that it went through and what it changed (#550).
     *
     * @param  array<string, mixed>  $result
     * @param  string|Closure(string): string  $done  the confirmation, or how to word it for the case's purpose
     */
    private function answer(Request $request, array $result, string|Closure $done): RedirectResponse|OperationResource
    {
        if ($request->routeIs('api.*')) {
            return OperationResource::fromResult($result, 'engineering-2026-10-06.1');
        }
        if ($result['status'] !== 'completed') {
            throw ValidationException::withMessages(['form' => [self::MESSAGES[$result['code']] ?? 'We could not record this decision. Try again.']]);
        }

        $verification = (string) $request->route('verification');
        $review = $this->review->show((int) $request->user()?->getAuthIdentifier(), $verification);
        Inertia::flash('toast', ['type' => 'success', 'message' => __(is_string($done) ? $done : $done($review['purpose']), ['name' => $review['account']['name']])]);

        // A decision taken from the Users page returns to that account's drawer there; one taken from the
        // Investor directory returns to that person's 360 there.
        if ($request->input('return_to') === 'users' && $request->integer('return_user') > 0) {
            return redirect()->route('staff.users.index', ['user' => $request->integer('return_user')]);
        }
        $route = $request->input('return_to') === 'directory' ? 'staff.investors.index' : 'staff.investor-verifications.index';

        return redirect()->route($route, ['verification' => $verification]);
    }
}
