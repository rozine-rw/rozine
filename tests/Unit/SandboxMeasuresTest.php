<?php

declare(strict_types=1);

use App\Domain\Operations\SandboxMeasures;

it('colours each measure against its own target', function (): void {
    expect(SandboxMeasures::status('listing_to_disbursement', 24.0))->toBe('green')
        ->and(SandboxMeasures::status('listing_to_disbursement', 24.5))->toBe('red')
        ->and(SandboxMeasures::status('par30', 5.0))->toBe('red')
        ->and(SandboxMeasures::status('par30', 4.99))->toBe('green')
        ->and(SandboxMeasures::status('complaints_48h', 90.0))->toBe('red')
        ->and(SandboxMeasures::status('small_first_investment', 50.0))->toBe('green')
        ->and(SandboxMeasures::status('reconciliation_variance', 0.0))->toBe('green')
        ->and(SandboxMeasures::status('reconciliation_variance', 1.0))->toBe('red')
        ->and(SandboxMeasures::status('par30', null))->toBe('none');
});

it('explains every measure it cannot work out yet', function (): void {
    expect(array_diff(array_keys(SandboxMeasures::NOT_MEASURED), array_keys(SandboxMeasures::CATALOGUE)))->toBe([])
        ->and(SandboxMeasures::CATALOGUE)->toHaveCount(16);
});
