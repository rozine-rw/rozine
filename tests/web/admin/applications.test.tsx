import {
    fireEvent,
    render,
    screen,
    waitFor,
    within,
} from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import AdminApplications from '@/pages/admin/applications';
import AdminLogin from '@/pages/admin/auth/login';
import type {
    ApplicationState,
    C3AdminApplicationsProps,
    StaffRelease,
} from '@/types/admin';
import approveFixture from '../../../resources/fixtures/ui/admin-applications-approve.json';
import emptyFixture from '../../../resources/fixtures/ui/admin-applications-empty.json';
import liveMinimalFixture from '../../../resources/fixtures/ui/admin-applications-live-minimal.json';
import liveFixture from '../../../resources/fixtures/ui/admin-applications-live.json';
import missingFixture from '../../../resources/fixtures/ui/admin-applications-missing-audit.json';
import releaseBlockedFixture from '../../../resources/fixtures/ui/admin-applications-release-blocked.json';
import releaseFixture from '../../../resources/fixtures/ui/admin-applications-release.json';
import releasedFixture from '../../../resources/fixtures/ui/admin-applications-released.json';
import reviewFixture from '../../../resources/fixtures/ui/admin-applications-review.json';
import queueFixture from '../../../resources/fixtures/ui/admin-applications.json';
import loginFixture from '../../../resources/fixtures/ui/admin-login.json';
import { renderWithUser } from '../helpers/render-with-user';
import { answers, fails, inertia, resetInertia } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

const props = (fixture: { props: unknown }) =>
    structuredClone(fixture.props) as C3AdminApplicationsProps;

beforeEach(resetInertia);

describe('Admin sign-in', () => {
    it('posts staff credentials to the shared login with the design copy', () => {
        render(
            <AdminLogin
                {...(loginFixture.props as Parameters<typeof AdminLogin>[0])}
            />,
        );

        expect(screen.getByTestId('head')).toHaveTextContent('Sign in');
        expect(
            screen.getByText(
                'Internal access only. Every action is logged to the audit trail.',
            ),
        ).toBeInTheDocument();
        expect(screen.getByLabelText('Work email')).toHaveAttribute(
            'placeholder',
            'you@rozine.com',
        );
        expect(screen.getByLabelText('Password')).toHaveAttribute(
            'type',
            'password',
        );
        expect(
            screen.getByRole('button', { name: 'Sign in to console' }),
        ).toBeEnabled();
        expect(inertia.forms[0]).toMatchObject({ method: 'post' });
        expect(inertia.forms[0].action).toMatch(/\/login$/);
        expect(
            screen.getByRole('link', { name: '← Back to all apps' }),
        ).toHaveAttribute('href', '/preview/launcher-ready');
    });

    it('shows a failed sign-in, a status and the busy label', () => {
        inertia.formState = {
            processing: true,
            errors: { email: 'These credentials do not match our records.' },
        };
        render(
            <AdminLogin
                status="Your password was reset."
                links={{ launcher: { url: '/', method: 'get' } }}
            />,
        );

        expect(screen.getByRole('alert')).toHaveTextContent(
            'These credentials do not match our records.',
        );
        expect(screen.getByRole('status')).toHaveTextContent(
            'Your password was reset.',
        );
        expect(
            screen.getByRole('button', { name: 'Signing in…' }),
        ).toBeDisabled();
        expect(screen.getByLabelText('Work email')).toHaveAttribute(
            'aria-invalid',
            'true',
        );
    });

    it('flags a password error', () => {
        inertia.formState = {
            processing: false,
            errors: { password: 'Wrong.' },
        };
        render(
            <AdminLogin links={{ launcher: { url: '/', method: 'get' } }} />,
        );

        expect(screen.getByLabelText('Password')).toHaveAttribute(
            'aria-invalid',
            'true',
        );
        expect(screen.getByRole('alert')).toHaveTextContent('Wrong.');
    });
});

