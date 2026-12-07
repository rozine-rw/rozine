import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import AdminComplaints from '@/pages/admin/complaints';
import type { AdminComplaintsProps, ComplaintRow } from '@/types/admin';
import coverageFixture from '../../../resources/fixtures/ui/admin-coverage.json';
import { inertia, resetInertia } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

const ROWS: ComplaintRow[] = [
    {
        id: '01k7a0c0000000000000000001',
        reference: 'CMP-00000001',
        customer: 'Aline Uwase',
        role: 'investor',
        status: 'awaiting',
        late: 'acknowledge',
        opened_at: '2026-10-14T06:00:00+00:00',
        acknowledge_by: '2026-10-14T10:00:00+00:00',
        resolve_by: '2026-10-16T06:00:00+00:00',
        acknowledged_at: null,
        messages: 1,
        escalated_to: null,
        link: {
            url: '/admin/complaints?complaint=01k7a0c0000000000000000001',
            method: 'get',
        },
    },
    {
        id: '01k7a0c0000000000000000002',
        reference: 'CMP-00000002',
        customer: 'Jean Habimana',
        role: 'investor',
        status: 'answered',
        late: null,
        opened_at: '2026-10-14T07:00:00+00:00',
        acknowledge_by: '2026-10-14T11:00:00+00:00',
        resolve_by: '2026-10-16T07:00:00+00:00',
        acknowledged_at: '2026-10-14T08:00:00+00:00',
        messages: 2,
        escalated_to: 'compliance_officer',
        link: {
            url: '/admin/complaints?complaint=01k7a0c0000000000000000002',
            method: 'get',
        },
    },
    {
        id: '01k7a0c0000000000000000003',
        reference: 'CMP-00000003',
        customer: 'Musanze Grain Co (Eric Nshuti)',
        role: 'business',
        status: 'awaiting',
        late: null,
        opened_at: '2026-10-14T08:00:00+00:00',
        acknowledge_by: '2026-10-14T12:00:00+00:00',
        resolve_by: '2026-10-16T08:00:00+00:00',
        acknowledged_at: null,
        messages: 1,
        escalated_to: null,
        link: {
            url: '/admin/complaints?complaint=01k7a0c0000000000000000003',
            method: 'get',
        },
    },
];

const page = (
    complaint: AdminComplaintsProps['complaint'] = null,
): AdminComplaintsProps => {
    const frame = structuredClone(coverageFixture.props) as unknown as Record<
        string,
        unknown
    >;

    delete frame.districts;

    return {
        ...(frame as unknown as AdminComplaintsProps),
        contract_version: 'staff-complaints-v1',
        nav: {
            ...(frame.nav as AdminComplaintsProps['nav']),
            complaints: { url: '/admin/complaints', method: 'get' },
        },
        search: '',
        stats: [
            { key: 'unresolved', value: { kind: 'count', value: 2 } },
            { key: 'awaiting', value: { kind: 'count', value: 1 } },
            { key: 'late', value: { kind: 'count', value: 1 } },
        ],
        complaints: ROWS,
        complaint,
    };
};

const OPEN: NonNullable<AdminComplaintsProps['complaint']> = {
    id: ROWS[0].id,
    reference: 'CMP-00000001',
    customer: 'Aline Uwase',
    role: 'investor',
    status: 'awaiting',
    late: 'acknowledge',
    opened_at: ROWS[0].opened_at,
    acknowledge_by: ROWS[0].acknowledge_by,
    resolve_by: ROWS[0].resolve_by,
    acknowledged_at: null,
    escalations: [],
    messages: [
        {
            id: 'm1',
            author: 'customer',
            body: 'I was charged twice.',
            resolves: false,
            at: ROWS[0].opened_at,
        },
        {
            id: 'm2',
            author: 'staff',
            body: 'We are checking it.',
            resolves: false,
            at: ROWS[0].acknowledge_by,
        },
    ],
    close: { url: '/admin/complaints', method: 'get' },
    answer: {
        url: '/admin/complaints/01k7a0c0000000000000000001/answers',
        method: 'post',
    },
    acknowledge: {
        url: '/admin/complaints/01k7a0c0000000000000000001/acknowledge',
        method: 'post',
    },
    escalate: {
        url: '/admin/complaints/01k7a0c0000000000000000001/escalations',
        method: 'post',
        levels: ['compliance_officer', 'board'],
    },
};

