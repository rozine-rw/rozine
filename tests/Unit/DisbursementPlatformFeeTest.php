<?php

declare(strict_types=1);

use App\Domain\Disbursement\DisbursementViolation;
use App\Domain\Disbursement\PlatformFee;

it('splits the BRS v4.1 FEE-R01 example: 2% of RWF 12M, 40% of it to the Audit Partner', function (): void {
    expect(PlatformFee::of('12000000')->toArray())->toBe([
        'principal' => '12000000', 'fee' => '240000', 'audit_partner_share' => '96000',
        'rozine_share' => '144000', 'payout' => '11760000', 'version' => 'brs-4.1-fee-r01-r02',
    ]);
});

it('still replays the BRS v2.0 SVC-R01 example a disbursement opened before v4.1 recorded: 3% of RWF 12M', function (): void {
    expect(PlatformFee::of('12000000', PlatformFee::LEGACY_VERSION)->toArray())->toBe([
        'principal' => '12000000', 'fee' => '360000', 'audit_partner_share' => '144000',
        'rozine_share' => '216000', 'payout' => '11640000', 'version' => 'brs-2.0-fee-r01',
    ]);
});

it('rounds each part half up to a whole franc and keeps the parts balanced', function (string $principal, string $fee, string $auditPartner, string $version): void {
    $split = PlatformFee::of($principal, $version);

    expect((string) $split->fee)->toBe($fee)
        ->and((string) $split->auditPartnerShare)->toBe($auditPartner)
        ->and((string) $split->rozineShare->plus($split->auditPartnerShare))->toBe($fee)
        ->and((string) $split->payout->plus($split->fee))->toBe($principal);
})->with([
    'one issue unit' => ['5000', '100', '40', PlatformFee::VERSION],
    'a fee ending in a half franc' => ['5025', '101', '40', PlatformFee::VERSION],
    'a legacy fee ending in a half franc' => ['5050', '152', '61', PlatformFee::LEGACY_VERSION],
    'a legacy share ending in a half franc' => ['1250', '38', '15', PlatformFee::LEGACY_VERSION],
]);

it('refuses a principal that is not a positive whole number of francs', function (string $principal): void {
    expect(fn () => PlatformFee::of($principal))->toThrow(DisbursementViolation::class, 'PLATFORM_FEE_PRINCIPAL_INVALID');
})->with(['0', '-5000', '5000.5', '', '05000']);