describe('Applications queue', () => {
    it('shows the policy in force, the state tabs and the engine decision', () => {
        render(<AdminApplications {...props(queueFixture)} />);

        const policy = screen.getByRole('region', {
            name: 'Underwriting rules in effect',
        });

        expect(within(policy).getByText('1.50×')).toBeInTheDocument();
        expect(within(policy).getByText('10–15%')).toBeInTheDocument();
        expect(
            within(policy).getByText('Required on every deal'),
        ).toBeInTheDocument();
        expect(
            within(policy).getByRole('link', { name: 'Policies' }),
        ).toHaveAttribute('href', '/preview/admin-section');
        const tabs = screen.getByRole('navigation', {
            name: 'Application states',
        });

        expect(
            within(tabs).getByRole('link', { name: 'Pending 1' }),
        ).toHaveAttribute('aria-current', 'page');
        expect(
            within(tabs).getByRole('link', { name: 'Rejected 4' }),
        ).not.toHaveAttribute('aria-current');

        const row = screen.getAllByRole('row')[1];

        expect(within(row).getByText('Kigali Motors')).toHaveAttribute(
            'href',
            '/preview/admin-applications-review',
        );
        expect(within(row).getByText('RWF 50M')).toBeInTheDocument();
        expect(within(row).getByText('6mo · 12.9% flat')).toBeInTheDocument();
        expect(within(row).getByText('Stable')).toBeInTheDocument();
        expect(within(row).getByText('21d ago')).toBeInTheDocument();
        expect(within(row).getByText('Flag: reject')).toHaveAttribute(
            'title',
            'Requested exceeds CFADS debt capacity (max RWF 15M at DSCR 1.25)',
        );
        expect(
            within(row).getByRole('link', { name: 'Approve Kigali Motors' }),
        ).toHaveAttribute('href', '/preview/admin-applications-approve');
        expect(
            within(row).getByRole('progressbar', { name: 'Capacity used' }),
        ).toHaveValue(63);
    });

    it('colours each decision and shows resolved states and unrated rows', () => {
        const fixture = props(queueFixture);
        const base = fixture.applications[0];
        const states: ApplicationState[] = [
            'under_review',
            'info_requested',
            'escalated',
            'approved',
            'rejected',
        ];

        fixture.applications = [
            {
                ...base,
                id: 'a1',
                decision: { code: 'approve', reason: 'ok' },
                rating: null,
            },
            {
                ...base,
                id: 'a2',
                decision: { code: 'audit', reason: 'audit' },
                rating: { band: 'strong', score: '4.4' },
            },
            {
                ...base,
                id: 'a3',
                decision: { code: 'review', reason: 'review' },
                rating: { band: 'weak', score: '2.4' },
            },
            {
                ...base,
                id: 'a4',
                rating: { band: 'distressed', score: '1.4' },
                approve_link: null,
            },
            ...states.map((state, index) => ({
                ...base,
                id: `s${index}`,
                state,
            })),
        ];
        render(<AdminApplications {...fixture} />);

        expect(screen.getByText('Auto-approve')).toBeInTheDocument();
        expect(screen.getByText('Route to audit')).toBeInTheDocument();
        expect(screen.getByText('Needs review')).toBeInTheDocument();
        expect(screen.getByText('Not rated yet')).toBeInTheDocument();
        expect(screen.getByText('Weak')).toBeInTheDocument();
        expect(screen.getAllByText('Approved').length).toBeGreaterThan(0);
        expect(screen.getAllByText('Rejected').length).toBeGreaterThan(1);
        expect(
            screen.getAllByRole('link', { name: 'Approve Kigali Motors' }),
        ).toHaveLength(6);
    });

    it('says when a queue is empty and when the search matched nothing', () => {
        const fixture = props(emptyFixture);

        render(<AdminApplications {...fixture} policy={[]} search="zzz" />);

        expect(
            screen.getByText('No applications in this queue.'),
        ).toBeInTheDocument();
        /* Outside the table's horizontal scroller, so it stays centred on a phone. */
        expect(
            within(screen.getByRole('table')).queryByText(
                'No applications in this queue.',
            ),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByRole('region', {
                name: 'Underwriting rules in effect',
            }),
        ).not.toBeInTheDocument();
        expect(screen.getByText('No matches')).toBeInTheDocument();
        expect(
            screen.getByText(
                'Nothing in Applications Queue matches “zzz”. Try a shorter or different term.',
            ),
        ).toBeInTheDocument();
    });
});

