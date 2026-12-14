<?php

declare(strict_types=1);

use App\Domain\Identity\Complaint;
use App\Domain\Operations\PolicyChange;
use App\Domain\Underwriting\LoanCapacity;
use App\Domain\Wallet\WalletMoney;
use App\Domain\Wallet\WithdrawalTerms;

it('refuses a value off its step or one that would pass its pair, whichever of the two changes', function (): void {
    expect(PolicyChange::problems('min_principal', '3,002,000', 3000000))->toBe(['value' => ['Enter a whole multiple of 5,000.']])
        ->and(PolicyChange::problems('min_principal', '100000000', 3000000))->toBe(['value' => ['The smallest note must stay below the largest note.']])
        ->and(PolicyChange::problems('max_principal', '2000000', 100000000))->toBe(['value' => ['The smallest note must stay below the largest note.']])
        ->and(PolicyChange::problems('max_principal', '2000000', 100000000, ['min_principal' => 1000000]))->toBe([])
        ->and(PolicyChange::problems('withdrawal_min', '2000000', 1000))->toBe(['value' => ['The smallest withdrawal must stay below the largest withdrawal.']])
        ->and(PolicyChange::problems('complaint_acknowledge', '48', 4))->toBe(['value' => ['A complaint must be acknowledged before it is due to be resolved.']])
        ->and(PolicyChange::problems('complaint_resolve', '72', 48))->toBe([])
        ->and(PolicyChange::problems('minimum_age', '17', 18))->toBe(['value' => ['Enter a whole number from 18 to 30.']])
        ->and(PolicyChange::problems('target_dscr', '175', 150))->toBe([]);
});

it('runs the engine on the values passed in, the BRS values by default', function (): void {
    $opened = new DateTimeImmutable('2026-12-14T08:00:00Z');
    $clocks = Complaint::clocks($opened, 2, 24);
    $terms = new WithdrawalTerms(WalletMoney::of('0'), '5000', '3000000');

    expect(Complaint::clocks($opened)['resolve_by']->format(DATE_ATOM))->toBe('2026-12-16T08:00:00+00:00')
        ->and($clocks['acknowledge_by']->format(DATE_ATOM))->toBe('2026-12-14T10:00:00+00:00')
        ->and($clocks['resolve_by']->format(DATE_ATOM))->toBe('2026-12-15T08:00:00+00:00')
        ->and((new WithdrawalTerms(WalletMoney::of('0')))->version())->toBe(WithdrawalTerms::VERSION)
        // A withdrawal records the bounds it was made under once they differ from the BRS's.
        ->and($terms->version())->toBe(WithdrawalTerms::VERSION.';5000-3000000')
        ->and($terms->boundsError(WalletMoney::of('4000'), WalletMoney::of('10000000')))->toBe('Withdraw at least RWF 5000.')
        ->and($terms->boundsError(WalletMoney::of('3000001'), WalletMoney::of('10000000')))->toBe('Withdraw at most RWF 3000000.')
        ->and((new LoanCapacity)->targetCoverage())->toBe('3/2')
        ->and(LoanCapacity::coverage(175))->toBe('175/100');
});
