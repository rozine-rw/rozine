<?php

declare(strict_types=1);

use App\Application\Disbursement\Contracts\DisbursementPayoutLedger;
use App\Domain\Wallet\WalletViolation;
use Illuminate\Support\Str;

it('posts a disbursement payout only inside the caller\'s issue transaction', function (): void {
    $id = fn (): string => strtolower((string) Str::ulid());

    expect(fn () => app(DisbursementPayoutLedger::class)->post($id(), $id(), $id(), '1000000'))
        ->toThrow(WalletViolation::class, 'WALLET_POSTING_TRANSACTION_REQUIRED');
});