describe('The live-minimal queue', () => {
    it('shows only the destinations the server serves, with no badges or tab counts', () => {
        render(<AdminApplications {...props(liveMinimalFixture)} />);

        const nav = screen.getByRole('navigation', {
            name: 'Console navigation',
        });

        // Applications, plus the seventeen design sections the server links to their pending pages.
        expect(within(nav).getAllByRole('link')).toHaveLength(18);
        expect(
            within(nav).getByRole('link', { name: /^Applications$/ }),
        ).toHaveAttribute('href', '/admin/applications');
        expect(
            within(nav).getByRole('link', { name: 'Applications' }),
        ).toHaveAttribute('aria-current', 'page');
        expect(within(nav).getByText('Operations')).toBeInTheDocument();

        // No People section is served, so its group heading is left out; the design sections are linked.
        expect(within(nav).queryByText('People')).not.toBeInTheDocument();

        for (const group of ['Money & markets', 'Platform']) {
            expect(within(nav).getByText(group)).toBeInTheDocument();
        }

        expect(
            screen.getByRole('link', { name: '← All apps' }),
        ).toHaveAttribute('href', '/dashboard');
        expect(
            screen.queryByRole('region', {
                name: 'Underwriting rules in effect',
            }),
        ).not.toBeInTheDocument();

        const tabs = screen.getByRole('navigation', {
            name: 'Application states',
        });

        expect(
            within(tabs).getByRole('link', { name: 'Approved' }),
        ).toHaveAttribute('aria-current', 'page');
        expect(
            within(tabs).getByRole('link', { name: 'Pending' }),
        ).toHaveAttribute('href', '/admin/applications?tab=pending');

        const row = screen.getAllByRole('row')[1];

        expect(within(row).getByText('Kigali Motors')).toHaveAttribute(
            'href',
            '/admin/applications/APP-20250091',
        );
        expect(within(row).getByText('Approved')).toBeInTheDocument();
    });

    it('shows a badge the server states beside a null one', () => {
        const page = props(liveMinimalFixture);

        page.nav = {
            ...page.nav,
            disbursements: { url: '/admin/disbursements', method: 'get' },
            payments: { url: '/admin/disbursements', method: 'get' },
        };
        page.badges = { applications: null, disbursements: 3 };
        render(<AdminApplications {...page} />);

        const nav = screen.getByRole('navigation', {
            name: 'Console navigation',
        });

        expect(
            within(nav).getByRole('link', { name: /^Applications$/ }),
        ).toBeInTheDocument();
        expect(
            within(nav).getByRole('link', { name: /^Payments\s*3$/ }),
        ).toHaveAttribute('href', '/admin/disbursements');
        expect(within(nav).getByText('Money & markets')).toBeInTheDocument();
    });
});

