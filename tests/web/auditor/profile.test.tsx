import {
    act,
    fireEvent,
    render,
    screen,
    waitFor,
    within,
} from '@testing-library/react';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vite-plus/test';
import { PendingSection } from '@/components/auditor/profile/account-sections';
import AuditorProfile from '@/pages/auditor/profile';
import type { Accreditation, AuditorProfileProps } from '@/types/auditor';
import availabilityFixture from '../../../resources/fixtures/ui/auditor-profile-availability.json';
import contactFixture from '../../../resources/fixtures/ui/auditor-profile-contact.json';
import earningsFixture from '../../../resources/fixtures/ui/auditor-profile-earnings.json';
import expiredFixture from '../../../resources/fixtures/ui/auditor-profile-expired.json';
import firstTimePendingFixture from '../../../resources/fixtures/ui/auditor-profile-first-time-pending.json';
import firstTimeFixture from '../../../resources/fixtures/ui/auditor-profile-first-time.json';
import legalFixture from '../../../resources/fixtures/ui/auditor-profile-legal.json';
import pausedFixture from '../../../resources/fixtures/ui/auditor-profile-paused.json';
import payoutFixture from '../../../resources/fixtures/ui/auditor-profile-payout.json';
import pendingFixture from '../../../resources/fixtures/ui/auditor-profile-pending.json';
import securityFixture from '../../../resources/fixtures/ui/auditor-profile-security.json';
import telemetryFixture from '../../../resources/fixtures/ui/auditor-profile-telemetry.json';
import profileFixture from '../../../resources/fixtures/ui/auditor-profile.json';
import { renderWithUser } from '../helpers/render-with-user';
import { answers, fails, inertia, invalid, operation } from './inertia';

vi.mock('@inertiajs/react', () => import('./inertia'));

vi.setConfig({ testTimeout: 30_000 });

const props = (fixture: { props: unknown } = profileFixture) =>
    structuredClone(fixture.props) as AuditorProfileProps;

/** Whether the page sees the lg breakpoint: jsdom has no matchMedia of its own. */
const wide = (matches: boolean) =>
    vi.stubGlobal('matchMedia', (query: string) => ({
        matches,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
    }));

beforeEach(() => {
    inertia.reset();
    wide(true);
});

afterEach(() => vi.unstubAllGlobals());

describe('Auditor Profile on a phone', () => {
    it('stacks every section under the identity card, with no menu, as the design does', () => {
        wide(false);
        render(<AuditorProfile {...props()} />);

        expect(
            screen.queryByRole('navigation', { name: 'Profile sections' }),
        ).not.toBeInTheDocument();
        expect(screen.getByText('Diane Uwase, CPA')).toBeInTheDocument();
        expect(
            screen.getByText('Licence ICPAR/P-2026/0481 · expires 31 Mar 2027'),
        ).toBeInTheDocument();
        expect(screen.getByText('No payout account yet')).toBeInTheDocument();
        expect(
            screen
                .getAllByRole('heading', { level: 2 })
                .map((heading) => heading.textContent),
        ).toEqual(
            expect.arrayContaining([
                'Payout bank account',
                'Auditor Academy',
                'Security & devices',
            ]),
        );
        expect(
            screen.getByText(/^Nothing earned yet this month\./u),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: /Two-factor authentication/u }),
        ).toBeInTheDocument();
    });
});

