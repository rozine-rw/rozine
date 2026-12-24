<?php

declare(strict_types=1);

use App\Domain\Disbursement\DisbursementViolation;
use App\Domain\Disbursement\PlatformFee;
use App\Domain\Identity\Complaint;
use App\Domain\Operations\PolicyChange;
use App\Domain\Secondary\SecondaryTerms;
use App\Domain\Secondary\SettlementQuote;
use App\Domain\Underwriting\LoanCapacity;
use App\Domain\Underwriting\UnderwritingObservationWindow;
use App\Domain\Wallet\WalletMoney;
use App\Domain\Wallet\WithdrawalTerms;
use Brick\Math\BigRational;

it('refuses a value off its step or one that would pass its pair, whichever of the two changes', function (): void {
    expect(PolicyChange::problems('min_principal', '3,002,500', 3000000))->toBe(['value' => ['Enter a whole multiple of 1,000.']])
        ->and(PolicyChange::problems('min_principal', '3,002,000', 3000000))
        ->toBe(['value' => ['The smallest and largest note must be whole units: multiples of the unit price, RWF 5,000.']])
        ->and(PolicyChange::problems('min_principal', '100000000', 3000000))->toBe(['value' => ['The smallest note must stay below the largest note.']])
        ->and(PolicyChange::problems('max_principal', '2000000', 100000000))->toBe(['value' => ['The smallest note must stay below the largest note.']])
        ->and(PolicyChange::problems('max_principal', '2000000', 100000000, ['min_principal' => 1000000]))->toBe([])
        ->and(PolicyChange::problems('withdrawal_min', '2000000', 1000))->toBe(['value' => ['The smallest withdrawal must stay below the largest withdrawal.']])
        ->and(PolicyChange::problems('complaint_acknowledge', '48', 4))->toBe(['value' => ['A complaint must be acknowledged before it is due to be resolved.']])
        ->and(PolicyChange::problems('complaint_resolve', '72', 48))->toBe([])
        ->and(PolicyChange::problems('minimum_age', '17', 18))->toBe(['value' => ['Enter a whole number from 18 to 30.']])
        ->and(PolicyChange::problems('target_dscr', '175', 150))->toBe([])
        ->and(PolicyChange::problems('rate_strong', '1150', 1100))->toBe(['value' => ['A Strong business must pay less than a Stable one.']])
        ->and(PolicyChange::problems('rate_distressed', '1150', 1250))->toBe(['value' => ['A Stable business must pay less than a Distressed one.']])
        ->and(PolicyChange::problems('rate_stable', '1205', 1150))->toBe(['value' => ['Enter a whole multiple of 10.']])
        ->and(PolicyChange::problems('rate_month_step', '100', 50))->toBe([])
        ->and(PolicyChange::problems('max_principal', '100005000', 100000000))->toBe(['value' => ['Enter a whole number from 1,000,000 to 100,000,000.']])
        ->and(PolicyChange::problems('min_term', '6', 3))->toBe(['value' => ['The shortest term must stay below the longest term.']])
        ->and(PolicyChange::problems('max_term', '12', 6))->toBe([])
        ->and(PolicyChange::problems('max_term', '12', 6, ['rate_distressed' => 2500, 'rate_month_step' => 100]))
        ->toBe(['value' => ['Every rate on every term must stay from 5% to 30%: the shortest note at the lowest rate, the longest at the highest.']])
        ->and(PolicyChange::problems('rate_month_step', '100', 50, ['min_term' => 1, 'rate_strong' => 600]))
        ->toBe(['value' => ['Every rate on every term must stay from 5% to 30%: the shortest note at the lowest rate, the longest at the highest.']]);
});

it('keeps the unit price a whole number of thousands that both note bounds are whole units of, and a note within 20,000 units', function (): void {
    expect(PolicyChange::SETTINGS['unit_price'])->toMatchArray(['tab' => 'underwriting', 'unit' => 'rwf', 'min' => 1000, 'max' => 100000, 'default' => 5000])
        ->and(PolicyChange::problems('unit_price', '10,000', 5000))->toBe([])
        ->and(PolicyChange::problems('unit_price', '2,500', 5000))->toBe(['value' => ['Enter a whole multiple of 1,000.']])
        ->and(PolicyChange::problems('unit_price', '999', 5000))->toBe(['value' => ['Enter a whole number from 1,000 to 100,000.']])
        ->and(PolicyChange::problems('unit_price', '7,000', 5000))
        ->toBe(['value' => ['The smallest and largest note must be whole units: multiples of the unit price, RWF 7,000.']])
        ->and(PolicyChange::problems('unit_price', '1,000', 5000))
        ->toBe(['value' => ['A note holds at most 20,000 units, so at a unit price of RWF 1,000 the largest note is RWF 20,000,000.']])
        ->and(PolicyChange::problems('unit_price', '1,000', 5000, ['max_principal' => 20000000]))->toBe([])
        // A smaller largest note is refused once it would no longer be whole units of the price in force, and so is one past 20,000 of them.
        ->and(PolicyChange::problems('max_principal', '50,005,000', 100000000, ['unit_price' => 10000]))
        ->toBe(['value' => ['The smallest and largest note must be whole units: multiples of the unit price, RWF 10,000.']])
        ->and(PolicyChange::problems('max_principal', '30,000,000', 20000000, ['unit_price' => 1000]))
        ->toBe(['value' => ['A note holds at most 20,000 units, so at a unit price of RWF 1,000 the largest note is RWF 20,000,000.']]);
});