describe('Underwriting review', () => {
    it('shows other loans on the verified evidence apart from the notes still owed (QA #672)', () => {
        const page = props(reviewFixture);

        page.review!.capacity = {
            ...page.review!.capacity,
            active_notes: 0,
            outstanding: { currency: 'RWF', amount: '0' },
            other_debts: { currency: 'RWF', amount: '3000000' },
        };
        render(<AdminApplications {...page} />);

        const drawer = screen.getByRole('dialog', {
            name: 'Underwriting review, Kigali Motors',
        });
        // Reviews open as a full page over the list (Erastus, 3 Dec 2026).
        expect(drawer).toHaveAttribute('data-variant', 'page');

        expect(
            within(drawer).getByText('0 active commercial papers · RWF 0 out'),
        ).toBeInTheDocument();
        expect(
            within(drawer).getByText('RWF 3M other loans'),
        ).toBeInTheDocument();
    });

    it('labels the rate as the business rate and splits it as the business sees it (QA #1038)', () => {
        const page = props(reviewFixture);
        page.review = {
            ...page.review!,
            rate_pct: '14.5',
            split: {
                interest: { currency: 'RWF', amount: '435000' },
                investor_rate_pct: '12.5',
                investor_return: { currency: 'RWF', amount: '375000' },
                spread: { currency: 'RWF', amount: '60000' },
                spread_pct: '2.0',
                platform_fee: { currency: 'RWF', amount: '60000' },
                payout: { currency: 'RWF', amount: '2940000' },
            },
        };
        render(<AdminApplications {...page} />);

        const drawer = screen.getByRole('dialog', {
            name: 'Underwriting review, Kigali Motors',
        });
        expect(within(drawer).getByText('Business rate')).toBeInTheDocument();
        expect(
            within(drawer).queryByText('Investor yield'),
        ).not.toBeInTheDocument();
        const split = within(drawer).getByRole('region', {
            name: 'How the rate splits',
        });
        const value = (label: string) =>
            within(split).getByText(label).nextElementSibling?.textContent;
        expect(value('Interest the business pays')).toMatch(
            /RWF\s?435,000 \(14\.5% flat\)/,
        );
        expect(value('Investor return')).toMatch(
            /RWF\s?375,000 \(12\.5% flat\)/,
        );
        expect(value('Rozine’s spread')).toMatch(/RWF\s?60,000 \(2 points\)/);
        expect(value('2% platform fee')).toMatch(/RWF\s?60,000/);
        expect(value('Business receives')).toMatch(/RWF\s?2,940,000/);
    });

    it('leaves the spread out of the split on a quote priced without one (CMA sandbox)', () => {
        const page = props(reviewFixture);
        page.review = {
            ...page.review!,
            rate_pct: '12.5',
            split: {
                interest: { currency: 'RWF', amount: '375000' },
                investor_rate_pct: '12.5',
                investor_return: { currency: 'RWF', amount: '375000' },
                spread: { currency: 'RWF', amount: '0' },
                spread_pct: '0.0',
                platform_fee: { currency: 'RWF', amount: '0' },
                payout: { currency: 'RWF', amount: '3000000' },
            },
        };
        render(<AdminApplications {...page} />);

        const split = screen.getByRole('region', {
            name: 'How the rate splits',
        });
        expect(
            within(split).getByText('Platform fee (waived)'),
        ).toBeInTheDocument();
        expect(within(split).getByText('Investor return')).toBeInTheDocument();
        expect(
            within(split).queryByText('Rozine’s spread'),
        ).not.toBeInTheDocument();
    });

    it('shows no split for a quote priced before v4.1', () => {
        render(<AdminApplications {...props(reviewFixture)} />);

        expect(
            screen.queryByRole('region', { name: 'How the rate splits' }),
        ).not.toBeInTheDocument();
    });

    it('shows the engine decision and evidence read-only, with no score input', () => {
        render(<AdminApplications {...props(reviewFixture)} />);

        const drawer = screen.getByRole('dialog', {
            name: 'Underwriting review, Kigali Motors',
        });

        expect(
            within(drawer).getByText('Recommend: Reject'),
        ).toBeInTheDocument();
        expect(within(drawer).getByText('12.9% flat')).toBeInTheDocument();
        expect(within(drawer).getByText('6 months')).toBeInTheDocument();
        expect(within(drawer).getByText('· 3.5 / 5')).toBeInTheDocument();
        expect(
            within(drawer).getByText('Approved capacity RWF 80M'),
        ).toBeInTheDocument();
        expect(
            within(drawer).getByText(
                '3 active commercial papers · RWF 79.3M out',
            ),
        ).toBeInTheDocument();
        expect(
            within(drawer).getByText('Statement record'),
        ).toBeInTheDocument();
        expect(within(drawer).queryByText(/Tax/)).not.toBeInTheDocument();
        expect(
            within(drawer).getByText(/^Submitted 2 Sept? 2026$/),
        ).toBeInTheDocument();
        expect(
            within(drawer).getByText('Reviewer: Unassigned'),
        ).toBeInTheDocument();
        expect(
            within(drawer).getByText('Application submitted'),
        ).toBeInTheDocument();
        expect(
            within(drawer).queryByRole('spinbutton'),
        ).not.toBeInTheDocument();
        expect(within(drawer).queryByRole('textbox')).not.toBeInTheDocument();
        expect(
            within(drawer).getByRole('link', {
                name: 'View full business profile →',
            }),
        ).toHaveAttribute('href', '/preview/admin-businesses-frozen');
    });

    it.each([
        ['Reject', 'Reject application', 'Confirm rejection', 'reject'],
        ['Request info', 'Request more information', 'Send request', 'info'],
        ['Escalate', 'Escalate to Credit Committee', 'Escalate', 'escalate'],
        ['Take for review', 'Take for review', 'Take for review', 'take'],
        [
            'Approve & create commercial paper',
            'Approve & create commercial paper',
            'Confirm approval',
            'approve',
        ],
    ])(
        '%s needs a written reason before it commits',
        async (button, title, cta, action) => {
            const { user } = renderWithUser(
                <AdminApplications {...props(reviewFixture)} />,
            );

            await user.click(screen.getByRole('button', { name: button }));
            const stage = screen.getByRole('form', { name: title });
            const confirm = within(stage).getByRole('button', { name: cta });

            expect(confirm).toBeDisabled();
            await user.type(within(stage).getByRole('textbox'), 'Because.');
            await user.click(confirm);
            expect(inertia.posts).toEqual([
                {
                    url: `/preview/admin/applications/APP-20250091/${action}`,
                    data: { reason: 'Because.' },
                },
            ]);
            await user.click(
                within(stage).getByRole('button', { name: 'Cancel' }),
            );
            expect(
                screen.queryByRole('form', { name: title }),
            ).not.toBeInTheDocument();
        },
    );

    it('shows a server error on the reason and the busy state', async () => {
        inertia.errors = { reason: 'A reason is required.' };
        inertia.processing = true;
        const { user } = renderWithUser(
            <AdminApplications {...props(reviewFixture)} />,
        );

        await user.click(screen.getByRole('button', { name: 'Reject' }));
        expect(screen.getByText('A reason is required.')).toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: 'Confirm rejection' }),
        ).toHaveAttribute('aria-busy', 'true');
    });

    it('opens straight on the approval stage from the row, with the offer in the copy', () => {
        render(<AdminApplications {...props(approveFixture)} />);

        expect(
            screen.getByText(
                'This creates a live RWF 50M commercial paper at 12.9% flat over 6 months and publishes it to investors. The business will be notified.',
            ),
        ).toBeInTheDocument();
    });

    it('ignores an opening stage the server does not allow', () => {
        const fixture = props(missingFixture);

        render(<AdminApplications {...fixture} stage="approve" />);

        expect(
            screen.queryByRole('form', {
                name: 'Approve & create commercial paper',
            }),
        ).not.toBeInTheDocument();
    });

    it('blocks approval while the listing audit is missing', () => {
        render(<AdminApplications {...props(missingFixture)} />);

        expect(screen.getByText('Listing audit missing')).toBeInTheDocument();
        const approve = screen.getByRole('button', {
            name: 'Approve & create commercial paper',
        });

        expect(approve).toBeDisabled();
        expect(approve).toHaveAccessibleDescription(/Listing audit missing/);
        expect(
            screen.getByText('Recommend: Route to audit'),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('link', { name: 'Approve Kigali Motors' }),
        ).not.toBeInTheDocument();
    });

    it('shows approval unavailable without an audit gap when the server withholds it', () => {
        const fixture = props(reviewFixture);

        if (fixture.review === null) {
            throw new Error('fixture has a review');
        }

        delete fixture.review.actions.approve;
        render(<AdminApplications {...fixture} />);

        const approve = screen.getByRole('button', {
            name: 'Approve & create commercial paper',
        });

        expect(approve).toBeDisabled();
        expect(approve).not.toHaveAttribute('aria-describedby');
    });

    it('shows an audit in progress, a manual-review recommendation and a resolved application', () => {
        const fixture = props(reviewFixture);

        if (fixture.review === null) {
            throw new Error('fixture has a review');
        }

        fixture.review = {
            ...fixture.review,
            state: 'approved',
            audit: { state: 'pending', sealed_at: null },
            decision: { code: 'review', reason: 'Borderline.' },
            rating: null,
            reviewer: 'Eric Ndoli',
            actions: {},
            trail: [],
        };
        render(<AdminApplications {...fixture} />);

        expect(
            screen.getByText('Listing audit in progress'),
        ).toBeInTheDocument();
        expect(
            screen.getByText('Recommend: Manual review'),
        ).toBeInTheDocument();
        expect(screen.getByText('Reviewer: Eric Ndoli')).toBeInTheDocument();
        expect(
            screen.getByText('No decisions recorded yet.'),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('button', {
                name: 'Approve & create commercial paper',
            }),
        ).not.toBeInTheDocument();
    });

    it('colours capacity by how much the raise uses', () => {
        const fixture = props(reviewFixture);

        if (fixture.review === null) {
            throw new Error('fixture has a review');
        }

        fixture.review.capacity.used_pct = 120;
        fixture.review.decision = { code: 'approve', reason: 'Fine.' };
        const { unmount } = render(<AdminApplications {...fixture} />);

        expect(screen.getByText('120%')).toBeInTheDocument();
        expect(screen.getByText('Recommend: Approve')).toBeInTheDocument();
        unmount();
        fixture.review.capacity.used_pct = 90;
        render(<AdminApplications {...fixture} />);
        expect(screen.getByText('90%')).toBeInTheDocument();
    });

    it('closes on Escape by visiting the queue', () => {
        const { unmount } = render(
            <AdminApplications {...props(reviewFixture)} />,
        );

        fireEvent.keyDown(window, { key: 'Enter' });
        fireEvent.keyDown(window, { key: 'Escape' });
        expect(inertia.visits).toEqual(['/preview/admin-applications']);
        unmount();
        fireEvent.keyDown(window, { key: 'Escape' });
        expect(inertia.visits).toHaveLength(1);
    });
});

