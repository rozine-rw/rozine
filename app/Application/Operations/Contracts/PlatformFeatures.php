<?php

declare(strict_types=1);

namespace App\Application\Operations\Contracts;

use App\Domain\Operations\PlatformFeature;

/**
 * The CMA sandbox's feature switches on App Control (13 Dec 2026): each feature the CMA held back
 * from the first test is turned on or off by Compliance or a Super-admin (`platform.pause`), with a
 * written reason recorded with their name. A feature no one has switched yet is off, unless
 * `app.cma_held_features_on` is set (the test suite keeps the full model that way).
 *
 * Commands read `enabled` where the feature acts; switching one off only stops new work.
 *
 * @phpstan-type FeatureResult array{status: string, code: string, data: array<string, mixed>}
 * @phpstan-type FeatureChange array{feature: string, enabled: bool, reason: string, changed_by: string, changed_at: string}
 * @phpstan-type FeatureRow array{feature: string, enabled: bool, change: FeatureChange|null}
 * @phpstan-type FeatureBoard array{features: list<FeatureRow>, history: list<FeatureChange>}
 */
interface PlatformFeatures
{
    /** Whether this feature is on now. */
    public function enabled(PlatformFeature $feature): bool;

    /** @return FeatureResult */
    public function set(int $staffUserId, PlatformFeature $feature, bool $enabled, string $reason, string $requestId): array;

    /**
     * Every feature with whether it is on and the change that set it, and the latest changes, for
     * whoever holds `platform.pause`.
     *
     * @return FeatureBoard
     */
    public function board(int $staffUserId): array;
}
