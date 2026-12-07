<?php

declare(strict_types=1);

namespace App\Application\Map;

use App\Application\Map\Contracts\NearbyAlertRecords;
use App\Application\Perks\RedeemPerks;
use App\Domain\Map\NearbyAlertLimits;
use Carbon\CarbonImmutable;

/**
 * Nearby alerts (BRS v4.1 MAP-R04). Off by default; the Investor switches them on in Profile ›
 * Notifications, which records consent with its wording version. The phone then holds only the
 * verified locations of businesses the Investor holds that show an Exact pin, works out the
 * distance itself, and tells Rozine only which business it is near. Rozine applies the limits and
 * logs which business and when; it never receives or stores where the Investor is.
 *
 * @phpstan-import-type Perk from \App\Application\Perks\Contracts\InvestorPerks
 *
 * @phpstan-type AlertPerk array{perk: Perk, uses_left: int}
 * @phpstan-type AlertBusiness array{business_id: string, name: string, holdings: list<string>,
 *     sites: list<array{latitude: float, longitude: float}>, perk: AlertPerk|null}
 */
final readonly class NearbyAlerts
{
    /** The wording the Investor agrees to; a change of wording asks again. */
    public const string WORDING_VERSION = 'nearby-alerts-2026-12-05';

    public function __construct(private NearbyAlertRecords $records, private GetPortfolioMap $map, private RedeemPerks $perks) {}

    /** @return array{enabled: bool, wording_version: string, given_at: string|null} */
    public function settings(int $userId): array
    {
        $consent = $this->records->consent($userId);
        $current = $consent !== null && $consent['wording_version'] === self::WORDING_VERSION;

        return ['enabled' => $current, 'wording_version' => self::WORDING_VERSION, 'given_at' => $current ? $consent['given_at'] : null];
    }

    public function choose(int $userId, bool $enabled): void
    {
        $now = CarbonImmutable::now('UTC');
        if ($enabled) {
            $this->records->give($userId, self::WORDING_VERSION, $now);
        } else {
            $this->records->withdraw($userId, $now);
        }
    }

    /**
     * What the phone may hold while alerts are on: held businesses shown with an Exact pin, each
     * verified location, and the perk with its uses left this month. Empty while alerts are off.
     *
     * @return list<AlertBusiness>
     */
    public function locations(int $userId): array
    {
        if (! $this->settings($userId)['enabled']) {
            return [];
        }
        $perks = [];
        foreach ($this->perks->held($userId) as $held) {
            if (! $held['paused'] && $held['uses_left'] > 0 && ! isset($perks[$held['business_id']])) {
                $perks[$held['business_id']] = ['perk' => $held['perk'], 'uses_left' => $held['uses_left']];
            }
        }
        $businesses = [];
        foreach ($this->map->handle($userId, null)['businesses'] as $business) {
            if ($business['held'] === null || $business['visibility'] !== 'exact' || $business['sites'] === []) {
                continue;
            }
            $businesses[] = ['business_id' => $business['id'], 'name' => $business['name'], 'holdings' => $business['held']['holdings'],
                'sites' => array_map(fn (array $site): array => ['latitude' => $site['latitude'], 'longitude' => $site['longitude']], $business['sites']),
                'perk' => $perks[$business['id']] ?? null];
        }

        return $businesses;
    }

    /**
     * The phone is near these businesses, in its order. Sends at most one alert, for the first one
     * the Investor may still be alerted about, and says which; null when none may be sent now.
     *
     * @param  list<string>  $candidates
     * @return array{id: string, business: AlertBusiness}|null
     */
    public function near(int $userId, array $candidates, string $requestId): ?array
    {
        $eligible = [];
        foreach ($this->locations($userId) as $business) {
            $eligible[$business['business_id']] = $business;
        }
        $candidates = array_values(array_filter(array_unique(array_map(strtolower(...), $candidates)), fn (string $id): bool => isset($eligible[$id])));
        if ($candidates === []) {
            return null;
        }

        return $this->records->locked($userId, function () use ($userId, $candidates, $requestId, $eligible): ?array {
            $already = $this->records->sentFor($userId, $requestId);
            if ($already !== null) {
                return isset($eligible[$already['business_id']]) ? ['id' => $already['id'], 'business' => $eligible[$already['business_id']]] : null;
            }
            $now = CarbonImmutable::now('UTC')->startOfSecond();
            $today = $now->setTimezone('Africa/Kigali')->startOfDay()->utc();
            $inWindow = $this->records->sentSince($userId, $now->subDays(NearbyAlertLimits::WINDOW_DAYS));
            $sentToday = array_sum($this->records->sentSince($userId, $today));
            $chosen = NearbyAlertLimits::choose($candidates, $inWindow, $sentToday);
            if ($chosen === null) {
                return null;
            }

            return ['id' => $this->records->record($userId, $chosen, $requestId, $now)['id'], 'business' => $eligible[$chosen]];
        });
    }

    public function opened(int $userId, string $alertId): bool
    {
        return $this->records->opened($userId, $alertId, CarbonImmutable::now('UTC'));
    }
}
