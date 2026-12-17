import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import AdminNotes from '@/pages/admin/notes';
import type { AdminNotesProps, NoteRegisterRow } from '@/types/admin';
import shellFixture from '../../../resources/fixtures/ui/admin-exceptions-empty.json';
import { inertia, resetInertia } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

const note = (overrides: Partial<NoteRegisterRow>): NoteRegisterRow => ({
    id: '01K0000000000000000000AAAA',
    reference: 'NTE-00AAAA',
    business: 'Ubuki Crafts',
    sector: 'Agriculture',
    state: 'live',
    rate_pct: '15',
    term_months: 12,
    funded_pct: '75.0',
    raised: { currency: 'RWF', amount: '3000000' },
    target: { currency: 'RWF', amount: '4000000' },
    investors: 3,
    listed_at: '2026-10-01T10:00:00+02:00',
    ...overrides,
});

const tab = (
    key: AdminNotesProps['tabs'][number]['key'],
    count: number,
    active = false,
): AdminNotesProps['tabs'][number] => ({
    key,
    count,
    active,
    link: {
        url: key === 'all' ? '/admin/notes' : `/admin/notes?tab=${key}`,
        method: 'get',
    },
});

const props = (overrides: Partial<AdminNotesProps> = {}): AdminNotesProps => {
    const { viewer, nav, badges, server_time } = structuredClone(
        shellFixture.props,
    );

    return {
        viewer,
        nav: { ...nav, notes: { url: '/admin/notes', method: 'get' } },
        badges,
        server_time,
        search: '',
        contract_version: 'staff-notes-v1',
        staff_access_version: 'staff-access-v1',
        allowed_actions: [],
        stats: [
            { key: 'total', value: { kind: 'count', value: 2 } },
            { key: 'live', value: { kind: 'count', value: 1 } },
            { key: 'repaying', value: { kind: 'count', value: 1 } },
            {
                key: 'raised',
                value: {
                    kind: 'money',
                    value: { currency: 'RWF', amount: '6000000' },
                },
            },
        ],
        tabs: [
            tab('all', 2, true),
            tab('live', 1),
            tab('repaying', 1),
            tab('matured', 0),
            tab('failed', 0),
        ],
        notes: [
            note({}),
            note({
                id: '01K0000000000000000000BBBB',
                reference: 'NTE-00BBBB',
                business: 'GreenLeaf Agro',
                state: 'repaying',
                funded_pct: '100.0',
            }),
        ],
        pagination: { next: null },
        sort: 'newest',
        ...overrides,
    } as AdminNotesProps;
};

