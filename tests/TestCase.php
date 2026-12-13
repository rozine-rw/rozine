<?php

declare(strict_types=1);

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Laravel\Fortify\Features;

abstract class TestCase extends BaseTestCase
{
    /**
     * Migration-owned staff permission definitions survive per-test data truncation.
     *
     * @var list<string>
     */
    protected array $exceptTables = ['roles', 'permissions', 'role_has_permissions'];

    /**
     * Every test starts with the features the CMA held back from the sandbox switched on, so the
     * full model stays under test; `PlatformFeaturesTest` starts from off.
     */
    protected function setUp(): void
    {
        parent::setUp();
        config(['app.cma_held_features_on' => true]);
    }

    protected function skipUnlessFortifyHas(string $feature, ?string $message = null): void
    {
        if (! Features::enabled($feature)) {
            $this->markTestSkipped($message ?? "Fortify feature [{$feature}] is not enabled.");
        }
    }
}