describe('Auditor Profile', () => {
    it('lists the partner’s independence declarations and saves an update as a new version', async () => {
        const page = props();

        page.section = 'independence';
        page.independence = [
            {
                business_id: 'biz_1',
                business: 'Kivu Harvest',
                revision: 1,
                current: true,
                answers: {
                    financial_interest: false,
                    role_tie: false,
                    family_or_business: false,
                    other: false,
                },
                conflict: false,
                blocked: false,
                declared_at: '2026-12-01T08:00:00Z',
                update: {
                    url: '/auditor/independence/biz_1',
                    method: 'post',
                },
            },
        ];
        const { user } = renderWithUser(<AuditorProfile {...page} />);

        expect(screen.getAllByText('Kivu Harvest')[0]).toBeInTheDocument();
        await user.click(screen.getAllByRole('button', { name: 'Update' })[0]);
        const sheet = screen.getByRole('dialog', {
            name: 'Update your declaration for Kivu Harvest',
        });

        await user.click(
            within(sheet).getByRole('switch', {
                name: 'Any other conflict of interest?',
            }),
        );
        await user.type(
            within(sheet).getByLabelText('Anything to add (optional)'),
            '  My cousin joined their board.  ',
        );
        await user.click(
            within(sheet).getByRole('button', { name: 'Save declaration' }),
        );
        const sent = inertia.posts.at(-1);

        expect(sent).toMatchObject({
            url: '/auditor/independence/biz_1',
            data: {
                expected_revision: 1,
                answers: { other: true, financial_interest: false },
                note: 'My cousin joined their board.',
            },
        });
        act(() =>
            sent?.options.onError?.({
                independence: 'You hold an open job there.',
            }),
        );
        expect(sheet).toHaveTextContent('You hold an open job there.');
        act(() => sent?.options.onError?.({}));
        expect(sheet).toHaveTextContent('We could not save that. Try again.');
        act(() => sent?.options.onSuccess?.());
        expect(
            screen.queryByRole('dialog', {
                name: 'Update your declaration for Kivu Harvest',
            }),
        ).not.toBeInTheDocument();
    });

    it('says where compliance blocked the partner, where they declared a conflict and where owners changed', () => {
        const page = props();
        const answers = {
            financial_interest: false,
            role_tie: false,
            family_or_business: false,
            other: false,
        };

        page.section = 'independence';
        page.independence = [
            {
                business_id: 'biz_1',
                business: 'Kivu Harvest',
                revision: 2,
                current: true,
                answers,
                conflict: true,
                blocked: true,
                declared_at: null,
                update: null,
            },
            {
                business_id: 'biz_2',
                business: 'Huye Motors',
                revision: 1,
                current: false,
                answers: { ...answers, role_tie: true },
                conflict: true,
                blocked: false,
                declared_at: null,
                update: null,
            },
        ];
        render(<AuditorProfile {...page} />);

        expect(
            screen.getAllByText('Compliance has blocked you here')[0],
        ).toBeInTheDocument();
        expect(
            screen.getAllByText(
                'Conflict declared · Owners changed: declare again',
            )[0],
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Update' }),
        ).not.toBeInTheDocument();
    });

    it('shows the partner, their accreditation standing and the section menu', () => {
        render(<AuditorProfile {...props()} />);

        expect(screen.getByTestId('head')).toHaveTextContent('Profile');
        expect(screen.getByText('Diane Uwase, CPA')).toBeInTheDocument();
        expect(
            screen.getByRole('img', { name: 'Partner rating 99 out of 100' }),
        ).toBeInTheDocument();
        expect(screen.getByText('96%')).toBeInTheDocument();
        expect(screen.getByText('2019')).toBeInTheDocument();
        expect(screen.queryByText(/pass rate/i)).not.toBeInTheDocument();

        const menu = screen.getByRole('navigation', {
            name: 'Profile sections',
        });

        expect(
            within(menu)
                .getAllByRole('link')
                .map((link) => link.textContent?.replace('›', '')),
        ).toEqual([
            'Earnings',
            'Personal & contact',
            'Accreditation',
            'Payout bank account',
            'Availability & coverage',
            'Independence',
            'Audit-the-Auditor telemetry',
            'Security & devices',
            'Auditor Academy',
            'Terms & legal',
        ]);
        expect(
            within(menu).getByRole('link', { name: /Accreditation/ }),
        ).toHaveAttribute('aria-current', 'page');
        expect(
            within(menu).getByRole('link', { name: /Availability/ }),
        ).toHaveAttribute('href', '/preview/auditor-profile-availability');

        expect(
            screen.getByText('Licence ICPAR/P-2026/0481 · expires 31 Mar 2027'),
        ).toBeInTheDocument();
        expect(screen.getByText('✓ Active')).toBeInTheDocument();
        expect(
            screen.getByRole('progressbar', { name: 'Days of standing left' }),
        ).toHaveValue(179);
        expect(
            screen.getByText('179 days until renewal is due'),
        ).toBeInTheDocument();
    });

    it('submits a renewal with its certificate for staff review', async () => {
        inertia.queue.push(
            answers(
                operation({
                    code: 'ACCREDITATION_SUBMITTED',
                    data: {
                        next: {
                            url: '/preview/auditor-profile-pending',
                            method: 'get',
                        },
                    },
                }),
            ),
        );
        const { user } = renderWithUser(<AuditorProfile {...props()} />);

        await user.click(
            screen.getByRole('button', { name: 'Renew accreditation' }),
        );
        await user.clear(screen.getByLabelText('Licence number'));
        await user.type(
            screen.getByLabelText('Licence number'),
            'ICPAR/CPA/1234',
        );
        await user.type(screen.getByLabelText('New expiry date'), '2028-03-31');

        const certificate = new File(['%PDF'], 'icpar.pdf', {
            type: 'application/pdf',
        });

        await user.upload(
            screen.getByLabelText('Licence certificate'),
            certificate,
        );
        expect(screen.getByText('icpar.pdf')).toBeInTheDocument();
        await user.click(
            screen.getByRole('button', { name: 'Submit for review' }),
        );

        expect(inertia.calls[0]).toMatchObject({
            url: '/preview/auditor-profile-pending',
            body: {
                licence: 'ICPAR/CPA/1234',
                expires_on: '2028-03-31',
                certificate,
                expected_revision: 6,
                identity_context_revision: 3,
            },
        });
        await waitFor(() =>
            expect(inertia.visits).toEqual([
                { url: '/preview/auditor-profile-pending' },
            ]),
        );
        expect(
            screen.getByRole('button', { name: 'Renew accreditation' }),
        ).toBeInTheDocument();
    });

    it('shows the certificate uploading while the renewal is on its way', async () => {
        const { user } = renderWithUser(<AuditorProfile {...props()} />);

        await user.click(
            screen.getByRole('button', { name: 'Renew accreditation' }),
        );
        await user.type(screen.getByLabelText('New expiry date'), '2028-03-31');
        await user.upload(
            screen.getByLabelText('Licence certificate'),
            new File(['%PDF'], 'icpar.pdf', { type: 'application/pdf' }),
        );
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
        await user.click(
            screen.getByRole('button', { name: 'Submit for review' }),
        );

        expect(screen.getByRole('status')).toHaveTextContent('Uploading…');
        expect(
            screen.getByRole('button', { name: 'Submit for review' }),
        ).toBeDisabled();
    });

    it('sends a renewal to its own route, so its lookup names the renewal', async () => {
        const base = props();
        const { user } = renderWithUser(
            <AuditorProfile
                {...base}
                actions={{
                    ...base.actions,
                    renew: {
                        url: '/auditor/accreditation/renewal',
                        method: 'post',
                    },
                }}
            />,
        );

        await user.click(
            screen.getByRole('button', { name: 'Renew accreditation' }),
        );
        await user.click(
            screen.getByRole('button', { name: 'Submit for review' }),
        );

        expect(inertia.calls[0]).toMatchObject({
            url: '/auditor/accreditation/renewal',
            body: { licence: 'ICPAR/P-2026/0481', expected_revision: 6 },
        });
    });

    it('shows a live partner without inventing facts, hides unpublished tabs and links their own certificates', () => {
        const base = props(pendingFixture);

        render(
            <AuditorProfile
                {...base}
                auditor={{
                    name: 'Synthetic Partner',
                    firm: null,
                    accreditation: null,
                    avatar_url: null,
                    since_year: null,
                }}
                quality_score={null}
                on_time_pct={null}
                links={{
                    ...base.links,
                    jobs: null,
                    portfolio: null,
                    certificate: {
                        url: '/auditor/accreditation/certificates/on-record',
                        method: 'get',
                    },
                    submitted_certificate: {
                        url: '/auditor/accreditation/certificates/under-review',
                        method: 'get',
                    },
                }}
            />,
        );

        expect(screen.getByText('Synthetic Partner')).toBeInTheDocument();
        expect(screen.queryByText(/ · $/)).not.toBeInTheDocument();
        expect(screen.getAllByText('—')).toHaveLength(2);
        expect(screen.getByText('Practising licence')).toBeInTheDocument();
        expect(
            screen.getByRole('link', {
                name: 'Download the certificate on record',
            }),
        ).toHaveAttribute(
            'href',
            '/auditor/accreditation/certificates/on-record',
        );
        expect(
            screen.getByRole('link', {
                name: 'Download the submitted certificate',
            }),
        ).toHaveAttribute(
            'href',
            '/auditor/accreditation/certificates/under-review',
        );

        for (const nav of screen.getAllByRole('navigation', {
            name: 'App navigation',
        })) {
            expect(
                within(nav).getByRole('link', { name: /Profile/ }),
            ).toHaveAttribute('aria-current', 'page');
            expect(
                within(nav).queryByRole('link', { name: /Jobs/ }),
            ).not.toBeInTheDocument();
            expect(
                within(nav).queryByRole('link', { name: /Portfolio/ }),
            ).not.toBeInTheDocument();
        }
    });

    it('shows only the affiliation facts on record', () => {
        const base = props();

        render(
            <AuditorProfile
                {...base}
                auditor={{ ...base.auditor, firm: null }}
            />,
        );

        expect(screen.getAllByText('ICPAR · CPA')).toHaveLength(2);
        expect(
            screen.queryByRole('link', { name: /Download the/ }),
        ).not.toBeInTheDocument();
    });

    it('closes the form with Cancel', async () => {
        const { user } = renderWithUser(<AuditorProfile {...props()} />);

        await user.click(
            screen.getByRole('button', { name: 'Renew accreditation' }),
        );
        await user.click(screen.getByRole('button', { name: 'Cancel' }));
        expect(
            screen.getByRole('button', { name: 'Renew accreditation' }),
        ).toBeInTheDocument();
    });

    it('shows renewal field errors and clears a removed certificate', async () => {
        inertia.queue.push(
            invalid({
                licence: 'Enter your licence.',
                expires_on: 'Pick a future date.',
                certificate: 'Attach the certificate.',
            }),
        );
        const { user } = renderWithUser(<AuditorProfile {...props()} />);

        await user.click(
            screen.getByRole('button', { name: 'Renew accreditation' }),
        );
        await user.click(
            screen.getByRole('button', { name: 'Submit for review' }),
        );
        expect(
            await screen.findByText('Enter your licence.'),
        ).toBeInTheDocument();
        expect(screen.getByText('Pick a future date.')).toBeInTheDocument();
        expect(screen.getByText('Attach the certificate.')).toBeInTheDocument();

        const input = screen.getByLabelText('Licence certificate');

        await user.upload(
            input,
            new File(['x'], 'scan.png', { type: 'image/png' }),
        );
        expect(screen.getByText('scan.png')).toBeInTheDocument();
        fireEvent.change(input, { target: { files: [] } });
        expect(
            screen.getByText('Drop the ICPAR certificate'),
        ).toBeInTheDocument();
    });

    it('shows a pending renewal, its certificate evidence, and withdraws it', async () => {
        const { user } = renderWithUser(
            <AuditorProfile {...props(pendingFixture)} />,
        );

        expect(screen.getByText('Renewal pending')).toBeInTheDocument();
        expect(screen.getByText('Renewal under review')).toBeInTheDocument();
        expect(
            screen.getByText(
                /REQ-2026-0419 · licence ICPAR\/P-2026\/0481 to 31 Mar 2028, submitted 2 Oct 2026/,
            ),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Renew accreditation' }),
        ).not.toBeInTheDocument();

        expect(
            screen.getByText(
                /^Certificate ev_cert_2026_0419 · SHA-256 [0-9a-f]{12}…$/u,
            ),
        ).toBeInTheDocument();

        const withdraw = screen.getByRole('button', { name: 'Withdraw' });

        await user.click(withdraw);
        expect(inertia.calls[0]).toMatchObject({
            url: '/preview/auditor-profile',
            body: { submission_id: 'REQ-2026-0419', expected_revision: 6 },
        });
        expect(withdraw).toBeDisabled();
    });

    it('offers no withdrawal or renewal the server does not allow', () => {
        render(
            <AuditorProfile {...props(pendingFixture)} allowed_actions={[]} />,
        );

        expect(
            screen.queryByRole('button', { name: 'Withdraw' }),
        ).not.toBeInTheDocument();

        render(<AuditorProfile {...props()} allowed_actions={[]} />);
        expect(
            screen.queryByRole('button', { name: 'Renew accreditation' }),
        ).not.toBeInTheDocument();
    });

    it('asks a first-time partner for their licence, and says it confers no standing yet', async () => {
        inertia.queue.push(
            answers(
                operation({
                    code: 'ACCREDITATION_SUBMITTED',
                    data: {
                        next: {
                            url: '/preview/auditor-profile-first-time-pending',
                            method: 'get',
                        },
                    },
                }),
            ),
        );
        const { user } = renderWithUser(
            <AuditorProfile {...props(firstTimeFixture)} />,
        );

        expect(screen.getByText('Not accredited')).toBeInTheDocument();
        expect(screen.getByText('No licence on record')).toBeInTheDocument();
        expect(
            screen.getByText(
                'Submit your ICPAR licence for review. Submitting gives you no standing: you can take work only after an authorized Rozine staff member records the ICPAR check and its dates.',
            ),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('progressbar', {
                name: 'Days of standing left',
            }),
        ).not.toBeInTheDocument();

        await user.click(
            screen.getByRole('button', { name: 'Submit your accreditation' }),
        );
        expect(screen.getByLabelText('Licence number')).toHaveValue('');
        await user.type(
            screen.getByLabelText('Licence number'),
            'ICPAR/P-2026/0512',
        );
        await user.type(
            screen.getByLabelText('Licence expiry date'),
            '2027-12-31',
        );
        await user.click(
            screen.getByRole('button', { name: 'Submit for review' }),
        );

        expect(inertia.calls[0]).toMatchObject({
            url: '/preview/auditor-profile-pending',
            body: {
                licence: 'ICPAR/P-2026/0512',
                expires_on: '2027-12-31',
                certificate: null,
                expected_revision: 6,
            },
        });
    });

    it('shows a first-time submission under review', () => {
        render(<AuditorProfile {...props(firstTimePendingFixture)} />);

        expect(screen.getByText('Under review')).toBeInTheDocument();
        expect(
            screen.getByText('First accreditation under review'),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: 'Withdraw' }),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Submit your accreditation' }),
        ).not.toBeInTheDocument();
    });

    it('shows an expired licence and a declined renewal', () => {
        render(<AuditorProfile {...props(expiredFixture)} />);

        expect(
            screen.getByText('Expired', { selector: 'span' }),
        ).toBeInTheDocument();
        expect(screen.getByText('Expired 12 days ago')).toBeInTheDocument();
        expect(screen.getByText('Renewal declined')).toBeInTheDocument();
        expect(
            screen.getByText(
                'REQ-2026-0388 was declined — the certificate scan is unreadable. Correct the details and submit again.',
            ),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: 'Renew accreditation' }),
        ).toBeInTheDocument();
    });

    it.each([
        [30, 'bg-[#c0392b]'],
        [120, 'bg-[#c2661f]'],
        [200, 'bg-[#17795a]'],
    ])('colours %i days of standing left', (days, tone) => {
        const base = props();

        render(
            <AuditorProfile
                {...base}
                accreditation={
                    { ...base.accreditation, days_left: days } as Accreditation
                }
            />,
        );

        expect(screen.getByTestId('accreditation-bar')).toHaveClass(tone);
    });

    it('shows a suspended licence and a partner with no score or on-time record yet', () => {
        const base = props();

        render(
            <AuditorProfile
                {...base}
                quality_score={null}
                on_time_pct={null}
                auditor={{ ...base.auditor, avatar_url: '/me.jpg' }}
                accreditation={
                    {
                        ...base.accreditation,
                        status: 'suspended',
                    } as Accreditation
                }
            />,
        );

        expect(screen.getByText('Suspended')).toBeInTheDocument();
        expect(
            screen.queryByRole('img', { name: /Partner rating/ }),
        ).not.toBeInTheDocument();
        expect(screen.getByText('—')).toBeInTheDocument();
    });

    it('switches dispatch availability and shows the policy it runs under', async () => {
        const { user } = renderWithUser(
            <AuditorProfile {...props(availabilityFixture)} />,
        );

        expect(
            within(
                screen.getByRole('navigation', { name: 'Profile sections' }),
            ).getByRole('link', {
                name: /Availability/,
            }),
        ).toHaveAttribute('aria-current', 'page');
        expect(
            screen.getByText(
                'You appear in the dispatch pool and can be offered flash audits.',
            ),
        ).toBeInTheDocument();
        expect(screen.getByText('Max jobs per week')).toBeInTheDocument();
        expect(screen.getByText('4')).toBeInTheDocument();
        expect(screen.queryByText(/km/u)).not.toBeInTheDocument();

        const chips = within(
            screen.getByRole('group', { name: 'Districts you accept' }),
        ).getAllByRole('button');

        expect(chips).toHaveLength(30);
        expect(
            chips
                .filter((chip) => chip.getAttribute('aria-pressed') === 'true')
                .map((chip) => chip.textContent),
        ).toEqual(['Gasabo', 'Kicukiro', 'Nyarugenge']);
        expect(
            screen.getByText(
                '3 of 30 districts · Gasabo, Kicukiro, Nyarugenge',
            ),
        ).toBeInTheDocument();

        await user.click(
            screen.getByRole('switch', { name: 'Accepting audits' }),
        );
        expect(inertia.calls[0]).toMatchObject({
            url: '/preview/auditor-profile',
            body: { accepting: false, expected_revision: 5 },
        });
    });

    it('adds a district in Rwanda order and changes the weekly limit, each as one saved change', async () => {
        const view = renderWithUser(
            <AuditorProfile {...props(availabilityFixture)} />,
        );

        await view.user.click(screen.getByRole('button', { name: 'Huye' }));
        expect(screen.getByRole('button', { name: 'Huye' })).toHaveAttribute(
            'aria-pressed',
            'true',
        );
        expect(screen.getByText(/Saving…/u)).toBeInTheDocument();
        await waitFor(() => expect(inertia.calls).toHaveLength(1));
        expect(inertia.calls[0]).toMatchObject({
            url: '/preview/auditor-profile',
            body: {
                accepting: true,
                districts: ['Gasabo', 'Kicukiro', 'Nyarugenge', 'Huye'],
                max_jobs_per_week: 4,
                expected_revision: 5,
            },
        });
        view.unmount();

        const utils = renderWithUser(
            <AuditorProfile {...props(availabilityFixture)} />,
        );

        const before = inertia.calls.length;

        await utils.user.click(
            screen.getByRole('button', { name: 'One more job per week' }),
        );
        await waitFor(() => expect(inertia.calls).toHaveLength(before + 1));
        expect(inertia.calls.at(-1)).toMatchObject({
            body: {
                districts: ['Gasabo', 'Kicukiro', 'Nyarugenge'],
                max_jobs_per_week: 5,
            },
        });
    });

    it('saves quick taps together as one change, so none is lost (QA #769)', async () => {
        const { user } = renderWithUser(
            <AuditorProfile {...props(availabilityFixture)} />,
        );

        await user.click(screen.getByRole('button', { name: 'Huye' }));
        await user.click(screen.getByRole('button', { name: 'Musanze' }));
        await user.click(screen.getByRole('button', { name: 'Gasabo' }));
        await user.click(
            screen.getByRole('button', { name: 'One more job per week' }),
        );

        expect(
            screen.getByText(
                /^4 of 30 districts · Kicukiro, Nyarugenge, Musanze \+1/u,
            ),
        ).toBeInTheDocument();
        await waitFor(() => expect(inertia.calls).toHaveLength(1));
        expect(inertia.calls[0]).toMatchObject({
            body: {
                districts: ['Kicukiro', 'Nyarugenge', 'Musanze', 'Huye'],
                max_jobs_per_week: 5,
                expected_revision: 5,
            },
        });
    });

    it('sends a tap undone while its save is on the way once that save is recorded', async () => {
        let respond: (value: unknown) => void = () => {};
        inertia.queue.push(
            () =>
                new Promise((resolve) => {
                    respond = resolve;
                }),
        );
        const { user, rerender } = renderWithUser(
            <AuditorProfile {...props(availabilityFixture)} />,
        );

        await user.click(screen.getByRole('button', { name: 'Huye' }));
        await waitFor(() => expect(inertia.calls).toHaveLength(1));
        await user.click(screen.getByRole('button', { name: 'Huye' }));
        expect(screen.getByRole('button', { name: 'Huye' })).toHaveAttribute(
            'aria-pressed',
            'false',
        );

        respond(operation({ code: 'AVAILABILITY_UPDATED', revision: 6 }));
        const recorded = props(availabilityFixture);
        recorded.availability = {
            ...recorded.availability,
            districts: ['Gasabo', 'Kicukiro', 'Nyarugenge', 'Huye'],
            revision: 6,
        };
        rerender(<AuditorProfile {...recorded} />);

        await waitFor(() => expect(inertia.calls).toHaveLength(2));
        expect(inertia.calls[1]).toMatchObject({
            body: {
                districts: ['Gasabo', 'Kicukiro', 'Nyarugenge'],
                expected_revision: 6,
            },
        });
    });

    it('keeps a coverage change saved elsewhere when its own save meets a newer revision', async () => {
        inertia.queue.push(fails(409, { code: 'VERSION_CONFLICT' }));
        const page = props(availabilityFixture);
        const { user, rerender } = renderWithUser(<AuditorProfile {...page} />);

        await user.click(screen.getByRole('button', { name: 'Huye' }));
        await waitFor(() => expect(inertia.reloads).toHaveLength(1));

        // Another tab dropped Gasabo, added Rubavu and raised the limit meanwhile.
        const newer = props(availabilityFixture);
        newer.availability = {
            ...newer.availability,
            districts: ['Kicukiro', 'Nyarugenge', 'Rubavu'],
            max_jobs_per_week: 6,
            revision: 6,
        };
        rerender(<AuditorProfile {...newer} />);

        await waitFor(() => expect(inertia.calls).toHaveLength(2));
        expect(inertia.calls[1]).toMatchObject({
            body: {
                districts: ['Kicukiro', 'Nyarugenge', 'Huye', 'Rubavu'],
                max_jobs_per_week: 6,
                expected_revision: 6,
            },
        });
    });

    it('says so and shows the saved districts again when a coverage save is refused', async () => {
        inertia.queue.push(fails(429, { code: 'TOO_MANY_ATTEMPTS' }));
        const { user } = renderWithUser(
            <AuditorProfile {...props(availabilityFixture)} />,
        );

        await user.click(screen.getByRole('button', { name: 'Huye' }));

        expect(
            await screen.findByText(
                'Your coverage was not saved. Check your connection and try again.',
            ),
        ).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Huye' })).toHaveAttribute(
            'aria-pressed',
            'false',
        );
    });

    it('lowers the weekly limit and shows the recorded coverage once the save comes back', async () => {
        inertia.queue.push(
            answers(operation({ code: 'AVAILABILITY_UPDATED', revision: 6 })),
        );
        const { user, rerender } = renderWithUser(
            <AuditorProfile {...props(availabilityFixture)} />,
        );

        await user.click(
            screen.getByRole('button', { name: 'One fewer job per week' }),
        );
        await waitFor(() => expect(inertia.calls.length).toBeGreaterThan(0));
        expect(inertia.calls[0]).toMatchObject({
            body: { max_jobs_per_week: 3, expected_revision: 5 },
        });

        const recorded = props(availabilityFixture);
        recorded.availability = {
            ...recorded.availability,
            max_jobs_per_week: 3,
            revision: 6,
        };
        rerender(<AuditorProfile {...recorded} />);

        await waitFor(() =>
            expect(screen.queryByText(/Saving…/u)).not.toBeInTheDocument(),
        );
        expect(
            inertia.calls.filter(
                (call) =>
                    (call.body as { max_jobs_per_week?: number } | undefined)
                        ?.max_jobs_per_week !== undefined,
            ),
        ).toHaveLength(1);
    });

    it('says the coverage was not saved when the change is withdrawn before it is sent', async () => {
        const page = props(availabilityFixture);
        const { user, rerender } = renderWithUser(<AuditorProfile {...page} />);

        await user.click(screen.getByRole('button', { name: 'Gasabo' }));
        await user.click(screen.getByRole('button', { name: 'Huye' }));
        rerender(<AuditorProfile {...page} allowed_actions={[]} />);

        expect(
            await screen.findByText(
                'Your coverage was not saved. Check your connection and try again.',
            ),
        ).toBeInTheDocument();
        expect(inertia.calls).toHaveLength(0);
    });

    it('warns that no audits can be offered without a district and keeps the limit within 1 to 20', () => {
        const base = props(availabilityFixture);

        render(
            <AuditorProfile
                {...base}
                availability={{
                    ...base.availability,
                    districts: [],
                    max_jobs_per_week: 20,
                }}
            />,
        );

        expect(
            screen.getByText(
                'Choose at least one district. Until you do, no audits can be offered to you.',
            ),
        ).toBeInTheDocument();
        expect(screen.getByText('0 of 30 districts')).toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: 'One more job per week' }),
        ).toBeDisabled();
        expect(
            screen.getByRole('button', { name: 'One fewer job per week' }),
        ).toBeEnabled();
    });

    it('keeps the switch still, with a note, when the server does not offer the change', () => {
        render(
            <AuditorProfile
                {...props(availabilityFixture)}
                allowed_actions={[]}
            />,
        );

        expect(
            screen.getByRole('switch', { name: 'Accepting audits' }),
        ).toBeDisabled();
        expect(
            screen.getByText(
                "Your availability can't be changed from here right now.",
            ),
        ).toBeInTheDocument();
    });

    it('reads a paused partner', () => {
        render(<AuditorProfile {...props(pausedFixture)} />);

        expect(screen.getByText('Paused')).toBeInTheDocument();
        expect(
            screen.getByRole('switch', { name: 'Accepting audits' }),
        ).not.toBeChecked();
        expect(
            screen.getByText(
                'No new jobs are offered. Accepted jobs still run their clock.',
            ),
        ).toBeInTheDocument();
    });

    it("shows the partner's own email and leaves what is not held as not provided", () => {
        render(<AuditorProfile {...props(contactFixture)} />);

        expect(
            screen.getAllByRole('term').map((term) => term.textContent),
        ).toEqual(['Phone', 'Email', 'Address', 'District of operation']);
        expect(
            screen.getAllByRole('definition').map((value) => value.textContent),
        ).toEqual([
            'Not provided',
            'diane.uwase@uwaseco.rw',
            'Not provided',
            'Gasabo, Kicukiro, Nyarugenge',
        ]);
        expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    });

    it('records a registered address from province, a district of that province, sector, cell and street', async () => {
        const { user } = renderWithUser(
            <AuditorProfile {...props(contactFixture)} />,
        );

        await user.click(
            screen.getByRole('button', { name: 'Add your registered address' }),
        );
        await user.selectOptions(screen.getByLabelText('Province'), 'Southern');

        const district = screen.getByLabelText('District');

        expect(
            within(district)
                .getAllByRole('option')
                .map((option) => option.textContent),
        ).toEqual([
            'Select district',
            'Gisagara',
            'Huye',
            'Kamonyi',
            'Muhanga',
            'Nyamagabe',
            'Nyanza',
            'Nyaruguru',
            'Ruhango',
        ]);
        await user.selectOptions(district, 'Huye');
        await user.type(screen.getByLabelText('Sector'), 'Ngoma');
        await user.type(screen.getByLabelText('Cell'), 'Butare');
        await user.type(screen.getByLabelText('Street'), 'KG 5 Ave');
        await user.click(screen.getByRole('button', { name: 'Save address' }));

        expect(inertia.calls[0]).toMatchObject({
            url: '/auditor/address',
            body: {
                address: {
                    province: 'Southern',
                    district: 'Huye',
                    sector: 'Ngoma',
                    cell: 'Butare',
                    street: 'KG 5 Ave',
                },
                expected_revision: 5,
            },
        });
    });

    it('edits a held address, keeps a district its new province holds, and closes with Cancel', async () => {
        const page = props(contactFixture);

        page.contact = {
            ...page.contact,
            address: {
                province: 'Kigali City',
                district: 'Huye',
                sector: 'Ngoma',
                cell: 'Butare',
                street: 'KG 5 Ave',
            },
            address_line: 'KG 5 Ave, Butare, Ngoma, Huye',
        };
        page.availability = { ...page.availability, districts: [] };
        const { user } = renderWithUser(<AuditorProfile {...page} />);

        expect(screen.getAllByRole('definition')[3]).toHaveTextContent(
            'Not provided',
        );
        await user.click(
            screen.getByRole('button', { name: 'Edit registered address' }),
        );
        await user.selectOptions(screen.getByLabelText('Province'), 'Southern');
        expect(screen.getByLabelText('District')).toHaveValue('Huye');
        await user.selectOptions(screen.getByLabelText('Province'), '');
        expect(screen.getByLabelText('District')).toHaveValue('');

        await user.click(screen.getByRole('button', { name: 'Cancel' }));
        expect(screen.queryByLabelText('Province')).not.toBeInTheDocument();
    });

    it('suggests a landmark for a street with no name, and clears its error once the street is typed', async () => {
        inertia.queue.push(
            invalid({
                'address.street':
                    'Enter the street, or the nearest road or landmark if it has no name.',
            }),
        );
        const { user } = renderWithUser(
            <AuditorProfile {...props(contactFixture)} />,
        );

        await user.click(
            screen.getByRole('button', { name: 'Add your registered address' }),
        );
        expect(screen.getByLabelText('Street')).toHaveAccessibleDescription(
            'No street name? Enter the nearest road or a landmark.',
        );
        await user.click(screen.getByRole('button', { name: 'Save address' }));
        expect(
            await screen.findByText(
                'Enter the street, or the nearest road or landmark if it has no name.',
            ),
        ).toBeInTheDocument();

        await user.type(
            screen.getByLabelText('Street'),
            'Near Kimironko market',
        );

        expect(
            screen.queryByText(
                'Enter the street, or the nearest road or landmark if it has no name.',
            ),
        ).not.toBeInTheDocument();
    });

    it('measures on-time closing and the jobs done, and dashes what is not measured', () => {
        const { unmount } = render(
            <AuditorProfile {...props(telemetryFixture)} />,
        );
        const rows = screen.getAllByRole('listitem');

        expect(rows).toHaveLength(6);
        expect(rows[2]).toHaveTextContent('On-time closing');
        expect(rows[2]).toHaveTextContent('9 jobs completed');
        expect(rows[2]).toHaveTextContent('96%');
        expect(rows[0]).toHaveTextContent('Clock expiries');
        expect(rows[0]).toHaveTextContent('—');
        expect(
            screen.queryByRole('button', { name: /Dispute/u }),
        ).not.toBeInTheDocument();
        unmount();

        const fresh = props(telemetryFixture);

        fresh.on_time_pct = null;
        fresh.jobs_done = 1;
        render(<AuditorProfile {...fresh} />);
        expect(screen.getAllByRole('listitem')[2]).toHaveTextContent(
            '1 job completed—',
        );
    });

    it('reports two-factor sign-in and opens the security settings', () => {
        const { unmount } = render(
            <AuditorProfile {...props(securityFixture)} />,
        );

        expect(
            screen.getByRole('link', { name: /Two-factor authentication/u }),
        ).toHaveTextContent('On · authenticator app code at sign-in');
        expect(
            screen.getByRole('link', { name: /Change password/u }),
        ).toHaveAttribute('href', '/preview/auditor-profile-security');
        unmount();

        const off = props(securityFixture);

        off.security.two_factor = false;
        render(<AuditorProfile {...off} />);
        expect(
            screen.getByRole('link', { name: /Two-factor authentication/u }),
        ).toHaveTextContent('Off · add an authenticator app code at sign-in');
    });

    it.each(['current', 'required', 'unavailable'] as const)(
        'opens the engagement terms from Terms & legal while they are %s',
        (status) => {
            const page = props(legalFixture);

            page.engagement = {
                status,
                link: { url: '/preview/auditor-engagement', method: 'get' },
            };
            render(<AuditorProfile {...page} />);
            expect(
                screen.getByRole('link', { name: /Engagement terms/u }),
            ).toHaveAttribute('href', '/preview/auditor-engagement');
        },
    );

    it('opens the Terms, Privacy Notice and Disclaimers in place under Terms & legal', () => {
        const page = props(legalFixture);

        render(<AuditorProfile {...page} />);

        for (const document of page.legal_documents) {
            const article = screen.getByRole('article', {
                name: document.title,
                hidden: true,
            });
            expect(article).not.toBeVisible();
            fireEvent.click(
                screen.getByText(document.title, { selector: 'summary span' }),
            );
            expect(article).toBeVisible();
            expect(
                screen.getByText(
                    `Version ${document.version} · Fingerprint (SHA-256) ${document.sha256}`,
                ),
            ).toBeVisible();
        }
    });

    it('opens the other document in place from a link inside one', () => {
        render(<AuditorProfile {...props(legalFixture)} />);

        fireEvent.click(
            screen.getByText('Terms and Conditions', {
                selector: 'summary span',
            }),
        );
        const terms = screen.getByRole('article', {
            name: 'Terms and Conditions',
        });
        const privacy = screen.getByRole('article', {
            name: 'Privacy Notice',
            hidden: true,
        });
        expect(privacy).not.toBeVisible();
        const link = within(terms).getAllByRole('link', {
            name: 'Privacy Notice',
        })[0];
        expect(link).toHaveAttribute('href', '#legal-privacy');
        fireEvent.click(link);
        expect(privacy).toBeVisible();
    });

    it('still offers the three documents without an engagement summary', () => {
        render(
            <AuditorProfile
                {...props({
                    props: { ...legalFixture.props, engagement: null },
                })}
            />,
        );

        expect(
            screen.queryByRole('link', { name: /Engagement terms/u }),
        ).not.toBeInTheDocument();
        expect(
            screen.getByText('Disclaimers', { selector: 'summary span' }),
        ).toBeInTheDocument();
    });

    it('states every platform fee share credited this month and how each was worked out', () => {
        render(<AuditorProfile {...props(earningsFixture)} />);

        expect(screen.getByText('Earned in October 2026')).toBeInTheDocument();
        expect(screen.getByText('259,200')).toBeInTheDocument();
        expect(screen.getAllByText('RWF 388,800')).toHaveLength(2);
        expect(screen.getByText('2 lines')).toBeInTheDocument();
        expect(screen.getByText('Kigali Fresh Foods')).toBeInTheDocument();
        expect(screen.getByText('Gasabo · 2 Oct')).toBeInTheDocument();
        expect(screen.getAllByText('RWF 129,600')).toHaveLength(2);
        expect(
            screen.getAllByText(
                'Raise RWF 10,800,000 · 2% platform fee RWF 324,000 · your 40% RWF 129,600',
            ),
        ).toHaveLength(2);
        expect(screen.getByText('Earnings fee share')).toBeInTheDocument();
    });

    it('says nothing was earned this month when no share was credited', () => {
        const page = props(earningsFixture);

        page.earnings = {
            ...page.earnings,
            this_month: { currency: 'RWF', amount: '0' },
            lines: [],
        };
        render(<AuditorProfile {...page} />);

        expect(screen.getByText('0 lines')).toBeInTheDocument();
        expect(
            screen.getByText(/^Nothing earned yet this month\./u),
        ).toBeInTheDocument();
    });

    it.each([[payoutFixture, 'No payout account yet']])(
        'shows %#: the design section, empty until there is something to read',
        (fixture, title) => {
            render(<AuditorProfile {...props(fixture)} />);

            expect(screen.getByText(title)).toBeInTheDocument();
            expect(screen.queryByText(/RWF/u)).not.toBeInTheDocument();
        },
    );
});

describe('A profile section with nothing to read yet', () => {
    it('titles the legal section by its own name', () => {
        render(<PendingSection kind="legal" />);

        expect(screen.getByText('Terms & legal')).toBeInTheDocument();
    });
});
