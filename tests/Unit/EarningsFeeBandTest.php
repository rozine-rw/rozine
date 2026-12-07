<?php

declare(strict_types=1);

use App\Domain\Primary\EarningsFeeBand;
use App\Domain\Primary\PrimaryViolation;
use App\Domain\Primary\RiskStatements;
use Brick\Math\BigInteger;

it('locks no earnings fee at any active capital under BRS v4.1 (FEE-R01, INV-R06)', function (string $capital): void {
    expect(EarningsFeeBand::forActiveCapital(BigInteger::of($capital)))
        ->toBe(['tier' => 'none', 'rate_bps' => 0, 'basis' => 'return_only', 'policy_version' => 'brs-4.1-fee-r01'])
        ->and(EarningsFeeBand::nextBandAt(BigInteger::of($capital)))->toBeNull();
})->with(['0', '999999', '1000000', '25000000', '100000000', '900000000000']);

it('keeps the legacy INV-R04 bands so terms locked before v4.1 still replay', function (): void {
    expect(EarningsFeeBand::RATES)->toBe(['none' => 0, 'standard' => 1500, 'bronze' => 1200, 'silver' => 1000, 'gold' => 900, 'platinum' => 800])
        ->and(array_map(EarningsFeeBand::percent(...), array_values(EarningsFeeBand::LEGACY_RATES)))->toBe(['15.00', '12.00', '10.00', '9.00', '8.00'])
        ->and(EarningsFeeBand::percent(0))->toBe('0.00')
        ->and(EarningsFeeBand::percent(1205))->toBe('12.05');
});

it('refuses negative active capital', function (): void {
    expect(fn () => EarningsFeeBand::forActiveCapital(BigInteger::of('-1')))->toThrow(PrimaryViolation::class, 'INVALID_MONEY');
});

it('pins the six KYC-R05 statements to their version and digest', function (): void {
    expect(RiskStatements::STATEMENTS)->toHaveCount(6)
        ->and(RiskStatements::VERSION)->toBe('brs-4.1-kyc-r05')
        ->and(RiskStatements::sha256())->toMatch('/^[0-9a-f]{64}$/')->toBe(RiskStatements::sha256());
});
