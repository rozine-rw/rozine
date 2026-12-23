import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import AdminToday from '@/pages/admin/today';
import type { AdminTodayProps } from '@/types/admin';
import clearFixture from '../../../resources/fixtures/ui/admin-today-clear.json';
import todayFixture from '../../../resources/fixtures/ui/admin-today.json';
import { renderWithUser } from '../helpers/render-with-user';
import { emit, inertia, resetInertia } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

const props = (fixture: { props: unknown }) =>
    structuredClone(fixture.props) as AdminTodayProps;

beforeEach(resetInertia);

describe('deferred activity', () => {
    it('removes the ledger link when the deferred response revokes access', () => {
        const fixture = props(todayFixture);
        fixture.activity = null;
        expect(fixture.nav.ledger).not.toBeNull();
        render(<AdminToday {...fixture} />);
        expect(
            screen.queryByRole('link', {
                name: 'See all activity in the ledger',
            }),
        ).not.toBeInTheDocument();
    });

    it('shows an accessible loading state and offers a targeted retry', async () => {
        inertia.deferredState = 'loading';
        const { rerender } = render(<AdminToday {...props(todayFixture)} />);
        expect(
            screen.getByRole('status', { name: 'Loading activity' }),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('link', {
                name: 'See all activity in the ledger',
            }),
        ).not.toBeInTheDocument();

        inertia.deferredState = 'reloading';
        rerender(<AdminToday {...props(todayFixture)} />);
        expect(
            screen.getByRole('status', { name: 'Loading activity' }),
        ).toBeInTheDocument();

        inertia.deferredState = 'error';
        rerender(<AdminToday {...props(todayFixture)} />);
        expect(screen.getByRole('alert')).toHaveTextContent(
            'Activity could not be loaded.',
        );
        fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
        expect(inertia.reload.at(-1)).toMatchObject({ only: ['activity'] });
    });
});

