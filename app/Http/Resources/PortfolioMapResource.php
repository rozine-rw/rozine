<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

/**
 * The Portfolio map's businesses (BRS v4.1 MAP-R02, MAP-R03) with the links each pin card offers:
 * the Holding for a business held; for one raising, the Deal and the same Invest panel as Deals
 * (BRS v4.2 MAP-R03, INV-R02), whose checkout is the one Deals opens (INV-R03); and "Directions" to
 * each exact site, opening the phone's maps app.
 *
 * @phpstan-import-type MapBusiness from \App\Application\Map\GetPortfolioMap
 */
final class PortfolioMapResource extends JsonResource
{
    /**
     * @param  array{centre: array{latitude: float, longitude: float}, businesses: list<MapBusiness>}  $map
     * @return array<string, mixed>
     */
    public static function present(array $map): array
    {
        return ['centre' => $map['centre'], 'businesses' => array_map(fn (array $business): array => [...$business,
            'sites' => array_map(fn (array $site): array => [...$site,
                'directions' => 'https://www.google.com/maps/dir/?api=1&destination='.$site['latitude'].','.$site['longitude']], $business['sites']),
            'held' => $business['held'] === null ? null : [...$business['held'],
                'link' => $business['held']['holdings'] === [] ? null
                    : ['url' => route('investor.holdings.show', ['holding' => $business['held']['holdings'][0]], false), 'method' => 'get']],
            'raising' => $business['raising'] === null ? null : [...$business['raising'],
                'link' => ['url' => route('investor.deals.show', ['campaign' => $business['raising']['campaign_id']], false), 'method' => 'get'],
                'prospectus' => ['url' => route('investor.deals.prospectus', ['campaign' => $business['raising']['campaign_id']], false), 'method' => 'get'],
                'checkout' => ['url' => route('investor.checkout', ['campaign' => $business['raising']['campaign_id']], false), 'method' => 'get']],
        ], $map['businesses'])];
    }
}
