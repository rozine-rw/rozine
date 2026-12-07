<?php

declare(strict_types=1);

namespace App\Application\Wallet;

use App\Application\Wallet\Contracts\WalletStore;

/**
 * `wallet.move_sale_proceeds` (BRS v4.1 LED-R07): moves money from the Sale proceeds wallet to the
 * main wallet at the Investor's request. Money never moves the other way.
 */
final readonly class MoveSaleProceeds
{
    public function __construct(private WalletStore $store) {}

    /**
     * @param  array{currency: string, amount: string}  $amount
     * @return array<string, mixed>
     */
    public function handle(int $userId, int $contextRevision, string $requestId, array $amount): array
    {
        return $this->store->moveSaleProceeds($userId, $contextRevision, $requestId, $amount);
    }
}