describe('activity refreshes', () => {
    const visit = (pathname: string, only: string[]) => ({
        detail: {
            visit: { url: new URL(pathname, window.location.origin), only },
        },
    });

    it('shows loading while its own refresh runs, an error if it fails, and recovers on retry', () => {
        render(<AdminToday {...props(todayFixture)} />);
        const here = window.location.pathname;
        const other = visit('/somewhere-else', []);
        const unrelated = visit(here, ['attention']);

        act(() => {
            emit('start', other);
            emit('start', unrelated);
            emit('finish', other);
        });
        expect(
            screen.queryByRole('status', { name: 'Loading activity' }),
        ).not.toBeInTheDocument();
        // No activity refresh is pending, so a failure elsewhere is not ours to show.
        expect(emit('httpException')).toEqual([undefined]);

        const full = visit(here, []);
        const targeted = visit(here, ['activity']);

        act(() => {
            emit('start', full);
            emit('start', targeted);
        });
        expect(
            screen.getByRole('status', { name: 'Loading activity' }),
        ).toBeInTheDocument();

        let answers: unknown[] = [];

        act(() => {
            answers = emit('networkError');
            emit('finish', full);
        });
        expect(answers).toEqual([false]);
        expect(
            screen.getByRole('status', { name: 'Loading activity' }),
        ).toBeInTheDocument();
        act(() => {
            emit('finish', targeted);
        });
        expect(screen.getByRole('alert')).toHaveTextContent(
            'Activity could not be loaded.',
        );

        inertia.reloadSucceeds = true;
        fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
        expect(inertia.reload.at(-1)).toMatchObject({ only: ['activity'] });
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('clears a failure once fresh activity arrives', () => {
        const { rerender } = render(<AdminToday {...props(todayFixture)} />);
        const refresh = visit(window.location.pathname, ['activity']);

        act(() => {
            emit('start', refresh);
            emit('networkError');
            emit('finish', refresh);
        });
        expect(screen.getByRole('alert')).toBeInTheDocument();

        rerender(<AdminToday {...props(todayFixture)} />);
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
});

describe('Admin frame', () => {
    it('draws the grouped design sidebar with live badges', () => {
        render(<AdminToday {...props(todayFixture)} />);

        expect(screen.getByTestId('head')).toHaveTextContent(
            'Rozine Operations Center',
        );
        const nav = screen.getByRole('navigation', {
            name: 'Console navigation',
        });

        expect(
            within(nav).getByRole('link', { name: 'Dashboard' }),
        ).toHaveAttribute('aria-current', 'page');
        expect(
            within(nav).getByRole('link', { name: /^Applications\s*6$/ }),
        ).toHaveAttribute('href', '/preview/admin-applications');
        expect(
            within(nav).getByRole('link', { name: /^Payments\s*2$/ }),
        ).toHaveAttribute('href', '/preview/admin-disbursements');

        for (const group of [
            'Operations',
            'People',
            'Money & markets',
            'Platform',
        ]) {
            expect(within(nav).getByText(group)).toBeInTheDocument();
        }

        for (const shown of [
            'Commercial papers',
            'Primary Market',
            'Secondary Market',
            'Risk Center',
            'Compliance',
            'Ratings',
            'Deferrals',
            'Rozine Plus',
            'Finance',
            'Messaging',
            'Academies',
            'App Control',
            'Policies',
            'System Health',
        ]) {
            expect(
                within(nav).getByRole('link', { name: shown }),
            ).toHaveAttribute('href', '/preview/admin-section');
        }

        for (const gone of [
            'Disbursements',
            'Repayments',
            'Ledger',
            'Book',
            'Exceptions',
            'Reconciliation',
            'Partner coverage',
        ]) {
            expect(
                within(nav).queryByRole('link', { name: gone }),
            ).not.toBeInTheDocument();
        }

        expect(
            screen.getByRole('link', { name: '← All apps' }),
        ).toHaveAttribute('href', '/preview/launcher-ready');
        expect(
            screen.getByRole('button', {
                name: 'About Rozine Operations Center',
            }),
        ).toHaveTextContent('Platform health at a glance');
    });

    it('puts the number of tasks waiting on the viewer beside Tasks once it arrives', () => {
        const page = props(todayFixture);
        const nav = {
            ...page.nav,
            tasks: { url: '/admin/tasks', method: 'get' as const },
        };
        const { rerender } = render(<AdminToday {...page} nav={nav} />);

        expect(
            screen.getByRole('link', { name: /^Tasks/ }),
        ).not.toHaveTextContent('3');
        rerender(<AdminToday {...page} nav={nav} tasks_waiting={3} />);
        expect(screen.getByRole('link', { name: /^Tasks/ })).toHaveTextContent(
            '3',
        );
    });

    it('hides a zero badge', () => {
        render(<AdminToday {...props(clearFixture)} />);

        expect(
            screen.getByRole('link', { name: 'Applications' }),
        ).toBeInTheDocument();
    });

    it('opens and closes the phone menu sheet', async () => {
        const { user } = renderWithUser(
            <AdminToday {...props(todayFixture)} />,
        );

        expect(
            screen.getAllByRole('navigation', { name: 'Console navigation' }),
        ).toHaveLength(1);
        await user.click(screen.getByRole('button', { name: 'Open menu' }));
        expect(
            screen.getAllByRole('navigation', { name: 'Console navigation' }),
        ).toHaveLength(2);
        await user.click(screen.getByRole('button', { name: 'Close menu' }));
        expect(
            screen.getAllByRole('navigation', { name: 'Console navigation' }),
        ).toHaveLength(1);
    });

    it('opens the operator menu with role and sign-out, and closes it again', async () => {
        const { user } = renderWithUser(
            <AdminToday {...props(todayFixture)} />,
        );

        await user.click(
            screen.getByRole('button', { name: 'Account, A. Diane' }),
        );
        expect(screen.getByText('ops@rozine.rw')).toBeInTheDocument();
        expect(screen.getByText('Approver access')).toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: 'Sign out' }),
        ).toHaveAttribute('data-method', 'post');
        await user.click(
            screen.getByRole('button', { name: 'Close account menu' }),
        );
        expect(screen.queryByText('ops@rozine.rw')).not.toBeInTheDocument();
    });

    it('searches the page on the server', async () => {
        const { user } = renderWithUser(
            <AdminToday {...props(todayFixture)} />,
        );

        await user.type(
            screen.getByRole('searchbox', { name: 'Search this section' }),
            'kivu{Enter}',
        );
        expect(inertia.reload).toEqual([
            { data: { q: 'kivu' }, onCancelToken: expect.any(Function) },
        ]);
    });

    it('searches once typing pauses, without Enter, and not again for the same term', () => {
        vi.useFakeTimers();

        try {
            render(<AdminToday {...props(todayFixture)} />);
            const box = screen.getByRole('searchbox', {
                name: 'Search this section',
            });

            fireEvent.change(box, { target: { value: 'ki' } });
            fireEvent.change(box, { target: { value: 'kivu' } });
            act(() => {
                vi.advanceTimersByTime(399);
            });
            expect(inertia.reload).toEqual([]);
            act(() => {
                vi.advanceTimersByTime(1);
            });
            expect(inertia.reload).toEqual([
                { data: { q: 'kivu' }, onCancelToken: expect.any(Function) },
            ]);

            fireEvent.change(box, { target: { value: 'kivu ' } });
            act(() => {
                vi.advanceTimersByTime(400);
            });
            expect(inertia.reload).toHaveLength(1);
        } finally {
            vi.useRealTimers();
        }
    });

    it('sends a cleared box even while the previous search is still loading', () => {
        vi.useFakeTimers();

        try {
            const { rerender } = render(
                <AdminToday {...props(todayFixture)} />,
            );
            const box = screen.getByRole('searchbox', {
                name: 'Search this section',
            });

            fireEvent.change(box, { target: { value: 'kivu' } });
            act(() => {
                vi.advanceTimersByTime(400);
            });
            // The 'kivu' response has not arrived: the server still applies no search.
            fireEvent.change(box, { target: { value: '' } });
            act(() => {
                vi.advanceTimersByTime(400);
            });
            expect(inertia.reload).toEqual([
                { data: { q: 'kivu' }, onCancelToken: expect.any(Function) },
                { data: { q: '' }, onCancelToken: expect.any(Function) },
            ]);

            // Once the server applies a term, typing it again sends nothing.
            rerender(<AdminToday {...props(todayFixture)} search="kivu" />);
            fireEvent.change(box, { target: { value: 'kivu ' } });
            act(() => {
                vi.advanceTimersByTime(400);
            });
            expect(inertia.reload).toHaveLength(2);
        } finally {
            vi.useRealTimers();
        }
    });

    it('cancels a search still in flight when the next one starts, so an older response cannot land last', () => {
        vi.useFakeTimers();

        try {
            render(<AdminToday {...props(todayFixture)} />);
            const box = screen.getByRole('searchbox', {
                name: 'Search this section',
            });
            const first = { cancel: vi.fn() };

            fireEvent.change(box, { target: { value: 'kivu' } });
            act(() => {
                vi.advanceTimersByTime(400);
            });
            (
                inertia.reload[0] as {
                    onCancelToken: (token: { cancel: () => void }) => void;
                }
            ).onCancelToken(first);
            expect(first.cancel).not.toHaveBeenCalled();

            fireEvent.change(box, { target: { value: '' } });
            act(() => {
                vi.advanceTimersByTime(400);
            });
            expect(first.cancel).toHaveBeenCalledTimes(1);
            expect(inertia.reload).toHaveLength(2);
        } finally {
            vi.useRealTimers();
        }
    });

    it('drops a pending search when the page goes away', () => {
        vi.useFakeTimers();

        try {
            const { unmount } = render(<AdminToday {...props(todayFixture)} />);

            fireEvent.change(
                screen.getByRole('searchbox', { name: 'Search this section' }),
                { target: { value: 'kivu' } },
            );
            unmount();
            act(() => {
                vi.advanceTimersByTime(400);
            });
            expect(inertia.reload).toEqual([]);
        } finally {
            vi.useRealTimers();
        }
    });
});

describe('Admin Today', () => {
    it('lets every panel row shrink to a phone width instead of widening the page', () => {
        render(<AdminToday {...props(todayFixture)} />);
        const rows = screen.getAllByTestId('panel-row');

        expect(rows.length).toBeGreaterThan(0);
        rows.forEach((row) => expect(row).toHaveClass('grid-cols-1'));
    });

    it('keeps each capital-raised bar to one bar wide, however few there are', () => {
        render(<AdminToday {...props(todayFixture)} />);

        screen
            .getAllByTestId('chart-bar')
            .forEach((bar) => expect(bar).toHaveClass('max-w-14'));
    });

    it('shows the headline figures without a second score', () => {
        render(<AdminToday {...props(todayFixture)} />);

        expect(screen.getAllByText('RWF 3.7B')).toHaveLength(3);
        expect(screen.getByText('Fees in, minus payouts')).toBeInTheDocument();
        expect(screen.getByText('Capital Issued')).toBeInTheDocument();
        expect(
            screen.getByText(
                'Paid-out commercial papers only, not funded raises awaiting payout',
            ),
        ).toBeInTheDocument();
        expect(screen.getByText('Open Commercial Papers')).toBeInTheDocument();
        expect(
            screen.getByText('9 of 165 commercial papers'),
        ).toBeInTheDocument();
        expect(screen.getByText('RWF 753,000')).toBeInTheDocument();
        expect(screen.getByText('5.5%')).toBeInTheDocument();
        expect(screen.queryByText(/Trust Index/)).not.toBeInTheDocument();
    });

    it('reads a negative treasury and a default rate inside tolerance', () => {
        const fixture = props(todayFixture);

        fixture.kpis = fixture.kpis.map((kpi) =>
            kpi.key === 'treasury_position'
                ? { ...kpi, negative: true }
                : kpi.key === 'default_rate'
                  ? { ...kpi, breach: false }
                  : kpi,
        );
        render(<AdminToday {...fixture} />);

        expect(
            screen.getByText('Paid out more than collected'),
        ).toBeInTheDocument();
    });

    it('links attention tiles only to built queues', () => {
        render(<AdminToday {...props(todayFixture)} />);

        expect(
            screen.getByRole('link', { name: /^1\s*Applications pending$/ }),
        ).toHaveAttribute('href', '/preview/admin-applications');
        expect(
            screen.queryByRole('link', {
                name: /Commercial papers late on payment/,
            }),
        ).not.toBeInTheDocument();
        expect(
            screen.getByText('Commercial papers late on payment'),
        ).toBeInTheDocument();
    });

    it('gives a founder a seventh tile for the policy changes waiting for them', () => {
        const founder = props(todayFixture);
        founder.attention = [
            ...founder.attention,
            { key: 'complaints_late', count: 0, link: null },
            {
                key: 'policy_decisions',
                count: 1,
                link: { url: '/admin/policies', method: 'get' },
            },
        ];
        render(<AdminToday {...founder} />);

        const tile = screen.getByRole('link', {
            name: /^1\s*Policy changes waiting for you$/,
        });
        expect(tile).toHaveAttribute('href', '/admin/policies');
    });

    it('ages every break and takes ownership only with a reason', async () => {
        inertia.succeed = true;
        const { user } = renderWithUser(
            <AdminToday {...props(todayFixture)} />,
        );

        expect(
            screen.getByText(/Open 3 days · Unassigned/),
        ).toBeInTheDocument();
        expect(
            screen.getByText(/Open 1 days · Owner: Grace Kalisa/),
        ).toBeInTheDocument();
        expect(screen.getByText('RWF 12,400')).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Assign to me' }));
        const stage = screen.getByRole('form', {
            name: 'Take ownership of TXN-99214',
        });
        const confirm = within(stage).getByRole('button', {
            name: 'Take ownership',
        });

        expect(confirm).toBeDisabled();
        expect(
            within(stage).getByText(
                'Logged to the audit trail as A. Diane · Approver',
            ),
        ).toBeInTheDocument();
        await user.type(within(stage).getByRole('textbox'), '   ');
        expect(confirm).toBeDisabled();
        await user.type(within(stage).getByRole('textbox'), 'Matching MoMo');
        await user.click(confirm);
        expect(inertia.posts).toEqual([
            {
                url: '/admin/breaks/brk_1/assign',
                data: { reason: '   Matching MoMo' },
            },
        ]);
        expect(
            screen.queryByRole('form', { name: 'Take ownership of TXN-99214' }),
        ).not.toBeInTheDocument();
    });

    it('escalates a break and can cancel the stage', async () => {
        const { user } = renderWithUser(
            <AdminToday {...props(todayFixture)} />,
        );

        await user.click(
            screen.getAllByRole('button', { name: 'Escalate' })[1],
        );
        const stage = screen.getByRole('form', { name: 'Escalate TXN-99180' });

        await user.click(within(stage).getByRole('button', { name: 'Cancel' }));
        expect(
            screen.queryByRole('form', { name: 'Escalate TXN-99180' }),
        ).not.toBeInTheDocument();
    });

    it('says when everything is reconciled', () => {
        render(<AdminToday {...props(clearFixture)} />);

        expect(screen.getByText('Ledger fully reconciled')).toBeInTheDocument();
        expect(screen.getByText('No open breaks.')).toBeInTheDocument();
    });

    it('refetches the capital chart for a chosen window and clears it', () => {
        const fixture = props(todayFixture);

        fixture.capital_raised = {
            ...fixture.capital_raised,
            from: '2026-01-01T08:30:00+02:00',
            to: null,
            grain: 'month',
        };
        render(<AdminToday {...fixture} />);

        expect(
            screen.getByText('1 Jan 2026 → … · grouped by month'),
        ).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText('To date'), {
            target: { value: '2026-06-30' },
        });
        fireEvent.change(screen.getByLabelText('From time'), {
            target: { value: '' },
        });
        fireEvent.change(screen.getByLabelText('To time'), {
            target: { value: '18:00' },
        });
        expect(inertia.reload).toEqual([
            {
                data: { from: '2026-01-01T08:30', to: '2026-06-30T00:00' },
                only: ['capital_raised'],
            },
            {
                data: { from: '2026-01-01T00:00', to: '2026-06-30T00:00' },
                only: ['capital_raised'],
            },
            {
                data: { from: '2026-01-01T00:00', to: '2026-06-30T18:00' },
                only: ['capital_raised'],
            },
        ]);
        fireEvent.change(screen.getByLabelText('From date'), {
            target: { value: '' },
        });
        fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
        expect(inertia.reload.slice(-2)).toEqual([
            {
                data: { from: null, to: '2026-06-30T18:00' },
                only: ['capital_raised'],
            },
            { data: { from: null, to: null }, only: ['capital_raised'] },
        ]);
    });

    it('labels an open-ended window from its end', () => {
        const fixture = props(todayFixture);

        fixture.capital_raised = {
            ...fixture.capital_raised,
            from: null,
            to: '2026-06-30T00:00:00+02:00',
        };
        render(<AdminToday {...fixture} />);

        expect(
            screen.getByText('… → 30 Jun 2026 · grouped by year'),
        ).toBeInTheDocument();
    });

    it('lays out the book panels from server facts', () => {
        render(<AdminToday {...props(todayFixture)} />);

        expect(
            screen.getByRole('img', {
                name: '87% of commercial papers healthy',
            }),
        ).toBeInTheDocument();
        expect(screen.getByText('143 · 87%')).toBeInTheDocument();
        expect(
            screen
                .getAllByTestId('chart-bar')
                .some((bar) => within(bar).queryByText('RWF 3.7B') !== null),
        ).toBe(true);
        expect(screen.getByText('Audit Partner share')).toBeInTheDocument();
        expect(screen.getByText('3m ago')).toBeInTheDocument();
        expect(screen.getByText('56m ago')).toBeInTheDocument();
        expect(screen.getByText('1h ago')).toBeInTheDocument();
        expect(
            screen.getByRole('link', {
                name: 'See all activity in the ledger',
            }),
        ).toHaveAttribute('href', '/preview/admin-ledger');
        expect(screen.getByText('Repaying')).toBeInTheDocument();
        expect(screen.getByText('Stable 3.8')).toBeInTheDocument();
        expect(screen.getAllByText('Not rated yet')).toHaveLength(1);
        expect(
            screen.getByRole('link', { name: 'Review Akabanga Foods' }),
        ).toHaveAttribute('href', '/preview/admin-applications-review');
        expect(screen.getByText('RWF 418.9M')).toBeInTheDocument();
        expect(screen.getByText('24 commercial papers')).toBeInTheDocument();
        expect(screen.getByText('RWF 1.2B')).toBeInTheDocument();
        expect(
            screen.getByText('57 commercial papers in repayment'),
        ).toBeInTheDocument();
        expect(screen.getByText('RWF 118.9M')).toBeInTheDocument();
    });

    it('explains quiet panels', () => {
        const fixture = props(todayFixture);

        const [first, second] = fixture.activity ?? [];

        fixture.activity = [
            { ...first, at: '2026-09-23T17:39:40+02:00' },
            { ...second, id: 'old', at: '2026-09-20T17:39:40+02:00' },
        ];
        render(<AdminToday {...fixture} />);

        expect(screen.getByText('just now')).toBeInTheDocument();
        expect(screen.getByText('3d ago')).toBeInTheDocument();
    });

    it('shows restricted access instead of claiming the applications queue is empty', () => {
        const fixture = props(todayFixture);
        render(
            <AdminToday
                {...fixture}
                nav={{ ...fixture.nav, applications: null }}
                pending_applications={[]}
            />,
        );

        expect(
            screen.getByText('You do not have access to pending applications.'),
        ).toBeInTheDocument();
        expect(
            screen.queryByText('No applications waiting.'),
        ).not.toBeInTheDocument();
    });

    it('says when there is no activity or no application waiting', () => {
        render(
            <AdminToday
                {...props(todayFixture)}
                activity={[]}
                pending_applications={[]}
            />,
        );

        expect(screen.getByText('No money has moved yet.')).toBeInTheDocument();
        expect(
            screen.getByText('No applications waiting.'),
        ).toBeInTheDocument();
    });
});

