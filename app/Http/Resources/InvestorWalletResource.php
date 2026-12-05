<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Http\Requests\Investor\ShowWalletRequest;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * `C3InvestorWalletProps` (investor-primary-v1) for both transports. It shapes already computed,
 * authorized facts and adds real routes only: no amount is calculated here, no provider fact is
 * present, no `/preview/` route is emitted, and a destination with no live route yet is null.
 * Portfolio and Profile are web pages only, so the API carries their links as null.
 */
class InvestorWalletResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var array<string, mixed> $data */
        $data = $this->resource;
        $context = (int) $data['identity_context_revision'];
        $wallet = fn (array $query = []): array => self::link($request, 'investor.wallet', $query);
        $page = fn (string $name): ?array => $request->routeIs('api.*') ? null : self::link($request, $name);
        $movement = $data['history']['movement'];
        $period = $data['history']['period'];
        // "all" is the default, so its links carry no period.
        $kept = fn (array $query): array => $period === 'all' ? $query : [...$query, 'period' => $period];

        return ['contract_version' => 'investor-primary-v1', 'identity_context_revision' => $context, 'server_time' => now()->toIso8601String(),
            'allowed_actions' => $data['allowed_actions'], 'wallet' => $data['wallet'],
            'holds' => array_map(fn (array $hold): array => ['reservation_id' => $hold['reservation_id'], 'deal_name' => $hold['deal_name'], 'amount' => $hold['amount'],
                'units' => $hold['units'], 'clock' => ['starts_at' => $hold['starts_at'], 'expires_at' => $hold['expires_at']],
                'link' => self::link($request, 'investor.checkout', ['campaign' => $hold['campaign_id'], 'reservation' => $hold['reservation_id']])], $data['holds']),
            'funding' => $data['funding'],
            'deposits' => array_map(fn (array $deposit): array => self::deposit($request, $context, $deposit), $data['deposits']),
            'withdrawals' => array_map(fn (array $withdrawal): array => self::withdrawal($request, $context, $withdrawal), $data['withdrawals']),
            'history' => ['movement' => $movement, 'period' => $period,
                'filters' => array_map(fn (string $key): array => ['key' => $key, 'active' => $key === $movement, 'link' => $wallet($kept(['movement' => $key]))], ['external', 'internal']),
                'periods' => array_map(fn (string $key): array => ['key' => $key, 'active' => $key === $period,
                    'link' => $wallet($key === 'all' ? ['movement' => $movement] : ['movement' => $movement, 'period' => $key])], ShowWalletRequest::PERIODS),
                'items' => array_map(fn (array $item): array => [...$item, 'link' => $wallet(['receipt' => $item['id']])], $data['history']['items']),
                'pagination' => ['next' => $data['history']['next_before'] === null ? null : $wallet($kept(['movement' => $movement, 'before' => $data['history']['next_before']]))]],
            'receipt' => self::receipt($request, $context, $data['receipt']), 'earnings' => null,
            'exports' => ['csv' => self::link($request, 'investor.wallet.statement', ['format' => 'csv']), 'pdf' => self::link($request, 'investor.wallet.statement', ['format' => 'pdf'])],
            'links' => ['deals' => self::link($request, 'investor.deals'), 'portfolio' => $page('investor.portfolio'), 'market' => $page('investor.market'), 'cart' => $page('investor.cart'), 'profile' => $page('investor.profile'),
                'wallet' => $wallet(), 'notifications' => null,
                'launcher' => self::link($request, $request->routeIs('api.*') ? 'identity.show' : 'dashboard'), 'close' => $wallet(),
                'deposit' => $wallet(['kind' => 'deposit']), 'withdraw' => $wallet(['kind' => 'withdraw']),
                'withdraw_sale_proceeds' => $wallet(['kind' => 'withdraw', 'source' => 'sale_proceeds']), 'link_account' => null,
                'move_operation' => self::lookup($request, $context, null, 'wallet.move_sale_proceeds'),
                'operation' => self::lookup($request, $context), 'withdraw_operation' => self::lookup($request, $context, null, 'wallet.withdraw'),
                'changes' => isset($data['changes_cursor']) ? self::link($request, 'changes.index', ['topics' => 'wallet', 'after' => (string) $data['changes_cursor']]) : null],
            'actions' => ['deposit' => ['url' => route(self::prefix($request).'investor.wallet.deposit', [], false), 'method' => 'post'],
                'withdraw' => ['url' => route(self::prefix($request).'investor.wallet.withdraw', [], false), 'method' => 'post'],
                'move_sale_proceeds' => ['url' => route(self::prefix($request).'investor.wallet.sale_proceeds.move', [], false), 'method' => 'post']]];
    }

    /**
     * A recorded deposit intent with its links: the intent receipt resolves through the operation
     * lookup by its own request; a credit receipt opens on the wallet.
     *
     * @param  array<string, mixed>  $deposit
     * @return array<string, mixed>
     */
    public static function deposit(Request $request, int $context, array $deposit): array
    {
        return [...$deposit, 'intent_receipt' => [...$deposit['intent_receipt'], 'link' => self::lookup($request, $context, $deposit['request_id'])],
            'credit_receipt' => $deposit['credit_receipt'] === null ? null
                : [...$deposit['credit_receipt'], 'link' => self::link($request, 'investor.wallet', ['receipt' => $deposit['credit_receipt']['receipt_id']])],
            'link' => self::link($request, 'investor.wallet', ['receipt' => $deposit['id']])];
    }

    /**
     * A recorded withdrawal with its links: the request receipt resolves through the withdrawal
     * lookup by its own request; the withdrawal and its settled receipt open on the wallet.
     *
     * @param  array<string, mixed>  $withdrawal
     * @return array<string, mixed>
     */
    public static function withdrawal(Request $request, int $context, array $withdrawal): array
    {
        $opens = self::link($request, 'investor.wallet', ['receipt' => $withdrawal['id']]);

        return [...$withdrawal, 'request_receipt' => [...$withdrawal['request_receipt'], 'link' => self::lookup($request, $context, $withdrawal['request_id'], 'wallet.withdraw')],
            'settled_receipt' => $withdrawal['settled_receipt'] === null ? null : [...$withdrawal['settled_receipt'], 'link' => $opens], 'link' => $opens];
    }

    /**
     * The operation lookup for a wallet command. Without a request id its url keeps the literal
     * `{request_id}` token.
     *
     * @return array{url: string, method: 'get'}
     */
    public static function lookup(Request $request, int $context, ?string $requestId = null, string $command = 'wallet.deposit'): array
    {
        $placeholder = '00000000-0000-0000-0000-000000000000';
        $url = route(self::prefix($request).'investor.wallet.operations.show',
            ['request_id' => $requestId ?? $placeholder, 'command' => $command, 'identity_context_revision' => $context], false);

        return ['url' => $requestId === null ? str_replace($placeholder, '{request_id}', $url) : $url, 'method' => 'get'];
    }

    /**
     * @param  array<string, mixed>|null  $receipt
     * @return array<string, mixed>|null
     */
    private static function receipt(Request $request, int $context, ?array $receipt): ?array
    {
        if ($receipt === null) {
            return null;
        }

        return match ($receipt['type']) {
            'deposit' => self::deposit($request, $context, $receipt['deposit']),
            'withdrawal' => self::withdrawal($request, $context, $receipt['withdrawal']),
            default => [...$receipt['entry'], 'link' => self::link($request, 'investor.wallet', ['receipt' => $receipt['entry']['id']]),
                'receipt' => [...$receipt['receipt'], 'link' => self::link($request, 'investor.wallet', ['receipt' => $receipt['entry']['id']])]],
        };
    }

    /**
     * @param  array<string, string>  $query
     * @return array{url: string, method: 'get'}
     */
    private static function link(Request $request, string $name, array $query = []): array
    {
        return ['url' => route(self::prefix($request).$name, $query, false), 'method' => 'get'];
    }

    private static function prefix(Request $request): string
    {
        return $request->routeIs('api.*') ? 'api.v1.' : '';
    }
}
