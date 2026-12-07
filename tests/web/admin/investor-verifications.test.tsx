import { screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import AdminInvestorVerifications from '@/pages/admin/investor-verifications';
import type {
    AdminInvestorVerificationsProps,
    InvestorVerificationReview,
} from '@/types/admin';
import { renderWithUser } from '../helpers/render-with-user';
import { inertia, resetInertia } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

const link = (url: string) => ({ url, method: 'get' as const });

const nav = {
    investors: link('/admin/investors'),
    compliance: link('/admin/investor-verifications'),
    launcher: link('/dashboard'),
    today: null,
    applications: null,
    disbursements: null,
    repayments: null,
    businesses: null,
    auditors: null,
    staff: null,
    ledger: null,
    events: null,
};

const queue = (
    overrides: Partial<AdminInvestorVerificationsProps> = {},
): AdminInvestorVerificationsProps => ({
    contract_version: 'staff-investor-verifications-v1',
    server_time: '2026-10-06T10:00:00+00:00',
    viewer: {
        id: '7',
        name: 'Claudine Mukamana',
        email: 'claudine@rozine.rw',
        initials: 'C',
        role: 'compliance',
    },
    nav,
    badges: { applications: null, disbursements: null },
    search: '',
    active_tab: 'submitted',
    policy: [
        { key: 'minimum_age', value: '18' },
        { key: 'complaint_resolve', value: '48 h' },
        { key: 'kyc_reverify', value: 'not_set', term: 'not_set' },
    ],
    tabs: [
        {
            key: 'submitted',
            count: 2,
            link: link('/admin/investor-verifications?tab=submitted'),
        },
        {
            key: 'decided',
            count: 1,
            link: link('/admin/investor-verifications?tab=decided'),
        },
    ],
    entries: [
        {
            id: '01j9aline0000000000000000a',
            revision: 6,
            status: 'submitted',
            submitted_at: '2026-10-06T08:00:00+00:00',
            decided_at: null,
            name: 'Aline Uwase',
            email: 'aline@example.rw',
            id_type: 'national_id',
            purpose: 'investor',
            checks: ['age', 'id_number', 'documents', 'selfie'],
            selected: true,
            link: link('/admin/investor-verifications?verification=a'),
        },
        {
            id: '01j9jean00000000000000000b',
            revision: 5,
            status: 'submitted',
            submitted_at: '2026-10-06T09:30:00+00:00',
            decided_at: null,
            name: 'Jean Habimana',
            email: 'jean@example.rw',
            id_type: 'passport',
            purpose: 'auditor',
            checks: ['age', 'id_number', 'documents', 'selfie'],
            selected: false,
            link: link('/admin/investor-verifications?verification=b'),
        },
    ],
    stats: {
        completion_pct: '97.8',
        verified: 44,
        total: 45,
        turnaround_hours: '6.0',
        approved_30d: 12,
        rejected_30d: 3,
        aml_alerts: null,
        sanctions_hits: null,
    },
    pagination: {
        next: link('/admin/investor-verifications?tab=submitted&before=b'),
    },
    review: null,
    ...overrides,
});

const review = (
    overrides: Partial<InvestorVerificationReview> = {},
): InvestorVerificationReview => ({
    id: '01j9aline0000000000000000a',
    revision: 6,
    status: 'submitted',
    purpose: 'investor',
    submitted_at: '2026-10-06T08:00:00+00:00',
    account: { name: 'Aline Uwase', email: 'aline@example.rw' },
    date_of_birth: '01 / 05 / 1990',
    id_type: 'national_id',
    id_number: '1199080012345678',
    decision: null,
    documents: [
        {
            id: 'doc-front-old',
            slot: 'front',
            filename: 'blurred.png',
            media_type: 'image/png',
            size_bytes: 2048,
            sha256: 'a'.repeat(64),
            uploaded_at: '2026-10-06T07:00:00+00:00',
            current: false,
            link: link('/admin/investor-verifications/a/documents/old'),
            view: link(
                '/admin/investor-verifications/a/documents/old?disposition=inline',
            ),
        },
        {
            id: 'doc-front',
            slot: 'front',
            filename: 'front.png',
            media_type: 'image/png',
            size_bytes: 1500,
            sha256: 'b'.repeat(64),
            uploaded_at: '2026-10-06T07:10:00+00:00',
            current: true,
            link: link('/admin/investor-verifications/a/documents/front'),
            view: link(
                '/admin/investor-verifications/a/documents/front?disposition=inline',
            ),
        },
    ],
    history: [
        {
            revision: 1,
            status: 'draft',
            command: 'verification.save',
            reason: null,
            at: '2026-10-06T07:00:00+00:00',
        },
        {
            revision: 6,
            status: 'submitted',
            command: 'verification.submit',
            reason: null,
            at: '2026-10-06T08:00:00+00:00',
        },
    ],
    links: { close: link('/admin/investor-verifications?tab=submitted') },
    revisable: {
        date_of_birth: 'Date of birth',
        id_front: 'ID front photo',
        selfie: 'Selfie',
    },
    actions: {
        approve: {
            url: '/admin/investor-verifications/a/approve',
            method: 'post',
        },
        reject: {
            url: '/admin/investor-verifications/a/reject',
            method: 'post',
        },
    },
    ...overrides,
});

beforeEach(() => {
    resetInertia();
    vi.spyOn(crypto, 'randomUUID').mockReturnValue(
        '9b2f6f5c-6c1e-4f2b-8a37-2f1c6f4b9d10',
    );
});

describe('Compliance identity queue', () => {
    it('opens Complaints from the queue for staff who may answer them', () => {
        const { unmount } = renderWithUser(
            <AdminInvestorVerifications {...queue()} />,
        );

        expect(
            screen.queryByRole('link', { name: 'Complaints' }),
        ).not.toBeInTheDocument();
        unmount();

        renderWithUser(
            <AdminInvestorVerifications
                {...queue({
                    nav: { ...nav, complaints: link('/admin/complaints') },
                })}
            />,
        );
        expect(
            screen.getByRole('link', { name: 'Complaints' }),
        ).toHaveAttribute('href', '/admin/complaints');
    });

    it('sits under Compliance in the console, which it lights and titles', () => {
        renderWithUser(<AdminInvestorVerifications {...queue()} />);

        expect(screen.getByTestId('head')).toHaveTextContent(
            'Compliance Dashboard',
        );
        const console = screen.getByRole('navigation', {
            name: 'Console navigation',
        });
        expect(
            within(console).getByRole('link', { name: 'Compliance' }),
        ).toHaveAttribute('aria-current', 'page');
        expect(
            within(console).getByRole('link', { name: 'Investors' }),
        ).not.toHaveAttribute('aria-current');
        expect(
            screen.getByRole('heading', { name: 'KYC review queue' }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('region', { name: 'Compliance rules in effect' }),
        ).toHaveTextContent(
            'Minimum age18Complaint resolved within48 hKYC re-verifyNot set',
        );
    });

    it('lists submissions with their document, age and state, and pages on', () => {
        renderWithUser(<AdminInvestorVerifications {...queue()} />);

        expect(
            screen.getByText(/Identity checks from people who want to invest/),
        ).toBeInTheDocument();
        const tabs = screen.getByRole('navigation', {
            name: 'Verification states',
        });
        expect(
            within(tabs).getByRole('link', { name: 'Waiting for review 2' }),
        ).toHaveAttribute('aria-current', 'page');
        expect(
            within(tabs).getByRole('link', { name: 'Decided 1' }),
        ).not.toHaveAttribute('aria-current');

        const table = screen.getByRole('table', {
            name: 'Identity submissions',
        });
        const [, aline, jean] = within(table).getAllByRole('row');
        expect(aline).toHaveAttribute('aria-current', 'true');
        expect(jean).not.toHaveAttribute('aria-current');
        expect(
            within(aline).getByRole('link', { name: 'Aline Uwase' }),
        ).toHaveAttribute(
            'href',
            '/admin/investor-verifications?verification=a',
        );
        expect(within(aline).getByText('National ID')).toBeInTheDocument();
        expect(within(aline).getByText('Submitted 2h ago')).toBeInTheDocument();
        expect(within(aline).getAllByText('Waiting')).toHaveLength(1);
        expect(within(jean).getByText('Passport')).toBeInTheDocument();
        expect(within(jean).getByText('jean@example.rw')).toBeInTheDocument();
        expect(
            within(jean).getByText(
                'For Auditor access · approval also verifies the ICPAR licence and makes them an Auditor',
            ),
        ).toBeInTheDocument();
        expect(
            within(aline).queryByText(/For Auditor access/u),
        ).not.toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Show more' })).toHaveAttribute(
            'href',
            '/admin/investor-verifications?tab=submitted&before=b',
        );
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('says when nothing is waiting, when nothing is decided, and when a search finds no one', () => {
        const { rerender } = renderWithUser(
            <AdminInvestorVerifications
                {...queue({ entries: [], pagination: { next: null } })}
            />,
        );
        expect(
            screen.getByText('No submissions are waiting for review.'),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('link', { name: 'Show more' }),
        ).not.toBeInTheDocument();

        rerender(
            <AdminInvestorVerifications
                {...queue({
                    entries: [],
                    active_tab: 'decided',
                    pagination: { next: null },
                })}
            />,
        );
        expect(screen.getByText('No decisions yet.')).toBeInTheDocument();

        rerender(
            <AdminInvestorVerifications
                {...queue({
                    entries: [],
                    search: 'nobody',
                    pagination: { next: null },
                })}
            />,
        );
        expect(screen.getByRole('status')).toHaveTextContent('nobody');
        expect(screen.queryByRole('table')).not.toBeInTheDocument();
    });
});

describe('Compliance review drawer', () => {
    it('names the app a Business or Auditor check is for in the drawer', () => {
        renderWithUser(
            <AdminInvestorVerifications
                {...queue({ review: review({ purpose: 'business' }) })}
            />,
        );
        const drawer = screen.getByRole('dialog', {
            name: 'Identity submission',
        });
        // Reviews open as a full page over the list (Erastus, 3 Dec 2026).
        expect(drawer).toHaveAttribute('data-variant', 'page');

        expect(
            within(drawer).getByText(
                'For Business access · no Investor access on approval',
            ),
        ).toBeInTheDocument();
    });

    it('shows the submitted answers, private document links and history', () => {
        renderWithUser(
            <AdminInvestorVerifications {...queue({ review: review() })} />,
        );
        const drawer = screen.getByRole('dialog', {
            name: 'Identity submission',
        });

        expect(
            within(drawer).getByRole('heading', { name: 'Aline Uwase' }),
        ).toBeInTheDocument();
        expect(
            within(drawer).getByText('aline@example.rw'),
        ).toBeInTheDocument();
        const facts = within(drawer).getByRole('region', {
            name: 'Submitted details',
        });
        expect(within(facts).getByText('01 / 05 / 1990')).toBeInTheDocument();
        expect(within(facts).getByText('National ID')).toBeInTheDocument();
        expect(within(facts).getByText('1199080012345678')).toBeInTheDocument();
        expect(
            within(facts).getByText('2026-10-06 10:00:00 CAT'),
        ).toBeInTheDocument();

        const documents = within(drawer).getByRole('region', {
            name: 'Documents',
        });
        const current = within(documents).getByRole('list', {
            name: 'Current documents',
        });
        const [front] = within(current).getAllByRole('listitem');
        expect(within(front).getByText('ID front')).toBeInTheDocument();
        expect(within(front).getByText('front.png · 2 KB')).toBeInTheDocument();
        expect(
            within(front).getByRole('button', { name: 'View ID front' }),
        ).toContainHTML(
            'src="/admin/investor-verifications/a/documents/front?disposition=inline"',
        );
        expect(
            within(front).getByRole('link', { name: 'Download front.png' }),
        ).toHaveAttribute(
            'href',
            '/admin/investor-verifications/a/documents/front',
        );
        expect(
            within(documents).getByText('Earlier uploads'),
        ).toBeInTheDocument();
        const [replaced] = within(documents)
            .getAllByRole('listitem')
            .filter((item) => !current.contains(item));
        expect(
            within(replaced).getByText('Replaced upload'),
        ).toBeInTheDocument();
        expect(replaced).not.toHaveTextContent('ID front');
        expect(
            screen.getByText(
                'Files the person replaced with a newer upload. They are kept for the record and are not named for a document type, because what each one shows is not checked.',
            ),
        ).toBeInTheDocument();
        expect(
            within(replaced).getByText('blurred.png · 2 KB'),
        ).toBeInTheDocument();
        expect(
            within(replaced).getByRole('link', {
                name: 'Download blurred.png',
            }),
        ).toHaveAttribute(
            'href',
            '/admin/investor-verifications/a/documents/old',
        );

        const history = within(drawer).getByRole('region', { name: 'History' });
        expect(within(history).getByText('Saved a step')).toBeInTheDocument();
        expect(
            within(history).getByText('Submitted for review'),
        ).toBeInTheDocument();
        expect(
            within(drawer).queryByRole('region', { name: 'Decision' }),
        ).not.toBeInTheDocument();
        expect(within(drawer).queryByRole('alert')).not.toBeInTheDocument();
    });

    it('names a passport case front upload as its photo page', () => {
        renderWithUser(
            <AdminInvestorVerifications
                {...queue({
                    review: review({
                        id_type: 'passport',
                        id_number: 'PC1234567',
                    }),
                })}
            />,
        );
        const drawer = screen.getByRole('dialog', {
            name: 'Identity submission',
        });

        expect(
            within(drawer).getAllByText('Passport photo page').length,
        ).toBeGreaterThan(0);
        expect(within(drawer).queryByText('ID front')).not.toBeInTheDocument();
    });

    it('approves with a reason, the reviewed revision and one request id', async () => {
        inertia.succeed = true;
        const { user } = renderWithUser(
            <AdminInvestorVerifications {...queue({ review: review() })} />,
        );

        await user.click(screen.getByRole('button', { name: 'Approve' }));
        const stage = screen.getByRole('form', {
            name: 'Approve this identity',
        });
        expect(stage).toHaveClass('border-[#1d9e75]');
        expect(
            within(stage).getByText(
                'Logged to the audit trail as Claudine Mukamana · Compliance',
            ),
        ).toBeInTheDocument();
        await user.type(
            within(stage).getByRole('textbox'),
            'Photo, number and selfie match.',
        );
        await user.click(
            within(stage).getByRole('button', { name: 'Approve identity' }),
        );

        expect(inertia.posts).toEqual([
            {
                url: '/admin/investor-verifications/a/approve',
                data: {
                    reason: 'Photo, number and selfie match.',
                    request_id: '9b2f6f5c-6c1e-4f2b-8a37-2f1c6f4b9d10',
                    expected_revision: 6,
                },
            },
        ]);
        expect(
            screen.queryByRole('form', { name: 'Approve this identity' }),
        ).not.toBeInTheDocument();
    });

    it('sends a check back through the red stage, which can be cancelled', async () => {
        const { user } = renderWithUser(
            <AdminInvestorVerifications {...queue({ review: review() })} />,
        );

        await user.click(screen.getByRole('button', { name: 'Send back' }));
        const stage = screen.getByRole('form', {
            name: 'Send this check back for changes',
        });
        expect(stage).toHaveClass('border-[#e5484d]');
        expect(
            within(stage).getByText(
                'Tick what the person must change and say why. They are emailed and see each item flagged on their form.',
            ),
        ).toBeInTheDocument();
        await user.click(within(stage).getByRole('button', { name: 'Cancel' }));
        expect(
            screen.getByRole('button', { name: 'Send back' }),
        ).toBeInTheDocument();
        expect(inertia.posts).toEqual([]);
    });

    it('names each item to change, with an optional word on each, before sending the check back', async () => {
        const { user } = renderWithUser(
            <AdminInvestorVerifications {...queue({ review: review() })} />,
        );

        await user.click(screen.getByRole('button', { name: 'Send back' }));
        const stage = screen.getByRole('form', {
            name: 'Send this check back for changes',
        });
        const send = within(stage).getByRole('button', {
            name: 'Send back for changes',
        });
        await user.type(
            within(stage).getByLabelText('Reason for the record'),
            'The selfie is too dark.',
        );
        expect(send).toBeDisabled();
        expect(
            within(stage).getByText('Personal details and photos'),
        ).toBeInTheDocument();
        await user.click(within(stage).getByLabelText('Selfie'));
        await user.click(within(stage).getByLabelText('ID front photo'));
        await user.type(
            within(stage).getByLabelText('What to fix in Selfie'),
            'Use daylight.',
        );
        await user.click(within(stage).getByLabelText('ID front photo'));
        expect(send).toBeEnabled();
        await user.click(send);
        expect(inertia.posts[0]).toMatchObject({
            url: '/admin/investor-verifications/a/reject',
            data: {
                reason: 'The selfie is too dark.',
                items: [{ key: 'selfie', note: 'Use daylight.' }],
            },
        });
    });

    it('shows a refused item under the picker', async () => {
        inertia.errors = {
            'items.0.note': 'Keep each note to at most 300 characters.',
        };
        const { user } = renderWithUser(
            <AdminInvestorVerifications {...queue({ review: review() })} />,
        );

        await user.click(screen.getByRole('button', { name: 'Send back' }));
        expect(
            screen.getByText('Keep each note to at most 300 characters.'),
        ).toBeInTheDocument();
        inertia.errors = {
            items: 'Choose the items to change from this application.',
        };
        await user.click(screen.getByRole('button', { name: 'Cancel' }));
        await user.click(screen.getByRole('button', { name: 'Send back' }));
        expect(
            screen.getByText(
                'Choose the items to change from this application.',
            ),
        ).toBeInTheDocument();
        inertia.errors = {};
    });

    it('says up front when an ID is verified for someone else, and starts the send-back with the ID number ticked (#765)', async () => {
        const { user } = renderWithUser(
            <AdminInvestorVerifications
                {...queue({
                    review: review({
                        blocked: 'IDENTITY_VERIFIED_FOR_ANOTHER_PERSON',
                        revisable: {
                            id_number: 'National ID number',
                            selfie: 'Selfie',
                        },
                        actions: {
                            reject: {
                                url: '/admin/investor-verifications/a/reject',
                                method: 'post',
                            },
                        },
                    }),
                })}
            />,
        );

        expect(screen.getByRole('alert')).toHaveTextContent(
            'This ID number is already verified for another person',
        );
        expect(
            screen.queryByRole('button', { name: 'Approve' }),
        ).not.toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Send back' }));
        const stage = screen.getByRole('form', {
            name: 'Send this check back for changes',
        });
        expect(
            within(stage).getByLabelText('Reason for the record'),
        ).toHaveValue(
            'The ID number you gave is already verified on another account. Please check it and send again.',
        );
        expect(
            within(stage).getByLabelText('National ID number'),
        ).toBeChecked();
        await user.click(
            within(stage).getByRole('button', {
                name: 'Send back for changes',
            }),
        );
        expect(inertia.posts[0]).toMatchObject({
            url: '/admin/investor-verifications/a/reject',
            data: { items: [{ key: 'id_number', note: '' }] },
        });
    });

    it('keeps a refusal hidden behind a held check and sends back without a pre-ticked ID number', async () => {
        inertia.errors = { form: 'This case changed since you opened it.' };
        const { user } = renderWithUser(
            <AdminInvestorVerifications
                {...queue({
                    review: review({
                        blocked: 'IDENTITY_VERIFIED_FOR_ANOTHER_PERSON',
                        revisable: { selfie: 'Selfie' },
                        actions: {
                            reject: {
                                url: '/admin/investor-verifications/a/reject',
                                method: 'post',
                            },
                        },
                    }),
                })}
            />,
        );

        expect(screen.getByRole('alert')).toHaveTextContent(
            'This ID number is already verified for another person',
        );
        expect(
            screen.queryByText('This case changed since you opened it.'),
        ).not.toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Send back' }));
        expect(
            within(
                screen.getByRole('form', {
                    name: 'Send this check back for changes',
                }),
            ).getByLabelText('Selfie'),
        ).not.toBeChecked();

        inertia.errors = {};
    });

    it('shows an auditor’s ICPAR licence among the facts', () => {
        renderWithUser(
            <AdminInvestorVerifications
                {...queue({
                    review: review({
                        purpose: 'auditor',
                        licence: {
                            number: 'ICPAR/P-2026/0481',
                            expires_on: '2027-03-31',
                        },
                    }),
                })}
            />,
        );

        expect(
            screen.getByText(/Licence ICPAR\/P-2026\/0481 · Expires/u),
        ).toBeInTheDocument();
    });

    it('holds a possible sanctions match without telling the person why on a send-back (#817)', async () => {
        const { user } = renderWithUser(
            <AdminInvestorVerifications
                {...queue({
                    review: review({
                        blocked: 'SCREENING_MATCH',
                        screening: [
                            {
                                reference: 'SCR-00ABCD',
                                list: 'UN',
                                entry: 'Sanctions Test Person',
                                status: 'open',
                            },
                            {
                                reference: 'SCR-00EFGH',
                                list: 'PEP',
                                entry: 'Exposed Test Person',
                                status: 'confirmed',
                            },
                        ],
                        revisable: {
                            id_number: 'National ID number',
                            selfie: 'Selfie',
                        },
                        actions: {
                            reject: {
                                url: '/admin/investor-verifications/a/reject',
                                method: 'post',
                            },
                        },
                    }),
                })}
            />,
        );

        expect(screen.getByRole('alert')).toHaveTextContent(
            'A possible sanctions or PEP list match holds this check',
        );
        const matches = screen.getByRole('region', {
            name: 'Sanctions and PEP screening',
        });
        expect(matches).toHaveTextContent(
            'SCR-00ABCDUN sanctions list: Sanctions Test PersonOpen on Exceptions',
        );
        expect(matches).toHaveTextContent(
            'SCR-00EFGHPolitically exposed persons list: Exposed Test PersonConfirmed match',
        );
        expect(
            screen.queryByRole('button', { name: 'Approve' }),
        ).not.toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Send back' }));
        const stage = screen.getByRole('form', {
            name: 'Send this check back for changes',
        });
        expect(
            within(stage).getByLabelText('Reason for the record'),
        ).toHaveValue('');
        expect(
            within(stage).getByLabelText('National ID number'),
        ).not.toBeChecked();
    });

    it('shows the server refusal and only the actions the server sends', () => {
        inertia.errors = {
            form: 'This case changed since you opened it. Review it again.',
        };
        renderWithUser(
            <AdminInvestorVerifications
                {...queue({
                    review: review({
                        actions: {
                            approve: {
                                url: '/admin/investor-verifications/a/approve',
                                method: 'post',
                            },
                        },
                    }),
                })}
            />,
        );

        expect(screen.getByRole('alert')).toHaveTextContent(
            'This case changed since you opened it. Review it again.',
        );
        expect(
            screen.getByRole('button', { name: 'Approve' }),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Send back' }),
        ).not.toBeInTheDocument();

        inertia.errors = {};
    });

    it('reads a decided case with its reason, and a reopened draft without actions', () => {
        const { rerender } = renderWithUser(
            <AdminInvestorVerifications
                {...queue({
                    review: review({
                        status: 'approved',
                        revision: 7,
                        decision: {
                            outcome: 'approved',
                            reason: 'Photo, number and selfie match.',
                            decided_at: '2026-10-06T09:00:00+00:00',
                        },
                        history: [
                            {
                                revision: 7,
                                status: 'approved',
                                command: 'verification.approve',
                                reason: 'Photo, number and selfie match.',
                                at: '2026-10-06T09:00:00+00:00',
                            },
                        ],
                        actions: {},
                    }),
                })}
            />,
        );
        const decision = screen.getByRole('region', { name: 'Decision' });
        expect(decision).toHaveTextContent('Approved · 2026-10-06 11:00:00');
        expect(decision).toHaveTextContent('Photo, number and selfie match.');
        const history = screen.getByRole('region', { name: 'History' });
        expect(
            within(history).getByText('Approved by Compliance'),
        ).toBeInTheDocument();
        expect(
            within(history).getByText('Photo, number and selfie match.'),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Approve' }),
        ).not.toBeInTheDocument();

        rerender(
            <AdminInvestorVerifications
                {...queue({
                    review: review({
                        status: 'draft',
                        submitted_at: null,
                        actions: {},
                    }),
                })}
            />,
        );
        const drawer = screen.getByRole('dialog', {
            name: 'Identity submission',
        });
        expect(within(drawer).getByText('Reopened')).toBeInTheDocument();
        expect(within(drawer).queryByText('Submitted')).not.toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Send back' }),
        ).not.toBeInTheDocument();
    });
});

describe('Compliance document viewer', () => {
    const pdf = {
        id: 'doc-back',
        slot: 'back' as const,
        filename: 'back.pdf',
        media_type: 'application/pdf',
        size_bytes: 4096,
        sha256: 'c'.repeat(64),
        uploaded_at: '2026-10-06T07:20:00+00:00',
        current: true,
        link: link('/admin/investor-verifications/a/documents/back'),
        view: link(
            '/admin/investor-verifications/a/documents/back?disposition=inline',
        ),
    };

    it('opens a document full size and steps through the case without closing it', async () => {
        const { user } = renderWithUser(
            <AdminInvestorVerifications {...queue({ review: review() })} />,
        );

        await user.click(screen.getByRole('button', { name: 'View ID front' }));
        let viewer = screen.getByRole('dialog', { name: 'ID front' });
        expect(within(viewer).getByText('1 of 2')).toBeInTheDocument();
        expect(viewer).toContainHTML(
            'src="/admin/investor-verifications/a/documents/front?disposition=inline"',
        );
        expect(
            within(viewer).getByRole('link', { name: 'Open in new tab' }),
        ).toHaveAttribute(
            'href',
            '/admin/investor-verifications/a/documents/front?disposition=inline',
        );
        expect(
            within(viewer).getByRole('link', { name: 'Download front.png' }),
        ).toHaveAttribute(
            'href',
            '/admin/investor-verifications/a/documents/front',
        );

        await user.click(
            within(viewer).getByRole('button', { name: 'Next document' }),
        );
        viewer = screen.getByRole('dialog', {
            name: 'Replaced upload',
        });
        expect(within(viewer).getByText('2 of 2')).toBeInTheDocument();
        expect(
            within(viewer).getByText('blurred.png · 2 KB'),
        ).toBeInTheDocument();

        await user.keyboard('{ArrowRight}');
        expect(
            screen.getByRole('dialog', { name: 'ID front' }),
        ).toBeInTheDocument();
        await user.keyboard('{ArrowLeft}');
        expect(
            screen.getByRole('dialog', {
                name: 'Replaced upload',
            }),
        ).toBeInTheDocument();
        await user.click(
            screen.getByRole('button', { name: 'Previous document' }),
        );
        expect(
            screen.getByRole('dialog', { name: 'ID front' }),
        ).toBeInTheDocument();

        await user.keyboard('{Escape}');
        expect(
            screen.queryByRole('dialog', { name: 'ID front' }),
        ).not.toBeInTheDocument();
        expect(
            screen.getByRole('dialog', { name: 'Identity submission' }),
        ).toBeInTheDocument();
        expect(inertia.visits).toEqual([]);
    });

    it('opens an earlier upload from its row and closes with the close button', async () => {
        const { user } = renderWithUser(
            <AdminInvestorVerifications {...queue({ review: review() })} />,
        );

        await user.click(
            screen.getByRole('button', { name: 'View blurred.png' }),
        );
        const viewer = screen.getByRole('dialog', {
            name: 'Replaced upload',
        });
        expect(within(viewer).getByText('2 of 2')).toBeInTheDocument();

        await user.click(
            within(viewer).getByRole('button', { name: 'Close viewer' }),
        );
        expect(
            screen.queryByRole('dialog', {
                name: 'Replaced upload',
            }),
        ).not.toBeInTheDocument();
    });

    it('shows a PDF as a tile, and a single document without stepping', async () => {
        const { user } = renderWithUser(
            <AdminInvestorVerifications
                {...queue({ review: review({ documents: [pdf] }) })}
            />,
        );
        const documents = screen.getByRole('region', { name: 'Documents' });
        expect(
            within(documents).queryByText('Earlier uploads'),
        ).not.toBeInTheDocument();
        const tile = within(documents).getByRole('button', {
            name: 'View ID back',
        });
        expect(within(tile).getByText('PDF')).toBeInTheDocument();
        expect(
            within(tile).queryByRole('presentation'),
        ).not.toBeInTheDocument();

        await user.click(tile);
        const viewer = screen.getByRole('dialog', { name: 'ID back' });
        expect(within(viewer).getByText('1 of 1')).toBeInTheDocument();
        expect(within(viewer).getByText('PDF')).toBeInTheDocument();
        expect(
            within(viewer).queryByRole('button', { name: 'Next document' }),
        ).not.toBeInTheDocument();
        await user.keyboard('{ArrowRight}');
        expect(
            screen.getByRole('dialog', { name: 'ID back' }),
        ).toBeInTheDocument();
        await user.keyboard('{Home}');
        expect(within(viewer).getByText('1 of 1')).toBeInTheDocument();
    });

    it('lists no current documents when every upload was replaced', () => {
        renderWithUser(
            <AdminInvestorVerifications
                {...queue({
                    review: review({ documents: [{ ...pdf, current: false }] }),
                })}
            />,
        );
        const documents = screen.getByRole('region', { name: 'Documents' });
        expect(
            within(documents).queryByRole('list', {
                name: 'Current documents',
            }),
        ).not.toBeInTheDocument();
        expect(
            within(documents).getByText('Earlier uploads'),
        ).toBeInTheDocument();
    });
});

describe('Compliance figures and decisions', () => {
    it("shows completion, unconnected screening, pending turnaround and each case's automated checks", () => {
        renderWithUser(<AdminInvestorVerifications {...queue()} />);

        expect(screen.getByText('97.8%')).toBeInTheDocument();
        expect(
            screen.getByText('44 of 45 in-app submissions'),
        ).toBeInTheDocument();
        expect(screen.getByText('AML alerts')).toBeInTheDocument();
        expect(screen.getByText('Sanctions hits')).toBeInTheDocument();
        expect(screen.getAllByText('Not connected')).toHaveLength(2);
        expect(
            screen.getByText('Transaction monitoring is not connected yet'),
        ).toBeInTheDocument();
        expect(
            screen.getByText(
                'Open sanctions or PEP matches, cleared on Exceptions',
            ),
        ).toBeInTheDocument();
        expect(screen.getByText('Avg 6.0h turnaround')).toBeInTheDocument();

        const jean = screen.getByRole('row', { name: /Jean Habimana/ });

        expect(
            within(jean).getByText('All automated KYC checks passed'),
        ).toBeInTheDocument();
        expect(
            within(jean).getByText(
                'Age, ID number, documents, selfie · sanctions and PEP screened hourly and before approval',
            ),
        ).toHaveAttribute(
            'title',
            'Age 18 or over · ID number format · Document photos uploaded · Selfie taken',
        );
        expect(
            screen.getByRole('link', { name: 'Review Jean Habimana' }),
        ).toHaveAttribute(
            'href',
            '/admin/investor-verifications?verification=b',
        );
    });

    it('flags a row whose ID is already verified for someone else instead of saying every check passed (#794)', () => {
        const base = queue();

        renderWithUser(
            <AdminInvestorVerifications
                {...queue({
                    entries: base.entries.map((entry) => ({
                        ...entry,
                        blocked:
                            'IDENTITY_VERIFIED_FOR_ANOTHER_PERSON' as const,
                    })),
                })}
            />,
        );

        const jean = screen.getByRole('row', { name: /Jean Habimana/ });
        expect(
            within(jean).getByText(
                'ID number already verified for another person',
            ),
        ).toBeInTheDocument();
        expect(
            within(jean).queryByText('All automated KYC checks passed'),
        ).not.toBeInTheDocument();
    });

    it('reads empty figures and shows when a decided case was decided', () => {
        const base = queue();

        renderWithUser(
            <AdminInvestorVerifications
                {...queue({
                    active_tab: 'decided',
                    stats: {
                        completion_pct: null,
                        verified: 0,
                        total: 0,
                        turnaround_hours: null,
                        approved_30d: 0,
                        rejected_30d: 0,
                        aml_alerts: 2,
                        sanctions_hits: 0,
                    },
                    entries: [
                        {
                            ...base.entries[0],
                            status: 'approved',
                            decided_at: '2026-10-06T09:00:00+00:00',
                        },
                        {
                            ...base.entries[1],
                            status: 'rejected',
                            decided_at: null,
                        },
                    ],
                })}
            />,
        );

        expect(screen.getByText('—')).toBeInTheDocument();
        expect(screen.queryByText('Not connected')).not.toBeInTheDocument();
        expect(screen.getByText('No decisions in 30 days')).toBeInTheDocument();
        expect(
            screen.queryByRole('link', { name: /^Review / }),
        ).not.toBeInTheDocument();
        expect(screen.getByText('1h ago')).toBeInTheDocument();
    });
});
