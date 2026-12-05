<?php

declare(strict_types=1);

use App\Domain\Operations\RaiseFlow;

it('takes continuous percentiles, so the median of two values is their mean', function (): void {
    expect(RaiseFlow::percentile([], 50))->toBeNull()
        ->and(RaiseFlow::percentile([10.0], 90))->toBe(10.0)
        ->and(RaiseFlow::percentile([337.0, 51.7], 50))->toBe(194.4)
        ->and(RaiseFlow::percentile([30.0, 10.0, 20.0, 40.0], 50))->toBe(25.0)
        ->and(RaiseFlow::percentile([30.0, 10.0, 20.0, 40.0], 90))->toBe(37.0);
});

it('averages and shares to one decimal', function (): void {
    expect(RaiseFlow::average([]))->toBeNull()
        ->and(RaiseFlow::average([1.0, 2.0]))->toBe(1.5)
        ->and(RaiseFlow::share(1, 3))->toBe(33.3)
        ->and(RaiseFlow::share(1, 0))->toBeNull();
});
