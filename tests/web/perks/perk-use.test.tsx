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
import { PerkCheckCard } from '@/components/auditor/perk-check';
import { DealPerkSection } from '@/components/investor/deals/deal-perk';
import { counterToken, sendScan } from '@/lib/perk-scan';
import BusinessPerkGuide from '@/pages/business/perk-guide';
import InvestorPerkScan from '@/pages/investor/perk-scan';
import InvestorPerkUse from '@/pages/investor/perk-use';
import type {
    DealPerk,
    PerkCounterProps,
    PerkScanProps,
    PerkUseProps,
} from '@/types/perks';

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
            paused: false,
            perk: { ...perk, id: 'p1' },
        },
    ],
    log: [],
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
            screen.getByText(
                'You hold no commercial paper with a perk right now.',
            ),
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
    const useProps = (
        status: 'open' | 'applied' | 'restored',
    ): PerkUseProps => ({
        server_time: '2026-12-05T08:00:00Z',
        use: {
            id: 'u1',
            url: '/investor/perks/uses/u1',
            claimable: status === 'open',
            claim_until: '2026-12-05T10:00:00Z',
            claim:
                status === 'open'
                    ? { url: '/investor/perks/uses/u1/claim', method: 'post' }
                    : null,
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

    it('reports a perk not honoured with an optional note', () => {
        render(<InvestorPerkUse {...useProps('open')} />);

        fireEvent.click(
            screen.getByRole('button', { name: 'Perk not honoured?' }),
        );
        fireEvent.change(screen.getByLabelText('Note (optional)'), {
            target: { value: 'Refused at the till' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Report it' }));

        expect(inertia.sent).toEqual([
            { method: 'post', url: '/investor/perks/uses/u1/claim' },
        ]);
    });

    it('says a reported use was given back', () => {
        render(<InvestorPerkUse {...useProps('restored')} />);

        expect(screen.getByRole('status')).toHaveTextContent(
            'it has been given back to you',
        );
    });
});

describe('use log', () => {
    it('lists past uses with their status and opens a use still open', () => {
        const entry = (
            id: string,
            status: PerkUseProps['use']['status'],
        ): PerkUseProps['use'] => ({
            id,
            url: `/investor/perks/uses/${id}`,
            business_name: 'Kivu Harvest',
            site_label: 'Main shop',
            perk,
            use_number: 1,
            scanned_at: '2026-12-05T08:00:00Z',
            applied_at: null,
            status,
            claimable: status === 'open',
            claim_until: '2026-12-05T10:00:00Z',
            claim: null,
        });
        render(
            <InvestorPerkScan
                {...scanProps({
                    log: [entry('u1', 'open'), entry('u2', 'not_upheld')],
                })}
            />,
        );

        expect(screen.getByRole('link', { name: 'Open' })).toHaveAttribute(
            'href',
            '/investor/perks/uses/u1',
        );
        expect(screen.getByText('Not upheld')).toBeInTheDocument();
    });
});

describe('perk check at the visit', () => {
    it('marks a claim and lifts a pause only after both confirmations', async () => {
        const fetch = answer(200, {
            perk_check: { claims: [], decided: 1, pauses: [] },
        });
        vi.stubGlobal('fetch', fetch);
        render(
            <PerkCheckCard
                check={{
                    claims: [
                        {
                            id: 'c1',
                            claimed_at: '2026-12-05T08:20:00Z',
                            site_label: 'Main shop',
                            note: 'Refused at the till',
                            owner_answer: null,
                            outcome: 'restored',
                            decision: null,
                            decide: { url: '/decide/c1', method: 'post' },
                        },
                    ],
                    decided: 0,
                    pauses: [
                        {
                            id: 'p1',
                            perk_id: 'perk1',
                            month: '2026-12',
                            paused_at: '2026-12-05T09:00:00Z',
                            ended: false,
                            resume: { url: '/resume/p1', method: 'post' },
                        },
                    ],
                }}
            />,
        );

        expect(
            screen.getByText("Investor's note: Refused at the till"),
        ).toBeInTheDocument();
        const lift = screen.getByRole('button', { name: 'Lift the pause' });
        expect(lift).toBeDisabled();
        fireEvent.click(screen.getByLabelText('Staff are briefed on the perk'));
        fireEvent.click(
            screen.getByLabelText(
                'The counter code is displayed at each perk location',
            ),
        );
        expect(lift).toBeEnabled();

        fireEvent.click(screen.getByRole('button', { name: 'Upheld' }));
        await waitFor(() =>
            expect(screen.queryByText('Perk check')).not.toBeInTheDocument(),
        );
        expect(
            (fetch.mock.calls[0] as unknown as [string, { body: string }])[0],
        ).toBe('/decide/c1');
    });
});

describe('Cashier guide (PRK-R04)', () => {
    const link = (url: string) => ({ url, method: 'get' as const });
    const guideProps = (phone: string | null): PerkCounterProps => ({
        server_time: '2026-12-05T10:00:00+02:00',
        shell_links: {
            home: link('/'),
            launcher: link('/l'),
            reports: null,
            readiness: null,
            market: null,
            profile: null,
        },
        business_name: 'Kivu Harvest',
        phone,
        perks: [perk],
        notice: 'A perk is a customer discount.',
        locations: [],
        links: { counter: link('/counter'), guide: link('/guide') },
    });

    it('prints English and Kinyarwanda together, with the owner phone', async () => {
        render(<BusinessPerkGuide {...guideProps('+250788000111')} />);

        expect(
            screen.getByRole('region', {
                name: 'How to serve a Rozine investor',
            }),
        ).toHaveTextContent('Questions? Call +250788000111.');
        const rw = await screen.findByRole('region', {
            name: 'Uko wakira umushoramari wa Rozine',
        });
        expect(rw).toHaveAttribute('lang', 'rw');
        expect(rw).toHaveTextContent('Hamagara +250788000111.');
    });

    it('asks staff to ask the owner when no phone is on file', async () => {
        render(<BusinessPerkGuide {...guideProps(null)} />);

        expect(
            screen.getByRole('region', {
                name: 'How to serve a Rozine investor',
            }),
        ).toHaveTextContent('Questions? Ask the owner.');
        expect(
            await screen.findByRole('region', {
                name: 'Uko wakira umushoramari wa Rozine',
            }),
        ).toHaveTextContent("Baza nyir'ubucuruzi.");
    });
});
