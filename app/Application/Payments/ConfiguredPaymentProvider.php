<?php

declare(strict_types=1);

namespace App\Application\Payments;

use App\Application\Disbursement\Contracts\PayoutProvider;
use App\Application\Payments\Contracts\PaymentProvider;
use App\Application\Wallet\Contracts\DepositProvider;
use App\Application\Wallet\Contracts\PayoutAccountVerifier;
use App\Application\Wallet\Contracts\WithdrawalProvider;
use Closure;

/**
 * A payment provider assembled from its ports by the container. Each port is built only when it is
 * asked for, so choosing the provider never constructs an adapter nobody uses.
 */
final readonly class ConfiguredPaymentProvider implements PaymentProvider
{
    /**
     * @param  Closure(): DepositProvider  $deposits
     * @param  Closure(): WithdrawalProvider  $withdrawals
     * @param  Closure(): PayoutProvider  $payouts
     * @param  Closure(): PayoutAccountVerifier  $accountVerifier
     */
    public function __construct(private string $name, private Closure $deposits, private Closure $withdrawals, private Closure $payouts,
        private Closure $accountVerifier, private DeliberatePaymentFailures $failures) {}

    public function name(): string
    {
        return $this->name;
    }

    public function deposits(): DepositProvider
    {
        return ($this->deposits)();
    }

    public function withdrawals(): WithdrawalProvider
    {
        return ($this->withdrawals)();
    }

    public function payouts(): PayoutProvider
    {
        return ($this->payouts)();
    }

    public function accountVerifier(): PayoutAccountVerifier
    {
        return ($this->accountVerifier)();
    }

    public function failures(): DeliberatePaymentFailures
    {
        return $this->failures;
    }
}
