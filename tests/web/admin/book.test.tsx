import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import AdminBook from '@/pages/admin/book';
import AdminRepayments from '@/pages/admin/repayments';
import type { AdminBookProps, AdminRepaymentsProps } from '@/types/admin';
import emptyFixture from '../../../resources/fixtures/ui/admin-book-empty.json';
import bookFixture from '../../../resources/fixtures/ui/admin-book.json';
import repaymentsFixture from '../../../resources/fixtures/ui/admin-repayments.json';
import { resetInertia } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

const props = (fixture: { props: unknown }) =>
    structuredClone(fixture.props) as AdminBookProps;

const rowOf = (text: string) => {
    const [row] = screen
        .getAllByRole('row')
        .filter((candidate) => within(candidate).queryByText(text));

    return row;
};

const nav = () =>
    screen.getByRole('navigation', { name: 'Console navigation' });

beforeEach(resetInertia);

describe('Book', () => {
    it('lists every live note with its principal, next due, DPD and health, read-only', () => {
        render(<AdminBook {...props(bookFixture)} />);

        expect(screen.getByTestId('head')).toHaveTextContent('Book');
        expect(
            within(nav()).getByRole('link', { name: 'Commercial papers' }),
        ).toHaveAttribute('aria-current', 'page');
        expect(
            within(nav()).getByRole('link', { name: 'Risk Center' }),
        ).toHaveAttribute('href', '/preview/admin-section');

        expect(
            screen.getByRole('heading', { name: 'Live commercial papers' }),
        ).toBeInTheDocument();
        expect(screen.getByText('RWF 46.2M')).toBeInTheDocument();

        const filter = screen.getByRole('navigation', {
            name: 'Filter by servicing state',
        });

        expect(
            within(filter).getByRole('link', { name: /^All\s*6$/ }),
        ).toHaveAttribute('aria-current', 'page');
        expect(
            within(filter).getByRole('link', { name: /^Overdue\s*3$/ }),
        ).toBeInTheDocument();

        expect(rowOf('note_0301')).toHaveTextContent(
            'Umucyo Foods · Cold-Chain Hub',
        );
        expect(rowOf('note_0301')).toHaveTextContent('RWF 9M');
        expect(rowOf('note_0301')).toHaveTextContent('23 Feb 2027');
        expect(rowOf('note_0301')).toHaveTextContent('RWF 3.4M');
        expect(rowOf('note_0301')).toHaveTextContent('—');
        expect(rowOf('note_0301')).toHaveTextContent('Current');
        expect(rowOf('note_0302')).toHaveTextContent('Due today');
        expect(rowOf('note_0287')).toHaveTextContent('38');
        expect(rowOf('note_0287')).toHaveTextContent('Overdue');
        expect(
            screen.getByRole('link', { name: 'Open note_0303' }),
        ).toHaveAttribute(
            'href',
            '/preview/admin-repayments-exception-mismatch',
        );

        expect(
            screen.queryAllByRole('button', {
                name: /assign|escalate|halt|remedy|freeze|approve/i,
            }),
        ).toEqual([]);
        expect(
            screen.queryByRole('link', { name: 'More commercial papers' }),
        ).not.toBeInTheDocument();
    });

    it('renders when the server sends no legacy links or queue sizes', () => {
        const fixture = props(bookFixture);

        fixture.nav = {
            ...fixture.nav,
            today: null,
            applications: null,
            disbursements: null,
            repayments: null,
            businesses: null,
            investors: null,
            auditors: null,
            staff: null,
            ledger: null,
            events: null,
            exceptions: null,
        };
        fixture.badges = { applications: null, disbursements: null };
        render(<AdminBook {...fixture} />);

        expect(
            within(nav()).getByRole('link', { name: 'Commercial papers' }),
        ).toHaveAttribute('aria-current', 'page');
        expect(
            within(nav()).queryByRole('link', { name: /Applications/u }),
        ).not.toBeInTheDocument();
        expect(
            within(nav()).queryByRole('link', { name: 'Exceptions' }),
        ).not.toBeInTheDocument();
    });

    it('says when nothing is scheduled, and offers a further page', () => {
        const page = props(bookFixture);

        page.notes[0].next_due = null;
        page.pagination = {
            next: { url: '/preview/admin-book', method: 'get' },
        };
        render(<AdminBook {...page} />);

        expect(rowOf('note_0301')).toHaveTextContent('Nothing scheduled');
        expect(
            screen.getByRole('link', { name: 'More commercial papers' }),
        ).toHaveAttribute('href', '/preview/admin-book');
    });

    it('shows none live when the book is empty', () => {
        render(<AdminBook {...props(emptyFixture)} />);

        expect(
            screen.getByText('No live commercial papers'),
        ).toBeInTheDocument();
        expect(screen.getByText('RWF 0')).toBeInTheDocument();
        expect(
            screen.queryByText('No commercial papers match this filter'),
        ).not.toBeInTheDocument();
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    it('tells a filter or a search that matched nothing apart from an empty book', () => {
        const page = props(emptyFixture);

        page.chips = page.chips.map((chip) => ({
            ...chip,
            active: chip.key === 'overdue',
        }));
        page.search = 'Kivu';
        page.stats = [];
        const { rerender } = render(<AdminBook {...page} />);

        expect(
            screen.getByText('No commercial papers match this filter'),
        ).toBeInTheDocument();
        expect(screen.getByRole('status')).toHaveTextContent(/Kivu/);

        rerender(<AdminBook {...page} chips={[]} />);

        expect(
            screen.getByText('No live commercial papers'),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('navigation', {
                name: 'Filter by servicing state',
            }),
        ).not.toBeInTheDocument();
    });
});

describe('Phase 2 pages in the design sidebar', () => {
    it('never add their own entry, even when their link is sent', () => {
        const repayments = structuredClone(
            repaymentsFixture.props,
        ) as AdminRepaymentsProps;
        render(
            <AdminRepayments
                {...repayments}
                nav={{
                    ...repayments.nav,
                    book: { url: '/preview/admin-book', method: 'get' },
                    exceptions: {
                        url: '/preview/admin-exceptions',
                        method: 'get',
                    },
                }}
            />,
        );

        for (const gone of ['Book', 'Exceptions', 'Repayments']) {
            expect(
                within(nav()).queryByRole('link', { name: gone }),
            ).not.toBeInTheDocument();
        }

        expect(
            within(nav()).getByRole('link', { name: /^Payments/u }),
        ).toHaveAttribute('aria-current', 'page');
    });
});
