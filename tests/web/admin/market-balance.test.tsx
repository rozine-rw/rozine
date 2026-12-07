import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import AdminMarketBalance from '@/pages/admin/market-balance';
import type {
    AdminMarketBalanceProps,
    BalanceFigure,
    MarketBalanceDay,
} from '@/types/admin';
import shellFixture from '../../../resources/fixtures/ui/admin-exceptions-empty.json';
import { resetInertia } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

const figure = (overrides: Partial<BalanceFigure> = {}): BalanceFigure => ({
    usable: 0,
    approved: 0,
    balance: null,
    status: 'none',
    means: 'nothing',
    ...overrides,
});

/** The BRS example: RWF 354M usable against RWF 300M of raises. */
const day: MarketBalanceDay = {
    day: '2026-12-05',
    calculated_at: '2026-12-05T04:00:00+00:00',
    balance: figure({
        usable: 354000000,
        approved: 300000000,
        balance: '1.18',
        status: 'green',
        means: 'healthy',
    }),
    ready: 400000000,
    investors: 820,
    switched_on: { on: 823, frozen: 0, unacknowledged: 2, wallet_inactive: 1 },
    raises: { released: 1, scheduled: 5 },
    queue_wait: { days: 1, status: 'green' },
    idle: { average: '4.0', p90: '9.5', status: 'green' },
    distressed: { room: 45000000, scheduled: 30000000, status: 'green' },
    by_label: {
        strong: figure({
            usable: 200000000,
            approved: 150000000,
            balance: '1.33',
            status: 'amber',
            means: 'waiting',
        }),
        stable: figure(),
        distressed: figure({
            usable: 20000000,
            approved: 30000000,
            balance: '0.66',
            status: 'red',
            means: 'not_enough',
        }),
    },
    by_term: [3, 4, 5, 6].map((months) => ({ months, ...figure() })),
};

const props = (
    overrides: Partial<AdminMarketBalanceProps> = {},
): AdminMarketBalanceProps => {
    const { viewer, nav, badges, server_time } = structuredClone(
        shellFixture.props,
    );

    return {
        viewer,
        nav: {
            ...nav,
            market_balance: { url: '/admin/market-balance', method: 'get' },
        },
        badges,
        server_time,
        contract_version: 'staff-market-balance-v1',
        staff_access_version: 'staff-access-v1',
        allowed_actions: [],
        latest: day,
        trend: [
            {
                week_start: '2026-11-23',
                balance: null,
                queue_wait: null,
                idle: null,
                distressed_room: null,
            },
            {
                week_start: '2026-11-30',
                balance: '1.18',
                queue_wait: 1,
                idle: '4.0',
                distressed_room: 45000000,
            },
        ],
        ...overrides,
    } as AdminMarketBalanceProps;
};

describe('Admin market balance', () => {
    beforeEach(() => resetInertia());

    it('reads the balance in one number and one colour, with what it means and the figures beside it', () => {
        render(<AdminMarketBalance {...props()} />);

        const balance = screen.getByRole('region', { name: 'Market balance' });
        expect(balance).toHaveTextContent('1.18');
        expect(balance).toHaveTextContent('Green');
        expect(within(balance).getByRole('status')).toHaveTextContent(
            'Healthy: slightly more money than raises.',
        );
        expect(balance).toHaveTextContent(
            'RWF 354,000,000 usable against RWF 300,000,000 of approved raises not yet open',
        );
        // QA #1011: whose money counts, who is switched on, and why the rest are left out; plurals agree.
        expect(balance).toHaveTextContent(
            '820 investors whose automatic money counts · 823 with automatic investing on',
        );
        expect(balance).toHaveTextContent(
            '1 offer awaiting publish · 5 raises scheduled',
        );
        expect(balance).toHaveTextContent(
            'Left out: 2 without a current risk acknowledgement · 1 whose wallet is not active',
        );
        expect(balance).not.toHaveTextContent('frozen');

        const queue = screen.getByRole('article', { name: 'Queue wait' });
        expect(queue).toHaveTextContent('1 day');
        expect(queue).not.toHaveTextContent('1 days');
        expect(queue).toHaveTextContent('within 2 days');
        expect(
            screen.getByRole('article', { name: 'Idle money' }),
        ).toHaveTextContent('4.0 days on average · 9.5 at the 90th percentile');
        expect(
            screen.getByRole('article', { name: 'Distressed room' }),
        ).toHaveTextContent('RWF 45,000,000 room · RWF 30,000,000 scheduled');

        const groups = within(
            screen.getByRole('table', { name: 'By label and term' }),
        ).getAllByRole('row');
        expect(groups).toHaveLength(8);
        expect(groups[1]).toHaveTextContent('Strong');
        expect(groups[1]).toHaveTextContent('1.33');
        expect(groups[3]).toHaveTextContent('0.66');
        expect(groups[4]).toHaveTextContent('3 months');

        const weeks = within(
            screen.getByRole('table', { name: 'Last 12 weeks' }),
        ).getAllByRole('row');
        expect(weeks[1]).toHaveTextContent('—');
        expect(weeks[2]).toHaveTextContent('1.18');
        expect(weeks[2]).toHaveTextContent('RWF 45,000,000');
    });

    it('says what a red balance means and when the queue date is unknown', () => {
        render(
            <AdminMarketBalance
                {...props({
                    latest: {
                        ...day,
                        balance: figure({
                            usable: 79000000,
                            approved: 100000000,
                            balance: '0.79',
                            status: 'red',
                            means: 'not_enough',
                        }),
                        queue_wait: { days: null, status: 'none' },
                        switched_on: undefined,
                    },
                })}
            />,
        );
        // A snapshot from before QA #1011 has no switched-on count: the line just leaves it out.
        const region = screen.getByRole('region', { name: 'Market balance' });
        expect(region).toHaveTextContent(
            '820 investors whose automatic money counts · RWF 400,000,000 ready',
        );
        expect(region).not.toHaveTextContent('Left out');

        expect(screen.getByRole('status')).toHaveTextContent(
            'Not enough investor money.',
        );
        expect(
            screen.getByRole('region', { name: 'Market balance' }),
        ).toHaveTextContent('Red');
        expect(
            screen.getByRole('article', { name: 'Queue wait' }),
        ).toHaveTextContent('Not known yet');
    });

    it('says when the first balance is still to come', () => {
        render(<AdminMarketBalance {...props({ latest: null, trend: [] })} />);

        expect(
            screen.getByText(
                'The first market balance is calculated at 06:00 Kigali.',
            ),
        ).toBeInTheDocument();
    });
});