describe('Admin Today, live', () => {
    /** The page as the live Operations Center sends it: every untracked figure and panel null. */
    const live = (): AdminTodayProps => {
        const fixture = props(todayFixture);

        return {
            ...fixture,
            nav: { ...fixture.nav, ledger: null, events: null },
            kpis: fixture.kpis.map((kpi) =>
                [
                    'treasury_position',
                    'default_rate',
                    'secondary_volume',
                ].includes(kpi.key)
                    ? { key: kpi.key, value: null }
                    : kpi,
            ),
            attention: fixture.attention.map((tile) =>
                tile.key === 'notes_late' ? { ...tile, count: null } : tile,
            ),
            breaks: null,
            capital_raised: { ...fixture.capital_raised, bars: [] },
            portfolio_health: null,
            activity: null,
            funnel: fixture.funnel.map((stage) =>
                stage.stage === 'matured'
                    ? { ...stage, count: null, width_pct: 0 }
                    : stage,
            ),
            pending_applications: fixture.pending_applications.map((item) => ({
                ...item,
                link: null,
            })),
            sector_exposure: null,
            treasury: {
                ...fixture.treasury,
                platform_net: null,
                paid_to_investors: null,
            },
            collections: null,
        };
    };

    it('reads every figure the platform does not record yet as not tracked', () => {
        render(<AdminToday {...live()} />);

        expect(screen.getAllByText('Not tracked yet')).toHaveLength(3);
        expect(screen.getAllByText('—')).toHaveLength(7);
        expect(
            screen.queryByText('9 of 165 commercial papers'),
        ).not.toBeInTheDocument();
        expect(
            screen.getByText('Reconciliation not tracked yet'),
        ).toBeInTheDocument();
        expect(
            screen.queryByText('Ledger fully reconciled'),
        ).not.toBeInTheDocument();
        expect(
            screen.getAllByText('Not tracked in the console yet.'),
        ).toHaveLength(4);
        expect(
            screen.getByText('No capital raised in this window.'),
        ).toBeInTheDocument();
        expect(
            screen.queryByText('No money has moved yet.'),
        ).not.toBeInTheDocument();
    });

    it('reads portfolio health from issued notes, with distress not tracked, and says when none have issued', () => {
        const { unmount } = render(
            <AdminToday
                {...live()}
                portfolio_health={{
                    total: 4,
                    healthy: { count: 3, pct: 75 },
                    watch: { count: 1, pct: 25 },
                    distressed: null,
                }}
            />,
        );
        const health = screen.getByRole('region', {
            name: 'Portfolio health',
        });

        expect(health).toHaveTextContent(
            '4 issued commercial papers, by their newest monthly report',
        );
        expect(health).toHaveTextContent('Watch1 · 25%');
        expect(health).toHaveTextContent('DistressedNot tracked yet');
        unmount();

        render(
            <AdminToday
                {...live()}
                portfolio_health={{
                    total: 0,
                    healthy: { count: 0, pct: 0 },
                    watch: { count: 0, pct: 0 },
                    distressed: null,
                }}
            />,
        );
        expect(
            within(
                screen.getByRole('region', { name: 'Portfolio health' }),
            ).getByText('No commercial papers are being repaid right now.'),
        ).toBeInTheDocument();
        // Health counts notes in repayment only, so it never claims none have issued (QA #1027).
        expect(
            screen.queryByText('No notes have issued yet.'),
        ).not.toBeInTheDocument();
    });

    it('says no notes are open when the platform holds no sector exposure', () => {
        render(<AdminToday {...live()} sector_exposure={[]} />);

        expect(
            screen.getByText('No open commercial papers right now.'),
        ).toBeInTheDocument();
        expect(
            screen.getAllByText('Not tracked in the console yet.'),
        ).toHaveLength(3);
    });

    it('counts a sector holding one note in the singular', () => {
        render(
            <AdminToday
                {...live()}
                sector_exposure={[
                    {
                        sector: 'Agriculture',
                        outstanding: { currency: 'RWF', amount: '3000000' },
                        notes: 1,
                        at_risk: false,
                    },
                ]}
            />,
        );

        expect(screen.getByText('1 commercial paper')).toBeInTheDocument();
        expect(screen.queryByText('1 notes')).not.toBeInTheDocument();
    });

    it("offers the design's quick commands that open a page, in its order, and only those the server links", () => {
        const base = live();

        render(
            <AdminToday
                {...base}
                nav={{ ...base.nav, applications: null, reports: null }}
            />,
        );

        const commands = screen.getByRole('navigation', {
            name: 'Quick commands',
        });

        expect(
            within(commands)
                .getAllByRole('link')
                .map((link) => link.textContent),
        ).toEqual(['Policies']);
        expect(
            within(commands).queryByText('Broadcast'),
        ).not.toBeInTheDocument();
        expect(
            within(commands).queryByText('Run cycle'),
        ).not.toBeInTheDocument();
    });

    it('shows only the links the viewer may open', () => {
        render(<AdminToday {...live()} />);

        const commands = screen.getByRole('navigation', {
            name: 'Quick commands',
        });

        expect(
            within(commands).getByRole('link', { name: 'Review queue' }),
        ).toHaveAttribute('href', '/preview/admin-applications');
        expect(
            within(commands).getByRole('link', { name: 'Audit desk' }),
        ).toHaveAttribute('href', '/preview/admin-section');
        expect(
            within(commands).getByRole('link', { name: 'Policies' }),
        ).toHaveAttribute('href', '/preview/admin-section');
        expect(
            screen.queryByRole('link', { name: 'Open the ledger' }),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByRole('link', {
                name: 'See all activity in the ledger',
            }),
        ).not.toBeInTheDocument();
        expect(screen.getByText('Akabanga Foods')).toBeInTheDocument();
        expect(
            screen.queryByRole('link', { name: 'Review Akabanga Foods' }),
        ).not.toBeInTheDocument();
    });
});

