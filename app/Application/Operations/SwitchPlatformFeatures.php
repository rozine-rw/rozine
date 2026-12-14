<?php

declare(strict_types=1);

namespace App\Application\Operations;

use App\Application\Operations\Contracts\PlatformFeatures;
use App\Domain\Operations\PlatformFeature;

/**
 * Turn one of the CMA sandbox's held-back features on or off from App Control (13 Dec 2026), with a
 * written reason. Every refusal is recorded and answers as a rejected result.
 *
 * @phpstan-import-type FeatureResult from PlatformFeatures
 * @phpstan-import-type FeatureBoard from PlatformFeatures
 */
final readonly class SwitchPlatformFeatures
{
    public function __construct(private PlatformFeatures $features) {}

    /**
     * The feature comes as its validated key (platform_fee, resale_market, automatic_investing,
     * concurrent_raises, final_month_raise).
     *
     * @return FeatureResult
     */
    public function set(int $staffUserId, string $featureKey, bool $enabled, string $reason, string $requestId): array
    {
        return $this->features->set($staffUserId, PlatformFeature::from($featureKey), $enabled, $reason, $requestId);
    }

    /** Whether the feature with this key (as `set` takes it) is switched on now. */
    public function isOn(string $featureKey): bool
    {
        return $this->features->enabled(PlatformFeature::from($featureKey));
    }

    /** @return FeatureBoard */
    public function board(int $staffUserId): array
    {
        return $this->features->board($staffUserId);
    }
}
