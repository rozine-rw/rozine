import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import AdminAuditOperations from '@/pages/admin/audits';
import type { AdminAuditOperationsProps } from '@/types/admin-audit';
import boardFixture from '../../../resources/fixtures/ui/admin-audits.json';
import { resetInertia } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

const props = () =>
    structuredClone(boardFixture.props) as AdminAuditOperationsProps;

const rowOf = (business: string) => {
    const [row] = screen
        .getAllByRole('row')
        .filter((candidate) => within(candidate).queryByText(business));

    return row;
};

beforeEach(resetInertia);

describe('Audit operations', () => {
    it('lights its own sidebar entry and lists every audit at its stage, each opening its business', () => {
        render(<AdminAuditOperations {...props()} />);

        expect(
            within(
                screen.getByRole('navigation', { name: 'Console navigation' }),
            ).getByRole('link', { name: 'Audit operations' }),
        ).toHaveAttribute('aria-current', 'page');
        expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
        expect(
            within(
                screen.getByRole('navigation', { name: 'Audit stage' }),
            ).getByRole('link', { name: /All/ }),
        ).toHaveAttribute('aria-current', 'page');
        expect(
            screen.getByRole('link', { name: 'Report tracker' }),
        ).toHaveAttribute('href', '/admin/reports');

        const stuck = rowOf('Emojis Technologies Ltd');
        expect(stuck).toHaveTextContent('No partner can take it');
        expect(stuck).toHaveTextContent('Work due in 22h 0m');
        expect(
            within(stuck).getByRole('link', {
                name: 'Open Emojis Technologies Ltd',
            }),
        ).toHaveAttribute(
            'href',
            '/admin/businesses/01kbiz00000000000000000001',
        );
        expect(
            within(stuck).queryByRole('button', { name: /Remind/ }),
        ).not.toBeInTheDocument();

        const late = rowOf('Rubavu Fish Market Co.');
        expect(late).toHaveTextContent('Overdue');
        expect(late).toHaveTextContent('Late');
        expect(late).toHaveTextContent('Work 2h 30m overdue');
        expect(
            within(late).getByRole('button', { name: 'Remind' }),
        ).toHaveAttribute(
            'data-href',
            '/admin/reports/01kaud00000000000000000002/remind',
        );

        const monthly = rowOf('Kigali Fresh Foods Ltd');
        expect(monthly).toHaveTextContent('Returned');
        expect(monthly).toHaveTextContent('December 2026');
        expect(monthly).toHaveTextContent('Work 15d 10h overdue');

        const offered = rowOf('Huye Coffee Growers');
        expect(offered).toHaveTextContent('Offered');
        expect(offered).toHaveTextContent('Jean Bosco Habimana');
        expect(offered).toHaveTextContent('Must accept by');
        expect(offered).toHaveTextContent('Work due in 18h 0m');
    });

    it('reads the clock for a co-sign window, a finished audit and a short Flash wait', () => {
        const board = props();
        const [first] = board.rows;
        board.rows = [
            {
                ...first,
                id: 'a',
                business: 'Co-sign Ltd',
                stage: 'awaiting_cosign',
                cosign_by: '2027-01-24T08:00:00Z',
                owes: 'business',
                links: {
                    workspace: null,
                    remind: { url: '/admin/reports/a/remind', method: 'post' },
                },
            },
            {
                ...first,
                id: 'r',
                business: 'Reminded Ltd',
                stage: 'in_progress',
                owes: 'auditor',
                reminded_at: '2027-01-23T07:15:00Z',
                links: { workspace: null, remind: null },
            },
            {
                ...first,
                id: 'b',
                business: 'Published Ltd',
                stage: 'published',
            },
            {
                ...first,
                id: 'c',
                business: 'Undated Ltd',
                stage: 'waiting',
                due_at: null,
            },
            {
                ...first,
                id: 'd',
                business: 'Soon Ltd',
                stage: 'in_progress',
                kind: 'monthly',
                period: '2026-12-01',
                due_at: '2027-01-23T08:30:00Z',
            },
            {
                ...first,
                id: 'e',
                business: 'Busy Ltd',
                stage: 'offered',
                due_at: '2027-01-23T09:00:00Z',
            },
            {
                ...first,
                id: 'f',
                business: 'Figures Ltd',
                stage: 'offered',
                kind: 'monthly',
                purpose: 'statement_review',
                period: null,
                due_at: '2027-01-23T09:00:00Z',
            },
            {
                ...first,
                id: 'g',
                business: 'Verified Ltd',
                stage: 'published',
                kind: 'monthly',
                purpose: 'statement_review',
                period: null,
            },
        ];

        render(<AdminAuditOperations {...board} />);

        expect(rowOf('Co-sign Ltd')).toHaveTextContent('Dispute window ends');
        expect(
            within(rowOf('Co-sign Ltd')).queryByRole('link', { name: /Open/ }),
        ).not.toBeInTheDocument();
        expect(
            within(rowOf('Co-sign Ltd')).getByRole('button', {
                name: 'Remind',
            }),
        ).toHaveAttribute('data-href', '/admin/reports/a/remind');
        expect(
            within(rowOf('Reminded Ltd')).getByRole('status'),
        ).toHaveTextContent(/^Reminded /);
        expect(
            within(rowOf('Reminded Ltd')).queryByRole('button', {
                name: 'Remind',
            }),
        ).not.toBeInTheDocument();
        expect(rowOf('Published Ltd')).toHaveTextContent('Published—');
        expect(rowOf('Undated Ltd')).toHaveTextContent('Waiting to be offered');
        expect(rowOf('Soon Ltd')).toHaveTextContent('Work due in 30m');
        expect(rowOf('Busy Ltd')).toHaveTextContent('Work due in 1h 0m');
        // A statement review names itself, not the routine month it was opened under (#968).
        expect(rowOf('Figures Ltd')).toHaveTextContent('Statement review');
        expect(rowOf('Figures Ltd')).not.toHaveTextContent(/Flash|2026/u);
        // A verified statement review reads as done, not as a published report (QA #1183).
        expect(rowOf('Verified Ltd')).toHaveTextContent('Statements verified');
        expect(rowOf('Verified Ltd')).not.toHaveTextContent('Published');
    });

    it('says so when no audit is at the chosen stage', () => {
        const board = props();
        board.rows = [];

        render(<AdminAuditOperations {...board} />);

        expect(screen.getByText('Nothing here')).toBeInTheDocument();
    });
});
