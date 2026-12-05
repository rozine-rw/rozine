import type { NearbyAlert, NearbyBusiness } from '@/types/nearby';

/** BRS v4.1 MAP-R04: an alert fires within 500 m of a verified location. */
export const NEARBY_RADIUS_M = 500;

/** Set on this phone while the Investor has nearby alerts on, so other pages know to watch. */
export const NEARBY_FLAG = 'rozine.nearby-alerts';

/** How long the phone waits before telling Rozine again that it is near the same businesses. */
export const REPORT_EVERY_MS = 30 * 60 * 1000;

type Point = { latitude: number; longitude: number };

/** Great-circle distance in metres, worked out on the phone; the position never leaves it. */
export function distanceM(from: Point, to: Point): number {
    const radians = (degrees: number) => (degrees * Math.PI) / 180;
    const dLat = radians(to.latitude - from.latitude);
    const dLon = radians(to.longitude - from.longitude);
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(radians(from.latitude)) *
            Math.cos(radians(to.latitude)) *
            Math.sin(dLon / 2) ** 2;

    return 2 * 6_371_000 * Math.asin(Math.min(1, Math.sqrt(a)));
}

/**
 * The businesses within 500 m of the phone, in the order the alert is chosen: one with perk uses
 * left this month first, then the nearest. Each comes with its nearest location's distance.
 */
export function nearbyCandidates(
    businesses: NearbyBusiness[],
    position: Point,
): { business: NearbyBusiness; distance: number }[] {
    return businesses
        .flatMap((business) => {
            const distance = Math.min(
                ...business.sites.map((site) => distanceM(position, site)),
            );

            return distance <= NEARBY_RADIUS_M ? [{ business, distance }] : [];
        })
        .sort((left, right) => {
            const perk =
                Number((right.business.perk?.uses_left ?? 0) > 0) -
                Number((left.business.perk?.uses_left ?? 0) > 0);

            return perk !== 0 ? perk : left.distance - right.distance;
        });
}

/** The distance as the alert says it: to the nearest 50 m, never less than 50 m. */
export function spokenDistance(metres: number): number {
    return Math.max(50, Math.round(metres / 50) * 50);
}

const xsrf = (): string | null => {
    const match = document.cookie
        .split('; ')
        .find((part) => part.startsWith('XSRF-TOKEN='));

    return match ? decodeURIComponent(match.slice('XSRF-TOKEN='.length)) : null;
};

async function send(
    url: string,
    method: 'GET' | 'POST',
    body?: Record<string, unknown>,
): Promise<Response> {
    const token = xsrf();

    return fetch(url, {
        method,
        credentials: 'same-origin',
        headers: {
            Accept: 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            ...(body === undefined
                ? {}
                : { 'Content-Type': 'application/json' }),
            ...(token === null ? {} : { 'X-XSRF-TOKEN': token }),
        },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
}

/** The locations the phone may hold; none while alerts are off. */
export async function fetchNearbyBusinesses(
    url: string,
): Promise<{ enabled: boolean; businesses: NearbyBusiness[] }> {
    const response = await send(url, 'GET');

    if (!response.ok) {
        return { enabled: false, businesses: [] };
    }

    return (await response.json()) as {
        enabled: boolean;
        businesses: NearbyBusiness[];
    };
}

/** Tells Rozine which businesses the phone is near, in order, and nothing about where it is. */
export async function reportNearby(
    url: string,
    businesses: string[],
): Promise<NearbyAlert | null> {
    const response = await send(url, 'POST', {
        request_id: crypto.randomUUID(),
        businesses,
    });

    if (!response.ok) {
        return null;
    }

    return ((await response.json()) as { alert: NearbyAlert | null }).alert;
}

/** Records the tap that opened an alert. */
export function recordOpened(url: string): void {
    void send(url, 'POST').catch(() => undefined);
}

export function nearbyOnHere(): boolean {
    try {
        return window.localStorage.getItem(NEARBY_FLAG) === 'on';
    } catch {
        return false;
    }
}

/** Switching alerts off deletes what the phone held: the flag here, and the locations in memory. */
export function rememberNearby(on: boolean): void {
    try {
        if (on) {
            window.localStorage.setItem(NEARBY_FLAG, 'on');
        } else {
            window.localStorage.removeItem(NEARBY_FLAG);
        }
    } catch {
        // A private window may refuse storage; alerts then run only on the settings page visit.
    }
}

/** Counts a use of the Portfolio map for the admin measures (ADM-R13): what was used, never where. */
export function recordMapUsage(
    url: string,
    kind: 'opened' | 'raising' | 'deal',
    campaignId?: string,
): void {
    void send(url, 'POST', {
        kind,
        ...(campaignId === undefined ? {} : { campaign_id: campaignId }),
    }).catch(() => undefined);
}
