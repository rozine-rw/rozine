<?php

declare(strict_types=1);

use App\Application\Disbursement\Contracts\PayoutProvider;
use App\Application\Environment\EnvironmentIsolation;
use App\Application\Payments\Contracts\PaymentProvider;
use App\Application\Payments\DeliberatePaymentFailures;
use App\Application\Payments\PaymentMovement;
use App\Application\Wallet\Contracts\DepositProvider;
use App\Application\Wallet\Contracts\PayoutAccountVerifier;
use App\Application\Wallet\Contracts\SyntheticEventSigner;
use App\Application\Wallet\Contracts\SyntheticWithdrawalSigner;
use App\Application\Wallet\Contracts\WithdrawalProvider;
use App\Infrastructure\Disbursement\SyntheticPayoutProvider;
use App\Infrastructure\Disbursement\UnavailablePayoutProvider;
use App\Infrastructure\Wallet\SyntheticDepositProvider;
use App\Infrastructure\Wallet\SyntheticPayoutAccountVerifier;
use App\Infrastructure\Wallet\SyntheticWithdrawalProvider;
use App\Infrastructure\Wallet\UnavailableDepositProvider;
use App\Infrastructure\Wallet\UnavailablePayoutAccountVerifier;
use App\Infrastructure\Wallet\UnavailableWithdrawalProvider;

/*
 * BRS v4.2 OD-34: every money movement goes through one internal payment-provider interface, the
 * provider behind it is chosen by configuration, and a test provider fails on purpose for the CMA demo.
 */

/** @return list<class-string> */
function paymentPorts(): array
{
    return array_map(fn (string $port): string => get_class(app()->make($port)), [DepositProvider::class, WithdrawalProvider::class, PayoutProvider::class,
        PayoutAccountVerifier::class, SyntheticEventSigner::class, SyntheticWithdrawalSigner::class]);
}

it('uses the synthetic provider by default, and reaches every port through the one interface', function (): void {
    $payments = app(PaymentProvider::class);

    expect(config('app.payment_provider'))->toBe('synthetic')
        ->and($payments->name())->toBe('synthetic')
        ->and($payments->failures())->toEqual(DeliberatePaymentFailures::none())
        ->and(get_class($payments->deposits()))->toBe(SyntheticDepositProvider::class)
        ->and(paymentPorts())->toBe([SyntheticDepositProvider::class, SyntheticWithdrawalProvider::class, SyntheticPayoutProvider::class,
            SyntheticPayoutAccountVerifier::class, SyntheticDepositProvider::class, SyntheticWithdrawalProvider::class]);
});

it('switches the provider by configuration alone', function (string $provider, array $ports): void {
    config(['app.payment_provider' => $provider]);

    expect(app(PaymentProvider::class)->name())->toBe($provider)->and(paymentPorts())->toBe($ports);
})->with([
    'test rides the synthetic rails' => ['test', [SyntheticDepositProvider::class, SyntheticWithdrawalProvider::class, SyntheticPayoutProvider::class,
        SyntheticPayoutAccountVerifier::class, SyntheticDepositProvider::class, SyntheticWithdrawalProvider::class]],
    'unavailable moves nothing' => ['unavailable', [UnavailableDepositProvider::class, UnavailableWithdrawalProvider::class, UnavailablePayoutProvider::class,
        UnavailablePayoutAccountVerifier::class, UnavailableDepositProvider::class, UnavailableWithdrawalProvider::class]],
]);

it('leaves every port unavailable on demo and production, even when the synthetic or test provider is configured', function (string $profile, string $provider): void {
    app()->instance(EnvironmentIsolation::class, Mockery::mock(EnvironmentIsolation::class, ['profile' => $profile]));
    config(['app.payment_provider' => $provider, 'app.uat_money_simulation' => true]);

    expect(paymentPorts())->toBe([UnavailableDepositProvider::class, UnavailableWithdrawalProvider::class, UnavailablePayoutProvider::class,
        UnavailablePayoutAccountVerifier::class, UnavailableDepositProvider::class, UnavailableWithdrawalProvider::class]);
})->with(['demo', 'production'])->with(['synthetic', 'test']);

it('refuses an unknown provider rather than guessing one', function (): void {
    config(['app.payment_provider' => 'momo']);

    expect(fn () => app(DepositProvider::class))->toThrow(LogicException::class, 'PAYMENT_PROVIDER_UNKNOWN');
});

it('fails on purpose only under the test provider', function (): void {
    config(['app.payment_test_failures' => ['movements' => ['deposit'], 'amounts_ending_in' => ['13']]]);
    expect(app(DeliberatePaymentFailures::class)->fails(PaymentMovement::Deposit, '10013'))->toBeFalse();

    config(['app.payment_provider' => 'test']);
    expect(app(PaymentProvider::class)->failures()->fails(PaymentMovement::Deposit, '10013'))->toBeTrue()
        ->and(app(DeliberatePaymentFailures::class)->fails(PaymentMovement::Deposit, '10000'))->toBeFalse();
});

it('fails the chosen movements whose whole-RWF amount ends in a chosen ending, or every amount for *', function (): void {
    $failures = DeliberatePaymentFailures::fromConfig(['movements' => ['deposit', 'disbursement', 'refund'], 'amounts_ending_in' => ['13', '7x', '']]);
    expect($failures->movements)->toBe([PaymentMovement::Deposit, PaymentMovement::Disbursement])
        ->and($failures->amountEndings)->toBe(['13'])
        ->and($failures->fails(PaymentMovement::Deposit, '50013'))->toBeTrue()
        ->and($failures->fails(PaymentMovement::Deposit, '50031'))->toBeFalse()
        ->and($failures->fails(PaymentMovement::Withdrawal, '50013'))->toBeFalse();

    $always = DeliberatePaymentFailures::fromConfig(['movements' => ['withdrawal'], 'amounts_ending_in' => ['*']]);
    expect($always->fails(PaymentMovement::Withdrawal, '1'))->toBeTrue()
        ->and(DeliberatePaymentFailures::fromConfig([])->fails(PaymentMovement::Deposit, '13'))->toBeFalse();
});

it('reads the test failures from the environment, failing amounts ending in 13 on every movement by default', function (): void {
    expect(config('app.payment_test_failures'))->toBe(['movements' => ['deposit', 'withdrawal', 'disbursement'], 'amounts_ending_in' => ['13']]);
});
