<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Identity\AuthorizeActiveRole;
use App\Application\Wallet\FindBusinessWalletOperation;
use App\Application\Wallet\GetBusinessWallet;
use App\Application\Wallet\GetBusinessWalletStatement;
use App\Application\Wallet\RecordBusinessDeposit;
use App\Application\Wallet\RecordBusinessWithdrawal;
use App\Http\Requests\Business\BusinessDepositRequest;
use App\Http\Requests\Business\BusinessWithdrawRequest;
use App\Http\Requests\Business\ShowBusinessWalletOperationRequest;
use App\Http\Requests\Business\ShowBusinessWalletRequest;
use App\Http\Requests\Business\ShowBusinessWalletStatementRequest;
use App\Http\Resources\BusinessWalletResource;
use App\Http\Resources\OperationResource;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\HeaderUtils;

class BusinessWalletController extends Controller
{
    public function __construct(private AuthorizeActiveRole $identity, private GetBusinessWallet $wallet) {}

    public function show(ShowBusinessWalletRequest $request): Response|BusinessWalletResource
    {
        $userId = (int) $request->user()?->getAuthIdentifier();
        $revision = $request->validated('identity_context_revision') ?? $this->identity->context($userId, 'business')['context_revision'];
        $resource = new BusinessWalletResource($this->wallet->handle($userId, (int) $revision, (string) $request->route('business'),
            $request->safe()->only(['kind', 'amount', 'movement', 'before', 'receipt', 'from', 'to'])));

        return $request->routeIs('api.*') ? $resource : Inertia::render('business/wallet', $resource->resolve($request));
    }

    /** The wallet statement as a private, never-cached download (design wallet history "Download"). */
    public function statement(ShowBusinessWalletStatementRequest $request, GetBusinessWalletStatement $action, string $business, string $format): HttpResponse
    {
        $userId = (int) $request->user()?->getAuthIdentifier();
        $revision = $request->validated('identity_context_revision') ?? $this->identity->context($userId, 'business')['context_revision'];
        $from = $request->validated('from');
        $to = $request->validated('to');
        $document = $action->handle($userId, (int) $revision, $business, is_string($from) ? $from : null, is_string($to) ? $to : null);
        $response = new HttpResponse($format === 'pdf' ? $document->pdf() : $document->csv(), 200, [
            'Content-Type' => $format === 'pdf' ? 'application/pdf' : 'text/csv; charset=UTF-8',
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);
        $response->headers->set('Content-Disposition', HeaderUtils::makeDisposition('attachment', 'rozine-business-wallet-statement.'.$format));

        return $response;
    }

    public function deposit(BusinessDepositRequest $request, RecordBusinessDeposit $action): OperationResource
    {
        $result = $action->handle((int) $request->user()?->getAuthIdentifier(), (int) $request->validated('identity_context_revision'),
            (string) $request->route('business'), (string) $request->validated('request_id'),
            ['currency' => (string) $request->validated('amount.currency'), 'amount' => (string) $request->validated('amount.amount')],
            (string) $request->validated('method_id'));

        return $this->present($request, $result, 'business.wallet.deposit');
    }

    public function withdraw(BusinessWithdrawRequest $request, RecordBusinessWithdrawal $action): OperationResource
    {
        $result = $action->handle((int) $request->user()?->getAuthIdentifier(), (int) $request->validated('identity_context_revision'),
            (string) $request->route('business'), (string) $request->validated('request_id'),
            ['currency' => (string) $request->validated('amount.currency'), 'amount' => (string) $request->validated('amount.amount')],
            (string) $request->validated('method_id'), is_string($request->validated('fee.amount')) ? $request->validated('fee.amount') : null);

        return $this->present($request, $result, 'business.wallet.withdraw');
    }

    public function operation(ShowBusinessWalletOperationRequest $request, FindBusinessWalletOperation $action): OperationResource
    {
        $command = (string) $request->validated('command');

        return $this->present($request, $action->handle((int) $request->user()?->getAuthIdentifier(), (int) $request->validated('identity_context_revision'),
            (string) $request->route('business'), $command, (string) $request->route('request_id')), $command);
    }

    /**
     * The recorded result, unchanged, beside a freshly authorized projection of the intent it
     * recorded: `current` is the deposit or withdrawal as the wallet now reads it; `next` is null
     * because the page reloads its own facts.
     *
     * @param  array<string, mixed>  $result
     */
    private function present(Request $request, array $result, string $command): OperationResource
    {
        $receipt = $result['data']['receipt'] ?? null;
        $current = null;
        $allowed = [];
        if ($result['status'] === 'completed') {
            $business = (string) $request->route('business');
            $context = $request->integer('identity_context_revision');
            $page = (new BusinessWalletResource($this->wallet->handle((int) $request->user()?->getAuthIdentifier(), $context, $business,
                ['receipt' => (string) ($result['data']['intent_id'] ?? $result['data']['withdrawal_id'])])))->resolve($request);
            $current = $page['receipt'];
            $allowed = $page['allowed_actions'];
            $receipt = [...$receipt, 'link' => BusinessWalletResource::lookup($request, $business, $context, $receipt['request_id'], $command)];
        }

        return new OperationResource([...$result, 'data' => ['receipt' => $receipt, 'current' => $current, 'next' => null], 'allowed_actions' => $allowed]);
    }
}
