<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Application\Identity\AuthorizeActiveRole;
use App\Application\Map\NearbyAlerts;
use App\Http\Requests\Investor\ChooseNearbyAlertsRequest;
use App\Http\Requests\Investor\ReportNearbyRequest;
use App\Http\Resources\InvestorPerkResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

/**
 * Nearby alerts (BRS v4.1 MAP-R04): the switch in Profile › Notifications, the locations the phone
 * may hold while alerts are on, the phone's report of which businesses it is near, and the tap
 * that opens an alert. No request here carries the Investor's position.
 *
 * @phpstan-import-type AlertBusiness from NearbyAlerts
 */
class InvestorNearbyAlertController extends Controller
{
    public function __construct(private AuthorizeActiveRole $identity, private NearbyAlerts $alerts) {}

    public function choose(ChooseNearbyAlertsRequest $request): RedirectResponse
    {
        $this->alerts->choose($this->investor($request), $request->boolean('enabled'));

        return redirect()->route('investor.profile', ['section' => 'alerts']);
    }

    public function locations(Request $request): JsonResponse
    {
        $userId = $this->investor($request);

        return response()->json(['enabled' => $this->alerts->settings($userId)['enabled'],
            'businesses' => array_map(self::business(...), $this->alerts->locations($userId))]);
    }

    public function near(ReportNearbyRequest $request): JsonResponse
    {
        /** @var list<string> $businesses */
        $businesses = array_values(array_map(strval(...), (array) $request->validated('businesses')));
        $alert = $this->alerts->near($this->investor($request), $businesses, (string) $request->validated('request_id'));

        return response()->json(['alert' => $alert === null ? null : ['id' => $alert['id'], 'business' => self::business($alert['business']),
            'opened' => ['url' => route('investor.nearby.opened', ['alert' => $alert['id']], false), 'method' => 'post']]]);
    }

    public function opened(Request $request): Response
    {
        abort_unless($this->alerts->opened($this->investor($request), (string) $request->route('alert')), 404);

        return response()->noContent();
    }

    /**
     * @param  AlertBusiness  $business
     * @return array<string, mixed>
     */
    private static function business(array $business): array
    {
        $holding = $business['holdings'][0] ?? null;

        return ['id' => $business['business_id'], 'name' => $business['name'], 'sites' => $business['sites'],
            'perk' => $business['perk'] === null ? null : [...(InvestorPerkResource::forInvestor($business['perk']['perk']) ?? []), 'uses_left' => $business['perk']['uses_left']],
            'link' => ['url' => $holding === null ? route('investor.portfolio', ['business' => $business['business_id']], false)
                : route('investor.holdings.show', ['holding' => $holding], false), 'method' => 'get']];
    }

    private function investor(Request $request): int
    {
        $userId = (int) $request->user()?->getAuthIdentifier();
        $this->identity->context($userId, 'investor');

        return $userId;
    }
}
