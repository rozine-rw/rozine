import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import AdminPersonalData from '@/pages/admin/personal-data';
import type {
    AdminPersonalDataProps,
    PersonalDataDetail,
    PersonalDataRow,
} from '@/types/admin';
import shellFixture from '../../../resources/fixtures/ui/admin-exceptions-empty.json';
import { inertia, resetInertia } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

const row = (overrides: Partial<PersonalDataRow> = {}): PersonalDataRow => ({
    id: '01JREQUEST000000000000000A',
    reference: 'PDR-0000000A',
    kind: 'export',
    status: 'received',
    person: 'Amina Uwase',
    received_at: '2026-12-01T09:00:00Z',
    due_at: '2026-12-31T09:00:00Z',
    overdue: false,
    link: { url: '/admin/personal-data?request=a', method: 'get' },
    ...overrides,
});

const detail = (
    overrides: Partial<PersonalDataDetail> = {},
): PersonalDataDetail => ({
    id: '01JREQUEST000000000000000A',
    reference: 'PDR-0000000A',
    kind: 'export',
    channel: 'in_app',
    status: 'received',
    person: {
        user_id: 7,
        name: 'Amina Uwase',
        email: 'amina@example.test',
        closed: false,
    },
    note: null,
    logged_by: null,
    received_at: '2026-12-01T09:00:00Z',
    due_at: '2026-12-31T09:00:00Z',
    overdue: false,
    answered_at: null,
    answered_by: null,
    reason: null,
    kept_until: null,
    erased: [],
    kept: [],
    blockers: [],
    close: { url: '/admin/personal-data', method: 'get' },
    copy: { url: '/admin/personal-data/a/copy', method: 'get' },
    complete: { url: '/admin/personal-data/a/complete', method: 'post' },
    refuse: { url: '/admin/personal-data/a/refuse', method: 'post' },
    ...overrides,
});

const props = (
    overrides: Partial<AdminPersonalDataProps> = {},
): AdminPersonalDataProps => {
    const { viewer, nav, badges, server_time } = structuredClone(
        shellFixture.props,
    );

    return {
        viewer,
        nav: {
            ...nav,
            personal_data: { url: '/admin/personal-data', method: 'get' },
        },
        badges,
        server_time,
        contract_version: 'staff-personal-data-v1',
        staff_access_version: 'staff-access-v1',
        allowed_actions: [],
        search: '',
        stats: [
            { key: 'open', value: 2 },
            { key: 'overdue', value: 1 },
            { key: 'answered', value: 3 },
        ],
        requests: [
            row(),
            row({
                id: '01JREQUEST000000000000000B',
                reference: 'PDR-0000000B',
                kind: 'erasure',
                overdue: true,
                due_at: '2026-11-01T09:00:00Z',
            }),
            row({
                id: '01JREQUEST000000000000000C',
                reference: 'PDR-0000000C',
                status: 'ready',
            }),
        ],
        request: null,
        inventory: [
            {
                key: 'account',
                where: ['users'],
                on_erase: 'erase',
                retention: 'until_erased',
            },
            {
                key: 'money',
                where: ['wallet_ledger_entries', 'deposits'],
                on_erase: 'keep',
                retention: 'after_closure',
            },
        ],
        retention_years: 10,
        answer_days: 30,
        log: { url: '/admin/personal-data', method: 'post' },
        ...overrides,
    } as AdminPersonalDataProps;
};

