<?php

declare(strict_types=1);

use App\Domain\Auditor\AuditorIndependence;
use App\Domain\Operations\CommandRejection;

$answers = ['financial_interest' => false, 'role_tie' => false, 'family_or_business' => false, 'other' => false];

it('refuses a declaration whose answers are missing, extra or not yes or no', function (array $given): void {
    $rules = new AuditorIndependence;

    expect(fn () => $rules->declare(null, $given, 1, false, '', new DateTimeImmutable('2026-12-04T10:00:00Z')))
        ->toThrow(CommandRejection::class, 'AUDITOR_INDEPENDENCE_FACTS_INVALID');
})->with([
    'missing answer' => [['financial_interest' => false, 'role_tie' => false, 'family_or_business' => false]],
    'unknown answer' => [['financial_interest' => false, 'role_tie' => false, 'family_or_business' => false, 'pets' => false]],
    'not yes or no' => [['financial_interest' => 'no', 'role_tie' => false, 'family_or_business' => false, 'other' => false]],
]);

it('refuses a declaration under no mandate, or older than the one it replaces', function () use ($answers): void {
    $rules = new AuditorIndependence;
    $now = new DateTimeImmutable('2026-12-04T10:00:00Z');
    $later = $rules->declare(null, $answers, 2, false, '', new DateTimeImmutable('2026-12-05T10:00:00Z'));

    expect(fn () => $rules->declare(null, $answers, 0, false, '', $now))
        ->toThrow(CommandRejection::class, 'AUDITOR_INDEPENDENCE_TIME_INVALID')
        ->and(fn () => $rules->declare($later, $answers, 2, false, '', $now))
        ->toThrow(CommandRejection::class, 'AUDITOR_INDEPENDENCE_TIME_INVALID');
});

it('refuses a note it cannot keep as evidence', function () use ($answers): void {
    $rules = new AuditorIndependence;
    $now = new DateTimeImmutable('2026-12-04T10:00:00Z');

    expect(fn () => $rules->declare(null, $answers, 1, false, "Clear\u{0007}note", $now))
        ->toThrow(CommandRejection::class, 'AUDITOR_INDEPENDENCE_EVIDENCE_REQUIRED')
        ->and(fn () => $rules->declare(null, $answers, 1, false, str_repeat('n', 2001), $now))
        ->toThrow(CommandRejection::class, 'AUDITOR_INDEPENDENCE_EVIDENCE_REQUIRED');
});

it('confirms only a declaration under the current mandate', function () use ($answers): void {
    $rules = new AuditorIndependence;
    $now = new DateTimeImmutable('2026-12-04T10:00:00Z');
    $declared = $rules->declare(null, $answers, 1, true, '', $now);

    expect($declared['facts']['current_role_tie'])->toBeTrue()
        ->and($rules->confirm($declared, 1, $now)['evidence_reference'])->toBe(AuditorIndependence::CONFIRMED)
        ->and(fn () => $rules->confirm($declared, 2, $now))
        ->toThrow(CommandRejection::class, 'AUDITOR_INDEPENDENCE_DECLARATION_REQUIRED');
});

it('reads no declaration as clear', function (): void {
    expect((new AuditorIndependence)->declared(null))->toBe(['financial_interest' => false, 'current_role_tie' => false, 'role_tie_ended_at' => null,
        'family_or_business_conflict' => false, 'unresolved_conflict' => false]);
});
