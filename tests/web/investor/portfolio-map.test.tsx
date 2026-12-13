import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { PortfolioMapView } from '@/components/investor/portfolio/portfolio-map';
import {
    clusterMarks,
    marksOf,
    visibleBusinesses,
} from '@/lib/investor/map-clusters';
import type { MapHandle } from '@/lib/investor/map-clusters';

import InvestorPortfolio, { VIEW_KEY } from '@/pages/investor/portfolio';
import type {
    C3InvestorPortfolioProps,
    PortfolioMap,
    PortfolioMapBusiness,
} from '@/types/investor';
import portfolioFixture from '../../../resources/fixtures/ui/investor-portfolio.json';
import { inertia, resetInertia, setWide } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));
vi.mock('@/lib/investor/map-engine', () => ({
    MAP_STYLE: 'test',
    createMap: () => fakeMap(),
}));

vi.setConfig({ testTimeout: 30_000 });

const SERVER_TIME = '2026-12-05T08:00:00Z';

/** A flat projection: a degree is 1,000 px, so points 0.01° apart sit 10 px apart. */
function fakeMap(): MapHandle {
    return {
        project: (point) => ({
            x: (point.longitude - 29) * 1000,
            y: (point.latitude + 3) * 1000,
        }),
        zoom: () => 11,
        flyTo: () => undefined,
        onView: () => undefined,
        remove: () => undefined,
    };
}

const business = (
    overrides: Partial<PortfolioMapBusiness>,
): PortfolioMapBusiness => ({
    id: 'b1',
    name: 'Kivu Harvest',
    industry: 'Agriculture',
    district: 'Gasabo',
    rating: 'strong',
    accent: 'green',
    visibility: 'exact',
    sites: [
        {
            id: 's1',
            label: 'Main shop',
            latitude: -1.95,
            longitude: 30.06,
            directions:
                'https://www.google.com/maps/dir/?api=1&destination=-1.95,30.06',
        },
    ],
    district_centre: null,
    held: {
        amount: { currency: 'RWF', amount: '250000' },
        holdings: ['h1'],
        next_payout: {
            due_on: '2027-01-10',
            amount: { currency: 'RWF', amount: '45000' },
        },
        link: { url: '/investor/holdings/h1', method: 'get' },
    },
    raising: null,
    campaign_id: 'c1',
    ...overrides,
});

const raising = {
    campaign_id: 'c2',
    funded_pct: '62.5',
    rate_pct: '13.5',
    term_months: 6,
    unit_price: { currency: 'RWF' as const, amount: '10000' },
    units_available: '120',
    lifecycle: 'live' as const,
    restriction: null,
    /** Listed two hours before SERVER_TIME, so ten hours of the manual window are left. */
    starts_at: '2026-12-05T06:00:00Z',
    expires_at: '2026-12-15T08:00:00Z',
    link: { url: '/investor/deals/c2', method: 'get' as const },
    prospectus: {
        url: '/investor/deals/c2/prospectus',
        method: 'get' as const,
    },
    checkout: { url: '/investor/deals/c2/checkout', method: 'get' as const },
};

const lake = business({
    id: 'b2',
    name: 'Lake Bakery',
    visibility: 'district',
    sites: [],
    district_centre: { latitude: -2.6, longitude: 29.74 },
    district: 'Huye',
    held: null,
    raising,
    campaign_id: 'c2',
});

const map = (businesses: PortfolioMapBusiness[]): PortfolioMap => ({
    centre: { latitude: -1.9441, longitude: 30.0619 },
    businesses,
});

beforeEach(() => {
    resetInertia();
    setWide(false);
    window.localStorage.clear();
});

