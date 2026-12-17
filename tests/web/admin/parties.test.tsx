import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import AdminParties from '@/pages/admin/parties';
import type {
    AdminPartiesProps,
    BusinessAudit,
    PartyDetail,
    StatementReview,
} from '@/types/admin';
import type { LicenceQueues } from '@/types/admin-audit';
import licenceFixture from '../../../resources/fixtures/ui/admin-auditors-licence.json';
import auditorsFixture from '../../../resources/fixtures/ui/admin-auditors.json';
import frozenFixture from '../../../resources/fixtures/ui/admin-businesses-frozen.json';
import businessesFixture from '../../../resources/fixtures/ui/admin-businesses.json';
import overdueFixture from '../../../resources/fixtures/ui/admin-investors-kyc-overdue.json';
import investorsFixture from '../../../resources/fixtures/ui/admin-investors.json';
import staffFixture from '../../../resources/fixtures/ui/admin-staff.json';
import { renderWithUser } from '../helpers/render-with-user';
import { textContrastOnSurface } from '../helpers/text-contrast';
import { inertia, resetInertia } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

/** An audit panel with no partner in the district. */
const NO_PARTNERS = {
    total: 0,
    can_take: 0,
    cannot_take: 0,
    reasons: [],
    items: [],
    matched: 0,
    search: '',
    reason: null,
};

const props = (fixture: { props: unknown }) =>
    structuredClone(fixture.props) as AdminPartiesProps & LicenceQueues;

const party = (fixture: { props: unknown }): PartyDetail => {
    const detail = props(fixture).party;

    if (detail === null) {
        throw new Error('fixture has a party');
    }

    return detail;
};

beforeEach(resetInertia);

