<?php

declare(strict_types=1);

namespace App\Domain\Underwriting;

use Brick\Math\BigRational;

/** BRS v4.1 UW-R05. Takes an already-verified label; never infers OD-04 from a legacy score. */
final class V41RateTable
{
    public const string VERSION = 'brs-4.1-uw-r05';

    public const int SPREAD_BPS = 200;

    private const array BUSINESS_RATES = [
        'Strong' => [3 => 1300, 4 => 1350, 5 => 1400, 6 => 1450],
        'Stable' => [3 => 1350, 4 => 1400, 5 => 1450, 6 => 1500],
        'Distressed' => [3 => 1450, 4 => 1500, 5 => 1550, 6 => 1600],
    ];

    /** @return array{version: string, label: string, months: int, business_bps: int, investor_bps: int, spread_bps: int, business_percent: string, investor_percent: string} */
    public static function forLabel(string $label, int $months): array
    {
        if (! isset(self::BUSINESS_RATES[$label])) {
            throw new UnderwritingViolation('VERIFIED_RATING_LABEL_REQUIRED');
        }
        $business = self::BUSINESS_RATES[$label][$months] ?? throw new UnderwritingViolation('INVALID_TENOR');
        $investor = $business - self::SPREAD_BPS;

        return ['version' => self::VERSION, 'label' => $label, 'months' => $months,
            'business_bps' => $business, 'investor_bps' => $investor, 'spread_bps' => self::SPREAD_BPS,
            'business_percent' => (string) BigRational::of($business)->dividedBy(100)->toScale(1),
            'investor_percent' => (string) BigRational::of($investor)->dividedBy(100)->toScale(1)];
    }
}
