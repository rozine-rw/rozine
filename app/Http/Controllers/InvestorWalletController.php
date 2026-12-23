<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Operations\ReadChanges;
use App\Application\Wallet\FindWalletOperation;
use App\Application\Wallet\GetInvestorWallet;
use App\Application\Wallet\GetInvestorWalletStatement;
use App\Application\Wallet\MoveSaleProceeds;
use App\Application\Wallet\RecordDepositIntent;
use App\Application\Wallet\RecordWithdrawal;
use App\Http\Requests\Investor\DepositRequest;
use App\Http\Requests\Investor\MoveSaleProceedsRequest;
use App\Http\Requests\Investor\ShowWalletOperationRequest;
use App\Http\Requests\Investor\ShowWalletRequest;
use App\Http\Requests\Investor\ShowWalletStatementRequest;
use App\Http\Requests\Investor\WithdrawRequest;
use App\Http\Resources\InvestorWalletResource;
use App\Http\Resources\OperationResource;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\HeaderUtils;

class InvestorWalletController extends Controller
{
    public function __construct(private GetInvestorWallet $wallet, private ReadChanges $changes) {}

    /** The beacon cursor is taken before the facts, so every change they could miss is still ahead of it. */
    public function show(ShowWalletRequest $request): Response|InvestorWalletResource
    {
        $context = $request->validated('identity_context_revision');
        $cursor = $this->changes->cursor((int) $request->user()?->getAuthIdentifier());
        $resource = new InvestorWalletResource([...$this->commandsFor($request, $this->wallet->handle((int) $request->user()?->getAuthIdentifier(),
            $context === null ? null : (int) $context, $request->safe()->only(['kind', 'source', 'amount', 'movement', 'period', 'before', 'receipt']))), 'changes_cursor' => $cursor]);

        return $request->routeIs('api.*') ? $resource : Inertia::render('investor/wallet', $resource->resolve($request));
    }

    /** The statement as a private, never-cached attachment: CSV for spreadsheets or a PDF. */
    public function statement(ShowWalletStatementRequest $request, GetInvestorWalletStatement $action, string $format): HttpResponse
    {
        $context = $request->validated('identity_context_revision');
        $from = $request->validated('from');
        $to = $request->validated('to');
        $document = $action->handle((int) $request->user()?->getAuthIdentifier(), $context === null ? null : (int) $context,
            is_string($from) ? $from : null, is_string($to) ? $to : null);
        $response = new HttpResponse($format === 'pdf' ? $document->pdf() : $document->csv(), 200, [
            'Content-Type' => $format === 'pdf' ? 'application/pdf' : 'text/csv; charset=UTF-8',
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);
        $response->headers->set('Content-Disposition', HeaderUtils::makeDisposition('attachment', 'rozine-wallet-statement.'.$format));

        return $response;
    }

    public function deposit(DepositRequest $request, RecordDepositIntent $action): OperationResource
    {
        $result = $action->handle((int) $request->user()?->getAuthIdentifier(), (int) $request->validated('identity_context_revision'),
            (string) $request->validated('request_id'), ['currency' => (string) $request->validated('amount.currency'), 'amount' => (string) $request->validated('amount.amount')],
            (string) $request->validated('method_id'));

        return $this->present($request, $result);
    }

    public function withdraw(WithdrawRequest $request, RecordWithdrawal $action): OperationResource
    {
        $result = $action->handle((int) $request->user()?->getAuthIdentifier(), (int) $request->validated('identity_context_revision'),
            (string) $request->validated('request_id'), ['currency' => (string) $request->validated('amount.currency'), 'amount' => (string) $request->validated('amount.amount')],
            (string) $request->validated('method_id'), (string) $request->validated('source', 'main'), is_string($request->validated('fee.amount')) ? $request->validated('fee.amount') : null);

        return $this->present($request, $result, 'wallet.withdraw');
    }

    /** Moves Sale proceeds to the main wallet (LED-R07); the page reloads its own balances. */
    public function moveSaleProceeds(MoveSaleProceedsRequest $request, MoveSaleProceeds $action): OperationResource
    {
        $result = $action->handle((int) $request->user()?->getAuthIdentifier(), (int) $request->validated('identity_context_revision'), (string) $request->validated('request_id'),
            ['currency' => (string) $request->validated('amount.currency'), 'amount' => (string) $request->validated('amount.amount')]);

        return $this->presentMove($request, $result);
    }

    public function operation(ShowWalletOperationRequest $request, FindWalletOperation $action): OperationResource
    {
        $command = (string) $request->validated('command');
        $result = $action->handle((int) $request->user()?->getAuthIdentifier(), (int) $request->validated('identity_context_revision'),
            $command, (string) $request->route('request_id'));

        // A move between the investor's own wallets has no deposit or withdrawal to project.
        return $command === 'wallet.move_sale_proceeds' ? $this->presentMove($request, $result) : $this->present($request, $result, $command);
    }

    /**
     * A recorded Sale proceeds move (LED-R07) with its lookup link; the page reloads its own balances.
     *
     * @param  array<string, mixed>  $result
     */
    private function presentMove(Request $request, array $result): OperationResource
    {
        $receipt = $result['data']['receipt'] ?? null;
        if ($result['status'] === 'completed' && is_array($receipt)) {
            $receipt = [...$receipt, 'link' => InvestorWalletResource::lookup($request, $request->integer('identity_context_revision'), (string) $receipt['request_id'], 'wallet.move_sale_proceeds')];
        }

        return new OperationResource([...$result, 'data' => ['receipt' => $receipt, 'current' => null, 'next' => null]]);
    }

    /**
     * The recorded result, unchanged, beside a freshly authorized projection of the deposit intent or
     * withdrawal it recorded: `current` may carry the separate credit, payout or return receipt;
     * `next` is null because the page reloads its own facts.
     *
     * @param  array<string, mixed>  $result
     */
    private function present(Request $request, array $result, string $command = 'wallet.deposit'): OperationResource
    {
        $receipt = $result['data']['receipt'] ?? null;
        $current = null;
        $allowed = [];
        if ($result['status'] === 'completed') {
            $context = $request->integer('identity_context_revision');
            $page = (new InvestorWalletResource($this->commandsFor($request, $this->wallet->handle((int) $request->user()?->getAuthIdentifier(), $context,
                ['receipt' => (string) ($result['data']['intent_id'] ?? $result['data']['withdrawal_id'])]))))->resolve($request);
            $current = $page['receipt'];
            $allowed = $page['allowed_actions'];
            $receipt = [...$receipt, 'link' => InvestorWalletResource::lookup($request, $context, $receipt['request_id'], $command)];
        }

        return new OperationResource([...$result, 'data' => ['receipt' => $receipt, 'current' => $current, 'next' => null], 'allowed_actions' => $allowed]);
    }

    /**
     * An API token without `investor:command` is offered no command.
     *
     * @param  array<string, mixed>  $facts
     * @return array<string, mixed>
     */
    private function commandsFor(Request $request, array $facts): array
    {
        return $request->routeIs('api.*') && ! $request->user()?->tokenCan('investor:command') ? [...$facts, 'allowed_actions' => []] : $facts;
    }
}
