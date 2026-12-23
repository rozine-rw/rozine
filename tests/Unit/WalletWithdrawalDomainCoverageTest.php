<?php

declare(strict_types=1);

use App\Application\Wallet\WithdrawalInstruction;
use App\Domain\Operations\CommandRejection;
use App\Domain\Wallet\JournalEntry;
use App\Domain\Wallet\WalletMoney;
use App\Domain\Wallet\WalletViolation;
use App\Domain\Wallet\WithdrawalTerms;
use App\Infrastructure\Wallet\UnavailableWithdrawalProvider;

it('refuses a withdrawal that would not cover the provider charge, within the RWF limits', function (): void {
    $terms = new WithdrawalTerms(WalletMoney::of('5000'));

    expect($terms->boundsError(WalletMoney::of('5000'), WalletMoney::of('100000')))->toBe('Withdraw more than the RWF 5000 provider charge.')
        ->and($terms->boundsError(WalletMoney::of('2000'), WalletMoney::of('100000')))->toBe('Withdraw more than the RWF 5000 provider charge.')
        ->and($terms->boundsError(WalletMoney::of('5001'), WalletMoney::of('100000')))->toBeNull()
        ->and($terms->received(WalletMoney::of('5001'))->amount())->toBe('1');
});

it('charges Rozine\'s withdrawal fee on top of the provider charge, and posts it to fee revenue only on a payout smaller than the amount (LED-R04)', function (): void {
    $terms = new WithdrawalTerms(WalletMoney::of('1000'), rozineFeeAmount: '500');
    $lines = fn (JournalEntry $entry): array => array_map(fn ($line): array => [$line->account, $line->direction, $line->amount->amount()], $entry->lines);

    expect($terms->boundsError(WalletMoney::of('1500'), WalletMoney::of('100000')))->toBe('Withdraw more than the RWF 1000 provider charge and the RWF 500 withdrawal fee.')
        ->and($terms->boundsError(WalletMoney::of('1501'), WalletMoney::of('100000')))->toBeNull()
        ->and($terms->received(WalletMoney::of('10000'))->amount())->toBe('8500')
        ->and($lines(JournalEntry::withdrawal('withdrawal_payout', WalletMoney::of('10000'), fee: WalletMoney::of('500'))))
        ->toBe([['investor_withdrawing', 'debit', '10000'], ['withdrawal_clearing', 'credit', '9500'], ['withdrawal_fee_revenue', 'credit', '500']])
        ->and($lines(JournalEntry::withdrawal('business_withdrawal_payout', WalletMoney::of('10000'), fee: WalletMoney::zero())))
        ->toBe([['business_withdrawing', 'debit', '10000'], ['withdrawal_clearing', 'credit', '10000']])
        ->and(fn () => JournalEntry::withdrawal('withdrawal_return', WalletMoney::of('10000'), fee: WalletMoney::of('500')))->toThrow(WalletViolation::class, 'WALLET_POSTING_KIND_INVALID')
        ->and(fn () => JournalEntry::withdrawal('withdrawal_payout', WalletMoney::of('500'), fee: WalletMoney::of('500')))->toThrow(WalletViolation::class, 'WALLET_POSTING_KIND_INVALID');
});

it('refuses a withdrawal posting of an unknown kind', function (): void {
    expect(fn () => JournalEntry::withdrawal('withdrawal_bonus', WalletMoney::of('1000')))->toThrow(WalletViolation::class, 'WALLET_POSTING_KIND_INVALID')
        // Only the main wallet and Sale proceeds (LED-R07) can fund a withdrawal.
        ->and(fn () => JournalEntry::withdrawal('withdrawal_hold', WalletMoney::of('1000'), 'investor_withdrawing'))->toThrow(WalletViolation::class, 'WALLET_POSTING_KIND_INVALID');
});

it('pays out, charges, verifies and signs nothing where no withdrawal provider is available', function (): void {
    $provider = new UnavailableWithdrawalProvider;
    $instruction = new WithdrawalInstruction('withdrawal', 'operation', 'syw_reference', 'method', '1000', 'RWF', 'production');

    expect($provider->name())->toBe('unavailable')
        ->and($provider->idempotentSends())->toBeFalse()
        ->and(fn () => $provider->charge())->toThrow(LogicException::class, 'WALLET_PROVIDER_UNAVAILABLE')
        ->and(fn () => $provider->send($instruction))->toThrow(LogicException::class, 'WALLET_PROVIDER_UNAVAILABLE')
        ->and(fn () => $provider->verify(['provider' => 'synthetic']))->toThrow(CommandRejection::class, 'PROVIDER_EVENT_UNVERIFIED')
        ->and(fn () => $provider->sign(['provider' => 'synthetic']))->toThrow(LogicException::class, 'WALLET_PROVIDER_UNAVAILABLE');
});
