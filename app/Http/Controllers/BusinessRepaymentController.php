<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Business\GetBusinessRepayments;
use App\Application\Business\TickVisitReadyItem;
use App\Application\Identity\AuthorizeActiveRole;
use App\Application\Wallet\FindBusinessRepaymentOperation;
use App\Application\Wallet\PayBusinessRepayment;
use App\Http\Requests\Business\PayRepaymentRequest;
use App\Http\Requests\Business\ShowBusinessHomeRequest;
use App\Http\Requests\Business\ShowBusinessWalletOperationRequest;
use App\Http\Requests\Business\TickVisitReadyItemRequest;
use App\Http\Resources\BusinessRepaymentsResource;
use App\Http\Resources\OperationResource;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class BusinessRepaymentController extends Controller
{
    /**
     * The Repayments sheet over Home (web only). No servicing domain is bound yet, so no note of
     * this Business is servicing: the sheet opens on its empty state over the real Home, with each
     * issued Note's schedule as it was issued. `note` opens one of the Business's repaying notes
     * (QA #1248); without it, the sheet opens on its current note.
     */
    public function show(ShowBusinessHomeRequest $request, AuthorizeActiveRole $identity, GetBusinessRepayments $repayments): Response
    {
        $userId = (int) $request->user()?->getAuthIdentifier();
        $revision = $request->validated('identity_context_revision') ?? $identity->context($userId, 'business')['context_revision'];

        return Inertia::render('business/repayments', (new BusinessRepaymentsResource($repayments->handle($userId, (int) $revision, (string) $request->route('business'),
            $request->validated('note') === null ? null : (string) $request->validated('note'))))->resolve($request));
    }

    /**
     * Ticks or unticks one visit-ready checklist item (BRS v3 VIS-R03) and returns to the sheet; a
     * refusal comes back as an error on the item.
     */
    public function tick(TickVisitReadyItemRequest $request, AuthorizeActiveRole $identity, TickVisitReadyItem $action): RedirectResponse
    {
        $userId = (int) $request->user()?->getAuthIdentifier();
        $business = (string) $request->route('business');
        $revision = (int) ($request->validated('identity_context_revision') ?? $identity->context($userId, 'business')['context_revision']);
        $result = $action->handle($userId, $revision, $business, (string) $request->validated('request_id'), (string) $request->validated('due_on'),
            (string) $request->validated('item'), (bool) $request->validated('ticked'));
        if ($result['status'] !== 'completed') {
            /** @var array<string, list<string>> $fields */
            $fields = $result['field_errors'];
            throw ValidationException::withMessages($fields === [] ? ['item' => ['We could not save this tick. Try again.']] : $fields);
        }

        return redirect()->route('business.repayments.show', ['business' => $business]);
    }

    public function pay(PayRepaymentRequest $request, PayBusinessRepayment $action): OperationResource
    {
        return $this->present($request, $action->handle((int) $request->user()?->getAuthIdentifier(), (int) $request->validated('identity_context_revision'),
            (string) $request->route('business'), (string) $request->validated('request_id'), strtolower((string) $request->validated('note_id')),
            (string) $request->validated('option'), (int) $request->validated('expected_servicing_revision'),
            ['currency' => (string) $request->validated('quoted_total.currency'), 'amount' => (string) $request->validated('quoted_total.amount')]));
    }

    public function operation(ShowBusinessWalletOperationRequest $request, FindBusinessRepaymentOperation $action): OperationResource
    {
        return $this->present($request, $action->handle((int) $request->user()?->getAuthIdentifier(), (int) $request->validated('identity_context_revision'),
            (string) $request->route('business'), (string) $request->validated('command'), (string) $request->route('request_id')));
    }

    /**
     * The recorded REPAYMENT_RECEIVED receipt, unchanged, with its own lookup link. The repayments page
     * reloads its servicing facts, so neither a current projection nor a next step is attached.
     *
     * @param  array<string, mixed>  $result
     */
    private function present(Request $request, array $result): OperationResource
    {
        $receipt = $result['data']['receipt'] ?? null;
        if ($result['status'] === 'completed' && is_array($receipt)) {
            $placeholder = (string) $receipt['request_id'];
            $receipt = [...$receipt, 'link' => ['url' => route(($request->routeIs('api.*') ? 'api.v1.' : '').'business.repayments.operations.show',
                ['business' => (string) $request->route('business'), 'request_id' => $placeholder, 'command' => 'repayment.pay',
                    'identity_context_revision' => $request->integer('identity_context_revision')], false), 'method' => 'get']];
        }

        return new OperationResource([...$result, 'data' => ['receipt' => $receipt, 'current' => null, 'next' => null], 'allowed_actions' => []]);
    }
}
