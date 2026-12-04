import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import AdminEvents from '@/pages/admin/events';
import AdminLedger from '@/pages/admin/ledger';
import type { AdminEventsProps, AdminLedgerProps } from '@/types/admin';
import runningFixture from '../../../resources/fixtures/ui/admin-events-export-running.json';
import filteredFixture from '../../../resources/fixtures/ui/admin-events-filtered-empty.json';
import eventsFixture from '../../../resources/fixtures/ui/admin-events.json';
import entryFixture from '../../../resources/fixtures/ui/admin-ledger-entry.json';
import ledgerFixture from '../../../resources/fixtures/ui/admin-ledger.json';
import { renderWithUser } from '../helpers/render-with-user';
import { inertia, resetInertia } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

const ledgerProps = (fixture: { props: unknown }) =>
    structuredClone(fixture.props) as AdminLedgerProps;

const eventProps = (fixture: { props: unknown }) =>
    structuredClone(fixture.props) as AdminEventsProps;

beforeEach(resetInertia);

describe('Ledger', () => {
    it('lists every movement newest first, each opening its postings', async () => {
        const { user } = renderWithUser(
            <AdminLedger {...ledgerProps(ledgerFixture)} />,
        );

        expect(screen.getByText('1,932 entries')).toBeInTheDocument();
        const nav = screen.getByRole('navigation', {
            name: 'Console navigation',
        });

        expect(
            within(nav).getByRole('link', { name: /^Payments/u }),
        ).toHaveAttribute('aria-current', 'page');
        expect(screen.getByTestId('frame-parent')).toHaveTextContent(
            'Payments ›',
        );
        expect(screen.getByText('2026-09-23 20:36:51 CAT')).toBeInTheDocument();
        expect(
            screen.getByText('Rozine Platform → Diane Uwase, CPA'),
        ).toBeInTheDocument();
        expect(screen.getByText('Correction')).toBeInTheDocument();
        expect(screen.getByText('RWF 4.8M')).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'Open entry LED-1928' }),
        ).toHaveAttribute('href', '/preview/admin-ledger-entry');
        expect(
            screen.getByRole('link', {
                name: /Show more on this page \(1,932 in all\)/,
            }),
        ).toHaveAttribute('data-preserve-scroll', 'true');

        await user.type(
            screen.getByRole('searchbox', { name: 'Search the ledger' }),
            'contra{Enter}',
        );
        expect(inertia.reload).toEqual([
            {
                data: {
                    q: 'contra',
                    entry: undefined,
                    limit: undefined,
                    before: undefined,
                },
                onCancelToken: expect.any(Function),
            },
        ]);
    });

    it('searches for nothing when the form carries no search term', () => {
        render(<AdminLedger {...ledgerProps(ledgerFixture)} />);
        const box = screen.getByRole('searchbox', {
            name: 'Search the ledger',
        });

        box.setAttribute('name', 'other');
        fireEvent.submit(screen.getByRole('search'));
        expect(inertia.reload.at(-1)?.data).toMatchObject({ q: '' });
    });

    it('searches the ledger once typing pauses, starting from the newest page', () => {
        vi.useFakeTimers();

        try {
            render(<AdminLedger {...ledgerProps(ledgerFixture)} />);

            fireEvent.change(
                screen.getByRole('searchbox', { name: 'Search the ledger' }),
                { target: { value: 'contra' } },
            );
            act(() => {
                vi.advanceTimersByTime(400);
            });
            expect(inertia.reload).toEqual([
                {
                    data: {
                        q: 'contra',
                        entry: undefined,
                        limit: undefined,
                        before: undefined,
                    },
                    onCancelToken: expect.any(Function),
                },
            ]);
        } finally {
            vi.useRealTimers();
        }
    });

    it('pages back to older entries and returns to the newest', () => {
        const { unmount } = render(
            <AdminLedger
                {...ledgerProps(ledgerFixture)}
                older={{ url: '/admin/ledger?before=LED-1880', method: 'get' }}
            />,
        );

        expect(
            screen.getByRole('link', { name: /Next page: older entries/ }),
        ).toHaveAttribute('href', '/admin/ledger?before=LED-1880');
        expect(
            screen.queryByRole('link', { name: /Back to the newest/ }),
        ).not.toBeInTheDocument();
        unmount();
        render(
            <AdminLedger
                {...ledgerProps(ledgerFixture)}
                more={null}
                newest={{ url: '/admin/ledger', method: 'get' }}
            />,
        );
        expect(
            screen.getByRole('link', { name: /Back to the newest/ }),
        ).toHaveAttribute('href', '/admin/ledger');
        expect(
            screen.queryByRole('link', {
                name: /Previous page: newer entries/,
            }),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByRole('link', { name: /See all/ }),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByRole('link', { name: /Next page: older entries/ }),
        ).not.toBeInTheDocument();
    });

    it('steps one page toward the newest from an older page (#623)', () => {
        render(
            <AdminLedger
                {...ledgerProps(ledgerFixture)}
                more={null}
                newer={{ url: '/admin/ledger?before=LED-1990', method: 'get' }}
            />,
        );

        expect(
            screen.getByRole('link', { name: /Previous page: newer entries/ }),
        ).toHaveAttribute('href', '/admin/ledger?before=LED-1990');
        expect(
            screen.queryByRole('link', { name: /Back to the newest/ }),
        ).not.toBeInTheDocument();
    });

    it('says when nothing is in range or the search found nothing', () => {
        const { unmount } = render(
            <AdminLedger
                {...ledgerProps(ledgerFixture)}
                entries={[]}
                more={null}
            />,
        );

        expect(
            screen.getByText('No ledger entries in this range.'),
        ).toBeInTheDocument();
        unmount();
        render(
            <AdminLedger
                {...ledgerProps(ledgerFixture)}
                entries={[]}
                more={null}
                search="zzz"
            />,
        );
        expect(
            screen.getByText(
                'Nothing in Ledger matches “zzz”. Try a shorter or different term.',
            ),
        ).toBeInTheDocument();
    });

    it('drills an entry down to balanced postings, read-only, with its contra', () => {
        render(<AdminLedger {...ledgerProps(entryFixture)} />);

        const drawer = screen.getByRole('dialog', {
            name: 'Ledger entry LED-1928',
        });

        expect(
            within(drawer).getByText('RWF 12,000,000', { selector: 'h2' }),
        ).toBeInTheDocument();
        expect(within(drawer).getByText('op_7f3c21a9e4')).toBeInTheDocument();
        expect(
            within(drawer).getByText(
                'Posted by System · disbursement dsb_0598 · 2026-09-23 16:20:37 CAT',
            ),
        ).toBeInTheDocument();
        expect(
            within(drawer).getByText(
                'Flow started by PARTY-7F3K2Q9D · 2026-09-23 16:20:37 CAT. Later movements in the same flow keep this origin.',
            ),
        ).toBeInTheDocument();
        const postings = within(drawer).getByRole('table', {
            name: 'Postings',
        });

        expect(within(postings).getByText('2100-SET')).toBeInTheDocument();
        expect(within(postings).getByText('Balanced')).toBeInTheDocument();
        expect(within(postings).getAllByText('RWF 12,000,000')).toHaveLength(4);
        expect(
            within(drawer).getByRole('link', { name: 'LED-1925' }),
        ).toHaveAttribute('href', '/preview/admin-ledger-entry');
        expect(within(drawer).queryByRole('textbox')).not.toBeInTheDocument();
        expect(
            within(drawer).queryByRole('button', {
                name: 'Correct this entry',
            }),
        ).not.toBeInTheDocument();
        expect(
            within(drawer).getByRole('link', {
                name: 'See this entry in the event log →',
            }),
        ).toHaveAttribute('href', '/preview/admin-events');
    });

    it('shows a contra entry, a reasoned posting and an unbalanced entry', () => {
        const fixture = ledgerProps(entryFixture);

        if (fixture.entry === null) {
            throw new Error('fixture has an entry');
        }

        fixture.entry = {
            ...fixture.entry,
            balanced: false,
            posted_by: {
                actor: 'Eric Ndoli',
                at: '2026-09-23T13:31:45+02:00',
                reason: 'Duplicate credit',
            },
            origin: null,
            contra_of: { id: 'LED-1911', link: { url: '/x', method: 'get' } },
            contra_by: null,
        };
        render(<AdminLedger {...fixture} />);

        expect(screen.getByText('Out of balance')).toBeInTheDocument();
        expect(
            screen.getByText(
                'No starting operation is recorded for this entry.',
            ),
        ).toBeInTheDocument();
        expect(
            screen.getByText(/Reason: Duplicate credit/),
        ).toBeInTheDocument();
        expect(
            screen.getByText('This correction is linked to'),
        ).toBeInTheDocument();
        expect(
            screen.queryByText('Corrected by entry'),
        ).not.toBeInTheDocument();
    });

    it('corrects an entry with a linked entry once an amount and a reason are given (#814)', async () => {
        const fixture = ledgerProps(entryFixture);

        if (fixture.entry === null) {
            throw new Error('fixture has an entry');
        }

        fixture.entry = {
            ...fixture.entry,
            contra_by: null,
            actions: {
                correct: {
                    url: '/admin/ledger/LED-1928/corrections',
                    method: 'post',
                },
            },
        };
        const { user } = renderWithUser(<AdminLedger {...fixture} />);

        await user.click(
            screen.getByRole('button', { name: 'Correct this entry' }),
        );
        const form = screen.getByRole('form', {
            name: 'Correct entry LED-1928',
        });
        const next = within(form).getByRole('button', { name: 'Continue' });

        expect(next).toBeDisabled();
        fireEvent.submit(form);
        expect(
            screen.queryByRole('form', { name: 'Post the correction' }),
        ).not.toBeInTheDocument();
        await user.type(
            within(form).getByRole('textbox', { name: 'Amount (RWF)' }),
            '2,500',
        );
        expect(next).toBeEnabled();
        await user.click(
            within(form).getByRole('radio', {
                name: 'Take back money credited in error',
            }),
        );
        await user.click(next);

        const stage = screen.getByRole('form', {
            name: 'Post the correction',
        });

        expect(stage).toHaveTextContent(
            'Takes RWF 2,500 back from the wallet’s available balance, linked to entry LED-1928.',
        );
        const post = within(stage).getByRole('button', {
            name: 'Post correction',
        });

        expect(post).toBeDisabled();
        await user.type(
            within(stage).getByRole('textbox'),
            'Deposit credited twice.',
        );
        await user.click(post);

        expect(inertia.posts).toEqual([
            {
                url: '/admin/ledger/LED-1928/corrections',
                data: expect.objectContaining({
                    direction: 'debit',
                    amount: '2500',
                    reason: 'Deposit credited twice.',
                    request_id: expect.any(String),
                }),
            },
        ]);
    });

    it('puts the correction away again on cancel', async () => {
        const fixture = ledgerProps(entryFixture);

        if (fixture.entry === null) {
            throw new Error('fixture has an entry');
        }

        fixture.entry = {
            ...fixture.entry,
            actions: { correct: { url: '/c', method: 'post' } },
        };
        const { user } = renderWithUser(<AdminLedger {...fixture} />);

        await user.click(
            screen.getByRole('button', { name: 'Correct this entry' }),
        );
        await user.type(
            screen.getByRole('textbox', { name: 'Amount (RWF)' }),
            '100',
        );
        await user.click(screen.getByRole('button', { name: 'Continue' }));
        await user.click(screen.getByRole('button', { name: 'Cancel' }));
        await user.click(
            screen.getByRole('button', { name: 'Correct this entry' }),
        );
        await user.type(
            screen.getByRole('textbox', { name: 'Amount (RWF)' }),
            '50',
        );
        expect(
            screen.getByRole('radio', {
                name: 'Pay the customer from Rozine’s own funds',
            }),
        ).toBeChecked();
        await user.click(screen.getByRole('button', { name: 'Cancel' }));
        expect(
            screen.queryByRole('form', { name: 'Correct entry LED-1928' }),
        ).not.toBeInTheDocument();
        expect(inertia.posts).toEqual([]);
    });
});

