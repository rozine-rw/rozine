import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vite-plus/test';
import {
    forgetNearby,
    NearbyAlertSettingsCard,
    NearbyAlertWatch,
} from '@/components/investor/nearby-alerts';
import {
    distanceM,
    NEARBY_FLAG,
    nearbyCandidates,
    spokenDistance,
} from '@/lib/investor/nearby-alerts';
import type { NearbyBusiness } from '@/types/nearby';

const inertia = vi.hoisted(() => ({
    puts: [] as { url: string; data: unknown }[],
}));

vi.mock('@inertiajs/react', () => ({
    Link: ({
        href,
        children,
        ...props
    }: Omit<ComponentProps<'a'>, 'href'> & { href: string }) => (
        <a href={href} {...props}>
            {children}
        </a>
    ),
    router: {
        put: (
            url: string,
            data: unknown,
            options: { onSuccess?: () => void; onFinish?: () => void },
        ) => {
            inertia.puts.push({ url, data });
            options.onSuccess?.();
            options.onFinish?.();
        },
    },
}));

const CAFE = { latitude: -1.9536, longitude: 30.0911 };

const business = (
    id: string,
    site: { latitude: number; longitude: number },
    usesLeft: number | null = null,
): NearbyBusiness => ({
    id,
    name: id === 'b1' ? 'Kigali Coffee' : 'Remera Bakery',
    sites: [site],
    perk:
        usesLeft === null
            ? null
            : {
                  kind: 'percent',
                  percent: 10,
                  max_per_use: '500',
                  fixed_amount: null,
                  uses_per_month: 2,
                  items: ['Coffee'],
                  ended: false,
                  uses_left: usesLeft,
              },
    link: { url: `/investor/holdings/${id}`, method: 'get' },
});

type Watcher = (position: {
    coords: { latitude: number; longitude: number };
}) => void;

let watcher: Watcher | null = null;
const getCurrentPosition = vi.fn();

beforeEach(() => {
    inertia.puts = [];
    watcher = null;
    window.localStorage.clear();
    forgetNearby();
    getCurrentPosition.mockReset();
    Object.defineProperty(navigator, 'geolocation', {
        configurable: true,
        value: {
            getCurrentPosition,
            watchPosition: (success: Watcher) => {
                watcher = success;

                return 7;
            },
            clearWatch: vi.fn(),
        },
    });
});

afterEach(() => {
    vi.unstubAllGlobals();
});

describe('nearby alert distances (MAP-R04)', () => {
    it('works out the distance on the phone and keeps only businesses within 500 m', () => {
        const near = { latitude: -1.9536, longitude: 30.0947 };

        expect(Math.round(distanceM(CAFE, near))).toBe(400);
        expect(
            nearbyCandidates(
                [
                    business('b1', CAFE),
                    business('b2', { latitude: -1.97, longitude: 30.12 }),
                ],
                near,
            ).map((candidate) => candidate.business.id),
        ).toEqual(['b1']);
        expect(spokenDistance(412)).toBe(400);
        expect(spokenDistance(10)).toBe(50);
    });

    it('puts a business with perk uses left first, then the nearest', () => {
        const near = { latitude: -1.9536, longitude: 30.0911 };
        const candidates = nearbyCandidates(
            [
                business('b2', { latitude: -1.9536, longitude: 30.0913 }, 0),
                business('b1', { latitude: -1.9536, longitude: 30.0941 }, 2),
                business('b3', { latitude: -1.9536, longitude: 30.0912 }),
            ],
            near,
        );

        expect(candidates.map((candidate) => candidate.business.id)).toEqual([
            'b1',
            'b3',
            'b2',
        ]);
    });
});