describe('Party directories', () => {
    it.each(['light', 'dark'] as const)(
        'keeps the rendered licence queue buttons and translucent chips readable in %s mode',
        (theme) => {
            render(<AdminParties {...props(auditorsFixture)} />);
            const surface = theme === 'light' ? '#ffffff' : '#101a2e';

            for (const [name, chip] of [
                ['Partner change requests', 'RENEWAL'],
                ['ICPAR verification desk', 'PENDING VERIFICATION'],
            ]) {
                const queue = within(screen.getByRole('region', { name }));

                for (const control of [
                    queue.getByRole('link', { name: 'Approve' }),
                    queue.getByText(chip),
                ]) {
                    expect(
                        textContrastOnSurface(control, theme, surface),
                    ).toBeGreaterThanOrEqual(4.5);
                }
            }
        },
    );

    it('lists businesses with their state badges, filters and eligibility policy', () => {
        render(<AdminParties {...props(businessesFixture)} />);

        expect(screen.getByTestId('head')).toHaveTextContent(
            'Business Directory',
        );
        expect(
            screen.getByRole('region', { name: 'Business eligibility rules' }),
        ).toHaveTextContent('RWF 30M');
        expect(screen.getByText('Stable 3.3 / 5')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'All 43' })).toHaveAttribute(
            'aria-current',
            'page',
        );
        expect(
            screen.getByText('Showing first 6 of 43 businesses'),
        ).toBeInTheDocument();
        expect(screen.getAllByText('Frozen').length).toBeGreaterThan(0);
        expect(screen.getByText('KYC overdue')).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'Rugali Freight' }),
        ).toHaveAttribute('href', '/preview/admin-businesses-frozen');
        expect(screen.getAllByText('Distressed').length).toBeGreaterThan(0);
        expect(screen.getAllByText('Watch').length).toBeGreaterThan(0);
        expect(screen.getAllByText('Healthy').length).toBeGreaterThan(1);
        expect(screen.getByText('1,657')).toBeInTheDocument();
        /* Raised and investors count funded raises only, so they say so: a live raise is not funded. */
        expect(screen.getByText('Capital Funded')).toBeInTheDocument();
        expect(screen.getAllByText('Funded').length).toBeGreaterThan(0);
        expect(screen.getAllByText('Original funders').length).toBeGreaterThan(
            0,
        );

        fireEvent.change(screen.getByRole('combobox', { name: 'Sector' }), {
            target: { value: 'agriculture' },
        });
        expect(inertia.reload).toEqual([{ data: { sector: 'agriculture' } }]);
    });

    it('lists investors with KYC, restriction and frozen states', () => {
        render(<AdminParties {...props(investorsFixture)} />);

        expect(screen.getByText('91%')).toBeInTheDocument();
        expect(screen.getByText('RWF 4.9M')).toBeInTheDocument();
        expect(screen.getAllByText('Restricted').length).toBeGreaterThan(1);
        expect(screen.getByText('Overdue')).toBeInTheDocument();
        expect(screen.getAllByText('Pending').length).toBeGreaterThan(1);
        expect(screen.getAllByText('Frozen').length).toBeGreaterThan(1);
        expect(screen.getAllByText('Verified').length).toBeGreaterThan(1);
        /* The portfolio includes live commitments, while holdings count issued notes only. */
        expect(
            screen.getAllByText('Invested + committed').length,
        ).toBeGreaterThan(0);
    });

    it('names an investor still in onboarding as pending, never blank', () => {
        const fixture = props(investorsFixture);

        if (fixture.directory.kind !== 'investor') {
            throw new Error('fixture lists investors');
        }

        fixture.directory.rows[0] = { ...fixture.directory.rows[0], name: '' };
        render(
            <AdminParties
                {...fixture}
                party={{ ...party(overdueFixture), name: ' ' }}
            />,
        );

        expect(
            screen.getAllByRole('link', { name: 'Name pending' }).length,
        ).toBeGreaterThan(0);
        expect(
            within(screen.getByRole('dialog')).getAllByText('Name pending')
                .length,
        ).toBeGreaterThan(0);
    });

    it("lists an investor's holdings by Business, with the principal and notes held", () => {
        render(
            <AdminParties
                {...props(investorsFixture)}
                party={{
                    ...party(overdueFixture),
                    list: {
                        key: 'holdings',
                        rows: [
                            {
                                id: 'bp_1',
                                title: 'GreenLeaf Agro',
                                tone: 'green',
                                detail: {
                                    kind: 'holding',
                                    value: {
                                        currency: 'RWF',
                                        amount: '800000',
                                    },
                                    notes: 2,
                                },
                            },
                        ],
                    },
                }}
            />,
        );

        const drawer = screen.getByRole('dialog');
        expect(
            within(drawer).getByRole('heading', { name: 'Holdings' }),
        ).toBeInTheDocument();
        expect(within(drawer).getByText('GreenLeaf Agro')).toBeInTheDocument();
        expect(
            within(drawer).getByText('RWF 800,000 · 2 × minimum amount'),
        ).toBeInTheDocument();
    });

    it.each([
        ['23300000', true],
        ['0', false],
    ] as const)(
        'explains committed cash %s that is not a holding yet',
        (amount, shown) => {
            render(
                <AdminParties
                    {...props(investorsFixture)}
                    party={{
                        ...party(overdueFixture),
                        list: { key: 'holdings', rows: [] },
                        committed: { currency: 'RWF', amount },
                    }}
                />,
            );

            const note = screen.queryByText(
                /is committed to raises whose commercial papers are not issued yet/u,
            );

            if (shown) {
                expect(note).toHaveTextContent(
                    'RWF 23.3M is committed to raises whose commercial papers are not issued yet. The portfolio counts it; it joins Holdings once the commercial papers issue.',
                );
            } else {
                expect(note).not.toBeInTheDocument();
            }
        },
    );

    it('lists Audit Partners with their standing', () => {
        render(<AdminParties {...props(auditorsFixture)} />);

        expect(screen.getByText('4 Audit Partners')).toBeInTheDocument();
        expect(
            screen.getByText('Uwase & Partners · PPC-0412'),
        ).toBeInTheDocument();
        expect(screen.getByText('96%')).toBeInTheDocument();
        expect(screen.getByText('—')).toBeInTheDocument();
        expect(
            screen.getAllByText('Pending verification').length,
        ).toBeGreaterThan(0);
        expect(screen.getAllByText('Licence expired').length).toBeGreaterThan(
            1,
        );
        expect(screen.getAllByText('Active').length).toBeGreaterThan(1);
        expect(screen.getAllByText('Frozen').length).toBeGreaterThan(0);
    });

    it('queues renewals and first licences above the Audit Partner directory, each opening its decision', () => {
        render(<AdminParties {...props(auditorsFixture)} />);

        const requests = screen.getByRole('region', {
            name: 'Partner change requests',
        });
        const desk = screen.getByRole('region', {
            name: 'ICPAR verification desk',
        });

        expect(
            screen.getByRole('heading', { name: 'CPA registry' }),
        ).toBeInTheDocument();

        expect(
            within(requests).getByText('Jean Habimana, CPA'),
        ).toBeInTheDocument();
        expect(within(requests).getByText('RENEWAL')).toBeInTheDocument();
        expect(within(requests).getByText('PPC-0388-R')).toBeInTheDocument();
        expect(
            within(desk).getByText('Claude Mukamana, CPA'),
        ).toBeInTheDocument();
        expect(
            within(desk).getByText('PENDING VERIFICATION'),
        ).toBeInTheDocument();
        expect(within(desk).getByText('1 Oct 2026')).toBeInTheDocument();
        expect(within(desk).getByText('30 Jun 2027')).toBeInTheDocument();
        expect(
            within(desk).getByRole('link', { name: 'Approve' }),
        ).toHaveAttribute('href', '/preview/admin-auditors-licence');
        expect(
            within(desk).getByRole('link', { name: 'Reject' }),
        ).toHaveAttribute('href', '/preview/admin-auditors-licence');
        expect(within(desk).getByRole('link', { name: 'Reject' })).toHaveClass(
            'bg-rz-surface',
            'text-[#b3352a]',
            'dark:text-[#ff6b6f]',
        );
        expect(within(desk).getByText('Licence')).toHaveClass(
            'text-[#7a5d33]',
            'dark:text-[#f0a060]',
        );
    });

    it('shows a partner’s independence declarations with every version, and blocks them at a business with a reason', async () => {
        inertia.succeed = true;
        const fixture = props(licenceFixture);
        const answers = {
            financial_interest: false,
            role_tie: true,
            family_or_business: false,
            other: false,
        };

        fixture.party = {
            ...party(licenceFixture),
            independence: [
                {
                    business_id: 'biz_1',
                    business: 'Kivu Harvest',
                    revision: 2,
                    current: true,
                    answers,
                    conflict: true,
                    blocked: false,
                    flagged: false,
                    versions: [
                        {
                            revision: 2,
                            kind: 'declared',
                            source: 'partner',
                            answers,
                            note: 'Joined their board.',
                            at: '2026-12-04T08:00:00Z',
                            by: 'Amina Uwase',
                        },
                    ],
                    rulings: [],
                    rule: {
                        url: '/admin/auditors/party_a/independence/biz_1',
                        method: 'post',
                    },
                },
            ],
        };
        const { user } = renderWithUser(<AdminParties {...fixture} />);

        await user.click(screen.getByRole('tab', { name: 'Controls' }));
        const section = screen.getByRole('region', {
            name: 'Independence declarations',
        });

        expect(section).toHaveTextContent('Kivu Harvest');
        expect(section).toHaveTextContent('Conflict declared');
        expect(section).toHaveTextContent('Joined their board.');
        await user.click(
            within(section).getByRole('button', {
                name: 'Block at this business',
            }),
        );
        const form = within(section).getByRole('form', {
            name: 'Block from Kivu Harvest',
        });

        await user.type(
            within(form).getByLabelText('Reason'),
            'Sits on their board.',
        );
        await user.click(within(form).getByRole('button', { name: 'Block' }));
        expect(inertia.posts[0]).toMatchObject({
            url: '/admin/auditors/party_a/independence/biz_1',
            data: { kind: 'block', reason: 'Sits on their board.' },
        });
    });

    it('lifts a block, keeps every ruling, and shows a business the partner never declared at without actions', async () => {
        inertia.succeed = true;
        const fixture = props(licenceFixture);
        const clear = {
            financial_interest: false,
            role_tie: false,
            family_or_business: false,
            other: false,
        };

        fixture.party = {
            ...party(licenceFixture),
            independence: [
                {
                    business_id: 'biz_1',
                    business: '',
                    revision: 3,
                    current: false,
                    answers: clear,
                    conflict: false,
                    blocked: true,
                    flagged: true,
                    versions: [
                        {
                            revision: 3,
                            kind: 'confirmed',
                            source: 'partner',
                            answers: clear,
                            note: '',
                            at: '2026-12-04T08:00:00Z',
                            by: '',
                        },
                    ],
                    rulings: [
                        {
                            kind: 'false_declaration',
                            reason: 'Their brother runs the business.',
                            at: '2026-12-04T09:00:00Z',
                            by: 'Grace Mukamana',
                        },
                        {
                            kind: 'block',
                            reason: 'Pending a check.',
                            at: '2026-12-04T08:30:00Z',
                            by: '',
                        },
                    ],
                    rule: {
                        url: '/admin/auditors/party_a/independence/biz_1',
                        method: 'post',
                    },
                },
                {
                    business_id: 'biz_2',
                    business: 'Huye Motors',
                    revision: 0,
                    current: false,
                    answers: clear,
                    conflict: false,
                    blocked: false,
                    flagged: false,
                    versions: [],
                    rulings: [],
                },
            ],
        };
        const { user } = renderWithUser(<AdminParties {...fixture} />);

        await user.click(screen.getByRole('tab', { name: 'Controls' }));
        const section = screen.getByRole('region', {
            name: 'Independence declarations',
        });
        expect(section).toHaveTextContent('Business');
        expect(section).toHaveTextContent('Owners or directors changed since');
        expect(section).toHaveTextContent('Blocked here');
        expect(section).toHaveTextContent('Flagged false');
        expect(section).toHaveTextContent('Their brother runs the business.');
        expect(section).toHaveTextContent('Grace Mukamana');
        expect(section).toHaveTextContent('No ties declared');
        expect(section).toHaveTextContent('Huye Motors');
        expect(
            within(section).queryByRole('button', {
                name: 'Block at this business',
            }),
        ).not.toBeInTheDocument();
        expect(
            within(section).queryByRole('button', { name: 'Flag as false' }),
        ).not.toBeInTheDocument();
        await user.click(
            within(section).getByRole('button', { name: 'Lift the block' }),
        );
        const form = within(section).getByRole('form', {
            name: 'Lift the block at Business',
        });

        await user.type(
            within(form).getByLabelText('Reason'),
            'The check cleared them.',
        );
        await user.click(
            within(form).getByRole('button', { name: 'Lift block' }),
        );
        expect(inertia.posts[0]).toMatchObject({
            url: '/admin/auditors/party_a/independence/biz_1',
            data: { kind: 'unblock', reason: 'The check cleared them.' },
        });
        expect(
            within(section).queryByRole('form', {
                name: 'Lift the block at Business',
            }),
        ).not.toBeInTheDocument();
    });

    it('says when a partner has declared at no business yet', async () => {
        const fixture = props(licenceFixture);

        fixture.party = { ...party(licenceFixture), independence: [] };
        const { user } = renderWithUser(<AdminParties {...fixture} />);

        await user.click(screen.getByRole('tab', { name: 'Controls' }));
        const section = screen.getByRole('region', {
            name: 'Independence declarations',
        });

        expect(section).toHaveTextContent(
            'This partner has not declared at any business yet.',
        );
    });

    it('keeps a licence awaiting a name identifiable and reviewable', () => {
        const fixture = props(auditorsFixture);

        fixture.desk = fixture.desk?.map((entry) => ({ ...entry, name: ' ' }));
        render(<AdminParties {...fixture} />);

        const desk = screen.getByRole('region', {
            name: 'ICPAR verification desk',
        });

        expect(within(desk).getByText('Name pending')).toBeInTheDocument();
        expect(within(desk).getByText('?')).toHaveAttribute(
            'aria-hidden',
            'true',
        );
        expect(
            within(desk).getByText('PENDING VERIFICATION'),
        ).toBeInTheDocument();
        expect(
            within(desk).getByRole('link', { name: 'Approve' }),
        ).toHaveAttribute('href', '/preview/admin-auditors-licence');
    });

    it('offers only Review to a viewer who may not decide, and says when a queue is empty', () => {
        const fixture = props(auditorsFixture);

        fixture.desk = [];
        fixture.requests = fixture.requests?.map((entry) => ({
            ...entry,
            links: { review: entry.links.review },
        }));
        render(<AdminParties {...fixture} />);

        expect(
            screen.getByText('No auditor applications awaiting verification.'),
        ).toBeInTheDocument();
        const requests = screen.getByRole('region', {
            name: 'Partner change requests',
        });

        expect(
            within(requests).getByRole('link', { name: 'Review' }),
        ).toBeInTheDocument();
        expect(
            within(requests).queryByRole('link', { name: 'Approve' }),
        ).not.toBeInTheDocument();
    });

    it('shows no licence queues outside the Audit Partner network', () => {
        render(<AdminParties {...props(businessesFixture)} />);

        expect(
            screen.queryByRole('region', { name: 'ICPAR verification desk' }),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByRole('heading', { name: 'CPA registry' }),
        ).not.toBeInTheDocument();
    });

    it('opens Partner coverage from the Audit Partner directory for staff who may see it', () => {
        const auditors = props(auditorsFixture);
        const { unmount } = render(<AdminParties {...auditors} />);

        expect(
            screen.queryByRole('link', { name: 'Partner coverage' }),
        ).not.toBeInTheDocument();
        unmount();

        render(
            <AdminParties
                {...auditors}
                nav={{
                    ...auditors.nav,
                    coverage: { url: '/admin/coverage', method: 'get' },
                }}
            />,
        );

        expect(
            screen.getByRole('link', { name: 'Partner coverage' }),
        ).toHaveAttribute('href', '/admin/coverage');
    });

    it('lists staff with their role and marks the viewer', () => {
        const fixture = props(staffFixture);

        if (fixture.directory.kind === 'staff') {
            fixture.directory.rows.push({
                ...fixture.directory.rows[3],
                id: 'stf_05',
                name: 'Nadia K.',
                role: 'superadmin',
                roles: ['superadmin'],
            });
        }

        render(<AdminParties {...fixture} />);

        const operators = screen.getByRole('table', { name: 'Operators' });

        expect(screen.getByText('4 operators')).toBeInTheDocument();
        expect(screen.getByText('You')).toBeInTheDocument();
        expect(
            within(operators).getAllByText('Approver').length,
        ).toBeGreaterThan(1);
        expect(within(operators).getByText('Analyst')).toBeInTheDocument();
        expect(
            within(operators).getAllByText('Suspended').length,
        ).toBeGreaterThan(0);
        expect(within(operators).getByText('Super-admin')).toBeInTheDocument();
        expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
        expect(
            screen.queryByRole('region', {
                name: 'Business eligibility rules',
            }),
        ).not.toBeInTheDocument();
    });

    it.each([
        ['kyb_pending', 'Verifying business'],
        ['not_applied', 'Not applied yet'],
        ['applying', 'Application in progress'],
        ['applied', 'Application submitted'],
        ['auditing', 'Audit in progress'],
        ['listed', 'Listed'],
    ] as const)(
        'shows a Business at the %s stage as "%s", not as a pending audit',
        (stage, label) => {
            const businesses = props(businessesFixture);

            if (businesses.directory.kind === 'business') {
                businesses.directory.rows = [
                    {
                        ...businesses.directory.rows[0],
                        rating: null,
                        health: stage,
                    },
                ];
            }

            render(<AdminParties {...businesses} />);
            const row = screen.getAllByRole('row')[1];

            expect(within(row).getByText(label)).toBeInTheDocument();
            expect(within(row).getByText('Not rated yet')).toBeInTheDocument();
            expect(
                within(row).queryByText('Pending audit'),
            ).not.toBeInTheDocument();
            expect(
                within(row).queryByText('Not tracked'),
            ).not.toBeInTheDocument();
        },
    );

    it('says a live Business health is not tracked, in the row and its 360, with no frozen badge', () => {
        const businesses = props(businessesFixture);

        if (businesses.directory.kind === 'business') {
            businesses.directory.rows = [
                {
                    ...businesses.directory.rows[0],
                    health: 'not_tracked',
                    frozen: null,
                },
            ];
        }

        const { unmount } = render(<AdminParties {...businesses} />);
        const row = screen.getAllByRole('row')[1];

        expect(within(row).getByText('Not tracked')).toBeInTheDocument();
        expect(within(row).queryByText('Healthy')).not.toBeInTheDocument();
        expect(within(row).queryByText('Frozen')).not.toBeInTheDocument();
        unmount();

        const frozen = props(frozenFixture);

        if (frozen.party !== null) {
            frozen.party = {
                ...frozen.party,
                health: 'not_tracked',
                freeze: null,
            };
        }

        render(<AdminParties {...frozen} />);

        const drawer = screen.getByRole('dialog');

        expect(within(drawer).getByText('Not tracked')).toBeInTheDocument();
        expect(
            within(drawer).queryByText('Distressed'),
        ).not.toBeInTheDocument();
    });

    it('shows a dash where a live Business or partner has nothing recorded', () => {
        const businesses = props(businessesFixture);
        const auditors = props(auditorsFixture);

        if (businesses.directory.kind === 'business') {
            businesses.directory.rows = [
                {
                    ...businesses.directory.rows[0],
                    capacity_used_pct: null,
                    frozen: false,
                },
            ];
        }

        const { unmount } = render(<AdminParties {...businesses} />);

        expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
        // The head row comes first, then the one Business.
        expect(
            within(screen.getAllByRole('row')[1]).getByText('—'),
        ).toBeInTheDocument();
        unmount();

        if (auditors.directory.kind === 'auditor') {
            auditors.directory.rows = [
                {
                    ...auditors.directory.rows[0],
                    firm: null,
                    district: null,
                    on_time_pct: null,
                    share_mtd: null,
                },
                {
                    ...auditors.directory.rows[1],
                    firm: null,
                    licence: null,
                },
            ];
        }

        render(<AdminParties {...auditors} />);

        const [, diane, jean] = screen.getAllByRole('row');

        expect(within(diane).getByText('Diane Uwase, CPA')).toBeInTheDocument();
        expect(within(diane).getByText('PPC-0412')).toBeInTheDocument();
        expect(within(diane).getAllByText('—')).toHaveLength(3);
        expect(
            within(jean).getByText('Jean Habimana, CPA'),
        ).toBeInTheDocument();
        expect(within(jean).getByText('Huye')).toBeInTheDocument();
    });

    it("shows a staff member's every role in full across the overview", () => {
        const fixture = props(staffFixture);
        const roles = 'Compliance, Approver, Treasury, Analyst';

        fixture.party = {
            ...party(frozenFixture),
            kind: 'staff',
            stats: [{ key: 'role', value: { kind: 'text', value: roles } }],
        };
        render(<AdminParties {...fixture} />);

        const tile = within(screen.getByRole('dialog')).getByText(roles);

        expect(tile).toHaveClass('break-words');
        expect(tile).not.toHaveClass('truncate');
    });

    it('lists the admin action log, newest first, or says it is empty', () => {
        const fixture = props(staffFixture);

        fixture.action_log = [
            {
                id: 'log-1',
                at: fixture.server_time,
                actor: 'A. Diane',
                target: 'Jean-Paul M.',
                action: 'staff_suspended',
                role: null,
                reason: 'On leave until November.',
            },
            {
                id: 'log-2',
                at: fixture.server_time,
                actor: 'Server console',
                target: 'Eric Ndoli',
                action: 'staff_enabled',
                role: null,
                reason: 'Joined operations.',
            },
            {
                id: 'log-3',
                at: fixture.server_time,
                actor: 'A. Diane',
                target: 'Eric Kamanzi',
                action: 'staff_granted',
                role: 'treasury',
                reason: 'Joins the treasury desk.',
            },
        ];
        const { unmount } = render(<AdminParties {...fixture} />);
        const log = screen.getByRole('table', { name: 'Admin action log' });
        const rows = within(log).getAllByRole('row');

        expect(rows[1]).toHaveTextContent('Suspended access');
        expect(rows[1]).toHaveTextContent('A. Diane');
        expect(rows[1]).toHaveTextContent('Jean-Paul M.');
        expect(rows[1]).toHaveTextContent('On leave until November.');
        expect(rows[2]).toHaveTextContent('Enabled access');
        expect(rows[3]).toHaveTextContent('Added as Treasury');
        unmount();

        render(<AdminParties {...{ ...fixture, action_log: [] }} />);
        expect(
            screen.getByText('No admin actions logged yet.'),
        ).toBeInTheDocument();
    });

    it('lets a superadmin invite an operator with one role and a reason', () => {
        inertia.succeed = true;
        render(
            <AdminParties
                {...{
                    ...props(staffFixture),
                    grant: { url: '/admin/staff', method: 'post' },
                }}
            />,
        );

        fireEvent.click(
            screen.getByRole('button', { name: '+ Invite operator' }),
        );
        const form = screen.getByRole('form', { name: 'Invite an operator' });
        const submit = within(form).getByRole('button', {
            name: 'Give access',
        });

        expect(submit).toBeDisabled();
        fireEvent.change(within(form).getByLabelText('Account email'), {
            target: { value: 'eric.kamanzi@example.test' },
        });
        fireEvent.change(within(form).getByLabelText('Role'), {
            target: { value: 'treasury' },
        });
        fireEvent.change(within(form).getByLabelText('Reason for the record'), {
            target: { value: 'Joins the treasury desk.' },
        });
        fireEvent.click(submit);

        expect(inertia.posts).toEqual([
            {
                url: '/admin/staff',
                data: expect.objectContaining({
                    email: 'eric.kamanzi@example.test',
                    role: 'treasury',
                    reason: 'Joins the treasury desk.',
                }),
            },
        ]);
        expect(
            screen.getByRole('button', { name: '+ Invite operator' }),
        ).toBeInTheDocument();
    });

    const ONBOARD = {
        url: '/admin/businesses/onboard',
        method: 'post' as const,
        effective_at: '2026-10-27T09:00:00Z',
        sectors: ['Agriculture', 'Retail & trade', 'Services'],
        districts: { 'Kigali City': ['Gasabo'], Southern: ['Huye'] },
        latest_year: 2026,
        prefill: null,
        request_closed: false,
    };

    it('says when the access request it was opened from is already handled', () => {
        render(
            <AdminParties
                {...{
                    ...props(businessesFixture),
                    onboard: { ...ONBOARD, request_closed: true },
                }}
            />,
        );

        expect(screen.getByRole('status')).toHaveTextContent(
            'That access request is already handled or no longer open, so nothing was filled in.',
        );
        expect(
            screen.getByRole('button', { name: '+ Onboard a business' }),
        ).toBeInTheDocument();
    });

    it('opens the onboard form filled from an access request, and blanks it on cancel', () => {
        render(
            <AdminParties
                {...{
                    ...props(businessesFixture),
                    onboard: {
                        ...ONBOARD,
                        prefill: {
                            name: 'QA Access Request Ltd',
                            rdb_code: '123456789',
                            representative_email: 'kyc2@example.test',
                        },
                    },
                }}
            />,
        );

        const form = screen.getByRole('form', { name: 'Onboard a business' });

        expect(
            within(form).getByText(
                'Filled from an access request. Check each field and add the rest before you onboard.',
            ),
        ).toBeInTheDocument();
        expect(within(form).getByLabelText('Business name')).toHaveValue(
            'QA Access Request Ltd',
        );
        expect(within(form).getByLabelText('RDB company code')).toHaveValue(
            '123456789',
        );
        expect(
            within(form).getByLabelText("Representative's account email"),
        ).toHaveValue('kyc2@example.test');

        fireEvent.click(within(form).getByRole('button', { name: 'Cancel' }));
        fireEvent.click(
            screen.getByRole('button', { name: '+ Onboard a business' }),
        );
        expect(
            within(
                screen.getByRole('form', { name: 'Onboard a business' }),
            ).getByLabelText('Business name'),
        ).toHaveValue('');
        expect(
            screen.queryByText(
                'Filled from an access request. Check each field and add the rest before you onboard.',
            ),
        ).not.toBeInTheDocument();
    });

    it('lets a verifier onboard a company with its representative and evidence', () => {
        inertia.succeed = true;
        render(
            <AdminParties
                {...{
                    ...props(businessesFixture),
                    onboard: ONBOARD,
                }}
            />,
        );

        fireEvent.click(
            screen.getByRole('button', { name: '+ Onboard a business' }),
        );
        const form = screen.getByRole('form', { name: 'Onboard a business' });
        const submit = within(form).getByRole('button', {
            name: 'Onboard business',
        });
        const field = (label: string, value: string) =>
            fireEvent.change(within(form).getByLabelText(label), {
                target: { value },
            });

        expect(submit).toBeDisabled();
        field('RDB company code', '1234');
        expect(
            within(form).getByText('Enter the 9-digit RDB company code.'),
        ).toBeInTheDocument();
        field('RDB company code', '12a3456789');
        expect(
            within(form).queryByText('Enter the 9-digit RDB company code.'),
        ).not.toBeInTheDocument();
        expect(within(form).getByLabelText('RDB company code')).toHaveValue(
            '123456789',
        );
        field('Business name', 'Kigali Fresh Ltd');
        expect(
            within(form).getByRole('group', { name: 'Southern' }),
        ).toBeInTheDocument();
        field('Sector', 'Retail & trade');
        field('District', 'Gasabo');
        field("Representative's account email", 'aline@example.test');
        field('Evidence checked', 'RDB certificate and ID checked');
        field('Reason for the record', 'Onboarding for the pilot.');
        expect(submit).toBeDisabled();
        expect(
            within(form).getByText(
                'Tick this box to confirm before you onboard the business.',
            ),
        ).toBeInTheDocument();
        fireEvent.click(within(form).getByRole('checkbox'));
        expect(
            within(form).queryByText(
                'Tick this box to confirm before you onboard the business.',
            ),
        ).not.toBeInTheDocument();
        fireEvent.click(submit);

        expect(inertia.posts).toEqual([
            {
                url: '/admin/businesses/onboard',
                data: expect.objectContaining({
                    kind: 'organization',
                    rdb_code: '123456789',
                    name: 'Kigali Fresh Ltd',
                    industry: 'Retail & trade',
                    district: 'Gasabo',
                    established_year: null,
                    representative_email: 'aline@example.test',
                    attested: true,
                    effective_at: '2026-10-27T09:00:00Z',
                }),
            },
        ]);
        expect(
            screen.getByRole('button', { name: '+ Onboard a business' }),
        ).toBeInTheDocument();
    });

    it('onboards a sole trader without an RDB code and can be cancelled', () => {
        render(
            <AdminParties
                {...{
                    ...props(businessesFixture),
                    onboard: ONBOARD,
                }}
            />,
        );

        fireEvent.click(
            screen.getByRole('button', { name: '+ Onboard a business' }),
        );
        const form = screen.getByRole('form', { name: 'Onboard a business' });
        fireEvent.click(within(form).getByLabelText('Sole trader'));
        expect(
            within(form).queryByLabelText('RDB company code'),
        ).not.toBeInTheDocument();

        for (const [label, value] of [
            ['Business name', 'Aline Tailoring'],
            ['Sector', 'Services'],
            ['District', 'Huye'],
            ['Year established (optional)', '1899'],
            ["Representative's account email", 'aline@example.test'],
            ['Evidence checked', 'National ID checked'],
            ['Reason for the record', 'Sole trader joins the pilot.'],
        ]) {
            fireEvent.change(within(form).getByLabelText(label), {
                target: { value },
            });
        }

        fireEvent.click(within(form).getByRole('checkbox'));
        const submit = within(form).getByRole('button', {
            name: 'Onboard business',
        });
        expect(
            within(form).getByText('Enter a year from 1900 to 2026.'),
        ).toBeInTheDocument();
        expect(submit).toBeDisabled();
        fireEvent.change(
            within(form).getByLabelText('Year established (optional)'),
            { target: { value: '20x19' } },
        );
        fireEvent.click(submit);

        expect(inertia.posts[0]?.data).toEqual(
            expect.objectContaining({
                kind: 'person',
                rdb_code: null,
                established_year: '2019',
            }),
        );
        fireEvent.click(within(form).getByRole('button', { name: 'Cancel' }));
        expect(
            screen.queryByRole('form', { name: 'Onboard a business' }),
        ).not.toBeInTheDocument();
    });

    it('shows onboarding refusals beside their fields', () => {
        inertia.errors = {
            rdb_code: 'The RDB company code is 9 digits.',
            effective_at: 'This form is out of date.',
        };
        render(
            <AdminParties
                {...{
                    ...props(businessesFixture),
                    onboard: ONBOARD,
                }}
            />,
        );
        fireEvent.click(
            screen.getByRole('button', { name: '+ Onboard a business' }),
        );

        expect(screen.getByLabelText('RDB company code')).toHaveAttribute(
            'aria-invalid',
            'true',
        );
        expect(
            screen.getByText('The RDB company code is 9 digits.'),
        ).toBeInTheDocument();
        expect(
            screen.getByText('This form is out of date.'),
        ).toBeInTheDocument();
    });

    it('says whether the new business representative can open the Business app yet', () => {
        const fixture = props(businessesFixture);
        const { unmount } = render(
            <AdminParties
                {...{
                    ...fixture,
                    onboarded: {
                        business_id: '01jbusiness',
                        representative: 'Aline Uwase',
                        business_access: false,
                    },
                }}
            />,
        );

        expect(screen.getByRole('status')).toHaveTextContent(
            'Aline Uwase needs Business access from an identity operator',
        );
        expect(
            screen.queryByRole('button', { name: '+ Onboard a business' }),
        ).not.toBeInTheDocument();
        unmount();
        render(
            <AdminParties
                {...{
                    ...fixture,
                    onboarded: {
                        business_id: '01jbusiness',
                        representative: 'Aline Uwase',
                        business_access: true,
                    },
                }}
            />,
        );
        expect(screen.getByRole('status')).toHaveTextContent(
            'Aline Uwase can open it in the Business app now.',
        );
    });

    it('says which role the viewer signed in as and how much it may do', () => {
        const fixture = props(staffFixture);
        const { unmount } = render(
            <AdminParties
                {...{ ...fixture, access: { granted: 4, total: 22 } }}
            />,
        );

        expect(screen.getByText('Signed in as')).toBeInTheDocument();
        expect(
            screen.getByText('4 of 22 capabilities', { exact: false }),
        ).toBeInTheDocument();
        unmount();
        render(
            <AdminParties
                {...{ ...fixture, access: { granted: 22, total: 22 } }}
            />,
        );
        expect(
            screen.getByText('Full access', { exact: false }),
        ).toBeInTheDocument();
    });

    it('hides the invite for operators who cannot manage staff', () => {
        render(<AdminParties {...props(staffFixture)} />);
        expect(
            screen.queryByRole('button', { name: '+ Invite operator' }),
        ).not.toBeInTheDocument();
    });

    it('shows every role an operator holds and what each role may do', () => {
        render(<AdminParties {...props(staffFixture)} />);

        const eric = screen.getByRole('row', { name: /Eric Ndoli/ });

        expect(within(eric).getByText('Approver')).toBeInTheDocument();
        expect(within(eric).getByText('Treasury')).toBeInTheDocument();

        const matrix = screen.getByRole('table', { name: 'Role permissions' });

        expect(
            within(matrix)
                .getAllByRole('columnheader')
                .map((cell) => cell.textContent),
        ).toEqual([
            'Capability',
            'What it allows',
            'Super-admin',
            'Founder',
            'Compliance',
            'Approver',
            'Treasury',
            'Analyst',
            'CMA supervisor',
        ]);
        expect(
            screen.getByText(
                'What each tier may do. Lower tiers are blocked from destructive actions, not just hidden from them.',
            ),
        ).toBeInTheDocument();

        const remove = within(matrix).getByRole('row', { name: /^Delete/ });

        expect(
            within(remove).getByText(
                'No role, by rule: ledger and audit entries are never deleted',
            ),
        ).toBeInTheDocument();
        expect(within(remove).getAllByLabelText('Not allowed')).toHaveLength(7);

        // Capabilities the design names carry its words.
        expect(
            within(matrix).getByRole('row', { name: /^KYC decisions/ }),
        ).toHaveTextContent('Verify or reject investor identity documents');
        expect(
            within(matrix).getByRole('row', { name: /^Approvals/ }),
        ).toBeInTheDocument();
        expect(
            within(matrix).getByRole('row', { name: /^Freeze \/ suspend/ }),
        ).toHaveTextContent('Pause an account’s access to either app.');

        const requery = within(matrix).getByRole('row', {
            name: /Requery disbursements/,
        });

        expect(
            within(requery).getByText(
                "Ask the payment provider for a disbursement's current state.",
            ),
        ).toBeInTheDocument();
        expect(
            within(requery)
                .getAllByRole('cell')
                .slice(2)
                .map((cell) => cell.getAttribute('aria-label')),
        ).toEqual([
            'Not allowed',
            'Not allowed',
            'Not allowed',
            'Not allowed',
            'Allowed',
            'Not allowed',
            'Not allowed',
        ]);
        expect(within(matrix).getAllByRole('row')).toHaveLength(28);
    });

    it('shows no permission matrix outside Staff & Roles', () => {
        render(<AdminParties {...props(investorsFixture)} />);

        expect(
            screen.queryByRole('table', { name: 'Role permissions' }),
        ).not.toBeInTheDocument();
    });

    it('lists a Treasury operator, and one without a role as a dash', () => {
        const fixture = props(staffFixture);

        if (fixture.directory.kind === 'staff') {
            fixture.directory.rows = [
                {
                    ...fixture.directory.rows[1],
                    role: 'treasury',
                    roles: ['treasury'],
                },
                { ...fixture.directory.rows[2], role: null, roles: [] },
            ];
        }

        render(<AdminParties {...fixture} />);

        expect(
            within(screen.getByRole('row', { name: /Eric Ndoli/ })).getByText(
                'Treasury',
            ),
        ).toBeInTheDocument();
        expect(
            within(screen.getByRole('row', { name: /Grace Kalisa/ })).getByText(
                '—',
            ),
        ).toBeInTheDocument();
        expect(
            within(
                screen.getByRole('table', { name: 'Operators' }),
            ).queryByText('Analyst'),
        ).not.toBeInTheDocument();
    });

    it('says when nothing matches, and without stats', () => {
        render(
            <AdminParties
                {...props(businessesFixture)}
                stats={[]}
                shown={0}
                total={0}
                search="zzz"
                directory={{ kind: 'business', rows: [] }}
            />,
        );

        expect(
            screen.getByText('No businesses match these filters.'),
        ).toBeInTheDocument();
        expect(screen.getByText('0 businesses')).toBeInTheDocument();
        expect(screen.getByText('No matches')).toBeInTheDocument();
    });
});

