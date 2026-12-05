<?php

declare(strict_types=1);

use App\Domain\Map\NearbyAlertLimits;

it('sends the first business the phone put forward that is still inside the limits', function (): void {
    expect(NearbyAlertLimits::choose(['perk', 'near'], [], 0))->toBe('perk')
        ->and(NearbyAlertLimits::choose(['perk', 'near'], ['perk' => 2], 0))->toBe('near')
        ->and(NearbyAlertLimits::choose(['perk', 'near'], ['perk' => 2, 'near' => 2], 0))->toBeNull()
        ->and(NearbyAlertLimits::choose(['near'], ['near' => 1], 1))->toBeNull()
        ->and(NearbyAlertLimits::choose([], [], 0))->toBeNull();
});