describe('Profile › Notifications', () => {
    const settings = (enabled: boolean) => ({
        enabled,
        wording_version: 'nearby-alerts-2026-12-05',
        given_at: enabled ? '2026-12-05T08:00:00+00:00' : null,
        save: {
            url: '/investor/nearby-alerts/settings',
            method: 'put' as const,
        },
        locations: {
            url: '/investor/nearby-alerts/locations',
            method: 'get' as const,
        },
    });

    it('is off by default, and asks for location before switching on', async () => {
        const user = userEvent.setup();
        getCurrentPosition.mockImplementation(
            (success: (position: unknown) => void) =>
                success({ coords: { ...CAFE, accuracy: 10 } }),
        );
        vi.stubGlobal(
            'fetch',
            vi.fn(async () => Response.json({ enabled: true, businesses: [] })),
        );
        render(<NearbyAlertSettingsCard nearby={settings(false)} />);

        const toggle = screen.getByRole('switch', {
            name: 'Tell me when I’m near a business I’ve invested in',
        });
        expect(toggle).not.toBeChecked();
        expect(screen.getByRole('status')).toHaveTextContent('Off.');
        await user.click(toggle);

        expect(getCurrentPosition).toHaveBeenCalledTimes(1);
        expect(inertia.puts).toEqual([
            {
                url: '/investor/nearby-alerts/settings',
                data: { enabled: true },
            },
        ]);
        expect(window.localStorage.getItem(NEARBY_FLAG)).toBe('on');
    });

    it('says when location is blocked, and saves nothing', async () => {
        const user = userEvent.setup();
        getCurrentPosition.mockImplementation(
            (_: unknown, failure: (error: unknown) => void) =>
                failure({ code: 1, PERMISSION_DENIED: 1 }),
        );
        render(<NearbyAlertSettingsCard nearby={settings(false)} />);

        await user.click(screen.getByRole('switch'));

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Location is blocked for Rozine on this phone.',
        );
        expect(inertia.puts).toEqual([]);
    });

    it('switches off and forgets the locations on this phone', async () => {
        const user = userEvent.setup();
        window.localStorage.setItem(NEARBY_FLAG, 'on');
        render(<NearbyAlertSettingsCard nearby={settings(true)} />);

        expect(screen.getByRole('status')).toHaveTextContent('On since');
        await user.click(screen.getByRole('switch'));

        expect(inertia.puts).toEqual([
            {
                url: '/investor/nearby-alerts/settings',
                data: { enabled: false },
            },
        ]);
        expect(window.localStorage.getItem(NEARBY_FLAG)).toBeNull();
    });
});

describe('Nearby alert while the app is open', () => {
    it('tells Rozine only which business, and shows the alert with its perk', async () => {
        const user = userEvent.setup();
        window.localStorage.setItem(NEARBY_FLAG, 'on');
        const held = business('b1', CAFE, 2);
        const fetch = vi.fn(async (url: string) =>
            url.endsWith('/locations')
                ? Response.json({ enabled: true, businesses: [held] })
                : url.endsWith('/opened')
                  ? new Response(null, { status: 204 })
                  : Response.json({
                        alert: {
                            id: 'a1',
                            business: held,
                            opened: {
                                url: '/investor/nearby-alerts/a1/opened',
                                method: 'post',
                            },
                        },
                    }),
        );
        vi.stubGlobal('fetch', fetch);
        render(<NearbyAlertWatch />);

        await waitFor(() => expect(watcher).not.toBeNull());
        await act(async () => {
            watcher?.({ coords: { latitude: -1.9536, longitude: 30.0947 } });
        });

        const alert = await screen.findByRole('status');
        expect(alert).toHaveTextContent(
            'You’re 400 m from Kigali Coffee, one of your businesses.',
        );
        expect(alert).toHaveTextContent(
            'Your investor discount works here (10% off, up to RWF 500 a use): 2 uses left this month.',
        );
        const report = fetch.mock.calls.find(([url]) =>
            String(url).endsWith('/investor/nearby-alerts'),
        ) as unknown as [string, { body: string }];
        const body = JSON.parse(report[1].body) as Record<string, unknown>;
        expect(body.businesses).toEqual(['b1']);
        expect(Object.keys(body).sort()).toEqual(['businesses', 'request_id']);

        await user.click(screen.getByRole('link', { name: 'Open' }));
        expect(
            fetch.mock.calls.some(([url]) =>
                String(url).endsWith('/a1/opened'),
            ),
        ).toBe(true);
    });

    it('stays quiet while alerts are off on this phone', () => {
        const fetch = vi.fn();
        vi.stubGlobal('fetch', fetch);
        render(<NearbyAlertWatch />);

        expect(fetch).not.toHaveBeenCalled();
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });
});
