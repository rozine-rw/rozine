<?php

declare(strict_types=1);

namespace App\Application\Payments\Contracts;

use App\Application\Disbursement\Contracts\PayoutProvider;
use App\Application\Payments\DeliberatePaymentFailures;
use App\Application\Wallet\Contracts\DepositProvider;
use App\Application\Wallet\Contracts\PayoutAccountVerifier;
use App\Application\Wallet\Contracts\WithdrawalProvider;

/**
 * The one internal payment-provider interface (BRS v4.2 OD-34). Every money movement that leaves or
 * enters Rozine (Investor and Business deposits, withdrawals and disbursements) and every payout
 * account check reaches its provider through this, and which provider answers is chosen by
 * configuration alone (`app.payment_provider`):
 *
 * - `synthetic`: the offline provider. It runs only on local, testing and UAT with live money off
 *   (and disbursements only under the UAT money simulation); everywhere else each port is unavailable.
 * - `test`: the synthetic provider with deliberate failures for the CMA demo.
 * - `unavailable`: nothing can move.
 *
 * A live provider is added as another driver behind this same interface; no caller changes.
 */
interface PaymentProvider
{
    /** The configured driver: synthetic, test or unavailable. */
    public function name(): string;

    public function deposits(): DepositProvider;

    public function withdrawals(): WithdrawalProvider;

    public function payouts(): PayoutProvider;

    public function accountVerifier(): PayoutAccountVerifier;

    /** What this provider fails on purpose; nothing, for every provider except `test`. */
    public function failures(): DeliberatePaymentFailures;
}