describe('Admin Commercial papers', () => {
    beforeEach(() => resetInertia());

    it('shows the four figures, a count on every tab and each note by its state', () => {
        render(<AdminNotes {...props()} />);

        expect(screen.getByText('Total Commercial Papers')).toBeInTheDocument();
        expect(screen.getByText('Capital Issued')).toBeInTheDocument();
        const tabs = screen.getByRole('navigation', {
            name: 'Commercial papers by state',
        });
        expect(
            within(tabs).getByRole('link', { name: 'All 2' }),
        ).toHaveAttribute('aria-current', 'page');
        expect(
            within(tabs).getByRole('link', { name: 'Repaying 1' }),
        ).toHaveAttribute('href', '/admin/notes?tab=repaying');
        expect(
            within(tabs).getByRole('link', { name: 'Matured 0' }),
        ).toBeInTheDocument();

        const rows = screen.getAllByRole('row').slice(1);
        expect(rows).toHaveLength(2);
        expect(rows[0]).toHaveTextContent('Ubuki Crafts');
        expect(rows[0]).toHaveTextContent('NTE-00AAAA · Agriculture');
        expect(rows[0]).toHaveTextContent('Live');
        expect(rows[0]).toHaveTextContent('15% yield');
        expect(rows[1]).toHaveTextContent('Repaying');
        rows.forEach((row) =>
            expect(within(row).queryByRole('button')).not.toBeInTheDocument(),
        );
    });

    it('wraps a long reference and sector line instead of cutting it off (QA #705)', () => {
        render(<AdminNotes {...props()} />);

        const line = screen.getAllByText('NTE-00AAAA · Agriculture')[0];
        expect(line).not.toHaveClass('truncate');
        expect(line).toHaveClass('[overflow-wrap:anywhere]');
    });

    it("sorts by the design's orders and drops the sort for newest first", () => {
        render(<AdminNotes {...props({ sort: 'funded' })} />);

        const sort = screen.getByRole('combobox', {
            name: 'Sort commercial papers',
        });
        expect(sort).toHaveValue('funded');
        expect(
            within(sort)
                .getAllByRole('option')
                .map((option) => option.textContent),
        ).toEqual([
            'Sort: Newest',
            'Sort: Capital raised',
            'Sort: Yield',
            'Sort: % funded',
            'Sort: Investors',
            'Sort: Term',
        ]);

        fireEvent.change(sort, { target: { value: 'yield' } });
        fireEvent.change(sort, { target: { value: 'newest' } });
        expect(inertia.reload).toEqual([
            { data: { sort: 'yield' } },
            { data: { sort: undefined } },
        ]);
    });

    it('wraps the raised-of-target figure on a phone instead of cutting it off (QA #663 item 7)', () => {
        render(<AdminNotes {...props()} />);

        const figure = screen.getAllByText(
            /RWF 3,000,000 of RWF 4,000,000/u,
        )[0];
        expect(figure).not.toHaveClass('truncate');
    });

    it('says when there are no notes yet, and offers the rest of a long list', () => {
        const { rerender } = render(<AdminNotes {...props({ notes: [] })} />);

        expect(
            screen.getByText('No commercial papers to show yet.'),
        ).toBeInTheDocument();
        expect(screen.queryByRole('status')).not.toBeInTheDocument();

        rerender(<AdminNotes {...props({ notes: [], search: 'ubuki' })} />);
        expect(screen.getByRole('status')).toHaveTextContent('No matches');

        rerender(
            <AdminNotes
                {...props({
                    pagination: {
                        next: { url: '/admin/notes?limit=500', method: 'get' },
                    },
                })}
            />,
        );
        expect(
            screen.getByRole('link', { name: 'More commercial papers' }),
        ).toHaveAttribute('href', '/admin/notes?limit=500');
    });

    it('explains an empty search result without claiming the register has no notes', () => {
        render(
            <AdminNotes {...props({ notes: [], search: 'Missing issuer' })} />,
        );

        const status = screen.getByRole('status');
        expect(status).toHaveTextContent('No matches');
        expect(status).toHaveTextContent(
            'Nothing in Commercial papers matches “Missing issuer”. Try a shorter or different term.',
        );
        expect(
            screen.getByRole('searchbox', { name: 'Search this section' }),
        ).toHaveValue('Missing issuer');
        expect(
            screen.queryByText('No commercial papers to show yet.'),
        ).not.toBeInTheDocument();
        expect(
            screen.getByRole('table', { name: 'Commercial papers' }),
        ).toBeInTheDocument();
    });

    it('opens a note from its name and lists who holds its units now, bought lots marked (QA #646)', () => {
        render(
            <AdminNotes
                {...props({
                    notes: [
                        note({
                            link: {
                                url: '/admin/notes?note=01k0000000000000000000aaaa',
                                method: 'get',
                            },
                        }),
                    ],
                    drawer: {
                        id: '01k0000000000000000000aaaa',
                        reference: 'NTE-00AAAA',
                        business: 'Ubuki Crafts',
                        state: 'repaying',
                        investors: 2,
                        holders: [
                            {
                                name: 'Eric Habimana',
                                units: '598',
                                bought: false,
                            },
                            { name: 'Grace Uwase', units: '2', bought: true },
                        ],
                        close: { url: '/admin/notes', method: 'get' },
                    },
                })}
            />,
        );

        expect(
            screen.getByRole('link', { name: 'Open Ubuki Crafts' }),
        ).toHaveAttribute(
            'href',
            '/admin/notes?note=01k0000000000000000000aaaa',
        );
        const holders = within(
            screen.getByRole('dialog', {
                name: 'Ubuki Crafts commercial paper holders',
            }),
        ).getAllByRole('listitem');
        expect(holders[0]).toHaveTextContent('Eric Habimana');
        expect(holders[0]).toHaveTextContent('Issued Holding');
        expect(holders[0]).toHaveTextContent('598 × minimum amount');
        expect(holders[1]).toHaveTextContent('Grace Uwase');
        expect(holders[1]).toHaveTextContent('Bought on the market');
        expect(holders[1]).toHaveTextContent('2 × minimum amount');
        expect(
            screen.getByRole('link', {
                name: 'Download holder register (CSV)',
            }),
        ).toHaveAttribute(
            'href',
            '/admin/notes?register=01k0000000000000000000aaaa',
        );
    });

    it('says when a note has no units issued yet', () => {
        render(
            <AdminNotes
                {...props({
                    drawer: {
                        id: '01k0000000000000000000aaaa',
                        reference: 'NTE-00AAAA',
                        business: 'Ubuki Crafts',
                        state: 'live',
                        investors: 0,
                        holders: [],
                        close: { url: '/admin/notes', method: 'get' },
                    },
                })}
            />,
        );

        expect(screen.getByText('Nothing issued yet.')).toBeInTheDocument();
    });
});