describe('Party 360', () => {
    it('opens a frozen business with its attribution and releases only with a reason', async () => {
        inertia.succeed = true;
        const { user } = renderWithUser(
            <AdminParties {...props(frozenFixture)} />,
        );
        const drawer = screen.getByRole('dialog', {
            name: 'Rugali Freight, party record',
        });

        expect(
            within(drawer).getByText(
                'Frozen by Grace Kalisa at 2026-09-18 10:20:00 CAT. See Controls for the reason and release.',
            ),
        ).toBeInTheDocument();
        expect(
            within(drawer).getByText('Distressed 1.8 / 5'),
        ).toBeInTheDocument();
        expect(within(drawer).getByText('100%')).toBeInTheDocument();
        expect(within(drawer).getAllByText('Repaying')).toHaveLength(2);
        expect(within(drawer).getByText('Failed')).toBeInTheDocument();

        await user.click(within(drawer).getByRole('tab', { name: 'Activity' }));
        expect(
            within(drawer).getByText('Investment RWF 48.5M received'),
        ).toBeInTheDocument();

        await user.click(within(drawer).getByRole('tab', { name: 'Controls' }));
        expect(
            within(drawer).getByText(
                'Frozen by Grace Kalisa · 2026-09-18 10:20:00 CAT',
            ),
        ).toBeInTheDocument();
        expect(
            within(drawer).getByRole('region', { name: 'KYC & verification' }),
        ).toHaveTextContent('Re-verification due 1 Mar 2027');
        await user.click(
            within(drawer).getByRole('button', { name: 'Reactivate account' }),
        );
        const stage = within(drawer).getByRole('form', {
            name: 'Reactivate Rugali Freight',
        });

        expect(stage).toHaveTextContent(
            'Everything the freeze stopped in the Business app works again at once.',
        );
        await user.type(within(stage).getByRole('textbox'), 'Cleared.');
        await user.click(
            within(stage).getByRole('button', { name: 'Reactivate account' }),
        );
        expect(inertia.posts).toEqual([
            {
                url: '/admin/parties/biz_rugali/release',
                data: {
                    reason: 'Cleared.',
                    request_id: expect.any(String),
                },
            },
        ]);
        expect(within(drawer).getByText('Freeze history')).toBeInTheDocument();
    });

    it('says Freeze is unavailable instead of describing a button that is not there', async () => {
        const fixture = props(overdueFixture);

        if (fixture.party == null) {
            throw new Error('the fixture opens an investor');
        }

        const { freeze: _freeze, ...actions } = fixture.party.actions;

        fixture.party = { ...fixture.party, actions };
        const { user } = renderWithUser(<AdminParties {...fixture} />);

        await user.click(screen.getByRole('tab', { name: 'Controls' }));
        expect(
            screen.queryByRole('button', { name: 'Freeze account' }),
        ).not.toBeInTheDocument();
        expect(
            screen.getByText(/Freezing isn't available for this account/),
        ).toBeInTheDocument();
        expect(
            screen.queryByText(/Reversible at any time/),
        ).not.toBeInTheDocument();
    });

    it('shows a KYC-overdue investor and verifies, rejects or freezes with a reason', async () => {
        const { user } = renderWithUser(
            <AdminParties {...props(overdueFixture)} />,
        );

        expect(
            screen.getByText(/KYC re-verification overdue since 1 Sept? 2026/),
        ).toBeInTheDocument();
        expect(screen.getByText('GreenLeaf Agro')).toBeInTheDocument();
        expect(screen.getByText('RWF 400,000')).toBeInTheDocument();

        await user.click(screen.getByRole('tab', { name: 'Controls' }));
        await user.click(screen.getByRole('button', { name: '✓ Verify KYC' }));
        expect(
            screen.getByRole('form', { name: 'Verify KYC for Marie Mugisha' }),
        ).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Cancel' }));
        await user.click(screen.getByRole('button', { name: 'Reject' }));
        expect(
            screen.getByRole('form', { name: 'Reject KYC for Marie Mugisha' }),
        ).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Cancel' }));
        await user.click(
            screen.getByRole('button', { name: 'Freeze account' }),
        );
        const stage = screen.getByRole('form', {
            name: 'Freeze Marie Mugisha',
        });

        expect(stage).toHaveTextContent(
            'Deposits, investing, trading, withdrawals and new raises in the Investor app stop at once.',
        );
        expect(
            screen.getByText('This account has never been frozen.'),
        ).toBeInTheDocument();
    });

    it('opens a live investor waiting for review on Controls, shows their documents and decides back to the directory', async () => {
        inertia.succeed = true;
        vi.spyOn(crypto, 'randomUUID').mockReturnValue(
            '9b2f6f5c-6c1e-4f2b-8a37-2f1c6f4b9d10',
        );
        const link = (url: string) => ({ url, method: 'get' as const });
        const detail: PartyDetail = {
            ...party(overdueFixture),
            actions: {},
            verification: {
                id: 'case-a',
                revision: 6,
                status: 'submitted',
                purpose: 'investor',
                submitted_at: '2026-10-06T08:00:00+00:00',
                account: { name: 'Marie Mugisha', email: 'marie@example.rw' },
                date_of_birth: '01 / 05 / 1990',
                id_type: 'national_id',
                id_number: '1199080012345678',
                decision: null,
                documents: [
                    {
                        id: 'doc-front',
                        slot: 'front',
                        filename: 'front.png',
                        media_type: 'image/png',
                        size_bytes: 1500,
                        sha256: 'b'.repeat(64),
                        uploaded_at: '2026-10-06T07:10:00+00:00',
                        current: true,
                        link: link(
                            '/admin/investor-verifications/case-a/documents/doc-front',
                        ),
                        view: link(
                            '/admin/investor-verifications/case-a/documents/doc-front?disposition=inline',
                        ),
                    },
                ],
                history: [
                    {
                        revision: 6,
                        status: 'submitted',
                        command: 'verification.submit',
                        reason: null,
                        at: '2026-10-06T08:00:00+00:00',
                    },
                ],
                links: { close: link('/admin/investors') },
                actions: {
                    approve: {
                        url: '/admin/investor-verifications/case-a/approve',
                        method: 'post',
                    },
                },
            },
        };
        const { user } = renderWithUser(
            <AdminParties {...props(overdueFixture)} party={detail} />,
        );

        expect(screen.getByRole('tab', { name: 'Controls' })).toHaveAttribute(
            'aria-selected',
            'true',
        );
        const submission = screen.getByRole('region', {
            name: 'Identity submission',
        });
        expect(
            within(submission).getByRole('button', { name: 'View ID front' }),
        ).toBeInTheDocument();
        expect(
            within(submission).queryByRole('button', { name: 'Reject' }),
        ).not.toBeInTheDocument();

        await user.click(
            within(submission).getByRole('button', { name: 'Approve' }),
        );
        const stage = screen.getByRole('form', {
            name: 'Approve this identity',
        });
        await user.type(
            within(stage).getByRole('textbox'),
            'Photo, number and selfie match.',
        );
        await user.click(
            within(stage).getByRole('button', { name: 'Approve identity' }),
        );

        expect(inertia.posts).toEqual([
            {
                url: '/admin/investor-verifications/case-a/approve',
                data: {
                    reason: 'Photo, number and selfie match.',
                    request_id: '9b2f6f5c-6c1e-4f2b-8a37-2f1c6f4b9d10',
                    expected_revision: 6,
                    return_to: 'directory',
                },
            },
        ]);
    });

    it('shows a waiting submission read-only with its automated checks, age and a link to decide it in Users', () => {
        const base = party(overdueFixture);
        const detail: PartyDetail = {
            ...base,
            actions: {},
            verification: {
                id: 'case-b',
                revision: 6,
                status: 'submitted',
                purpose: 'investor',
                submitted_at: '2026-10-06T08:00:00+00:00',
                account: { name: 'Walk Three', email: 'walk3@example.test' },
                date_of_birth: '05 / 05 / 1990',
                id_type: 'national_id',
                id_number: '1200180012345678',
                age: 36,
                checks: [
                    { key: 'age', outcome: 'passed' },
                    { key: 'id_birth_year', outcome: 'flagged' },
                ],
                decide: {
                    url: '/admin/users?q=walk3%40example.test',
                    method: 'get',
                },
                decision: null,
                documents: [],
                history: [],
                links: { close: { url: '/admin/investors', method: 'get' } },
                actions: {},
            },
        };
        renderWithUser(
            <AdminParties {...props(overdueFixture)} party={detail} />,
        );

        const submission = screen.getByRole('region', {
            name: 'Identity submission',
        });
        const checks = within(submission).getByRole('region', {
            name: 'Automated checks',
        });
        expect(checks).toHaveTextContent('Age 18 or overPassed');
        expect(checks).toHaveTextContent(
            'Birth year in the ID number matches the date of birthCheck this',
        );
        expect(submission).toHaveTextContent('36 years');
        expect(
            within(submission).queryByRole('button', { name: 'Approve' }),
        ).not.toBeInTheDocument();
        expect(
            within(submission).getByRole('link', { name: 'Open in Users' }),
        ).toHaveAttribute('href', '/admin/users?q=walk3%40example.test');
    });

    it('opens a live investor without a waiting submission on Overview', () => {
        renderWithUser(
            <AdminParties
                {...props(overdueFixture)}
                party={{ ...party(overdueFixture), verification: null }}
            />,
        );

        expect(screen.getByRole('tab', { name: 'Overview' })).toHaveAttribute(
            'aria-selected',
            'true',
        );
    });

    it('verifies or rejects an Audit Partner licence with a reason', async () => {
        const { user } = renderWithUser(
            <AdminParties {...props(licenceFixture)} />,
        );

        expect(screen.getByText('Nothing here yet.')).toBeInTheDocument();
        await user.click(screen.getByRole('tab', { name: 'Controls' }));
        const licence = screen.getByRole('region', {
            name: 'ICPAR licence & verification',
        });

        expect(within(licence).getByText('ICPAR-M-2231')).toBeInTheDocument();
        expect(within(licence).getByText('Pending')).toBeInTheDocument();
        await user.click(
            within(licence).getByRole('button', { name: '✓ Verify licence' }),
        );
        expect(
            screen.getByRole('form', {
                name: 'Verify licence for Claude Mukamana, CPA',
            }),
        ).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Cancel' }));
        await user.click(
            within(licence).getByRole('button', { name: 'Reject' }),
        );
        expect(
            screen.getByRole('form', {
                name: 'Reject licence for Claude Mukamana, CPA',
            }),
        ).toBeInTheDocument();
    });

    it("shows an Audit Partner's districts, weekly limit and registered address, with no office to verify", async () => {
        const fixture = props(licenceFixture);

        fixture.party = {
            ...party(licenceFixture),
            coverage: {
                accepting: true,
                districts: ['Gasabo', 'Kicukiro', 'Nyarugenge'],
                max_jobs_per_week: 4,
                address: {
                    province: 'Kigali City',
                    district: 'Gasabo',
                    sector: 'Kacyiru',
                    cell: 'Kamatamu',
                    street: 'KG 7 Ave',
                },
                address_line: 'KG 7 Ave, Kamatamu, Kacyiru, Gasabo',
            },
        };
        const { user } = renderWithUser(<AdminParties {...fixture} />);

        await user.click(screen.getByRole('tab', { name: 'Controls' }));
        const coverage = screen.getByRole('region', {
            name: 'Dispatch coverage',
        });

        expect(coverage).toHaveTextContent('Accepting audits');
        expect(coverage).toHaveTextContent('Gasabo, Kicukiro, Nyarugenge');
        expect(coverage).toHaveTextContent('Max jobs per week4');
        expect(coverage).toHaveTextContent(
            'KG 7 Ave, Kamatamu, Kacyiru, Gasabo',
        );
        expect(within(coverage).queryByRole('button')).not.toBeInTheDocument();
        expect(
            screen.queryByRole('region', { name: 'Registered office' }),
        ).not.toBeInTheDocument();
    });

    it('says when a paused partner has chosen no districts and given no address', async () => {
        const fixture = props(licenceFixture);

        fixture.party = {
            ...party(licenceFixture),
            coverage: {
                accepting: false,
                districts: [],
                max_jobs_per_week: 4,
                address: null,
                address_line: null,
            },
        };
        const { user } = renderWithUser(<AdminParties {...fixture} />);

        await user.click(screen.getByRole('tab', { name: 'Controls' }));
        const coverage = screen.getByRole('region', {
            name: 'Dispatch coverage',
        });

        expect(coverage).toHaveTextContent('Paused');
        expect(coverage).toHaveTextContent('None chosen yet');
        expect(coverage).toHaveTextContent('Not given yet');
    });

    it('leaves out a Business premises section: dispatch matches its district instead', async () => {
        const fixture = props(frozenFixture);

        fixture.party = party(frozenFixture);
        const { user } = renderWithUser(<AdminParties {...fixture} />);

        await user.click(screen.getByRole('tab', { name: 'Controls' }));

        expect(
            screen.queryByRole('region', { name: 'Business premises' }),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByRole('region', { name: 'Dispatch coverage' }),
        ).not.toBeInTheDocument();
    });

    const noStatements: StatementReview = {
        verified: false,
        coverage: {
            declared_month_count: 0,
            first_month: null,
            last_month: null,
        },
        reasons: ['STATEMENT_ORIGINAL_REQUIRED'],
        request: null,
    };
    const withAudit = (
        audit:
            | (Omit<BusinessAudit, 'statement_review'> & {
                  statement_review?: StatementReview;
              })
            | null,
    ) => {
        const fixture = props(frozenFixture);

        fixture.party = {
            ...party(frozenFixture),
            audit:
                audit === null
                    ? null
                    : {
                          ...audit,
                          statement_review:
                              audit.statement_review ?? noStatements,
                      },
        };

        return fixture;
    };
    const noAudit = {
        engagement: null,
        closed: false,
        request_flash: null,
        redispatch: null,
        withdraw: null,
        close: null,
        remedy: null,
        partners: NO_PARTNERS,
        declaration: null,
    };

    it("shows a Business's readiness requirements with their status and date (RDY-R03)", async () => {
        const fixture = props(frozenFixture);

        fixture.party = {
            ...party(frozenFixture),
            readiness: [
                {
                    code: 'C1',
                    status: 'met',
                    triggered_on: '2026-10-01',
                    due_on: null,
                    met_on: '2026-10-05',
                },
                {
                    code: 'F2',
                    status: 'overdue',
                    triggered_on: '2026-10-01',
                    due_on: '2026-11-01',
                    met_on: null,
                },
            ],
        };
        const { user } = renderWithUser(<AdminParties {...fixture} />);

        await user.click(screen.getByRole('tab', { name: 'Controls' }));
        const readiness = screen.getByRole('region', {
            name: 'Readiness requirements',
        });

        expect(readiness).toHaveTextContent('Tax and RSSB up to date');
        expect(readiness).toHaveTextContent('Met');
        expect(readiness).toHaveTextContent('Overdue');
        expect(within(readiness).getAllByRole('listitem')).toHaveLength(2);
    });

    it("shows a Business's raise monitors on Controls, and none when the server sends none (#821)", async () => {
        const fixture = props(frozenFixture);

        fixture.party = {
            ...party(frozenFixture),
            monitors: {
                prospectus: null,
                raise: {
                    open: [],
                    business_paused: false,
                    new_raise_refusal: 'RAISES_PAUSED',
                },
                repeat: null,
            },
        };
        const { user, unmount } = renderWithUser(<AdminParties {...fixture} />);

        await user.click(screen.getByRole('tab', { name: 'Controls' }));
        expect(
            screen.getByRole('region', {
                name: "Why a raise is or isn't live",
            }),
        ).toHaveTextContent(
            "New raises are paused across Rozine, so a new raise can't open.",
        );
        unmount();

        fixture.party = { ...party(frozenFixture), monitors: null };
        const { user: next } = renderWithUser(<AdminParties {...fixture} />);

        await next.click(screen.getByRole('tab', { name: 'Controls' }));
        expect(
            screen.queryByRole('region', {
                name: "Why a raise is or isn't live",
            }),
        ).not.toBeInTheDocument();
    });

    it('says when a Business has triggered no readiness requirement yet', async () => {
        const fixture = props(frozenFixture);

        fixture.party = { ...party(frozenFixture), readiness: [] };
        const { user } = renderWithUser(<AdminParties {...fixture} />);

        await user.click(screen.getByRole('tab', { name: 'Controls' }));

        expect(
            screen.getByRole('region', { name: 'Readiness requirements' }),
        ).toHaveTextContent('No readiness requirement has been triggered yet.');
    });

    it('says what a Business still lacks before its statements can be reviewed', async () => {
        const { user } = renderWithUser(
            <AdminParties
                {...withAudit({
                    ...noAudit,
                    statement_review: {
                        verified: false,
                        coverage: {
                            declared_month_count: 0,
                            first_month: null,
                            last_month: null,
                        },
                        reasons: [
                            'STATEMENT_ORIGINAL_REQUIRED',
                            'AUDIT_ENGAGEMENT_OPEN',
                        ],
                        request: null,
                    },
                })}
            />,
        );

        await user.click(screen.getByRole('tab', { name: 'Controls' }));
        const audit = screen.getByRole('region', { name: 'Audit' });

        expect(audit).toHaveTextContent('Statement review');
        expect(audit).toHaveTextContent('Not verified');
        expect(audit).toHaveTextContent(
            'No statement months are transcribed yet.',
        );
        expect(audit).toHaveTextContent(
            'The business hasn’t uploaded any statements yet.',
        );
        expect(audit).toHaveTextContent(
            'Another audit is open on this business. Request the review once it ends.',
        );
        expect(
            within(audit).queryByRole('button', {
                name: 'Request statement review',
            }),
        ).not.toBeInTheDocument();
    });

    it('requests a statement review bound to the readiness it shows', async () => {
        inertia.succeed = true;
        vi.spyOn(crypto, 'randomUUID').mockReturnValue(
            '7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d',
        );
        const binding = {
            expected_business_revision: 3,
            expected_mandate_version: 1,
            expected_evidence_revision: 2,
            transcription_id: '01jabcdefghjkmnpqrstvwxyz0',
            transcription_sha256: 'a'.repeat(64),
            readiness_sha256: 'b'.repeat(64),
        };
        const { user } = renderWithUser(
            <AdminParties
                {...withAudit({
                    ...noAudit,
                    statement_review: {
                        verified: false,
                        coverage: {
                            declared_month_count: 12,
                            first_month: '2025-10',
                            last_month: '2026-09',
                        },
                        reasons: [],
                        request: {
                            url: '/admin/businesses/biz_1/statement-review',
                            method: 'post',
                            binding,
                        },
                    },
                })}
            />,
        );

        await user.click(screen.getByRole('tab', { name: 'Controls' }));
        const audit = screen.getByRole('region', { name: 'Audit' });

        expect(audit).toHaveTextContent(
            '12 months transcribed, 2025-10 to 2026-09.',
        );
        expect(audit).toHaveTextContent(
            'The uploaded statements are ready for an Audit Partner to verify.',
        );
        await user.click(
            within(audit).getByRole('button', {
                name: 'Request statement review',
            }),
        );
        const form = within(audit).getByRole('form', {
            name: 'Request a statement review',
        });

        await user.type(
            within(form).getByLabelText('Reason'),
            'First review of the uploaded statements.',
        );
        await user.click(
            within(form).getByRole('button', { name: 'Request review' }),
        );

        expect(inertia.posts).toEqual([
            {
                url: '/admin/businesses/biz_1/statement-review',
                data: {
                    ...binding,
                    reason: 'First review of the uploaded statements.',
                    request_id: '7a6b5c4d-3e2f-4a1b-9c8d-7e6f5a4b3c2d',
                },
            },
        ]);
    });

    it('shows statements an Audit Partner has verified', async () => {
        const { user } = renderWithUser(
            <AdminParties
                {...withAudit({
                    ...noAudit,
                    statement_review: {
                        verified: true,
                        coverage: {
                            declared_month_count: 36,
                            first_month: '2023-10',
                            last_month: '2026-09',
                        },
                        reasons: ['STATEMENT_ALREADY_VERIFIED'],
                        request: null,
                    },
                })}
            />,
        );

        await user.click(screen.getByRole('tab', { name: 'Controls' }));
        const audit = screen.getByRole('region', { name: 'Audit' });

        expect(audit).toHaveTextContent('Verified by an Audit Partner');
        expect(audit).toHaveTextContent(
            'An Audit Partner has already verified these statements.',
        );
    });

    it('says one month transcribed in the singular', async () => {
        const { user } = renderWithUser(
            <AdminParties
                {...withAudit({
                    ...noAudit,
                    statement_review: {
                        verified: false,
                        coverage: {
                            declared_month_count: 1,
                            first_month: '2026-09',
                            last_month: '2026-09',
                        },
                        reasons: ['BUSINESS_VERIFICATION_REQUIRED'],
                        request: null,
                    },
                })}
            />,
        );

        await user.click(screen.getByRole('tab', { name: 'Controls' }));

        expect(screen.getByRole('region', { name: 'Audit' })).toHaveTextContent(
            '1 month transcribed, 2026-09 to 2026-09.',
        );
    });

    it('still counts the months when the range is not given', async () => {
        const { user } = renderWithUser(
            <AdminParties
                {...withAudit({
                    ...noAudit,
                    statement_review: {
                        verified: false,
                        coverage: {
                            declared_month_count: 2,
                            first_month: null,
                            last_month: null,
                        },
                        reasons: ['BUSINESS_VERIFICATION_REQUIRED'],
                        request: null,
                    },
                })}
            />,
        );

        await user.click(screen.getByRole('tab', { name: 'Controls' }));

        expect(screen.getByRole('region', { name: 'Audit' })).toHaveTextContent(
            '2 months transcribed',
        );
    });

    it('requests a Flash audit for a Business with no audit open', async () => {
        inertia.succeed = true;
        vi.spyOn(crypto, 'randomUUID').mockReturnValue(
            '4d3e2f1a-5b6c-4d7e-8f90-1a2b3c4d5e6f',
        );
        const { user } = renderWithUser(
            <AdminParties
                {...withAudit({
                    engagement: null,
                    closed: false,
                    request_flash: {
                        url: '/admin/businesses/biz_1/flash-audit',
                        method: 'post',
                    },
                    redispatch: null,
                    withdraw: null,
                    close: null,
                    remedy: null,
                    partners: NO_PARTNERS,
                    declaration: null,
                })}
            />,
        );

        await user.click(screen.getByRole('tab', { name: 'Controls' }));
        const audit = screen.getByRole('region', { name: 'Audit' });

        expect(audit).toHaveTextContent('No audit is open on this business.');
        await user.click(
            within(audit).getByRole('button', { name: 'Request Flash audit' }),
        );
        let form = within(audit).getByRole('form', {
            name: 'Request a Flash audit',
        });

        expect(form).toHaveTextContent('The business is not told in advance.');
        expect(
            within(form).getByRole('button', { name: 'Request Flash audit' }),
        ).toBeDisabled();
        await user.click(within(form).getByRole('button', { name: 'Cancel' }));
        expect(within(audit).queryByRole('form')).not.toBeInTheDocument();
        await user.click(
            within(audit).getByRole('button', { name: 'Request Flash audit' }),
        );
        form = within(audit).getByRole('form', {
            name: 'Request a Flash audit',
        });
        await user.type(
            within(form).getByLabelText('Reason'),
            'Unusual movement this week.',
        );
        await user.click(
            within(form).getByRole('button', { name: 'Request Flash audit' }),
        );

        expect(inertia.posts).toEqual([
            {
                url: '/admin/businesses/biz_1/flash-audit',
                data: {
                    reason: 'Unusual movement this week.',
                    request_id: '4d3e2f1a-5b6c-4d7e-8f90-1a2b3c4d5e6f',
                },
            },
        ]);
        expect(within(audit).queryByRole('form')).not.toBeInTheDocument();
    });

    it('redispatches an audit that waits on Audit Operations and keeps the form open on a refusal', async () => {
        inertia.errors = {
            reason: 'This audit changed since you opened it. Review it again.',
        };
        vi.spyOn(crypto, 'randomUUID').mockReturnValue(
            '5e4f3a2b-6c7d-4e8f-9a01-2b3c4d5e6f70',
        );
        const { user } = renderWithUser(
            <AdminParties
                {...withAudit({
                    engagement: {
                        id: 'aud_1',
                        kind: 'flash',
                        status: 'operations',
                        revision: 2,
                        attempt: 1,
                        operations_reason: 'AUDIT_PARTNER_AVAILABLE',
                        due_at: null,
                        overdue: false,
                        requested_at: '2026-10-30T11:42:00Z',
                        partner: null,
                        offered_at: null,
                        accept_by: null,
                        accepted_at: null,
                        tried: 0,
                    },
                    closed: false,
                    request_flash: null,
                    redispatch: {
                        url: '/admin/businesses/biz_1/audits/aud_1/redispatch',
                        method: 'post',
                    },
                    withdraw: null,
                    close: null,
                    remedy: null,
                    partners: NO_PARTNERS,
                    declaration: null,
                })}
            />,
        );

        await user.click(screen.getByRole('tab', { name: 'Controls' }));
        const audit = screen.getByRole('region', { name: 'Audit' });

        expect(audit).toHaveTextContent('Flash audit · 24-hour deadline');
        expect(
            within(audit).getByText('With Audit Operations'),
        ).toBeInTheDocument();
        expect(audit).toHaveTextContent(
            'An Audit Partner who accepts this business’s district can take this audit now.',
        );
        expect(audit).toHaveTextContent('Dispatch attempts used: 1 of 3.');
        expect(
            within(audit).queryByRole('button', {
                name: 'Request Flash audit',
            }),
        ).not.toBeInTheDocument();
        await user.click(
            within(audit).getByRole('button', { name: 'Redispatch' }),
        );
        const form = within(audit).getByRole('form', {
            name: 'Redispatch this audit',
        });
        const reason = within(form).getByLabelText('Reason');

        expect(reason).toHaveAttribute('aria-invalid', 'true');
        await user.type(reason, 'A partner near the business was approved.');
        await user.click(
            within(form).getByRole('button', { name: 'Redispatch' }),
        );

        expect(inertia.posts).toEqual([
            {
                url: '/admin/businesses/biz_1/audits/aud_1/redispatch',
                data: {
                    reason: 'A partner near the business was approved.',
                    request_id: '5e4f3a2b-6c7d-4e8f-9a01-2b3c4d5e6f70',
                    expected_revision: 2,
                },
            },
        ]);
        expect(form).toHaveTextContent(
            'This audit changed since you opened it. Review it again.',
        );
    });

    it('names a statement review for what it checks and offers withdraw while it waits on Operations', async () => {
        const { user } = renderWithUser(
            <AdminParties
                {...withAudit({
                    engagement: {
                        id: 'aud_1',
                        kind: 'statement_review',
                        status: 'operations',
                        revision: 2,
                        attempt: 0,
                        operations_reason: 'AUDIT_DISTRICT_MISSING',
                        due_at: null,
                        overdue: false,
                        requested_at: '2026-10-30T11:42:00Z',
                        partner: null,
                        offered_at: null,
                        accept_by: null,
                        accepted_at: null,
                        tried: 0,
                    },
                    closed: false,
                    request_flash: null,
                    redispatch: null,
                    withdraw: {
                        url: '/admin/businesses/biz_1/audits/aud_1/withdraw',
                        method: 'post',
                    },
                    close: {
                        url: '/admin/businesses/biz_1/audits/aud_1/close',
                        method: 'post',
                    },
                    remedy: null,
                    partners: NO_PARTNERS,
                    declaration: null,
                })}
            />,
        );

        await user.click(screen.getByRole('tab', { name: 'Controls' }));
        const audit = screen.getByRole('region', { name: 'Audit' });

        expect(audit).toHaveTextContent('Statement review');
        expect(audit).not.toHaveTextContent('Monthly audit');
        expect(
            within(audit).getByRole('button', { name: 'Withdraw' }),
        ).toBeInTheDocument();
    });

    it('shows the latest on-site Flash visit with its outcome, findings, timeline and photos', async () => {
        const visit = {
            id: 'v1',
            revision: 7,
            step: 'sealed' as const,
            outcome: 'fail' as const,
            check_in: {
                at: '2026-10-30T09:00:00Z',
                accuracy_m: 12,
                latitude: -1.9441,
                longitude: 30.0619,
            },
            fieldwork: {
                stock_counted: '500000',
                stock_declared: '900000',
                stock_note: 'Sold off.',
                ledgers: 'exceptions' as const,
                ledgers_note: 'Missing book.',
            },
            difference: '-400000',
            photos: [
                {
                    id: 'p1',
                    label: 'stock' as const,
                    captured_at: '2026-10-30T09:10:00Z',
                    distance_m: 3,
                    url: '/admin/audit-assignments/aud_1/visit/photos/p1',
                },
            ],
            open_items: {},
            findings: {
                outcome: 'fail' as const,
                summary: 'The shop holds a fraction of its recorded stock.',
            },
            no_access: null,
            timeline: [
                { step: 'checked_in' as const, at: '2026-10-30T09:00:00Z' },
                { step: 'sealed' as const, at: '2026-10-30T10:00:00Z' },
            ],
            sealed_at: '2026-10-30T10:00:00Z',
            seal_sha256: 'a'.repeat(64),
            actions: null,
        };
        const { user, unmount } = renderWithUser(
            <AdminParties
                {...withAudit({ ...noAudit, visit, red_flag: true })}
            />,
        );

        await user.click(screen.getByRole('tab', { name: 'Controls' }));
        let audit = screen.getByRole('region', { name: 'Audit' });

        expect(audit).toHaveTextContent('On-site visit');
        expect(audit).toHaveTextContent('Fail');
        expect(audit).toHaveTextContent(
            'The shop holds a fraction of its recorded stock.',
        );
        expect(audit).toHaveTextContent(/Checked in .*Sealed /u);
        /* A failed visit leaves the business escalated, with what staff do next (#924). */
        expect(within(audit).getByRole('alert')).toHaveTextContent(
            /^Flash audit red flagEscalated · needs action.*sealed this visit as a fail.*What happens next/u,
        );
        expect(audit).not.toHaveTextContent(
            'No audit is open on this business',
        );
        expect(screen.getAllByText('Audit red flag').length).toBeGreaterThan(0);
        /* The stock count and ledger check read as their own lines. */
        expect(audit).toHaveTextContent(
            'Stock count: counted RWF 500,000, declared RWF 900,000, difference RWF -400,000 · Sold off.',
        );
        expect(audit).toHaveTextContent(
            'Ledgers and statements: I found exceptions · Missing book.',
        );
        expect(
            within(audit).getByRole('img', { name: /^Stock photo taken at /u }),
        ).toHaveAttribute(
            'src',
            '/admin/audit-assignments/aud_1/visit/photos/p1',
        );
        unmount();

        const view = renderWithUser(
            <AdminParties
                {...withAudit({
                    ...noAudit,
                    visit: {
                        ...visit,
                        step: 'checked_in',
                        outcome: null,
                        photos: [],
                        findings: null,
                        fieldwork: {
                            stock_counted: null,
                            stock_declared: null,
                            stock_note: '',
                            ledgers: null,
                            ledgers_note: '',
                        },
                        difference: null,
                        timeline: [visit.timeline[0]!],
                    },
                })}
            />,
        );
        await view.user.click(screen.getByRole('tab', { name: 'Controls' }));
        audit = screen.getByRole('region', { name: 'Audit' });
        expect(audit).toHaveTextContent('Checked in');
        expect(within(audit).queryByRole('img')).not.toBeInTheDocument();
        expect(audit).not.toHaveTextContent('Stock count');
        /* No red flag on record, no badge. */
        expect(screen.queryByText('Audit red flag')).not.toBeInTheDocument();
        view.unmount();

        const utils = renderWithUser(
            <AdminParties
                {...withAudit({
                    ...noAudit,
                    visit: {
                        ...visit,
                        outcome: 'no_access',
                        photos: [],
                        fieldwork: {
                            stock_counted: '120000',
                            stock_declared: null,
                            stock_note: '',
                            ledgers: 'reconciled' as const,
                            ledgers_note: '',
                        },
                        difference: null,
                        findings: { outcome: 'pass', summary: '' },
                        no_access: {
                            reason: 'refused',
                            note: 'The manager refused entry.',
                            at: '2026-10-30T09:30:00Z',
                        },
                    },
                })}
            />,
        );
        await utils.user.click(screen.getByRole('tab', { name: 'Controls' }));
        expect(screen.getByRole('region', { name: 'Audit' })).toHaveTextContent(
            'I was refused entry: The manager refused entry.',
        );
        expect(screen.getByRole('region', { name: 'Audit' })).toHaveTextContent(
            'Stock count: counted RWF 120,000, declared —, difference —Ledgers and statements: They agree with the statements',
        );
        expect(
            within(screen.getByRole('region', { name: 'Audit' })).getByRole(
                'alert',
            ),
        ).toHaveTextContent('could not get into the business');
        /* A visit that could not get in gets its own next steps (#924). */
        expect(screen.getByRole('region', { name: 'Audit' })).toHaveTextContent(
            'Request another Flash audit for a time the business is open.',
        );
        utils.unmount();

        /* Earlier visits stay reachable with their photos, and keep the red flag, once a newer visit starts. */
        const { user: repeatUser } = renderWithUser(
            <AdminParties
                {...withAudit({
                    ...noAudit,
                    visit: {
                        ...visit,
                        id: 'v2',
                        step: 'checked_in',
                        outcome: null,
                        photos: [],
                        findings: null,
                        sealed_at: null,
                        timeline: [visit.timeline[0]!],
                    },
                    past_visits: [
                        visit,
                        {
                            ...visit,
                            id: null,
                            step: 'checked_in',
                            outcome: null,
                            photos: [],
                            findings: null,
                            sealed_at: null,
                        },
                    ],
                    red_flag: true,
                })}
            />,
        );
        await repeatUser.click(screen.getByRole('tab', { name: 'Controls' }));
        const region = screen.getByRole('region', { name: 'Audit' });
        expect(region).toHaveTextContent('Earlier visits (2)');
        expect(within(region).getByText(/^Fail · /u)).toBeInTheDocument();
        expect(
            within(region).getByRole('img', {
                name: /^Stock photo taken at /u,
            }),
        ).toBeInTheDocument();
        expect(screen.getAllByText('Audit red flag').length).toBeGreaterThan(0);
        expect(within(region).queryByRole('alert')).not.toBeInTheDocument();
    });

    it('says when an audit can no longer be redispatched and shows an accepted audit without actions', async () => {
        const { user, unmount } = renderWithUser(
            <AdminParties
                {...withAudit({
                    engagement: {
                        id: 'aud_1',
                        kind: 'routine',
                        status: 'operations',
                        revision: 4,
                        attempt: 3,
                        operations_reason: 'AUDIT_DISPATCH_EXHAUSTED',
                        due_at: null,
                        overdue: false,
                        requested_at: '2026-10-30T11:42:00Z',
                        partner: null,
                        offered_at: null,
                        accept_by: null,
                        accepted_at: null,
                        tried: 0,
                    },
                    closed: false,
                    request_flash: null,
                    redispatch: null,
                    withdraw: null,
                    close: {
                        url: '/admin/businesses/biz_1/audits/aud_1/close',
                        method: 'post',
                    },
                    remedy: null,
                    partners: NO_PARTNERS,
                    declaration: null,
                })}
            />,
        );

        await user.click(screen.getByRole('tab', { name: 'Controls' }));
        let audit = screen.getByRole('region', { name: 'Audit' });

        expect(audit).toHaveTextContent('Monthly audit');
        expect(audit).toHaveTextContent(
            'this audit can no longer be redispatched',
        );
        expect(
            within(audit)
                .getAllByRole('button')
                .map((button) => button.textContent),
        ).toEqual(['Close permanently']);
        unmount();

        const view = renderWithUser(
            <AdminParties
                {...withAudit({
                    engagement: {
                        id: 'aud_2',
                        kind: 'flash',
                        status: 'accepted',
                        revision: 2,
                        attempt: null,
                        operations_reason: null,
                        due_at: '2026-10-31T11:42:00Z',
                        overdue: true,
                        requested_at: '2026-10-30T11:42:00Z',
                        partner: null,
                        offered_at: null,
                        accept_by: null,
                        accepted_at: null,
                        tried: 0,
                    },
                    closed: false,
                    request_flash: null,
                    redispatch: null,
                    withdraw: null,
                    close: null,
                    remedy: null,
                    partners: NO_PARTNERS,
                    declaration: null,
                })}
            />,
        );

        await view.user.click(screen.getByRole('tab', { name: 'Controls' }));
        audit = screen.getByRole('region', { name: 'Audit' });
        expect(within(audit).getByText('Overdue')).toBeInTheDocument();
        expect(
            within(audit).queryByText('Accepted by a partner'),
        ).not.toBeInTheDocument();
        expect(within(audit).getByRole('alert')).toHaveTextContent(
            /^The 24-hour deadline passed on 31 Oct 2026 · 13:42 without a sealed report\. A Flash audit must be completed within 24 hours, so this one is in breach\./u,
        );
        expect(within(audit).queryByRole('button')).not.toBeInTheDocument();
    });

    it('says no partner accepts the district, links to the partners, and closes the audit', async () => {
        inertia.succeed = true;
        vi.spyOn(crypto, 'randomUUID').mockReturnValue(
            '6f5e4d3c-7b8a-4c9d-8e0f-3a4b5c6d7e8f',
        );
        const { user } = renderWithUser(
            <AdminParties
                {...withAudit({
                    engagement: {
                        id: 'aud_1',
                        kind: 'flash',
                        status: 'operations',
                        revision: 3,
                        attempt: 0,
                        operations_reason: 'AUDIT_NO_PARTNER_IN_DISTRICT',
                        due_at: null,
                        overdue: false,
                        requested_at: '2026-10-30T11:42:00Z',
                        partner: null,
                        offered_at: null,
                        accept_by: null,
                        accepted_at: null,
                        tried: 0,
                    },
                    closed: false,
                    request_flash: null,
                    redispatch: null,
                    withdraw: null,
                    close: {
                        url: '/admin/businesses/biz_1/audits/aud_1/close',
                        method: 'post',
                    },
                    remedy: { url: '/admin/auditors', method: 'get' },
                    partners: NO_PARTNERS,
                    declaration: null,
                })}
            />,
        );

        await user.click(screen.getByRole('tab', { name: 'Controls' }));
        const audit = screen.getByRole('region', { name: 'Audit' });

        expect(audit).toHaveTextContent(
            'No Audit Partner accepts audits in this business’s district.',
        );
        expect(
            within(audit).getByRole('link', { name: 'Open Audit Partners' }),
        ).toHaveAttribute('href', '/admin/auditors');
        /* Close is permanent, so it sits apart from the other actions with a warning (#506). */
        expect(audit).toHaveTextContent(
            'Closing is permanent: it ends this audit and this business can never be audited again.',
        );
        await user.click(
            within(audit).getByRole('button', { name: 'Close permanently' }),
        );
        const form = within(audit).getByRole('form', {
            name: 'Close this audit',
        });

        expect(form).toHaveTextContent(
            'Closing ends this audit without a report and can’t be undone. This business can never be audited again',
        );
        expect(
            within(audit).queryByRole('button', { name: 'Redispatch' }),
        ).not.toBeInTheDocument();
        await user.type(
            within(form).getByLabelText('Reason'),
            'The business stopped trading.',
        );
        await user.click(
            within(form).getByRole('button', { name: 'Close audit' }),
        );

        expect(inertia.posts).toEqual([
            {
                url: '/admin/businesses/biz_1/audits/aud_1/close',
                data: {
                    reason: 'The business stopped trading.',
                    request_id: '6f5e4d3c-7b8a-4c9d-8e0f-3a4b5c6d7e8f',
                    expected_revision: 3,
                },
            },
        ]);
        expect(
            within(audit).queryByRole('form', { name: 'Close this audit' }),
        ).not.toBeInTheDocument();
        expect(within(audit).getByRole('status')).toHaveTextContent(
            'Audit closed. This business can no longer be audited.',
        );
    });

    it('withdraws an overdue Flash audit its partner accepted, without closing the business to audits (#489)', async () => {
        inertia.succeed = true;
        vi.spyOn(crypto, 'randomUUID').mockReturnValue(
            '6f5e4d3c-7b8a-4c9d-8e0f-3a4b5c6d7e8f',
        );
        const { user } = renderWithUser(
            <AdminParties
                {...withAudit({
                    engagement: {
                        id: 'aud_2',
                        kind: 'flash',
                        status: 'accepted',
                        revision: 2,
                        attempt: null,
                        operations_reason: null,
                        due_at: '2026-10-31T11:42:00Z',
                        overdue: true,
                        requested_at: '2026-10-30T11:42:00Z',
                        partner: null,
                        offered_at: null,
                        accept_by: null,
                        accepted_at: null,
                        tried: 0,
                    },
                    closed: false,
                    request_flash: null,
                    redispatch: null,
                    withdraw: {
                        url: '/admin/businesses/biz_1/audits/aud_2/withdraw',
                        method: 'post',
                    },
                    close: null,
                    remedy: null,
                    partners: NO_PARTNERS,
                    declaration: null,
                })}
            />,
        );

        await user.click(screen.getByRole('tab', { name: 'Controls' }));
        const audit = screen.getByRole('region', { name: 'Audit' });
        expect(
            within(audit).queryByRole('button', { name: 'Close permanently' }),
        ).not.toBeInTheDocument();
        await user.click(
            within(audit).getByRole('button', { name: 'Withdraw' }),
        );
        const form = within(audit).getByRole('form', {
            name: 'Withdraw this audit',
        });

        expect(form).toHaveTextContent(
            'Only this audit ends: a new Flash audit or statement review can be requested for the business afterwards.',
        );
        await user.type(
            within(form).getByLabelText('Reason'),
            'No report by the deadline.',
        );
        await user.click(
            within(form).getByRole('button', { name: 'Withdraw audit' }),
        );

        expect(inertia.posts).toEqual([
            {
                url: '/admin/businesses/biz_1/audits/aud_2/withdraw',
                data: {
                    reason: 'No report by the deadline.',
                    request_id: '6f5e4d3c-7b8a-4c9d-8e0f-3a4b5c6d7e8f',
                    expected_revision: 2,
                },
            },
        ]);
        /* The withdrawal is confirmed in place until another action opens (#506). */
        expect(within(audit).getByRole('status')).toHaveTextContent(
            'Audit withdrawn. You can request a new one.',
        );
        await user.click(
            within(audit).getByRole('button', { name: 'Withdraw' }),
        );
        expect(within(audit).queryByRole('status')).not.toBeInTheDocument();
    });

    it('holds the Flash audit request while it is being sent', async () => {
        inertia.processing = true;
        const { user } = renderWithUser(
            <AdminParties
                {...withAudit({
                    engagement: null,
                    closed: false,
                    request_flash: {
                        url: '/admin/businesses/biz_1/flash-audit',
                        method: 'post',
                    },
                    redispatch: null,
                    withdraw: null,
                    close: null,
                    remedy: null,
                    partners: NO_PARTNERS,
                    declaration: null,
                })}
            />,
        );

        await user.click(screen.getByRole('tab', { name: 'Controls' }));
        const audit = screen.getByRole('region', { name: 'Audit' });

        await user.click(
            within(audit).getByRole('button', { name: 'Request Flash audit' }),
        );
        const send = within(
            within(audit).getByRole('form', { name: 'Request a Flash audit' }),
        ).getByRole('button', { name: 'Request Flash audit' });

        expect(send).toBeDisabled();
        expect(send).toHaveAttribute('aria-busy', 'true');
    });

    it('shows who a Flash audit is offered to, their deadline and the 24-hour clock', async () => {
        const clock = vi
            .spyOn(Date, 'now')
            .mockReturnValue(Date.parse('2026-10-30T14:12:00Z'));
        const { user } = renderWithUser(
            <AdminParties
                {...withAudit({
                    engagement: {
                        id: 'aud_1',
                        kind: 'flash',
                        status: 'offered',
                        revision: 1,
                        attempt: null,
                        operations_reason: null,
                        due_at: '2026-10-31T11:42:00Z',
                        overdue: false,
                        requested_at: '2026-10-30T11:42:00Z',
                        partner: 'Sticity Kirui',
                        offered_at: '2026-10-30T11:42:00Z',
                        accept_by: '2026-10-30T12:42:00Z',
                        accepted_at: null,
                        tried: 1,
                    },
                    closed: false,
                    request_flash: null,
                    redispatch: null,
                    withdraw: null,
                    close: null,
                    remedy: null,
                    partners: NO_PARTNERS,
                    declaration: null,
                })}
            />,
        );

        await user.click(screen.getByRole('tab', { name: 'Controls' }));
        const audit = screen.getByRole('region', { name: 'Audit' });

        expect(audit).toHaveTextContent('What happens next');
        expect(audit).toHaveTextContent('Requested');
        expect(audit).toHaveTextContent(
            'Offered to Sticity Kirui, who has been emailed and sees it on their Auditor Home.',
        );
        expect(audit).toHaveTextContent('Report sealed by');
        expect(audit).toHaveTextContent('21h 30m left on the 24-hour clock');
        expect(audit).toHaveTextContent('Offered to 1 partner so far.');
        clock.mockRestore();
    });

    it('says when the partner accepted it, and when the 24-hour clock ran out', async () => {
        const clock = vi
            .spyOn(Date, 'now')
            .mockReturnValue(Date.parse('2026-10-31T12:00:00Z'));
        const { user } = renderWithUser(
            <AdminParties
                {...withAudit({
                    engagement: {
                        id: 'aud_1',
                        kind: 'flash',
                        status: 'accepted',
                        revision: 2,
                        attempt: null,
                        operations_reason: null,
                        due_at: '2026-10-31T11:42:00Z',
                        overdue: true,
                        requested_at: '2026-10-30T11:42:00Z',
                        partner: 'Sticity Kirui',
                        offered_at: '2026-10-30T11:42:00Z',
                        accept_by: null,
                        accepted_at: '2026-10-30T12:00:00Z',
                        tried: 1,
                    },
                    closed: false,
                    request_flash: null,
                    redispatch: null,
                    withdraw: null,
                    close: null,
                    remedy: null,
                    partners: NO_PARTNERS,
                    declaration: null,
                })}
            />,
        );

        await user.click(screen.getByRole('tab', { name: 'Controls' }));
        const audit = screen.getByRole('region', { name: 'Audit' });

        expect(audit).toHaveTextContent('Accepted by Sticity Kirui on');
        expect(audit).toHaveTextContent('The 24-hour clock has run out');
        clock.mockRestore();
    });

    it('counts the partners who can and cannot take the audit, groups why, and filters by reason or name', async () => {
        const { user } = renderWithUser(
            <AdminParties
                {...withAudit({
                    engagement: {
                        id: 'aud_1',
                        kind: 'flash',
                        status: 'operations',
                        revision: 1,
                        attempt: 1,
                        operations_reason: 'AUDIT_NO_ELIGIBLE_PARTNER',
                        due_at: null,
                        overdue: false,
                        requested_at: '2026-10-30T11:42:00Z',
                        partner: null,
                        offered_at: null,
                        accept_by: null,
                        accepted_at: null,
                        tried: 0,
                    },
                    closed: false,
                    request_flash: null,
                    redispatch: null,
                    withdraw: null,
                    close: {
                        url: '/admin/businesses/biz_1/audits/aud_1/close',
                        method: 'post',
                    },
                    remedy: null,
                    partners: {
                        total: 42,
                        can_take: 0,
                        cannot_take: 42,
                        reasons: [
                            { code: 'AUDITOR_UNAVAILABLE', count: 30 },
                            { code: 'AUDITOR_CONFLICT', count: 12 },
                        ],
                        items: [],
                        matched: 0,
                        search: '',
                        reason: null,
                    },
                    declaration: null,
                })}
            />,
        );

        await user.click(screen.getByRole('tab', { name: 'Controls' }));
        const audit = screen.getByRole('region', { name: 'Audit' });

        expect(audit).toHaveTextContent('Audit Partners in this district');
        expect(audit).toHaveTextContent('0 can take it · 42 can’t');
        expect(audit).toHaveTextContent(
            'No partner can take it now. Pick a reason above',
        );
        const reasons = within(audit).getByRole('group', {
            name: 'Why partners can’t take it',
        });

        expect(within(reasons).getAllByRole('button')).toHaveLength(2);
        await user.click(
            within(reasons).getByRole('button', {
                name: 'They paused “Accepting audits”. 30',
            }),
        );
        expect(inertia.visits.at(-1)).toContain(
            'partner_reason=AUDITOR_UNAVAILABLE',
        );
        expect(inertia.visitOptions.at(-1)).toMatchObject({
            preserveState: true,
            preserveScroll: true,
        });
        await user.type(
            within(audit).getByRole('searchbox', {
                name: 'Search partners by name',
            }),
            'Bosco',
        );
        await user.click(within(audit).getByRole('button', { name: 'Find' }));
        expect(inertia.visits.at(-1)).toContain('partner_q=Bosco');
    });

    it('lists the partners a reason picks with why each is held back, and shows the current partner’s declaration', async () => {
        const { user } = renderWithUser(
            <AdminParties
                {...withAudit({
                    engagement: null,
                    closed: false,
                    request_flash: null,
                    redispatch: null,
                    withdraw: null,
                    close: null,
                    remedy: null,
                    partners: {
                        total: 3,
                        can_take: 1,
                        cannot_take: 2,
                        reasons: [{ code: 'AUDITOR_BLOCKED', count: 2 }],
                        items: [
                            {
                                party_id: 'party_a',
                                name: 'Amina Uwase',
                                declared: true,
                                blockers: ['AUDITOR_BLOCKED'],
                            },
                        ],
                        matched: 2,
                        search: '',
                        reason: 'AUDITOR_BLOCKED',
                    },
                    declaration: {
                        business_id: 'biz_1',
                        business: 'Kivu Harvest',
                        revision: 2,
                        current: true,
                        answers: {
                            financial_interest: false,
                            role_tie: false,
                            family_or_business: false,
                            other: false,
                        },
                        conflict: false,
                        blocked: false,
                        flagged: false,
                        versions: [
                            {
                                revision: 2,
                                kind: 'confirmed',
                                source: 'partner',
                                answers: {
                                    financial_interest: false,
                                    role_tie: false,
                                    family_or_business: false,
                                    other: false,
                                },
                                note: 'Confirmed nothing has changed.',
                                at: '2026-12-04T08:00:00Z',
                                by: 'Sticity Kirui',
                            },
                        ],
                        rulings: [],
                    },
                })}
            />,
        );

        await user.click(screen.getByRole('tab', { name: 'Controls' }));
        const audit = screen.getByRole('region', { name: 'Audit' });

        expect(audit).toHaveTextContent('Showing 1 of 2 matching partners.');
        expect(audit).toHaveTextContent('Amina Uwase');
        expect(audit).toHaveTextContent(
            'Compliance blocked them from this business.',
        );
        expect(audit).toHaveTextContent('Has declared their independence here');
        expect(
            within(audit).getByRole('button', {
                name: 'Compliance blocked them from this business. 2',
            }),
        ).toHaveAttribute('aria-pressed', 'true');
        expect(audit).toHaveTextContent('No conflict');
        expect(audit).toHaveTextContent('1 version');
        await user.click(
            within(audit).getByRole('button', {
                name: 'Compliance blocked them from this business. 2',
            }),
        );
        expect(inertia.visits.at(-1)).not.toContain('partner_reason');
        await user.click(within(audit).getByRole('button', { name: 'Clear' }));
        expect(inertia.visits.at(-1)).not.toContain('partner_reason');
    });

    it('lists the partners who can take the audit when no reason or name is picked', async () => {
        const { user } = renderWithUser(
            <AdminParties
                {...withAudit({
                    engagement: null,
                    closed: false,
                    request_flash: null,
                    redispatch: null,
                    withdraw: null,
                    close: null,
                    remedy: null,
                    partners: {
                        total: 2,
                        can_take: 1,
                        cannot_take: 1,
                        reasons: [{ code: 'AUDITOR_BLOCKED', count: 1 }],
                        items: [
                            {
                                party_id: 'party_b',
                                name: 'Jean Bosco',
                                declared: false,
                                blockers: [],
                            },
                        ],
                        matched: 1,
                        search: '',
                        reason: null,
                    },
                    declaration: null,
                })}
            />,
        );

        await user.click(screen.getByRole('tab', { name: 'Controls' }));
        const audit = screen.getByRole('region', { name: 'Audit' });

        expect(audit).toHaveTextContent('Jean Bosco');
        expect(within(audit).getByText('Can take it')).toBeInTheDocument();
        expect(audit).toHaveTextContent(
            'Showing 1 of the 1 partners who can take it.',
        );
        expect(audit).toHaveTextContent(
            'Declares their independence when they accept',
        );
    });

    it('says the business can never be audited again after Audit Operations closed its last audit', async () => {
        const { user } = renderWithUser(
            <AdminParties
                {...withAudit({
                    engagement: null,
                    closed: true,
                    request_flash: null,
                    redispatch: null,
                    withdraw: null,
                    close: null,
                    remedy: null,
                    partners: NO_PARTNERS,
                    declaration: null,
                })}
            />,
        );

        await user.click(screen.getByRole('tab', { name: 'Controls' }));
        const audit = screen.getByRole('region', { name: 'Audit' });

        expect(audit).toHaveTextContent(
            'Audit Operations closed this business’s last audit, so it can never be audited again: no Flash audit or statement review can be requested here.',
        );
        expect(within(audit).queryByRole('button')).not.toBeInTheDocument();
    });

    it("shows the coverage read-only: staff never edit a partner's districts", async () => {
        const fixture = props(licenceFixture);

        fixture.party = {
            ...party(licenceFixture),
            coverage: {
                accepting: true,
                districts: ['Huye'],
                max_jobs_per_week: 2,
                address: null,
                address_line: null,
            },
        };
        const { user } = renderWithUser(<AdminParties {...fixture} />);

        await user.click(screen.getByRole('tab', { name: 'Controls' }));
        const coverage = screen.getByRole('region', {
            name: 'Dispatch coverage',
        });

        expect(coverage).toHaveTextContent('Huye');
        expect(within(coverage).queryByRole('button')).not.toBeInTheDocument();
    });

    it('opens on the decision the review queue chose, with its reason stage ready', () => {
        const fixture = props(licenceFixture);
        const detail = party(licenceFixture);

        fixture.party = {
            ...detail,
            licence: detail.licence && {
                ...detail.licence,
                review: { revision: 3, submission_id: 'sub-a' },
            },
            stage: 'reject_licence',
        };
        render(<AdminParties {...fixture} />);

        expect(screen.getByRole('tab', { name: 'Controls' })).toHaveAttribute(
            'aria-selected',
            'true',
        );
        expect(
            screen.getByRole('form', {
                name: 'Reject licence for Claude Mukamana, CPA',
            }),
        ).toBeInTheDocument();
    });

    it('decides a live waiting licence with the revision and submission it answers', async () => {
        inertia.succeed = true;
        vi.spyOn(crypto, 'randomUUID').mockReturnValue(
            '1c2d3e4f-5a6b-4c7d-8e9f-0a1b2c3d4e5f',
        );
        const detail = party(licenceFixture);
        const fixture = props(licenceFixture);

        fixture.party = {
            ...detail,
            licence: detail.licence && {
                ...detail.licence,
                member_id: null,
                district: null,
                review: { revision: 3, submission_id: 'sub-a' },
            },
            actions: {
                ...detail.actions,
                freeze: {
                    url: '/admin/parties/aud_claude/freeze',
                    method: 'post',
                },
            },
        };
        const { user } = renderWithUser(<AdminParties {...fixture} />);

        await user.click(screen.getByRole('tab', { name: 'Controls' }));
        const licence = screen.getByRole('region', {
            name: 'ICPAR licence & verification',
        });

        expect(within(licence).getAllByText('—')).toHaveLength(2);
        expect(within(licence).getByText('PPC-0501')).toBeInTheDocument();

        for (const [button, form, reason] of [
            [
                '✓ Verify licence',
                'Verify licence for Claude Mukamana, CPA',
                'Register checked today.',
            ],
            [
                'Reject',
                'Reject licence for Claude Mukamana, CPA',
                'Not on the register.',
            ],
        ] as const) {
            await user.click(
                within(licence).getByRole('button', { name: button }),
            );
            const stage = screen.getByRole('form', { name: form });

            await user.type(within(stage).getByRole('textbox'), reason);
            await user.click(
                within(stage).getByRole('button', {
                    name:
                        button === 'Reject'
                            ? 'Reject licence'
                            : 'Verify licence',
                }),
            );
        }

        await user.click(
            screen.getByRole('button', { name: 'Freeze account' }),
        );
        const freeze = screen.getByRole('form', {
            name: 'Freeze Claude Mukamana, CPA',
        });

        await user.type(within(freeze).getByRole('textbox'), 'Fraud alert.');
        await user.click(
            within(freeze).getByRole('button', { name: 'Freeze account' }),
        );

        const answers = {
            request_id: '1c2d3e4f-5a6b-4c7d-8e9f-0a1b2c3d4e5f',
            expected_revision: 3,
            submission_id: 'sub-a',
        };

        expect(inertia.posts).toEqual([
            {
                url: '/admin/parties/aud_claude/licence/verify',
                data: { reason: 'Register checked today.', ...answers },
            },
            {
                url: '/admin/parties/aud_claude/licence/reject',
                data: { reason: 'Not on the register.', ...answers },
            },
            {
                url: '/admin/parties/aud_claude/freeze',
                data: {
                    reason: 'Fraud alert.',
                    request_id: answers.request_id,
                },
            },
        ]);
    });

    it('reads a legal hold, verified and expired licences, and a staff record', async () => {
        const detail = party(licenceFixture);
        const fixture = props(licenceFixture);

        fixture.party = {
            ...detail,
            licence: detail.licence && { ...detail.licence, state: 'verified' },
            freeze: {
                actor: 'Legal',
                at: '2026-09-01T09:00:00+02:00',
                reason: null,
            },
            release_blocked: 'LEGAL_HOLD',
            actions: {},
            list: null,
            history: [],
            health: 'watch',
            stats: [{ key: 'rating', value: { kind: 'rating', value: null } }],
        };
        const { user, unmount } = renderWithUser(<AdminParties {...fixture} />);

        expect(screen.getByText('Not rated yet')).toBeInTheDocument();

        await user.click(screen.getByRole('tab', { name: 'Activity' }));
        expect(
            screen.getByText('No activity recorded yet.'),
        ).toBeInTheDocument();
        await user.click(screen.getByRole('tab', { name: 'Controls' }));
        expect(
            screen.getByText(
                'A legal hold keeps this account frozen. Only Compliance or Legal can release it.',
            ),
        ).toBeInTheDocument();
        expect(screen.getByText('Verified')).toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Reactivate account' }),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByText(/Reversible at any time/),
        ).not.toBeInTheDocument();
        unmount();

        fixture.party = {
            ...detail,
            kind: 'staff',
            health: 'active',
            licence: detail.licence && { ...detail.licence, state: 'expired' },
            kyc: { state: 'rejected', due_on: null },
            list: {
                key: 'engagements',
                rows: [
                    {
                        id: 'e1',
                        title: 'Engagement',
                        tone: 'grey',
                        detail: { kind: 'text', value: 'Sealed' },
                    },
                ],
            },
            actions: {},
        };
        const view = renderWithUser(<AdminParties {...fixture} />);

        expect(screen.getByText('Sealed')).toBeInTheDocument();
        await view.user.click(screen.getByRole('tab', { name: 'Controls' }));
        expect(screen.getByText('Expired')).toBeInTheDocument();
        expect(screen.getByText('Sent back')).toBeInTheDocument();
        // Nothing offered: say so rather than describe a Freeze button that isn't there.
        expect(screen.queryByText(/in the Admin app/)).not.toBeInTheDocument();
        expect(
            screen.getByText(/Freezing isn't available/),
        ).toBeInTheDocument();
    });

    it('reads a frozen operator once, with who disabled them and their access history', async () => {
        const fixture = props(staffFixture);

        fixture.party = {
            id: '7',
            kind: 'staff',
            name: 'Jean-Paul M.',
            subtitle: 'jp@rozine.rw',
            health: 'frozen',
            stats: [
                {
                    key: 'role',
                    value: { kind: 'text', value: 'Approver, Treasury' },
                },
            ],
            list: null,
            history: [
                {
                    id: 'h1',
                    at: '2026-09-22T09:00:00+02:00',
                    actor: 'Server console',
                    action: {
                        code: 'staff.configure',
                        label: 'Changed staff access',
                        tone: 'purple',
                    },
                    reason: 'Left the operations team.',
                },
            ],
            kyc: null,
            licence: null,
            freeze: {
                actor: 'Server console',
                at: '2026-09-22T09:00:00+02:00',
                reason: 'Left the operations team.',
            },
            release_blocked: null,
            restrictions: [],
            links: { close: { url: '/admin/staff', method: 'get' } },
            actions: {},
        };
        const { user } = renderWithUser(<AdminParties {...fixture} />);
        const drawer = screen.getByRole('dialog', {
            name: /Jean-Paul M\./,
        });

        expect(within(drawer).getAllByText('Frozen')).toHaveLength(1);
        expect(
            within(drawer).getByText('Approver, Treasury'),
        ).toBeInTheDocument();
        await user.click(within(drawer).getByRole('tab', { name: 'Activity' }));
        expect(
            within(drawer).getByText('Changed staff access'),
        ).toBeInTheDocument();
    });
});

describe('Super-admin approvals', () => {
    const proposal = {
        id: 'proposal-1',
        recipient: 'New Operator',
        email: 'operator@example.test',
        requester: 'First Manager',
        operation: 'grant' as const,
        reason: 'Joining administration.',
        approve: {
            url: '/admin/staff/approvals/proposal-1',
            method: 'post' as const,
        },
    };

    it('shows pending access unchanged and submits only the independent approval reason and key', async () => {
        const fixture = props(staffFixture);
        fixture.pending_approvals = [proposal];
        const { user } = renderWithUser(<AdminParties {...fixture} />);
        const region = screen.getByRole('region', {
            name: 'Awaiting super-admin approval',
        });
        expect(
            within(region).getByText(/access stays unchanged/),
        ).toBeInTheDocument();
        expect(
            within(region).getByText(
                'First Manager requested super-admin access.',
            ),
        ).toBeInTheDocument();
        const form = within(region).getByRole('form', {
            name: 'Approve access for New Operator',
        });
        const button = within(form).getByRole('button', {
            name: 'Approve super-admin access',
        });
        expect(button).toBeDisabled();
        await user.type(
            within(form).getByRole('textbox'),
            'Independent review.',
        );
        await user.click(button);
        expect(inertia.posts).toEqual([
            {
                url: proposal.approve.url,
                data: {
                    request_id: expect.any(String),
                    reason: 'Independent review.',
                },
            },
        ]);
    });

    it('explains the second approval before a super-admin request is submitted', async () => {
        const fixture = props(staffFixture);
        fixture.grant = { url: '/admin/staff', method: 'post' };
        const { user } = renderWithUser(<AdminParties {...fixture} />);
        await user.click(
            screen.getByRole('button', { name: /Invite operator/ }),
        );
        await user.selectOptions(screen.getByRole('combobox'), 'superadmin');
        expect(screen.getByText(/access stays unchanged/)).toBeInTheDocument();
    });

    it('shows no approval control to the requester or on read-only projections and handles an empty queue', () => {
        const fixture = props(staffFixture);
        fixture.pending_approvals = [
            { ...proposal, operation: 'reactivate', approve: null },
        ];
        const { unmount } = render(<AdminParties {...fixture} />);
        expect(
            screen.getByText(
                'First Manager requested super-admin reactivation.',
            ),
        ).toBeInTheDocument();
        expect(
            screen.getByText('Waiting for a different super-admin to approve.'),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('button', {
                name: 'Approve super-admin access',
            }),
        ).not.toBeInTheDocument();
        unmount();
        render(<AdminParties {...fixture} pending_approvals={[]} />);
        expect(
            screen.queryByRole('region', {
                name: 'Awaiting super-admin approval',
            }),
        ).not.toBeInTheDocument();
    });
});
