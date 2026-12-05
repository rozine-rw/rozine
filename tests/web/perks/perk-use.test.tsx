import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ComponentProps } from 'react';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vite-plus/test';
import { DealPerkSection } from '@/components/investor/deals/deal-perk';
import { counterToken, sendScan } from '@/lib/perk-scan';
import InvestorPerkScan from '@/pages/investor/perk-scan';
import InvestorPerkUse from '@/pages/investor/perk-use';
import type { DealPerk, PerkScanProps, PerkUseProps } from '@/types/perks';

const inertia = vi.hoisted(() => ({
    sent: [] as { method: string; url: string }[],
}));

vi.mock('@inertiajs/react', () => ({
    Link: ({
        href,
        children,
        ...props
    }: Omit<ComponentProps<'a'>, 'href'> & { href: { url: string } }) => (
        <a href={href.url} {...props}>
            {children}
        </a>
    ),
    router: {
        post: (url: string) => inertia.sent.push({ method: 'post', url }),
        visit: (url: string) => inertia.sent.push({ method: 'visit', url }),
    },
}));

const TOKEN = 'Ab3dEf7hIj1lMn5pQr9tUv3xYz7bCd1f';

const perk: DealPerk = {
    kind: 'percent',
    percent: 10,
    max_per_use: '500',
    fixed_amount: null,
    uses_per_month: 2,
    items: ['Rice 25 kg'],
    ended: false,
};

const scanProps = (overrides: Partial<PerkScanProps> = {}): PerkScanProps => ({
    notice: 'A perk is a customer discount.',
    code: TOKEN,
    held: [
        {
            business_id: 'b1',
            business_name: 'Kivu Harvest',
            uses_left: 1,
            perk: { ...perk, id: 'p1' },
        },
    ],
    links: {
        scan: { url: '/investor/perks/uses', method: 'post' },
        back: { url: '/investor', method: 'get' },
    },
    ...overrides,
});

const answer = (status: number, body: unknown) =>
    vi.fn(async () => new Response(JSON.stringify(body), { status }));

beforeEach(() => {
    inertia.sent = [];
    Object.defineProperty(navigator, 'geolocation', {
        configurable: true,
        value: {
            getCurrentPosition: (ok: PositionCallback) =>
                ok({
                    coords: { latitude: -1.95, longitude: 30.06, accuracy: 12 },
                } as GeolocationPosition),
        },
    });
});

afterEach(() => vi.unstubAllGlobals());

describe('counter codes', () => {
    it('reads the token from the link or the bare code, and nothing else', () => {
        expect(counterToken(`https://staging.rozine.rw/perk/${TOKEN}`)).toBe(
            TOKEN,
        );
        expect(counterToken(` ${TOKEN} `)).toBe(TOKEN);
        expect(counterToken('https://example.com/menu')).toBeNull();
        expect(counterToken(`https://x.rw/perk/${TOKEN}extra`)).toBeNull();
    });

    it('reads the three answers a scan can get', async () => {
        vi.stubGlobal('fetch', answer(201, { use: { url: '/use/1' } }));
        expect(await sendScan('/scan', {})).toEqual({
            kind: 'use',
            url: '/use/1',
        });

        vi.stubGlobal(
            'fetch',
            answer(409, { code: 'PERK_CHOOSE', perks: [{ id: 'p1' }] }),
        );
        expect(await sendScan('/scan', {})).toEqual({
            kind: 'choose',
            perks: [{ id: 'p1' }],
        });

        vi.stubGlobal('fetch', answer(422, { code: 'PERK_TOO_FAR' }));
        expect(await sendScan('/scan', {})).toEqual({
            kind: 'refused',
            reason: 'PERK_TOO_FAR',
        });
    });
});

describe('use perk', () => {
    it('checks in with the position and opens the green screen', async () => {
        const fetch = answer(201, { use: { url: '/investor/perks/uses/u1' } });
        vi.stubGlobal('fetch', fetch);
        render(<InvestorPerkScan {...scanProps()} />);

        expect(
            screen.getByText('1 of 2 uses left this month'),
        ).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Use my perk' }));

        await waitFor(() =>
            expect(inertia.sent).toEqual([
                { method: 'visit', url: '/investor/perks/uses/u1' },
            ]),
        );
        const body = JSON.parse(
            (fetch.mock.calls[0] as unknown as [string, { body: string }])[1]
                .body,
        ) as Record<string, unknown>;
        expect(body).toMatchObject({
            code: TOKEN,
            perk_id: null,
            latitude: -1.95,
            longitude: 30.06,
            accuracy: 12,
        });
    });

    it('says why a scan is refused', async () => {
        vi.stubGlobal('fetch', answer(422, { code: 'PERK_TOO_FAR' }));
        render(<InvestorPerkScan {...scanProps()} />);
        fireEvent.click(screen.getByRole('button', { name: 'Use my perk' }));

        expect(
            await screen.findByText(/You need to be at this place/),
        ).toBeInTheDocument();
        expect(inertia.sent).toEqual([]);
    });

    it('says so when no perk is held', () => {
        render(<InvestorPerkScan {...scanProps({ held: [] })} />);

        expect(
            screen.getByText('You hold no note with a perk right now.'),
        ).toBeInTheDocument();
    });

    it('links from the deal to the counter scan while the perk runs', () => {
        const { rerender } = render(
            <DealPerkSection perk={perk} variant="phone" />,
        );
        expect(
            screen.getByRole('link', { name: 'Use a perk at the counter' }),
        ).toHaveAttribute('href', '/investor/perks/scan');

        rerender(
            <DealPerkSection perk={{ ...perk, ended: true }} variant="phone" />,
        );
        expect(
            screen.queryByRole('link', { name: 'Use a perk at the counter' }),
        ).not.toBeInTheDocument();
    });
});

describe('green screen', () => {
    const useProps = (status: 'open' | 'applied'): PerkUseProps => ({
        server_time: '2026-12-05T08:00:00Z',
        use: {
            id: 'u1',
            business_name: 'Kivu Harvest',
            site_label: 'Main shop',
            perk,
            use_number: 1,
            scanned_at: '2026-12-05T08:00:00Z',
            applied_at: status === 'applied' ? '2026-12-05T08:01:00Z' : null,
            status,
        },
        links: {
            apply:
                status === 'open'
                    ? { url: '/investor/perks/uses/u1/applied', method: 'post' }
                    : null,
            done: { url: '/investor', method: 'get' },
        },
    });

    it('shows the use count and a live clock, and the cashier marks it applied', () => {
        render(<InvestorPerkUse {...useProps('open')} />);

        expect(screen.getByText('Use 1 of 2 this month')).toBeInTheDocument();
        expect(screen.getByLabelText('Live clock')).toHaveTextContent(
            /\d{2}:\d{2}:\d{2}/,
        );
        fireEvent.click(
            screen.getByRole('button', { name: 'Discount applied' }),
        );

        expect(inertia.sent).toEqual([
            { method: 'post', url: '/investor/perks/uses/u1/applied' },
        ]);
    });

    it('turns to the thank-you once applied', () => {
        render(<InvestorPerkUse {...useProps('applied')} />);

        expect(screen.getByRole('status')).toHaveTextContent(
            'Discount applied. Thank you!',
        );
        expect(
            screen.queryByRole('button', { name: 'Discount applied' }),
        ).not.toBeInTheDocument();
    });
});
