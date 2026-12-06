<?php

declare(strict_types=1);

use App\Domain\Business\OnboardingPace;

it('pauses onboarding above 5 days of queue wait and resumes it only below 2 (BRS v4.1 UW-R07)', function (): void {
    expect(OnboardingPace::paused(6, false))->toBeTrue()
        ->and(OnboardingPace::paused(null, false))->toBeTrue()
        ->and(OnboardingPace::paused(5, false))->toBeFalse()
        ->and(OnboardingPace::paused(5, true))->toBeTrue()
        ->and(OnboardingPace::paused(2, true))->toBeTrue()
        ->and(OnboardingPace::paused(1, true))->toBeFalse();
});

it('dates each waiting place by the daily release batch, after onboarding resumes', function (): void {
    expect(OnboardingPace::expectedStart('2027-03-09', 1, 1, false))->toBe('2027-03-09')
        ->and(OnboardingPace::expectedStart('2027-03-09', 5, 1, false))->toBe('2027-03-10')
        // On 3 March the queue wait is 6 days: the first applicant is expected once it falls below 2.
        ->and(OnboardingPace::expectedStart('2027-03-03', 1, 6, true))->toBe('2027-03-08')
        ->and(OnboardingPace::expectedStart('2027-03-03', 12, 6, true))->toBe('2027-03-10')
        ->and(OnboardingPace::expectedStart('2027-03-03', 1, null, true))->toBe('2027-03-08');
});