/** The fixture's staff release, for tests that reshape it. */
const releaseOf = (fixture: C3AdminApplicationsProps): StaffRelease => {
    if (fixture.review?.release == null) {
        throw new Error('the fixture carries a staff release');
    }

    return fixture.review.release;
};

describe('Staff release', () => {
    it('has no release panel before an application is approved', () => {
        render(<AdminApplications {...props(reviewFixture)} />);

        expect(
            screen.queryByRole('region', { name: 'Release for listing' }),
        ).not.toBeInTheDocument();
    });

    it('shows every gate passed and releases with a reason through the operation command', async () => {
        const next = {
            url: '/preview/admin-applications-released',
            method: 'get',
        };

        inertia.queue.push(
            answers({
                operation_id: '01k5zo0000000000000000000r',
                status: 'completed',
                code: 'APPLICATION_RELEASED',
                data: { receipt: {}, current: null, next },
                revision: 3,
                policy_version: null,
                recorded_at: '2026-09-25T10:00:02+02:00',
                server_time: '2026-09-25T10:00:03+02:00',
                allowed_actions: [],
                field_errors: {},
            }),
        );
        const { user } = renderWithUser(
            <AdminApplications {...props(releaseFixture)} />,
        );
        const panel = screen.getByRole('region', {
            name: 'Release for listing',
        });

        expect(panel).toHaveTextContent('Awaiting staff review');
        const gates = within(panel).getByRole('list', {
            name: 'Release checks',
        });

        expect(within(gates).getAllByText('Passed')).toHaveLength(3);
        expect(gates).toHaveTextContent('Underwriting engine');
        expect(gates).toHaveTextContent('Business authority');
        expect(gates).toHaveTextContent('Listing audit report');
        expect(panel).toHaveTextContent("it can't override a failed check");

        await user.click(
            within(panel).getByRole('button', { name: 'Release for listing' }),
        );
        await user.click(within(panel).getByRole('button', { name: 'Cancel' }));
        await user.click(
            within(panel).getByRole('button', { name: 'Release for listing' }),
        );
        const stage = within(panel).getByRole('form', {
            name: 'Release this application',
        });

        expect(stage).toHaveTextContent(
            'Nothing is listed or funded until it does.',
        );
        await user.type(within(stage).getByRole('textbox'), 'All gates pass.');
        await user.click(
            within(stage).getByRole('button', { name: 'Release' }),
        );

        await waitFor(() => expect(inertia.visits).toEqual([next]));
        expect(inertia.calls).toEqual([
            {
                url: '/preview/admin-applications-released',
                method: 'post',
                body: {
                    request_id: expect.any(String),
                    application_id: 'APP-20250091',
                    expected_revision: 2,
                    reason: 'All gates pass.',
                },
            },
        ]);
    });

    it('looks up an uncertain release and never resends it on its own', async () => {
        inertia.queue.push(
            fails(503),
            fails(404, { code: 'OPERATION_NOT_FOUND' }),
        );
        const { user } = renderWithUser(
            <AdminApplications {...props(releaseFixture)} />,
        );

        await user.click(
            screen.getByRole('button', { name: 'Release for listing' }),
        );
        await user.type(screen.getByRole('textbox'), 'All gates pass.');
        await user.click(screen.getByRole('button', { name: 'Release' }));

        await screen.findByText('Nothing was recorded');
        expect(inertia.calls).toHaveLength(2);
        expect(inertia.calls[1]).toMatchObject({
            method: 'get',
            body: { command: 'application.release' },
        });
        expect(inertia.reload).toEqual([
            expect.objectContaining({
                only: ['review', 'applications', 'tabs', 'badges'],
            }),
        ]);
        expect(screen.getByRole('button', { name: 'Release' })).toBeDisabled();
    });

    it('shows a failed gate as blocking, with no release offered', () => {
        render(<AdminApplications {...props(releaseBlockedFixture)} />);
        const panel = screen.getByRole('region', {
            name: 'Release for listing',
        });

        expect(within(panel).getByText('Blocked')).toBeInTheDocument();
        expect(
            within(panel).getByText(
                "The business's signing mandate isn't verified.",
            ),
        ).toHaveAttribute('title', 'MANDATE_UNVERIFIED');
        expect(within(panel).getByRole('status')).toHaveTextContent(
            'Release never overrides a failed check.',
        );
        expect(within(panel).queryByRole('button')).not.toBeInTheDocument();
    });

    it('says what to do next for a failed check, and marks the checks it never reached', () => {
        const fixture = props(releaseBlockedFixture);
        releaseOf(fixture).gates = [
            { key: 'engine', state: 'failed', cause: 'ENGINE_GATE_FAILED' },
            {
                key: 'authority',
                state: 'failed',
                cause: 'RELEASE_CHECK_NOT_COMPLETED',
            },
            {
                key: 'report',
                state: 'failed',
                cause: 'RELEASE_CHECK_NOT_COMPLETED',
            },
        ];
        render(<AdminApplications {...fixture} />);
        const panel = screen.getByRole('region', {
            name: 'Release for listing',
        });

        expect(
            within(panel).getByText(
                "The business's latest figures no longer support this commercial paper. The business gets a new quote and signs again.",
            ),
        ).toBeInTheDocument();
        expect(
            within(panel).getAllByText(
                'Not checked until the Underwriting engine check passes.',
            ),
        ).toHaveLength(2);
        expect(within(panel).getAllByText('Not checked')).toHaveLength(2);
        expect(within(panel).getAllByText('Blocked')).toHaveLength(1);
        expect(
            within(panel).queryByText("This check couldn't be completed."),
        ).not.toBeInTheDocument();
        expect(within(panel).getByRole('status')).toHaveTextContent(
            'The business sees the same reason on its Publish page.',
        );
    });

    it('explains a check that stopped with nothing before it failing', () => {
        const fixture = props(releaseBlockedFixture);
        releaseOf(fixture).gates = [
            {
                key: 'engine',
                state: 'failed',
                cause: 'RELEASE_CHECK_NOT_COMPLETED',
            },
            { key: 'authority', state: 'passed', cause: null },
            { key: 'report', state: 'passed', cause: null },
        ];
        render(<AdminApplications {...fixture} />);

        expect(
            screen.getByText("This check couldn't be completed."),
        ).toBeInTheDocument();
        expect(
            screen.getByText(/Open the application again to rerun it/),
        ).toBeInTheDocument();
        expect(screen.getByText('Blocked')).toBeInTheDocument();
    });

    it('reads a cause it has no words for as a failed check, keeping the code on hover', () => {
        const fixture = props(releaseBlockedFixture);
        const gate = releaseOf(fixture).gates.find(
            (entry) => entry.cause !== null,
        );

        if (gate === undefined) {
            throw new Error('the fixture carries a failed gate');
        }

        gate.cause = 'SOMETHING_NEW';
        render(<AdminApplications {...fixture} />);

        expect(screen.getByText("This check didn't pass.")).toHaveAttribute(
            'title',
            'SOMETHING_NEW',
        );
    });

    it('never offers release over a failed gate, whatever the actions say', () => {
        const fixture = props(releaseBlockedFixture);
        const release = releaseOf(fixture);

        release.allowed_actions = ['application.release'];
        release.actions.release = {
            url: '/preview/admin-applications-released',
            method: 'post',
        };
        render(<AdminApplications {...fixture} />);

        expect(
            screen.queryByRole('button', { name: 'Release for listing' }),
        ).not.toBeInTheDocument();
    });

    it('offers release only through allowed actions', () => {
        const fixture = props(releaseFixture);

        releaseOf(fixture).allowed_actions = [];
        render(<AdminApplications {...fixture} />);

        expect(
            screen.queryByRole('button', { name: 'Release for listing' }),
        ).not.toBeInTheDocument();
    });

    it('shows a released application with its receipt', () => {
        render(<AdminApplications {...props(releasedFixture)} />);
        const panel = screen.getByRole('region', {
            name: 'Release for listing',
        });

        expect(panel).toHaveTextContent('Released');
        expect(panel).toHaveTextContent('Release receipt');
        expect(panel).toHaveTextContent('APPLICATION_RELEASED');
        expect(panel).toHaveTextContent('RZ-REL-20250091');
        expect(within(panel).queryByRole('button')).not.toBeInTheDocument();
    });

    it('shows a seeded refused release', () => {
        const fixture = props(releaseFixture);

        fixture.preview_outcome = {
            kind: 'refused',
            code: 'STAFF_PERMISSION_REQUIRED',
            status: 403,
        };
        releaseOf(fixture).state = 'refused';
        render(<AdminApplications {...fixture} />);

        expect(screen.getByText('Refused')).toBeInTheDocument();
        expect(
            screen.getByText(
                "Your staff permissions don't include this action.",
            ),
        ).toBeInTheDocument();
    });
});

