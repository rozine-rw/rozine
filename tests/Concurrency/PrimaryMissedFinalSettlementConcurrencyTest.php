<?php

declare(strict_types=1);

use App\Application\Primary\Contracts\PrimaryReservations;
use App\Domain\Operations\CommandRejection;
use App\Domain\Wallet\WalletViolation;
use Illuminate\Support\Facades\DB;

it('requires an outer transaction before refunding a missed final raise (REP-R03)', function (): void {
    expect(fn () => app(PrimaryReservations::class)->settleMissedFinalCampaign('campaign'))
        ->toThrow(CommandRejection::class, 'PRIMARY_TRANSACTION_REQUIRED');
});

it('requires READ COMMITTED before refunding a missed final raise', function (): void {
    DB::beginTransaction();
    try {
        DB::statement('SET TRANSACTION ISOLATION LEVEL SERIALIZABLE');
        expect(fn () => app(PrimaryReservations::class)->settleMissedFinalCampaign('campaign'))
            ->toThrow(WalletViolation::class, 'PRIMARY_CASH_ISOLATION_REQUIRED');
    } finally {
        DB::rollBack();
    }
});
