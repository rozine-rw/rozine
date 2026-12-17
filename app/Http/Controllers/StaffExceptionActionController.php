<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Operations\HandleException;
use App\Http\Requests\Staff\HandleExceptionRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

/**
 * Works an exception from Exceptions (`exceptions.view`, #813; BRS ADM-R04, LED-R05): assign it an
 * owner, escalate it with a reason, or resolve it with a written resolution. A refusal comes back on
 * the field the row's form shows; success
 * returns to the page with a toast saying what changed (QA #897).
 */
class StaffExceptionActionController extends Controller
{
    private const array MESSAGES = [
        'EXCEPTION_NOT_OPEN' => 'This exception is no longer open. Refresh the page.',
        'OWNER_NOT_ELIGIBLE' => 'Choose someone who works exceptions.',
        'SCREENING_CLEARANCE_REQUIRED' => 'Only Compliance works and clears a possible sanctions or PEP match.',
        'READ_ONLY_SEAT' => 'The CMA supervisor seat reads exceptions but never works them.',
        'RESOLVED_ELSEWHERE' => 'Resolve this on its own page: a complaint on Complaints, a cart release by retrying it.',
    ];

    public function assign(HandleExceptionRequest $request, string $kind, string $subject, HandleException $action): RedirectResponse
    {
        return $this->answer($action->assign($this->actor($request), (string) $request->validated('request_id'), $kind, $subject, $request->validated('owner')), 'owner', 'Owner assigned.');
    }

    public function escalate(HandleExceptionRequest $request, string $kind, string $subject, HandleException $action): RedirectResponse
    {
        return $this->answer($action->escalate($this->actor($request), (string) $request->validated('request_id'), $kind, $subject, $request->validated('reason')), 'reason', 'Exception escalated.');
    }

    public function resolve(HandleExceptionRequest $request, string $kind, string $subject, HandleException $action): RedirectResponse
    {
        return $this->answer($action->resolve($this->actor($request), (string) $request->validated('request_id'), $kind, $subject, $request->validated('reason')), 'reason', 'Exception resolved. Your resolution is on record.');
    }

    private function actor(HandleExceptionRequest $request): int
    {
        return (int) $request->user()?->getAuthIdentifier();
    }

    /** @param  array<string, mixed>  $result */
    private function answer(array $result, string $field, string $done): RedirectResponse
    {
        if ($result['status'] !== 'completed') {
            /** @var array<string, list<string>> $fields */
            $fields = $result['field_errors'] ?? [];
            throw ValidationException::withMessages($fields === [] ? [$field => [self::MESSAGES[$result['code']] ?? 'We could not record this. Try again.']] : $fields);
        }
        Inertia::flash('toast', ['type' => 'success', 'message' => __($done)]);

        return back();
    }
}