describe('The live staff applications index (#147)', () => {
    it('leaves out the capacity column while no row has one, and shows the localized release-review reason', () => {
        render(<AdminApplications {...props(liveFixture)} />);

        const [head, ...rows] = screen.getAllByRole('row');

        expect(rows).toHaveLength(2);
        expect(head).not.toHaveTextContent('Capacity');
        expect(
            within(rows[0]).queryByText('Not available'),
        ).not.toBeInTheDocument();
        expect(
            within(rows[0]).queryByRole('progressbar'),
        ).not.toBeInTheDocument();
        expect(
            within(rows[0]).getByTitle(
                'Current release review required: a retained quote is not a current approval. Check the release gates below.',
            ),
        ).toHaveTextContent('Needs review');
    });

    it('shows a closed application with its reason and no review link (#820)', () => {
        const fixture = props(liveFixture);
        fixture.applications[0] = {
            ...fixture.applications[0],
            state: 'closed',
            link: null,
            decision: {
                code: 'reject',
                reason: '',
                reason_code: 'QUOTE_STALE',
            },
        };
        render(<AdminApplications {...fixture} />);

        const [, closed] = screen.getAllByRole('row');

        expect(within(closed).getByText('Closed')).toBeInTheDocument();
        expect(
            within(closed).getByText(
                'Closed on its own: the figures its offer was based on changed, so the offer is no longer current.',
            ),
        ).toBeInTheDocument();
        expect(
            within(closed).queryByRole('link', { name: /Review/ }),
        ).not.toBeInTheDocument();
    });

    it('marks a row without a capacity figure while another row has one', () => {
        const fixture = props(liveFixture);
        fixture.applications[1].capacity_used_pct = 40;
        render(<AdminApplications {...fixture} />);

        const [head, first, second] = screen.getAllByRole('row');

        expect(head).toHaveTextContent('Capacity');
        expect(within(first).getByText('Not available')).toBeInTheDocument();
        expect(within(second).getByRole('progressbar')).toBeInTheDocument();
        expect(within(second).getByText('40%')).toBeInTheDocument();
    });

    it('opens the review with only what the server sources', () => {
        render(<AdminApplications {...props(liveFixture)} />);
        const drawer = screen.getByRole('dialog');

        expect(
            within(drawer).getByText(
                'Current release review required: a retained quote is not a current approval. Check the release gates below.',
            ),
        ).toBeInTheDocument();
        expect(
            within(drawer).queryByText(/Listing audit (missing|in progress)/u),
        ).not.toBeInTheDocument();
        expect(
            within(drawer).queryByRole('region', { name: 'Evidence factors' }),
        ).not.toBeInTheDocument();
        expect(
            within(drawer).queryByRole('link', {
                name: /business profile/u,
            }),
        ).not.toBeInTheDocument();
        expect(
            within(drawer).getAllByText('Not available').length,
        ).toBeGreaterThan(0);
        expect(
            within(drawer).queryByText(/active note/u),
        ).not.toBeInTheDocument();
        expect(
            within(drawer).getByRole('region', { name: 'Release for listing' }),
        ).toBeInTheDocument();
    });

    it('pages to older applications from the server cursor', () => {
        const page = props(liveFixture);

        const { unmount } = render(<AdminApplications {...page} />);

        expect(
            screen.getByRole('link', { name: /Older applications/u }),
        ).toHaveAttribute(
            'href',
            '/admin/applications?tab=pending&search=&limit=20&before=01K6Q9R3S5T7V9W1X3Y5Z7A9A0',
        );
        unmount();

        page.pagination = { next: null };
        render(<AdminApplications {...page} />);
        expect(
            screen.queryByRole('link', { name: /Older applications/u }),
        ).not.toBeInTheDocument();
    });

    it('searches with `search`, starting again from the first page with no drawer', async () => {
        const { user } = renderWithUser(
            <AdminApplications {...props(liveFixture)} />,
        );

        await user.type(screen.getByRole('searchbox'), 'Cold-Chain{Enter}');

        expect(inertia.reload).toEqual([
            {
                data: {
                    search: 'Cold-Chain',
                    before: undefined,
                    application: undefined,
                },
                onCancelToken: expect.any(Function),
            },
        ]);
    });

    it('keeps the preview search on `q` when no pagination is sent', async () => {
        const { user } = renderWithUser(
            <AdminApplications {...props(queueFixture)} />,
        );

        await user.type(screen.getByRole('searchbox'), 'Kigali{Enter}');

        expect(inertia.reload).toEqual([
            { data: { q: 'Kigali' }, onCancelToken: expect.any(Function) },
        ]);
    });
});

describe('Engine refusals', () => {
    it('lists a refused draft with its reason and no review or approve control', () => {
        const fixture = props(liveFixture);
        const [first] = fixture.applications;

        fixture.applications = [
            {
                ...first,
                id: 'app_refused',
                business: 'Kivu Fisheries',
                state: 'rejected',
                rate_pct: null,
                term_months: 6,
                link: null,
                approve_link: null,
                decision: {
                    code: 'reject',
                    reason: '',
                    reason_code: 'RESTRICTION_ACTIVE',
                },
            },
        ];
        render(<AdminApplications {...fixture} />);

        const row = screen.getByRole('row', { name: /Kivu Fisheries/ });

        expect(within(row).getByText('Rejected')).toBeInTheDocument();
        expect(within(row).getByText('6mo')).toBeInTheDocument();
        expect(
            within(row).getByText(
                'An active credit restriction blocks new borrowing.',
            ),
        ).toBeInTheDocument();
        expect(within(row).queryByRole('link')).not.toBeInTheDocument();
    });
});