beforeEach(resetInertia);

describe('Complaints', () => {
    it('lists every complaint with its status and the clock it is past or due', () => {
        render(<AdminComplaints {...page()} />);

        expect(screen.getByTestId('head')).toHaveTextContent('Complaints');
        expect(
            within(
                screen.getByRole('navigation', { name: 'Console navigation' }),
            ).getByRole('link', { name: 'Compliance' }),
        ).toHaveAttribute('aria-current', 'page');
        expect(screen.getByText('Past a clock')).toBeInTheDocument();

        const late = screen
            .getAllByRole('row')
            .find((row) => within(row).queryByText('CMP-00000001'));

        expect(late).toHaveTextContent('Aline Uwase · Investor');
        expect(late).toHaveTextContent('Awaiting');
        expect(late).toHaveTextContent('Not acknowledged within 4 hours');
        expect(
            screen.getByRole('link', { name: 'Open complaint CMP-00000002' }),
        ).toHaveAttribute('href', ROWS[1].link.url);
        expect(screen.getByText(/Resolve by/u)).toBeInTheDocument();
        expect(screen.getByText(/Acknowledge by/u)).toBeInTheDocument();
        expect(
            screen.getByText('Musanze Grain Co (Eric Nshuti) · Business'),
        ).toBeInTheDocument();
    });

    it('answers the open complaint, as a resolution when ticked, with a fresh request', async () => {
        const user = userEvent.setup();

        inertia.succeed = true;
        render(<AdminComplaints {...page(OPEN)} />);

        const drawer = screen.getByRole('dialog', {
            name: 'Complaint CMP-00000001',
        });

        expect(
            within(drawer).getByText('I was charged twice.'),
        ).toBeInTheDocument();
        await user.type(
            within(drawer).getByLabelText('Your answer'),
            'Refunded to your wallet.',
        );
        await user.click(
            within(drawer).getByLabelText('This answer resolves the complaint'),
        );
        await user.click(
            within(drawer).getByRole('button', { name: 'Send answer' }),
        );

        expect(inertia.posts).toHaveLength(1);
        expect(inertia.posts[0].url).toBe(OPEN.answer?.url);
        expect(inertia.posts[0].data).toMatchObject({
            body: 'Refunded to your wallet.',
            resolves: true,
        });
        expect(inertia.posts[0].data.request_id).toMatch(/^[0-9a-f-]{36}$/u);
        expect(within(drawer).getByText(/^Rozine ·/u)).toBeInTheDocument();
        expect(within(drawer).getByLabelText('Your answer')).toHaveValue('');
    });

    it('shows a refused answer on the form', () => {
        inertia.errors = { body: 'This complaint is already resolved.' };
        render(<AdminComplaints {...page(OPEN)} />);

        expect(screen.getByRole('alert')).toHaveTextContent(
            'This complaint is already resolved.',
        );
    });

    it('says when there are no complaints, and when a search matches none', () => {
        const empty = { ...page(), complaints: [] };
        const { unmount } = render(<AdminComplaints {...empty} />);

        expect(screen.getByText('No complaints')).toBeInTheDocument();
        unmount();

        render(<AdminComplaints {...empty} search="nobody" />);
        expect(screen.queryByText('No complaints')).not.toBeInTheDocument();
        expect(screen.getAllByText(/nobody/u).length).toBeGreaterThan(0);
    });

    it('offers no answer once a complaint is resolved', () => {
        render(
            <AdminComplaints
                {...page({
                    ...OPEN,
                    status: 'resolved',
                    late: null,
                    answer: null,
                    acknowledge: null,
                    escalate: null,
                    messages: [
                        ...OPEN.messages,
                        {
                            id: 'm3',
                            author: 'staff',
                            body: 'Refunded.',
                            resolves: true,
                            at: ROWS[0].resolve_by,
                        },
                    ],
                })}
            />,
        );

        expect(screen.getByText(/^Resolution ·/u)).toBeInTheDocument();
        expect(screen.getByText('Closed')).toBeInTheDocument();
        expect(
            screen.getByText(
                'This complaint is resolved. Nothing more can be added.',
            ),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Send answer' }),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Acknowledge' }),
        ).not.toBeInTheDocument();
        expect(screen.queryByText('Escalate')).not.toBeInTheDocument();
    });

    it('acknowledges the open complaint as its own step, with a fresh request', async () => {
        render(<AdminComplaints {...page(OPEN)} />);

        expect(
            screen.getByText('Escalated to Compliance Officer'),
        ).toBeInTheDocument();
        await userEvent.click(
            screen.getByRole('button', { name: 'Acknowledge' }),
        );

        expect(inertia.posts).toHaveLength(1);
        expect(inertia.posts[0].url).toBe(OPEN.acknowledge?.url);
        expect(inertia.posts[0].data.request_id).toMatch(/^[0-9a-f-]{36}$/u);
    });

    it('escalates to the chosen level with the reason, and lists earlier escalations', async () => {
        inertia.succeed = true;
        render(
            <AdminComplaints
                {...page({
                    ...OPEN,
                    acknowledged_at: ROWS[0].acknowledge_by,
                    acknowledge: null,
                    escalations: [
                        {
                            level: 'compliance_officer',
                            reason: 'Refund disputed by the bank.',
                            actor: 'Grace Mukamana',
                            at: ROWS[0].acknowledge_by,
                        },
                    ],
                    escalate: { ...OPEN.escalate!, levels: ['board'] },
                })}
            />,
        );
        const drawer = screen.getByRole('dialog', {
            name: 'Complaint CMP-00000001',
        });

        expect(within(drawer).getByText(/^Acknowledged /u)).toBeInTheDocument();
        // Still awaiting an answer, but acknowledged: the chip says so (QA #897).
        expect(within(drawer).getByText('Acknowledged')).toBeInTheDocument();
        expect(
            within(drawer).getByText(
                /^Grace Mukamana escalated to Compliance Officer ·/u,
            ),
        ).toBeInTheDocument();
        expect(
            within(drawer).getByText('Refund disputed by the bank.'),
        ).toBeInTheDocument();
        expect(
            within(drawer).queryByRole('button', { name: 'Acknowledge' }),
        ).not.toBeInTheDocument();

        await userEvent.click(
            within(drawer).getByText('Escalate', { selector: 'summary' }),
        );
        expect(within(drawer).getByLabelText('Escalate to')).toHaveValue(
            'board',
        );
        await userEvent.type(
            within(drawer).getByLabelText('Why'),
            'Bank refuses; needs a board decision.',
        );
        await userEvent.click(
            within(drawer).getByRole('button', { name: 'Send escalation' }),
        );

        expect(inertia.posts[0].url).toBe(OPEN.escalate?.url);
        expect(inertia.posts[0].data).toMatchObject({
            level: 'board',
            reason: 'Bank refuses; needs a board decision.',
        });
        expect(inertia.posts[0].data.request_id).toMatch(/^[0-9a-f-]{36}$/u);
        expect(within(drawer).getByLabelText('Why')).toHaveValue('');
    });

    it('shows a refused acknowledgement or escalation on its own form', () => {
        inertia.errors = {
            acknowledge:
                'This complaint is already acknowledged. Refresh the page.',
            reason: 'It is already escalated that far. Refresh the page.',
        };
        render(<AdminComplaints {...page(OPEN)} />);

        const alerts = screen.getAllByRole('alert', { hidden: true });
        expect(alerts.map((alert) => alert.textContent)).toEqual(
            expect.arrayContaining([
                'This complaint is already acknowledged. Refresh the page.',
                'It is already escalated that far. Refresh the page.',
            ]),
        );
    });

    it('changes the escalation level and shows a refused level on the form', async () => {
        inertia.errors = { level: 'Choose a level above the current one.' };
        render(<AdminComplaints {...page(OPEN)} />);
        const drawer = screen.getByRole('dialog', {
            name: 'Complaint CMP-00000001',
        });

        await userEvent.click(
            within(drawer).getByText('Escalate', { selector: 'summary' }),
        );
        await userEvent.selectOptions(
            within(drawer).getByLabelText('Escalate to'),
            'board',
        );
        expect(within(drawer).getByLabelText('Escalate to')).toHaveValue(
            'board',
        );
        expect(
            within(drawer).getByText('Choose a level above the current one.'),
        ).toBeInTheDocument();
        inertia.errors = {};
    });
});
