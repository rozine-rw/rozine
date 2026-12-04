<?php

declare(strict_types=1);

use App\Domain\Auditor\AccreditationProfile;
use App\Domain\Auditor\AuditorStanding;
use App\Domain\Auditor\VerifiedAuditLocation;
use App\Domain\Operations\CommandRejection;
use App\Domain\Operations\PolicyChange;
use App\Domain\Operations\StatementBalance;

it('asks for a policy when the key names none', function (): void {
    expect(PolicyChange::problems('no_such_policy', '10', 5))->toBe(['key' => ['Choose a policy to change.']]);
});

it('refuses a statement balance for an unknown account, a blank or long reference, or a non-canonical amount', function (string $account, string $amount, string $reference): void {
    expect(fn () => new StatementBalance($account, $amount, new DateTimeImmutable('2026-11-30T23:59:59Z'), $reference))
        ->toThrow(InvalidArgumentException::class, 'RECONCILIATION_STATEMENT_INVALID');
})->with([
    'unknown account' => ['fees', '100', 'stmt-1'],
    'blank reference' => ['deposits', '100', '  '],
    'long reference' => ['deposits', '100', str_repeat('r', 256)],
    'leading zero' => ['withdrawals', '0100', 'stmt-1'],
]);

it('keeps a canonical statement balance as given', function (): void {
    $balance = new StatementBalance('deposits', '123456789012345678901234567890', new DateTimeImmutable('2026-11-30T23:59:59Z'), 'stmt-1');

    expect($balance->amount)->toBe('123456789012345678901234567890');
});

it('reads an audit location as missing, expired after a year, or verified', function (): void {
    $now = new DateTimeImmutable('2026-12-04T10:00:00Z');
    $point = ['latitude' => '-1.950000', 'longitude' => '30.060000'];
    $state = ['point' => $point, 'verified_at' => null, 'uncertainty_m' => 20, 'moved_at' => null, 'evidence_reference' => null];

    expect(VerifiedAuditLocation::standing($state, $now))->toBe('missing')
        ->and(VerifiedAuditLocation::standing([...$state, 'point' => null, 'verified_at' => '2026-12-01T10:00:00Z'], $now))->toBe('missing')
        ->and(VerifiedAuditLocation::standing([...$state, 'verified_at' => '2025-12-01T10:00:00Z'], $now))->toBe('expired')
        ->and(VerifiedAuditLocation::standing([...$state, 'verified_at' => '2026-01-01T10:00:00Z'], $now))->toBe('verified');
});

it('refuses coverage districts outside Rwanda', function (): void {
    $policy = new AccreditationProfile(new AuditorStanding);

    expect(fn () => $policy->coverage($policy->empty(), ['Gasabo', 'Nairobi'], 4, ['Gasabo', 'Kicukiro']))
        ->toThrow(CommandRejection::class, 'AUDITOR_DISTRICTS_INVALID');
});

it('refuses a weekly job limit outside what dispatch allows', function (int $limit): void {
    $policy = new AccreditationProfile(new AuditorStanding);

    expect(fn () => $policy->coverage($policy->empty(), ['Gasabo'], $limit, ['Gasabo', 'Kicukiro']))
        ->toThrow(CommandRejection::class, 'AUDITOR_WEEKLY_LIMIT_INVALID');
})->with([0, 99]);