it('sizes offers in whole units of the unit price it is given, RWF 5,000 by default', function (): void {
    $rate = BigRational::of('121/1000');
    $cfads = BigRational::of(30000000);
    $room = BigRational::of(100000000);

    expect((new LoanCapacity)->unit())->toBe(5000)
        ->and((new LoanCapacity(unit: 10000))->evaluate('12345678', 6, $rate, $cfads, $room)['offer'])
        ->toMatchArray(['principal' => ['currency' => 'RWF', 'amount' => '12340000'], 'units' => '1234'])
        ->and((new LoanCapacity)->evaluate('12345678', 6, $rate, $cfads, $room)['offer'])
        ->toMatchArray(['principal' => ['currency' => 'RWF', 'amount' => '12345000'], 'units' => '2469']);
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

it('records the founders\' fee rates in the version a raise or a listing keeps, and replays exactly those rates from it', function (): void {
    expect(PlatformFee::version())->toBe(PlatformFee::VERSION)
        ->and(PlatformFee::version(250, 5000))->toBe('policy-fee-250-5000')
        ->and(PlatformFee::of('12000000', 'policy-fee-250-5000')->toArray())->toBe(['principal' => '12000000', 'fee' => '300000',
            'audit_partner_share' => '150000', 'rozine_share' => '150000', 'payout' => '11700000', 'version' => 'policy-fee-250-5000'])
        ->and(PlatformFee::rates(PlatformFee::LEGACY_VERSION))->toBe([300, 4000])
        ->and(PlatformFee::known('policy-fee-250-5000'))->toBeTrue()
        ->and(PlatformFee::known('policy-fee-0-5000'))->toBeFalse()
        ->and(PlatformFee::known(PlatformFee::WAIVED_VERSION))->toBeTrue()
        ->and(fn () => PlatformFee::of('12000000', 'policy-fee-250-10000'))->toThrow(DisbursementViolation::class, 'PLATFORM_FEE_VERSION_UNKNOWN')
        ->and(SecondaryTerms::version())->toBe(SecondaryTerms::VERSION)
        ->and(SecondaryTerms::version(300))->toBe('SEC-R/2026-10;fee-300')
        ->and(SecondaryTerms::sellerFeeBps('SEC-R/2026-10;fee-0'))->toBe(0)
        ->and(SecondaryTerms::sellerFeeBps(SecondaryTerms::VERSION))->toBe(200)
        ->and(SettlementQuote::of('4', '2700', 'SEC-R/2026-10;fee-300')->toArray())->toMatchArray(['seller_fee' => '324', 'seller_receives' => '10476',
            'terms_version' => 'SEC-R/2026-10;fee-300'])
        ->and(SettlementQuote::of('4', '2700')->toArray())->toMatchArray(['seller_fee' => '216', 'terms_version' => SecondaryTerms::VERSION]);
});

it('selects the statement window a quote was sized under, the BRS 36 or 12 months by default', function (): void {
    $months = array_values(array_map(fn (int $index): array => ['month' => sprintf('%04d-%02d', 2023 + intdiv($index, 12), $index % 12 + 1), 'operating_inflow' => '100',
        'operating_outflow' => '50', 'owner_draw' => '0', 'debt_service' => '0', 'verified' => true], range(0, 47)));
    $window = new UnderwritingObservationWindow;
    $at = new DateTimeImmutable('2027-01-15T08:00:00Z');

    expect(count($window->select($months, $at, false)['months']))->toBe(36)
        ->and(count($window->select($months, $at, true)['months']))->toBe(12)
        ->and(count($window->select($months, $at, false, 24)['months']))->toBe(24)
        ->and($window->select($months, $at, false, 24)['months'][0]['month'])->toBe('2025-01');
});