describe('Portfolio map', () => {
    it('asks the server for the map once it is shown without data', () => {
        render(<PortfolioMapView map={undefined} serverTime={SERVER_TIME} />);

        expect(screen.getByRole('status')).toHaveTextContent(
            'Loading the map…',
        );
        expect(inertia.reload).toHaveBeenCalledWith({ only: ['map'] });
    });

    it('shows my businesses by default and opens the holding card with directions', async () => {
        const user = userEvent.setup();

        render(
            <PortfolioMapView
                map={map([business({}), lake])}
                serverTime={SERVER_TIME}
            />,
        );

        const filters = screen.getByRole('group', {
            name: 'Show on the map',
        });
        expect(
            within(filters).getByRole('button', { name: 'My businesses' }),
        ).toHaveAttribute('aria-pressed', 'true');

        await user.click(
            await screen.findByRole('button', { name: 'Kivu Harvest' }),
        );
        expect(
            screen.queryByRole('button', { name: 'Lake Bakery' }),
        ).not.toBeInTheDocument();

        const card = screen.getByRole('region', { name: 'Kivu Harvest' });
        expect(card).toHaveTextContent('Agriculture · Gasabo');
        expect(card).toHaveTextContent('Strong');
        expect(card).toHaveTextContent('RWF 250,000');
        expect(card).toHaveTextContent('RWF 45,000');
        expect(
            within(card).getByRole('link', { name: 'View holding' }),
        ).toHaveAttribute('href', '/investor/holdings/h1');
        expect(
            within(card).getByRole('link', { name: 'Directions' }),
        ).toHaveAttribute(
            'href',
            'https://www.google.com/maps/dir/?api=1&destination=-1.95,30.06',
        );
        expect(card).not.toHaveTextContent('Invest');

        await user.click(within(card).getByRole('button', { name: 'Close' }));
        expect(
            screen.queryByRole('region', { name: 'Kivu Harvest' }),
        ).not.toBeInTheDocument();
    });

    it('shows a business raising by district with the investing facts, the prospectus and the risk warning', async () => {
        const user = userEvent.setup();

        render(
            <PortfolioMapView
                map={map([business({}), lake])}
                serverTime={SERVER_TIME}
            />,
        );

        await user.click(screen.getByRole('button', { name: 'Raising' }));
        await user.click(
            await screen.findByRole('button', { name: 'Lake Bakery' }),
        );

        const card = screen.getByRole('region', { name: 'Lake Bakery' });
        const panel = within(card).getByRole('region', {
            name: 'Invest in Lake Bakery',
        });
        expect(panel).toHaveTextContent('13.5%');
        expect(panel).toHaveTextContent('62.5% filled');
        expect(panel).toHaveTextContent('Manual window: 10:00:00 left');
        expect(panel).toHaveTextContent('Investing carries risk');
        expect(within(panel).getAllByRole('slider').length).toBeGreaterThan(0);
        expect(card).toHaveTextContent('This business shows its district only');
        expect(
            within(card).getByRole('link', { name: 'Invest' }),
        ).toHaveAttribute('href', '/investor/deals/c2/checkout?units=1');
        expect(
            within(card).getByRole('link', { name: 'Read the prospectus' }),
        ).toHaveAttribute('href', '/investor/deals/c2/prospectus');
        expect(
            within(card).queryByRole('link', { name: 'Directions' }),
        ).not.toBeInTheDocument();
    });

    it('counts the map being opened, the Raising chip and a raise opened from it, and nothing about where', async () => {
        const user = userEvent.setup();
        const fetch = vi
            .spyOn(globalThis, 'fetch')
            .mockResolvedValue(new Response(null, { status: 204 }));
        const sent = () =>
            fetch.mock.calls.map(([url, init]) => [
                url,
                JSON.parse(init?.body as string) as unknown,
            ]);

        render(
            <PortfolioMapView
                map={map([business({}), lake])}
                serverTime={SERVER_TIME}
            />,
        );

        await waitFor(() =>
            expect(sent()).toEqual([
                ['/investor/portfolio/map-usage', { kind: 'opened' }],
            ]),
        );

        await user.click(screen.getByRole('button', { name: 'Raising' }));
        await user.click(screen.getByRole('button', { name: 'Raising' }));
        await user.click(
            await screen.findByRole('button', { name: 'Lake Bakery' }),
        );
        await user.click(screen.getByRole('link', { name: 'Invest' }));

        expect(sent()).toEqual([
            ['/investor/portfolio/map-usage', { kind: 'opened' }],
            ['/investor/portfolio/map-usage', { kind: 'raising' }],
            [
                '/investor/portfolio/map-usage',
                { kind: 'deal', campaign_id: 'c2' },
            ],
        ]);
        fetch.mockRestore();
    });

    it('offers the new raise on a held business, and says when nothing matches the chip', async () => {
        const user = userEvent.setup();

        render(
            <PortfolioMapView
                map={map([business({ raising })])}
                serverTime={SERVER_TIME}
            />,
        );

        await user.click(
            await screen.findByRole('button', { name: 'Kivu Harvest' }),
        );
        expect(
            screen.queryByRole('region', { name: 'Invest in Kivu Harvest' }),
        ).not.toBeInTheDocument();
        await user.click(
            screen.getByRole('button', { name: 'Invest in the new raise' }),
        );
        expect(
            within(
                screen.getByRole('region', { name: 'Invest in Kivu Harvest' }),
            ).getByRole('link', { name: 'Invest' }),
        ).toHaveAttribute('href', '/investor/deals/c2/checkout?units=1');

        render(<PortfolioMapView map={map([lake])} serverTime={SERVER_TIME} />);
        expect(
            screen.getByText(
                'You hold no commercial papers in a business shown on the map yet.',
            ),
        ).toBeInTheDocument();
    });

    it('groups pins that overlap and zooms in when the group is tapped', async () => {
        const user = userEvent.setup();
        const near = business({
            id: 'b3',
            name: 'Nyamirambo Tailors',
            sites: [
                {
                    id: 's3',
                    label: 'Workshop',
                    latitude: -1.951,
                    longitude: 30.061,
                    directions: 'https://maps.example/s3',
                },
            ],
        });

        render(
            <PortfolioMapView
                map={map([business({}), near])}
                serverTime={SERVER_TIME}
            />,
        );

        await user.click(
            await screen.findByRole('button', {
                name: '2 businesses here. Zoom in',
            }),
        );
        expect(
            screen.queryByRole('button', { name: 'Kivu Harvest' }),
        ).not.toBeInTheDocument();
    });
});

