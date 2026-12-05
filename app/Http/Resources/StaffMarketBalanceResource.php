<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * `AdminMarketBalanceProps` (`staff-market-balance-v1`): the newest day's market balance figures and
 * the 12-week trend (BRS v4.1 ADM-R10).
 *
 * @phpstan-import-type TrendWeek from \App\Application\Operations\ReadMarketBalance
 */
class StaffMarketBalanceResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        /** @var array{figures: array{latest: array<string, mixed>|null, trend: list<TrendWeek>}, roles: list<string>, permissions: list<string>} $resource */
        $resource = $this->resource;

        return ['contract_version' => 'staff-market-balance-v1', 'staff_access_version' => 'staff-access-v1', 'server_time' => now()->toIso8601String(),
            'allowed_actions' => [], 'viewer' => (new StaffViewerResource($resource['roles']))->resolve($request),
            'nav' => (new StaffNavigationResource($resource['permissions']))->resolve($request),
            'badges' => ['applications' => null, 'disbursements' => null],
            'latest' => $resource['figures']['latest'], 'trend' => $resource['figures']['trend']];
    }
}
