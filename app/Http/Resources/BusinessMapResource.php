<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

/**
 * A business's map setting as its own people see it (BRS v4.1 MAP-R01): the verified sites its
 * Audit Partner pinned (no coordinates), the current choice (null until made), and the save route
 * for a holder of `business.profile.update`. With a place that sells to the public (PRK-R04), it
 * also links to the perk counter codes.
 */
final class BusinessMapResource extends JsonResource
{
    /**
     * @param  array{visibility: 'exact'|'district'|'hidden'|null, sites: list<array{id: string, label: string, street: string, district: string, sells_direct: bool, pinned_at: string}>}  $owner
     * @return array{visibility: 'exact'|'district'|'hidden'|null, sites: list<array{id: string, label: string, street: string, district: string, sells_direct: bool, pinned_at: string}>, save: array{url: string, method: string}|null, counter: array{url: string, method: string}|null}
     */
    public static function present(array $owner, bool $canChoose, string $businessId): array
    {
        $sellsDirect = array_filter($owner['sites'], fn (array $site): bool => $site['sells_direct']) !== [];

        return [...$owner, 'save' => $canChoose ? ['url' => route('business.profile.map', ['business' => $businessId], false), 'method' => 'put'] : null,
            'counter' => $sellsDirect ? ['url' => route('business.perks', ['business' => $businessId], false), 'method' => 'get'] : null];
    }
}