describe('Event log', () => {
    it('loads the next page and offers retry for a network failure', async () => {
        const props = eventProps(eventsFixture);
        props.cursor_pagination = true;
        props.more = { url: '/admin/activity?cursor=next', method: 'get' };
        const { user } = renderWithUser(<AdminEvents {...props} />);
        await user.click(screen.getByRole('button', { name: 'Load more' }));
        expect(inertia.visits).toEqual(['/admin/activity?cursor=next']);
        expect(inertia.visitOptions[0]).toMatchObject({
            only: ['events', 'more', 'total'],
            preserveScroll: true,
        });
        const options = inertia.visitOptions[0] as {
            onNetworkError: () => void;
            onFinish: () => void;
        };
        fireEvent.click(document.body);
        await import('@testing-library/react').then(({ act }) =>
            act(() => {
                options.onNetworkError();
                options.onFinish();
            }),
        );
        expect(screen.getByRole('alert')).toHaveTextContent(
            'Unable to load more activity',
        );
        await user.click(screen.getByRole('button', { name: 'Retry' }));
        expect(inertia.visits).toHaveLength(2);
    });

    it('clears the cursor and accumulated rows when a filter changes', async () => {
        const props = eventProps(eventsFixture);
        props.cursor_pagination = true;
        props.more = { url: '/admin/activity?cursor=next', method: 'get' };
        const { user } = renderWithUser(<AdminEvents {...props} />);
        await user.click(screen.getByRole('button', { name: '7d' }));
        expect(inertia.visitOptions[0]).toMatchObject({
            method: 'get',
            reset: ['events'],
            data: { preset: '7d' },
        });
    });

    it('offers retry when a later page fails validation or the server errors', async () => {
        const props = eventProps(eventsFixture);
        props.cursor_pagination = true;
        props.more = { url: '/admin/activity?cursor=next', method: 'get' };
        const { user } = renderWithUser(<AdminEvents {...props} />);
        const { act } = await import('@testing-library/react');

        await user.click(screen.getByRole('button', { name: 'Load more' }));
        const first = inertia.visitOptions[0] as {
            onError: () => void;
            onFinish: () => void;
        };
        act(() => {
            first.onError();
            first.onFinish();
        });
        expect(screen.getByRole('alert')).toHaveTextContent(
            'Unable to load more activity',
        );

        await user.click(screen.getByRole('button', { name: 'Retry' }));
        const second = inertia.visitOptions[1] as {
            onHttpException: (response: { status: number }) => boolean;
            onFinish: () => void;
        };
        let handled = true;
        act(() => {
            handled = second.onHttpException({ status: 500 });
            second.onFinish();
        });
        expect(handled).toBe(false);
        expect(screen.getByRole('alert')).toHaveTextContent(
            'Unable to load more activity',
        );
        expect(
            screen.getByRole('button', { name: 'Approved RNP' }),
        ).toBeInTheDocument();
    });

    it('never asks for the next page twice while one is loading', async () => {
        const props = eventProps(eventsFixture);
        props.cursor_pagination = true;
        props.more = { url: '/admin/activity?cursor=next', method: 'get' };
        const { user } = renderWithUser(<AdminEvents {...props} />);

        await user.click(screen.getByRole('button', { name: 'Load more' }));
        const button = screen.getByRole('button', { name: 'Loading more…' });
        expect(button).toBeDisabled();
        // A disabled button swallows clicks, so call its handler as a stale queued click would.
        const reactProps = Object.entries(button).find(([key]) =>
            key.startsWith('__reactProps'),
        )?.[1] as { onClick: () => void };
        reactProps.onClick();

        expect(inertia.visits).toEqual(['/admin/activity?cursor=next']);
    });

    it('hides activity when access is revoked on a later page', async () => {
        const props = eventProps(eventsFixture);
        props.cursor_pagination = true;
        props.more = { url: '/admin/activity?cursor=next', method: 'get' };
        const { user } = renderWithUser(<AdminEvents {...props} />);
        await user.click(screen.getByRole('button', { name: 'Load more' }));
        const options = inertia.visitOptions[0] as {
            onHttpException: (response: { status: number }) => void;
        };
        await import('@testing-library/react').then(({ act }) =>
            act(() => options.onHttpException({ status: 403 })),
        );
        expect(screen.getByRole('alert')).toHaveTextContent(
            'Your access to the activity trail has changed.',
        );
        expect(
            screen.queryByRole('button', { name: 'Approved RNP' }),
        ).not.toBeInTheDocument();
    });

    it('says why a reversed date range from the address bar was refused', () => {
        inertia.errors = {
            to: 'The to field must be a date after or equal to from.',
        };
        render(<AdminEvents {...eventProps(eventsFixture)} />);

        expect(screen.getByRole('alert')).toHaveTextContent(
            'Choose a To date on or after the From date.',
        );
    });

    it('shows no range warning when nothing was refused', () => {
        render(<AdminEvents {...eventProps(eventsFixture)} />);

        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('lists who did what, when and from where, and opens each row to its before and after', async () => {
        const { user } = renderWithUser(
            <AdminEvents {...eventProps(eventsFixture)} />,
        );

        expect(
            screen.getByText(
                'Audit logs are immutable. Nothing on this screen can be edited or deleted.',
            ),
        ).toBeInTheDocument();
        expect(screen.getByText('8 entries')).toBeInTheDocument();
        expect(screen.getByText('2026-09-23 19:37:23 CAT')).toBeInTheDocument();

        const approved = screen.getByRole('button', { name: 'Approved RNP' });

        expect(approved).toHaveAttribute('aria-expanded', 'false');
        await user.click(approved);
        expect(approved).toHaveAttribute('aria-expanded', 'true');
        expect(
            screen.getByText(
                'Reason: Evidence complete; DSCR 1.62 on the final offer.',
            ),
        ).toBeInTheDocument();
        expect(screen.getByText('under_review')).toBeInTheDocument();
        expect(screen.getByText('approved')).toBeInTheDocument();
        await user.click(approved);
        expect(screen.queryByText('under_review')).not.toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Flagged note' }));
        expect(
            screen.getByText('No field values changed.'),
        ).toBeInTheDocument();
        await user.click(
            screen.getByRole('button', { name: 'Contra entry posted' }),
        );
        expect(
            screen.getByText('No reason recorded with this action.'),
        ).toBeInTheDocument();
        expect(screen.getByText('—')).toBeInTheDocument();
        await user.click(
            screen.getByRole('button', { name: 'Rejected application' }),
        );
        expect(screen.getByText('Grace Kalisa')).toBeInTheDocument();
        expect(screen.getAllByText('—')).toHaveLength(2);
        await user.click(
            screen.getByRole('button', { name: 'Updated policy value' }),
        );
        expect(screen.getByText('RWF 10,000,000')).toBeInTheDocument();
        expect(
            screen.queryByRole('textbox', { name: /reason/i }),
        ).not.toBeInTheDocument();
    });

    it('filters on the server by search, preset and dates', async () => {
        const { user } = renderWithUser(
            <AdminEvents {...eventProps(eventsFixture)} />,
        );

        await user.type(
            screen.getByRole('searchbox', { name: 'Search the audit trail' }),
            'freeze{Enter}',
        );
        await user.click(screen.getByRole('button', { name: '7d' }));
        fireEvent.change(screen.getByLabelText('From date'), {
            target: { value: '2026-09-01' },
        });
        fireEvent.change(screen.getByLabelText('To date'), {
            target: { value: '2026-09-10' },
        });
        const base = { q: '', preset: null, from: null, to: null };

        expect(inertia.reload).toEqual([
            { data: { ...base, q: 'freeze' } },
            { data: { ...base, preset: '7d', from: null, to: null } },
            { data: { ...base, preset: null, from: '2026-09-01' } },
            { data: { ...base, preset: null, to: '2026-09-10' } },
        ]);
        expect(
            screen.queryByRole('button', { name: 'Clear' }),
        ).not.toBeInTheDocument();
    });

    it('explains a filter that matched nothing and clears it', async () => {
        const fixture = eventProps(filteredFixture);
        const { user } = renderWithUser(<AdminEvents {...fixture} />);

        expect(
            screen.getByText('Nothing in the trail matches these filters.'),
        ).toBeInTheDocument();
        expect(screen.getByRole('button', { name: '7d' })).toHaveAttribute(
            'aria-pressed',
            'true',
        );
        /* The empty state sits outside the table, which holds only rows. */
        expect(
            within(
                screen.getByRole('table', { name: 'Audit trail' }),
            ).queryByRole('button', { name: 'Clear filters' }),
        ).not.toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Clear filters' }));
        await user.click(screen.getByRole('button', { name: 'Clear' }));
        expect(inertia.reload).toEqual([
            { data: { q: '', preset: null, from: null, to: null } },
            { data: { q: '', preset: null, from: null, to: null } },
        ]);
    });

    it('reads an empty trail and date filters', () => {
        render(
            <AdminEvents
                {...eventProps(eventsFixture)}
                events={[]}
                filters={{
                    q: '',
                    preset: null,
                    from: '2026-09-01',
                    to: '2026-09-20',
                }}
            />,
        );

        expect(screen.getByLabelText('From date')).toHaveValue('2026-09-01');
        fireEvent.change(screen.getByLabelText('From date'), {
            target: { value: '' },
        });
        fireEvent.change(screen.getByLabelText('To date'), {
            target: { value: '' },
        });
        expect(inertia.reload).toEqual([
            { data: { q: '', preset: null, from: null, to: '2026-09-20' } },
            { data: { q: '', preset: null, from: '2026-09-01', to: null } },
        ]);
        expect(
            screen.getByText('Nothing in the trail matches these filters.'),
        ).toBeInTheDocument();
    });

    it('counts an end date alone as an active filter', () => {
        render(
            <AdminEvents
                {...eventProps(eventsFixture)}
                filters={{ q: '', preset: null, from: null, to: '2026-09-20' }}
            />,
        );

        expect(
            screen.getByRole('button', { name: 'Clear' }),
        ).toBeInTheDocument();
    });

    it('says when nothing has been recorded', () => {
        render(<AdminEvents {...eventProps(eventsFixture)} events={[]} />);

        expect(
            screen.getByText('No actions recorded yet.'),
        ).toBeInTheDocument();
    });

    it('starts an attributed export with a reason and the filters shown', async () => {
        const { user } = renderWithUser(
            <AdminEvents
                {...eventProps(eventsFixture)}
                more={{ url: '/preview/admin-events', method: 'get' }}
            />,
        );

        expect(
            screen.getByRole('link', { name: /See all 8 entries/ }),
        ).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Export' }));
        const stage = screen.getByRole('form', { name: 'Export this trail' });

        await user.type(within(stage).getByRole('textbox'), 'RCMA request');
        await user.click(
            within(stage).getByRole('button', { name: 'Start export' }),
        );
        expect(inertia.posts).toEqual([
            {
                url: '/admin/events/export',
                data: {
                    reason: 'RCMA request',
                    request_id: expect.any(String),
                    q: '',
                    preset: '',
                    from: '',
                    to: '',
                },
            },
        ]);
        await user.click(within(stage).getByRole('button', { name: 'Cancel' }));
        expect(
            screen.getByRole('button', { name: 'Export' }),
        ).toBeInTheDocument();
    });

    it('shows an export running and a finished export to download', () => {
        const { unmount } = render(
            <AdminEvents {...eventProps(runningFixture)} />,
        );

        expect(screen.getByRole('status')).toHaveTextContent(
            'Export running · A. Diane · 2026-09-23 17:38:00',
        );
        expect(
            screen.queryByRole('button', { name: 'Export' }),
        ).not.toBeInTheDocument();
        unmount();
        render(
            <AdminEvents
                {...eventProps(eventsFixture)}
                export={{
                    state: 'ready',
                    requested: {
                        actor: 'A. Diane',
                        at: '2026-09-23T17:38:00+02:00',
                        reason: null,
                    },
                    download: { url: '/exports/1', method: 'get' },
                }}
            />,
        );
        expect(
            screen.getByRole('link', { name: 'Download export' }),
        ).toHaveAttribute('href', '/exports/1');
    });
});

describe('Table structure', () => {
    it.each([
        ['Ledger', () => <AdminLedger {...ledgerProps(ledgerFixture)} />],
        ['Audit trail', () => <AdminEvents {...eventProps(eventsFixture)} />],
    ])(
        'keeps the %s title and search outside the rows, in a scroller a keyboard can reach',
        (name, page) => {
            render(page());

            const table = screen.getByRole('table', { name });
            const scroller = screen.getByRole('group', { name });

            expect(scroller).toHaveAttribute('tabindex', '0');
            expect(scroller).toContainElement(table);
            expect(within(scroller).getByRole('search')).toBeInTheDocument();
            expect(within(table).queryByRole('search')).not.toBeInTheDocument();
            expect(
                within(table).queryByRole('heading'),
            ).not.toBeInTheDocument();
            expect(within(table).getAllByRole('row').length).toBeGreaterThan(1);
        },
    );

    it('tells a phone the other columns are a swipe away, and hides that on desktop', () => {
        render(<AdminLedger {...ledgerProps(ledgerFixture)} />);

        expect(
            screen.getByText('Swipe sideways to see every column.'),
        ).toHaveClass('lg:hidden');
    });
});