describe('Admin personal data', () => {
    beforeEach(() => resetInertia());

    it('lists requests with their clock and the data inventory', () => {
        render(<AdminPersonalData {...props()} />);

        const table = screen.getByRole('table', {
            name: 'Personal-data requests',
        });
        const [, waiting, late, released] = within(table).getAllByRole('row');
        expect(waiting).toHaveTextContent('PDR-0000000A');
        expect(waiting).toHaveTextContent('Amina Uwase');
        expect(waiting).toHaveTextContent('Copy of data');
        expect(waiting).toHaveTextContent('Waiting');
        expect(waiting).toHaveTextContent('Answer by');
        expect(late).toHaveTextContent('Deletion');
        expect(late).toHaveTextContent('Past due since');
        expect(released).toHaveTextContent('Copy released');
        expect(released).toHaveTextContent('Answered');
        expect(
            within(released).getByRole('link', {
                name: 'Open request PDR-0000000C',
            }),
        ).toHaveAttribute('href', '/admin/personal-data?request=a');

        const inventory = screen.getByRole('table', {
            name: 'Data inventory',
        });
        const [, account, money] = within(inventory).getAllByRole('row');
        expect(account).toHaveTextContent('Account profile');
        expect(account).toHaveTextContent('users');
        expect(account).toHaveTextContent('Erased');
        expect(money).toHaveTextContent('wallet_ledger_entries, deposits');
        expect(money).toHaveTextContent('Kept 10 years after closure');
    });

    it('shows the empty state, and a search that found nothing', () => {
        const { unmount } = render(
            <AdminPersonalData {...props({ requests: [] })} />,
        );
        expect(screen.getByText('No requests')).toBeInTheDocument();
        unmount();

        render(
            <AdminPersonalData {...props({ requests: [], search: 'zz' })} />,
        );
        expect(screen.queryByText('No requests')).not.toBeInTheDocument();
        expect(screen.getByText(/zz/)).toBeInTheDocument();
    });

    it('logs a request made outside the app', () => {
        inertia.succeed = true;
        inertia.errors = { email: 'No account uses that e-mail.' };
        render(<AdminPersonalData {...props()} />);

        const form = screen.getByRole('form', {
            name: 'Log a request made outside the app',
        });
        expect(
            within(form).getByText('No account uses that e-mail.'),
        ).toBeInTheDocument();
        fireEvent.change(within(form).getByLabelText(/E-mail they sign in/), {
            target: { value: 'amina@example.test' },
        });
        fireEvent.change(within(form).getByLabelText('They ask for'), {
            target: { value: 'erasure' },
        });
        fireEvent.change(within(form).getByLabelText(/Note/), {
            target: { value: 'Letter of 2 Dec' },
        });
        fireEvent.submit(form);

        expect(inertia.posts).toHaveLength(1);
        expect(inertia.posts[0].url).toBe('/admin/personal-data');
        expect(inertia.posts[0].data).toMatchObject({
            email: 'amina@example.test',
            kind: 'erasure',
            note: 'Letter of 2 Dec',
        });
        expect(inertia.posts[0].data.request_id).toEqual(expect.any(String));
        expect(within(form).getByLabelText(/Note/)).toHaveValue('');
    });

    it('releases a copy after a second look', () => {
        render(
            <AdminPersonalData
                {...props({
                    request: detail({
                        channel: 'staff',
                        logged_by: 'Grace Officer',
                        note: 'Asked by phone',
                    }),
                })}
            />,
        );

        const drawer = screen.getByRole('dialog', {
            name: 'Personal-data request PDR-0000000A',
        });
        expect(drawer).toHaveTextContent('Logged by Grace Officer');
        expect(drawer).toHaveTextContent('Asked by phone');
        expect(drawer).toHaveTextContent('Answer by');
        expect(
            within(drawer).getByRole('link', {
                name: 'Download the copy (JSON)',
            }),
        ).toHaveAttribute('href', '/admin/personal-data/a/copy');

        fireEvent.click(
            within(drawer).getByRole('button', { name: 'Release the copy' }),
        );
        const confirm = within(drawer).getByRole('form', {
            name: 'Release this copy to the person?',
        });
        fireEvent.click(
            within(confirm).getByRole('button', { name: 'Cancel' }),
        );
        expect(
            within(drawer).queryByRole('form', {
                name: 'Release this copy to the person?',
            }),
        ).not.toBeInTheDocument();

        fireEvent.click(
            within(drawer).getByRole('button', { name: 'Release the copy' }),
        );
        fireEvent.submit(
            within(drawer).getByRole('form', {
                name: 'Release this copy to the person?',
            }),
        );
        expect(inertia.posts).toEqual([
            {
                url: '/admin/personal-data/a/complete',
                data: { request_id: expect.any(String) },
            },
        ]);
    });

    it('deletes data, shows blockers and refuses with a reason', () => {
        inertia.errors = { reason: 'Settle the wallet first.' };
        render(
            <AdminPersonalData
                {...props({
                    request: detail({
                        kind: 'erasure',
                        overdue: true,
                        person: {
                            user_id: 7,
                            name: 'Amina Uwase',
                            email: 'amina@example.test',
                            closed: true,
                        },
                        blockers: [
                            {
                                code: 'INVESTOR_WALLET_BALANCE',
                                role: 'investor',
                            },
                        ],
                    }),
                })}
            />,
        );

        const drawer = screen.getByRole('dialog', {
            name: 'Personal-data request PDR-0000000A',
        });
        expect(drawer).toHaveTextContent('Account closed');
        expect(drawer).toHaveTextContent('Asked in the app');
        expect(drawer).toHaveTextContent('Past due since');
        expect(
            within(drawer).getByRole('region', {
                name: 'Deletion waits until these are settled (as the person is told):',
            }),
        ).toHaveTextContent('Investor:');

        fireEvent.click(
            within(drawer).getByRole('button', { name: 'Delete their data' }),
        );
        const erase = within(drawer).getByRole('form', {
            name: 'Delete this person’s data?',
        });
        expect(erase).toHaveTextContent('Settle the wallet first.');
        fireEvent.submit(erase);
        expect(inertia.posts[0].url).toBe('/admin/personal-data/a/complete');

        fireEvent.click(
            within(drawer).getByRole('button', {
                name: 'Refuse with a reason',
            }),
        );
        const refuse = within(drawer).getByRole('form', {
            name: 'Refuse this request',
        });
        fireEvent.change(within(refuse).getByRole('textbox'), {
            target: { value: 'Not the account holder' },
        });
        fireEvent.submit(refuse);
        expect(inertia.posts[1]).toEqual({
            url: '/admin/personal-data/a/refuse',
            data: {
                reason: 'Not the account holder',
                request_id: expect.any(String),
            },
        });
        fireEvent.click(within(refuse).getByRole('button', { name: 'Cancel' }));
        expect(
            within(drawer).getByRole('button', {
                name: 'Refuse with a reason',
            }),
        ).toBeInTheDocument();
    });

    it('hides actions the server withholds', () => {
        render(
            <AdminPersonalData
                {...props({
                    request: detail({
                        channel: 'staff',
                        complete: null,
                        refuse: null,
                    }),
                })}
            />,
        );

        const drawer = screen.getByRole('dialog');
        expect(drawer).toHaveTextContent('Logged by —');
        expect(
            within(drawer).queryByRole('button', { name: 'Release the copy' }),
        ).not.toBeInTheDocument();
        expect(
            within(drawer).queryByRole('button', {
                name: 'Refuse with a reason',
            }),
        ).not.toBeInTheDocument();
    });

    it('shows how a request was answered', () => {
        const { unmount } = render(
            <AdminPersonalData
                {...props({
                    request: detail({
                        kind: 'erasure',
                        status: 'erased',
                        answered_at: '2026-12-05T10:00:00Z',
                        answered_by: 'Grace Officer',
                        kept_until: '2036-12-05',
                        erased: ['account', 'security'],
                        kept: ['money'],
                        complete: null,
                        refuse: null,
                    }),
                })}
            />,
        );

        let answer = screen.getByRole('region', { name: 'Answer' });
        expect(answer).toHaveTextContent('Answered by Grace Officer');
        expect(answer).toHaveTextContent(
            'Erased: Account profile, Sign-in and devices.',
        );
        expect(answer).toHaveTextContent('Wallet and payments.');
        unmount();

        render(
            <AdminPersonalData
                {...props({
                    request: detail({
                        status: 'refused',
                        answered_at: null,
                        answered_by: null,
                        reason: 'Not the account holder',
                        complete: null,
                        refuse: null,
                    }),
                })}
            />,
        );
        answer = screen.getByRole('region', { name: 'Answer' });
        expect(answer).toHaveTextContent('Answered by —');
        expect(answer).toHaveTextContent('Not the account holder');
        expect(answer).not.toHaveTextContent('Erased:');
    });
});