describe('internal arrears alert (ADM-R08)', () => {
    it('shows nothing while PAR30 is below the alert', () => {
        render(<AdminToday {...props(todayFixture)} />);
        expect(screen.queryByText(/internal alert/)).not.toBeInTheDocument();
    });

    it('leads the page with PAR30 and links to arrears for a payments viewer', () => {
        const fixture = props(todayFixture);
        fixture.par30_alert = {
            percent: '3.000000',
            threshold_percent: '3',
            sandbox_target_percent: '5',
            link: { url: '/admin/arrears', method: 'get' },
        };
        render(<AdminToday {...fixture} />);
        const alert = screen
            .getAllByRole('alert')
            .find((node) => node.textContent?.includes('PAR30'));
        expect(alert).toHaveTextContent(
            'PAR30 is 3.00%, at or above the 3% internal alert.',
        );
        expect(alert).toHaveTextContent('The sandbox target is below 5%.');
        expect(
            within(alert as HTMLElement).getByRole('link', {
                name: 'Open arrears and defaults',
            }),
        ).toHaveAttribute('href', '/admin/arrears');
    });

    it('shows the alert without a link to a viewer who may not view payments', () => {
        const fixture = props(todayFixture);
        fixture.par30_alert = {
            percent: '4.25',
            threshold_percent: '3',
            sandbox_target_percent: '5',
            link: null,
        };
        render(<AdminToday {...fixture} />);
        expect(screen.getByText(/PAR30 is 4.25%/)).toBeInTheDocument();
        expect(
            screen.queryByRole('link', { name: 'Open arrears and defaults' }),
        ).not.toBeInTheDocument();
    });
});

describe('Commercial paper lifecycle', () => {
    it('opens the Risk Center from Funded, where a waiting raise says why (QA #1033)', () => {
        render(<AdminToday {...props(todayFixture)} />);

        const lifecycle = screen.getByRole('region', {
            name: 'Commercial paper lifecycle',
        });
        expect(
            within(lifecycle).getByRole('link', { name: 'Funded' }),
        ).toHaveAttribute('href', '/admin/exceptions?kind=disbursement');
        expect(
            within(lifecycle).queryByRole('link', { name: 'Live' }),
        ).not.toBeInTheDocument();
    });
});
