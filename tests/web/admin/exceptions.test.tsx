import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import AdminExceptions from '@/pages/admin/exceptions';
import type { AdminExceptionsProps } from '@/types/admin';
import emptyFixture from '../../../resources/fixtures/ui/admin-exceptions-empty.json';
import exceptionsFixture from '../../../resources/fixtures/ui/admin-exceptions.json';
import { inertia, resetInertia } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

const props = (fixture: { props: unknown }) =>
    structuredClone(fixture.props) as AdminExceptionsProps;

const rowOf = (reference: string) => {
    const [row] = screen
        .getAllByRole('row')
        .filter((candidate) => within(candidate).queryByText(reference));

    return row;
};

const nav = () =>
    screen.getByRole('navigation', { name: 'Console navigation' });

beforeEach(resetInertia);

describe('Exceptions', () => {
    it('lists every open arrears, halt and variance with its age, owner, escalation and record, and offers no handling in the preview', () => {
        render(<AdminExceptions {...props(exceptionsFixture)} />);

        expect(screen.getByTestId('head')).toHaveTextContent('Risk Center');
        expect(
            within(nav()).getByRole('link', { name: 'Risk Center' }),
        ).toHaveAttribute('aria-current', 'page');
        expect(
            within(nav()).getByRole('link', { name: 'Commercial papers' }),
        ).not.toHaveAttribute('aria-current');
        expect(screen.getByText('6 open')).toBeInTheDocument();
        expect(screen.getByText('3 unassigned')).toBeInTheDocument();

        const filter = screen.getByRole('navigation', {
            name: 'Filter by kind',
        });

        expect(
            within(filter).getByRole('link', { name: /^All\s*6$/ }),
        ).toHaveAttribute('aria-current', 'page');
        expect(
            within(filter).getByRole('link', { name: /^Arrears\s*3$/ }),
        ).toBeInTheDocument();

        expect(rowOf('ARR-2026-0412')).toHaveTextContent('Arrears');
        expect(rowOf('ARR-2026-0412')).toHaveTextContent(
            'Ubuki Crafts · Loom Expansion',
        );
        expect(rowOf('ARR-2026-0412')).toHaveTextContent('38 DPD');
        expect(rowOf('ARR-2026-0412')).toHaveTextContent('RWF 2,340,000');
        expect(rowOf('ARR-2026-0412')).toHaveTextContent('Open 37 days');
        expect(rowOf('ARR-2026-0412')).toHaveTextContent('Owner: Grace Kalisa');

        /* The Book's overdue GreenLeaf note, its payment still being requeried. */
        const unconfirmed = rowOf('ARR-2027-0433');

        expect(unconfirmed).toHaveTextContent(
            'GreenLeaf Agro · Warehouse Robotics',
        );
        expect(unconfirmed).toHaveTextContent('2 DPD');
        expect(unconfirmed).toHaveTextContent('RWF 4,833,334');
        expect(unconfirmed).toHaveTextContent('Open 1 day');
        expect(unconfirmed).toHaveTextContent('Unassigned');

        const variance = rowOf('RPY-2026-0303');

        expect(variance).toHaveTextContent('Variance');
        expect(variance).toHaveTextContent('RWF 115,000');
        expect(variance).toHaveTextContent('Open 0 days');
        expect(variance).toHaveTextContent('Unassigned');
        expect(variance).not.toHaveTextContent('DPD');
        expect(
            screen.getByRole('link', { name: 'Open RPY-2026-0303' }),
        ).toHaveAttribute(
            'href',
            '/preview/admin-repayments-exception-mismatch',
        );

        /* The Reconciliation page's open statement break, as a variance. */
        const statement = rowOf('STM-2027-0122');

        expect(statement).toHaveTextContent('Variance');
        expect(statement).toHaveTextContent('Bank settlement account');
        expect(statement).not.toHaveTextContent('Bank settlement account ·');
        expect(
            exceptionsFixture.props.exceptions.find(
                (item) => item.reference === 'STM-2027-0122',
            )?.subject,
        ).toEqual({ kind: 'account', label: 'Bank settlement account' });
        expect(
            exceptionsFixture.props.exceptions.find(
                (item) => item.reference === 'ARR-2026-0412',
            )?.subject,
        ).toEqual({ kind: 'business', label: 'Ubuki Crafts' });
        expect(statement).toHaveTextContent('RWF 3,100');
        expect(
            screen.getByRole('link', { name: 'Open STM-2027-0122' }),
        ).toHaveAttribute('href', '/preview/admin-reconciliation');

        const halt = rowOf('FRZ-2026-0355');

        expect(halt).toHaveTextContent('Halt');
        expect(halt).toHaveTextContent('Rugali Freight');
        expect(halt).not.toHaveTextContent('Rugali Freight ·');
        expect(halt).toHaveTextContent('—');
        expect(halt).not.toHaveTextContent(/Due|Overdue/);
        expect(
            within(statement).getByText('Escalated by A. Diane'),
        ).toHaveAttribute(
            'title',
            'Bank has not confirmed the RWF 3,100 fee in two days.',
        );
        expect(statement).toHaveTextContent('Overdue since');

        expect(
            screen.queryAllByRole('button', {
                name: /assign|escalate|halt|handle|remedy|resolve/i,
            }),
        ).toEqual([]);
        expect(
            screen.queryByRole('link', { name: 'Older exceptions' }),
        ).not.toBeInTheDocument();
    });

    it('renders when the server sends no legacy links or queue sizes', () => {
        const fixture = props(exceptionsFixture);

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
            book: null,
        };
        fixture.badges = { applications: null, disbursements: null };
        render(<AdminExceptions {...fixture} />);

        expect(
            within(nav()).getByRole('link', { name: 'Risk Center' }),
        ).toHaveAttribute('aria-current', 'page');
        expect(
            within(nav()).queryByRole('link', { name: /Applications/u }),
        ).not.toBeInTheDocument();
        expect(
            within(nav()).queryByRole('link', { name: 'Book' }),
        ).not.toBeInTheDocument();
    });

    it('shows one day in the singular and offers a further page', () => {
        const page = props(exceptionsFixture);

        page.exceptions[0].age_days = 1;
        page.pagination = {
            next: { url: '/preview/admin-exceptions', method: 'get' },
        };
        render(<AdminExceptions {...page} />);

        expect(rowOf('ARR-2026-0412')).toHaveTextContent('Open 1 day');
        expect(
            screen.getByRole('link', { name: 'Older exceptions' }),
        ).toHaveAttribute('href', '/preview/admin-exceptions');
    });

    it('shows none open when nothing is open', () => {
        render(<AdminExceptions {...props(emptyFixture)} />);

        expect(screen.getByText('No open exceptions')).toBeInTheDocument();
        expect(screen.queryByText(/open$/)).not.toBeInTheDocument();
        expect(screen.queryByText(/unassigned/)).not.toBeInTheDocument();
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    it('tells a filter or a search that matched nothing apart from none open', () => {
        const page = props(emptyFixture);

        page.chips = page.chips.map((chip) => ({
            ...chip,
            active: chip.key === 'halt',
        }));
        page.search = 'Kivu';
        const { rerender } = render(<AdminExceptions {...page} />);

        expect(
            screen.getByText('No exceptions of this kind'),
        ).toBeInTheDocument();
        expect(screen.getByRole('status')).toHaveTextContent(/Kivu/);

        rerender(<AdminExceptions {...page} chips={[]} />);

        expect(screen.getByText('No open exceptions')).toBeInTheDocument();
        expect(
            screen.queryByRole('navigation', { name: 'Filter by kind' }),
        ).not.toBeInTheDocument();
    });

    it('filters by owner: everyone, mine or unassigned', () => {
        const page = props(emptyFixture);
        const link = (url: string) => ({ url, method: 'get' as const });
        page.chips = [];
        page.owners = [
            {
                key: 'all',
                count: 3,
                link: link('/admin/exceptions'),
                active: false,
            },
            {
                key: 'mine',
                count: 0,
                link: link('/admin/exceptions?owner=mine'),
                active: true,
            },
            {
                key: 'unassigned',
                count: 2,
                link: link('/admin/exceptions?owner=unassigned'),
                active: false,
            },
        ];

        render(<AdminExceptions {...page} />);

        const owners = screen.getByRole('navigation', {
            name: 'Filter by owner',
        });
        expect(
            within(owners)
                .getAllByRole('link')
                .map((chip) => chip.textContent),
        ).toEqual(['Everyone 3', 'Mine 0', 'Unassigned 2']);
        expect(
            within(owners).getByRole('link', { name: /Mine/ }),
        ).toHaveAttribute('aria-current', 'page');
        expect(
            screen.getByText('No exceptions of this kind'),
        ).toBeInTheDocument();
    });

    it('offers no Open link on an exception whose record the viewer may not open', () => {
        const page = props(exceptionsFixture);

        page.exceptions = [
            {
                ...page.exceptions[0],
                id: 'hld',
                kind: 'halt',
                reference: 'HLD-00ABCD',
                subject: { kind: 'investor', label: 'Aline Uwase' },
                note_title: null,
                description: 'Account on high-risk hold: withdrawals paused',
                amount: null,
                dpd: null,
                owner: null,
                link: null,
            },
        ];
        render(<AdminExceptions {...page} />);

        expect(rowOf('HLD-00ABCD')).toHaveTextContent(
            'Account on high-risk hold: withdrawals paused',
        );
        expect(
            within(rowOf('HLD-00ABCD')).queryByRole('link'),
        ).not.toBeInTheDocument();
    });
    it('shows a raise funded but never paid out with why, on its own filter (#810)', () => {
        const page = props(exceptionsFixture);

        page.chips = [
            ...page.chips.map((chip) => ({ ...chip, active: false })),
            {
                key: 'disbursement',
                count: 1,
                link: {
                    url: '/admin/exceptions?kind=disbursement',
                    method: 'get',
                },
                active: true,
            },
        ];
        page.exceptions = [
            {
                ...page.exceptions[0],
                id: 'rse',
                kind: 'disbursement',
                reference: 'RSE-00ABCD',
                subject: { kind: 'business', label: 'Sebeya Logistics' },
                note_title: 'Fleet expansion',
                description:
                    'Funded in full but not paid out: staging pays out only the Businesses its money simulation names',
                amount: { currency: 'RWF', amount: '25000000' },
                dpd: null,
                owner: null,
                deadline: '2026-10-23T08:37:00Z',
                link: { url: '/admin/disbursements', method: 'get' },
            },
        ];
        render(<AdminExceptions {...page} />);

        const row = rowOf('RSE-00ABCD');

        // It says when it was funded, not that it is overdue (QA #1033).
        expect(row).toHaveTextContent(/Funded 23 Oct 2026/);
        expect(row).not.toHaveTextContent('Overdue since');

        expect(row).toHaveTextContent('Raise not paid out');
        expect(row).toHaveTextContent('Sebeya Logistics');
        expect(row).toHaveTextContent(
            'staging pays out only the Businesses its money simulation names',
        );
        expect(
            screen.getByRole('link', { name: /Raise not paid out/ }),
        ).toHaveAttribute('href', '/admin/exceptions?kind=disbursement');
    });

    it('shows a possible sanctions match to Compliance, linked to the identity check it holds (#817)', () => {
        const page = props(exceptionsFixture);

        page.chips = [
            ...page.chips.map((chip) => ({ ...chip, active: false })),
            {
                key: 'screening',
                count: 1,
                link: {
                    url: '/admin/exceptions?kind=screening',
                    method: 'get',
                },
                active: true,
            },
        ];
        page.exceptions = [
            {
                ...page.exceptions[0],
                id: 'scr',
                kind: 'screening',
                reference: 'SCR-00ABCD',
                subject: { kind: 'investor', label: 'Sanctions Test Person' },
                note_title: null,
                description:
                    'Possible match on the UN sanctions list. Listed entry: Sanctions Test Person. Screened name: Sanctions Test Person. Basis: every word of the name matches the entry; the list gives no date of birth or nationality.',
                amount: null,
                dpd: null,
                owner: null,
                link: {
                    url: '/admin/investor-verifications?verification=01kyc',
                    method: 'get',
                },
            },
        ];
        render(<AdminExceptions {...page} />);

        const row = rowOf('SCR-00ABCD');

        expect(row).toHaveTextContent('Screening match');
        expect(row).toHaveTextContent('Sanctions Test Person');
        expect(row).toHaveTextContent(
            'Listed entry: Sanctions Test Person. Screened name: Sanctions Test Person.',
        );
        expect(
            screen.getByRole('link', { name: /Screening match/ }),
        ).toHaveAttribute('href', '/admin/exceptions?kind=screening');
    });

    it('shows a Flash Audit unfinished after 24 hours as an overdue audit on its Business, with its own filter', () => {
        const page = props(exceptionsFixture);

        page.chips = [
            ...page.chips.map((chip) => ({ ...chip, active: false })),
            {
                key: 'audit',
                count: 1,
                link: { url: '/admin/exceptions?kind=audit', method: 'get' },
                active: true,
            },
        ];
        page.exceptions = [
            {
                ...page.exceptions[0],
                id: 'aud',
                kind: 'audit',
                reference: 'AUD-00ABCD',
                subject: { kind: 'business', label: 'Sebeya Logistics' },
                note_title: null,
                description:
                    'Flash audit unfinished after 24 hours: offered to a partner, not yet accepted',
                amount: null,
                dpd: null,
                owner: null,
                link: {
                    url: '/admin/businesses?business=01k0',
                    method: 'get',
                },
            },
        ];
        render(<AdminExceptions {...page} />);

        const row = rowOf('AUD-00ABCD');

        expect(row).toHaveTextContent('Audit needs attention');
        expect(row).toHaveTextContent('Sebeya Logistics');
        expect(row).toHaveTextContent(
            'Flash audit unfinished after 24 hours: offered to a partner, not yet accepted',
        );
        expect(
            within(
                screen.getByRole('navigation', { name: 'Filter by kind' }),
            ).getByRole('link', { name: /Audit needs attention/ }),
        ).toHaveAttribute('href', '/admin/exceptions?kind=audit');
    });

    it('retries a stuck cart release for a viewer who may, every line together, and says why it could not', async () => {
        const user = userEvent.setup();
        const page = props(exceptionsFixture);
        const stuck = {
            ...page.exceptions[0],
            id: '01k0cartcheckout0000000000',
            kind: 'cart_release' as const,
            reference: 'CRT-000000',
            subject: { kind: 'investor' as const, label: 'Aline Uwase' },
            note_title: null,
            description:
                'Cart release failed (SETTLEMENT_FAILED, 2 attempts): 2 lines still held',
            amount: { currency: 'RWF' as const, amount: '25000' },
            dpd: null,
            owner: null,
            link: null,
            retry: {
                url: '/admin/exceptions/cart-releases/01k0cartcheckout0000000000/retry',
                method: 'post' as const,
            },
        };

        page.exceptions = [
            stuck,
            { ...stuck, id: 'other', reference: 'CRT-111111', retry: null },
        ];
        const { unmount } = render(<AdminExceptions {...page} />);

        expect(rowOf('CRT-000000')).toHaveTextContent('Cart release');
        expect(rowOf('CRT-000000')).toHaveTextContent('RWF 25,000');
        expect(
            within(rowOf('CRT-111111')).queryByRole('button'),
        ).not.toBeInTheDocument();

        await user.click(
            screen.getByRole('button', {
                name: 'Retry the release of CRT-000000',
            }),
        );

        expect(inertia.posts).toHaveLength(1);
        expect(inertia.posts[0].url).toBe(stuck.retry.url);
        expect(inertia.posts[0].data.request_id).toMatch(/^[0-9a-f-]{36}$/);

        inertia.processing = true;
        inertia.errors = {
            request_id: 'This cart was already released. Refresh the list.',
        };
        unmount();
        render(<AdminExceptions {...page} />);

        const pending = screen.getByRole('button', {
            name: 'Retry the release of CRT-000000',
        });

        expect(pending).toBeDisabled();
        expect(pending).toHaveTextContent('Releasing…');
        expect(rowOf('CRT-000000')).toHaveTextContent(
            'This cart was already released. Refresh the list.',
        );
    });

    describe('handling', () => {
        const actions = (kind: string, id: string, resolvable: boolean) => ({
            assign: {
                url: `/admin/exceptions/${kind}/${id}/assign`,
                method: 'post' as const,
                owners: [
                    { id: 7, name: 'Eric Nshuti' },
                    { id: 9, name: 'Grace Mukamana' },
                ],
                current: null,
            },
            escalate: {
                url: `/admin/exceptions/${kind}/${id}/escalate`,
                method: 'post' as const,
            },
            resolve: resolvable
                ? {
                      url: `/admin/exceptions/${kind}/${id}/resolve`,
                      method: 'post' as const,
                  }
                : null,
            confirm:
                kind === 'screening'
                    ? {
                          url: `/admin/exceptions/screening/${id}/confirm`,
                          method: 'post' as const,
                      }
                    : null,
        });

        const handled = (
            overrides: Partial<AdminExceptionsProps['exceptions'][number]>,
        ) => {
            const page = props(exceptionsFixture);
            const base = page.exceptions.find(
                (item) => item.reference === 'RPY-2026-0303',
            )!;

            page.exceptions = [
                {
                    ...base,
                    actions: actions('variance', 'var01', true),
                    ...overrides,
                },
            ];

            return page;
        };

        const openPanel = async (
            user: ReturnType<typeof userEvent.setup>,
            reference: string,
        ) =>
            user.click(
                screen.getByRole('button', { name: `Handle ${reference}` }),
            );

        it('shows a deadline as due or overdue, and none when there is no deadline', () => {
            const page = handled({ deadline: '2020-01-01T10:00:00+02:00' });

            page.exceptions.push(
                {
                    ...page.exceptions[0],
                    id: 'var02',
                    reference: 'RPY-2099-0001',
                    deadline: '2099-01-01T10:00:00+02:00',
                },
                {
                    ...page.exceptions[0],
                    id: 'var03',
                    reference: 'RPY-2099-0002',
                    deadline: null,
                    escalation: {
                        actor: 'Eric Nshuti',
                        at: '2027-01-20T09:00:00+02:00',
                        reason: null,
                    },
                },
            );
            render(<AdminExceptions {...page} />);

            expect(rowOf('RPY-2026-0303')).toHaveTextContent(/Overdue since /);
            expect(rowOf('RPY-2099-0001')).toHaveTextContent(/Due /);
            expect(rowOf('RPY-2099-0001')).not.toHaveTextContent(/Overdue/);
            expect(rowOf('RPY-2099-0002')).not.toHaveTextContent(/Due|Overdue/);
            expect(
                within(rowOf('RPY-2099-0002')).getByText(
                    'Escalated by Eric Nshuti',
                ),
            ).not.toHaveAttribute('title');
        });

        it('assigns an owner, sending the owner and a request id', async () => {
            const user = userEvent.setup();

            render(<AdminExceptions {...handled({})} />);
            await openPanel(user, 'RPY-2026-0303');

            const assign = screen.getByRole('button', { name: 'Assign' });

            expect(assign).toBeDisabled();
            await user.selectOptions(
                screen.getByRole('combobox', { name: 'Owner' }),
                '9',
            );
            await user.click(assign);

            expect(inertia.posts).toHaveLength(1);
            expect(inertia.posts[0].url).toBe(
                '/admin/exceptions/variance/var01/assign',
            );
            expect(inertia.posts[0].data.owner).toBe('9');
            expect(inertia.posts[0].data.request_id).toMatch(/^[0-9a-f-]{36}$/);
        });

        it('keeps the current owner selected and says why an assignment was refused', async () => {
            const user = userEvent.setup();
            const page = handled({});

            page.exceptions[0].actions!.assign.current = 7;
            inertia.errors = { owner: 'Choose someone who works exceptions.' };
            render(<AdminExceptions {...page} />);
            await openPanel(user, 'RPY-2026-0303');

            expect(screen.getByRole('combobox', { name: 'Owner' })).toHaveValue(
                '7',
            );
            expect(
                screen.getByRole('button', { name: 'Assign' }),
            ).toBeDisabled();
            expect(
                screen.getByText('Choose someone who works exceptions.'),
            ).toBeInTheDocument();
        });

        it('escalates only once a reason is written', async () => {
            const user = userEvent.setup();

            render(<AdminExceptions {...handled({})} />);
            await openPanel(user, 'RPY-2026-0303');
            await user.click(screen.getByRole('button', { name: 'Escalate' }));

            const stage = screen.getByRole('form', {
                name: 'Escalate RPY-2026-0303',
            });
            const confirm = within(stage).getByRole('button', {
                name: 'Escalate',
            });

            expect(confirm).toBeDisabled();
            await user.type(within(stage).getByRole('textbox'), '   ');
            expect(confirm).toBeDisabled();
            await user.type(
                within(stage).getByRole('textbox'),
                'Provider silent for two days.',
            );
            expect(confirm).toBeEnabled();
            await user.click(confirm);

            expect(inertia.posts).toHaveLength(1);
            expect(inertia.posts[0].url).toBe(
                '/admin/exceptions/variance/var01/escalate',
            );
            expect(inertia.posts[0].data.reason).toBe(
                '   Provider silent for two days.',
            );
            expect(inertia.posts[0].data.request_id).toMatch(/^[0-9a-f-]{36}$/);

            await user.click(
                within(stage).getByRole('button', { name: 'Cancel' }),
            );
            expect(
                screen.queryByRole('form', { name: 'Escalate RPY-2026-0303' }),
            ).not.toBeInTheDocument();
        });

        it('resolves a variance with a written resolution', async () => {
            const user = userEvent.setup();

            render(<AdminExceptions {...handled({})} />);
            await openPanel(user, 'RPY-2026-0303');
            await user.click(screen.getByRole('button', { name: 'Resolve' }));

            const stage = screen.getByRole('form', {
                name: 'Resolve RPY-2026-0303',
            });
            const confirm = within(stage).getByRole('button', {
                name: 'Resolve and close',
            });

            expect(confirm).toBeDisabled();
            await user.type(
                within(stage).getByRole('textbox'),
                'Manual credit posted as LED-0042.',
            );
            await user.click(confirm);

            expect(inertia.posts).toHaveLength(1);
            expect(inertia.posts[0].url).toBe(
                '/admin/exceptions/variance/var01/resolve',
            );
            expect(inertia.posts[0].data.reason).toBe(
                'Manual credit posted as LED-0042.',
            );
        });

        it('clears a screening match as a false positive or confirms it as a true match, apart (#817 QA)', async () => {
            const user = userEvent.setup();

            render(
                <AdminExceptions
                    {...handled({
                        id: 'scr01',
                        kind: 'screening',
                        reference: 'SCR-00ABCD',
                        actions: actions('screening', 'scr01', true),
                    })}
                />,
            );
            await openPanel(user, 'SCR-00ABCD');
            expect(
                screen.queryByRole('button', { name: 'Resolve' }),
            ).not.toBeInTheDocument();

            await user.click(
                screen.getByRole('button', { name: 'Clear as false positive' }),
            );
            const clear = screen.getByRole('form', {
                name: 'Clear SCR-00ABCD as a false positive',
            });
            await user.type(
                within(clear).getByRole('textbox'),
                'Different date of birth.',
            );
            await user.click(
                within(clear).getByRole('button', { name: 'Clear the match' }),
            );
            expect(inertia.posts[0].url).toBe(
                '/admin/exceptions/screening/scr01/resolve',
            );

            await user.click(
                screen.getByRole('button', { name: 'Confirm match' }),
            );
            const confirm = screen.getByRole('form', {
                name: 'Confirm SCR-00ABCD as a true match',
            });
            await user.type(
                within(confirm).getByRole('textbox'),
                'Same date of birth and nationality.',
            );
            await user.click(
                within(confirm).getByRole('button', {
                    name: 'Confirm and freeze',
                }),
            );
            expect(inertia.posts).toHaveLength(2);
            expect(inertia.posts[1].url).toBe(
                '/admin/exceptions/screening/scr01/confirm',
            );
            expect(inertia.posts[1].data.reason).toBe(
                'Same date of birth and nationality.',
            );
        });

        it('sends a complaint or cart release elsewhere to be resolved, with no Resolve button', async () => {
            const user = userEvent.setup();
            const page = handled({
                id: 'cmp01',
                kind: 'complaint',
                reference: 'CMP-AB12CD34',
                actions: actions('complaint', 'cmp01', false),
            });

            page.exceptions.push({
                ...page.exceptions[0],
                id: 'crt01',
                kind: 'cart_release',
                reference: 'CRT-000001',
                actions: actions('cart_release', 'crt01', false),
            });
            render(<AdminExceptions {...page} />);

            await openPanel(user, 'CMP-AB12CD34');
            expect(
                screen.getByText('A complaint is resolved on Complaints.'),
            ).toBeInTheDocument();
            await openPanel(user, 'CRT-000001');
            expect(
                screen.getByText('A cart release is resolved by retrying it.'),
            ).toBeInTheDocument();
            expect(
                screen.queryByRole('button', { name: 'Resolve' }),
            ).not.toBeInTheDocument();
            expect(
                screen.getAllByRole('button', { name: 'Escalate' }),
            ).toHaveLength(2);

            await openPanel(user, 'CMP-AB12CD34');
            expect(
                screen.queryByText('A complaint is resolved on Complaints.'),
            ).not.toBeInTheDocument();
        });
    });
});