describe('map marks', () => {
    it('draws one pin per exact site and one area per district business, never a hidden one', () => {
        const marks = marksOf([
            business({}),
            lake,
            business({
                id: 'b4',
                visibility: 'district',
                sites: [],
                district_centre: null,
            }),
        ]);

        expect(marks.map((mark) => [mark.key, mark.shape, mark.kind])).toEqual([
            ['b1:s1', 'pin', 'held'],
            ['b2:area', 'area', 'raising'],
        ]);
        expect(
            visibleBusinesses([business({}), lake], 'all').map(
                (entry) => entry.id,
            ),
        ).toEqual(['b1', 'b2']);
        expect(
            clusterMarks(marks, (mark) => ({
                x: mark.longitude * 1000,
                y: mark.latitude * 1000,
            })),
        ).toHaveLength(2);
    });
});

describe('Portfolio List | Map switch', () => {
    it('remembers the last choice on this device', async () => {
        const user = userEvent.setup();
        const props = structuredClone(
            portfolioFixture.props,
        ) as C3InvestorPortfolioProps;

        const { unmount } = render(<InvestorPortfolio {...props} />);
        const views = screen.getByRole('group', { name: 'Show as' });

        expect(
            within(views).getByRole('button', { name: 'List' }),
        ).toHaveAttribute('aria-pressed', 'true');

        await user.click(within(views).getByRole('button', { name: 'Map' }));
        expect(window.localStorage.getItem(VIEW_KEY)).toBe('map');
        expect(
            screen.getByRole('region', {
                name: 'Map of your businesses in Rwanda',
            }),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('region', { name: 'TOTAL VALUE' }),
        ).not.toBeInTheDocument();
        unmount();

        render(<InvestorPortfolio {...props} map={map([])} />);
        await waitFor(() =>
            expect(screen.getByRole('button', { name: 'Map' })).toHaveAttribute(
                'aria-pressed',
                'true',
            ),
        );
    });
});
