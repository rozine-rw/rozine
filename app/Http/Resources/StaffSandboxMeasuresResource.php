<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @phpstan-import-type Measures from \App\Application\Operations\MeasureSandbox
 * @phpstan-import-type Alert from \App\Application\Operations\Contracts\CmaAlerts
 */
class StaffSandboxMeasuresResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var array{measures: Measures, cma_alerts: list<Alert>, roles: list<string>, permissions: list<string>} $resource */
        $resource = $this->resource;

        return ['contract_version' => 'staff-sandbox-measures-v1', 'staff_access_version' => 'staff-access-v1', 'server_time' => now()->toIso8601String(),
            'allowed_actions' => [], 'viewer' => (new StaffViewerResource($resource['roles']))->resolve($request),
            'nav' => (new StaffNavigationResource($resource['permissions']))->resolve($request),
            'badges' => ['applications' => null, 'disbursements' => null], ...$resource['measures'], 'cma_alerts' => $resource['cma_alerts']];
    }
}
