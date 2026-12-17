import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import InvestorProfile from '@/pages/investor/profile';
import type { InvestorProfileProps } from '@/types/investor';
import automationFixture from '../../../resources/fixtures/ui/investor-profile-automation.json';
import disclaimersFixture from '../../../resources/fixtures/ui/investor-profile-disclaimers.json';
import helpFixture from '../../../resources/fixtures/ui/investor-profile-help.json';
import expiredFixture from '../../../resources/fixtures/ui/investor-profile-kyc-expired.json';
import linkedFixture from '../../../resources/fixtures/ui/investor-profile-linked.json';
import personalFixture from '../../../resources/fixtures/ui/investor-profile-personal.json';
import planFixture from '../../../resources/fixtures/ui/investor-profile-plan.json';
import privacyFixture from '../../../resources/fixtures/ui/investor-profile-privacy.json';
import securityFixture from '../../../resources/fixtures/ui/investor-profile-security.json';
import emptyStatementsFixture from '../../../resources/fixtures/ui/investor-profile-statements-empty.json';
import statementsFixture from '../../../resources/fixtures/ui/investor-profile-statements.json';
import termsFixture from '../../../resources/fixtures/ui/investor-profile-terms.json';
import unverifiedFixture from '../../../resources/fixtures/ui/investor-profile-unverified.json';
import profileFixture from '../../../resources/fixtures/ui/investor-profile.json';
import { inertia, resetInertia, setWide } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

vi.setConfig({ testTimeout: 30_000 });

const profile = (fixture: { props: unknown } = profileFixture) =>
    structuredClone(fixture.props) as InvestorProfileProps;

/** The design's eight menu rows, in its order (Investor.dc.html L9933–9941), then the Disclaimers. */
const MENU_ROWS = [
    'Personal information›',
    'Rozine Plus · how to unlock›',
    'Automatic investing›',
    'Notifications›',
    'Security center›',
    'Linked accounts›',
    'Statements & tax›',
    'Help center›',
    'Terms & Conditions›',
    'Privacy Note›',
    'Disclaimers›',
];

beforeEach(() => {
    resetInertia();
    setWide(false);
});

describe('Profile', () => {
    it("shows identity, verification, the design's menu rows and sign out", async () => {
        const user = userEvent.setup();

        render(<InvestorProfile {...profile()} />);

        expect(
            screen.getByRole('heading', { name: 'Profile' }),
        ).toBeInTheDocument();
        expect(screen.getByText('RM')).toBeInTheDocument();
        expect(screen.getByText('Robert Mugisha')).toBeInTheDocument();
        expect(screen.getByText('✓ KYC Verified')).toBeInTheDocument();
        expect(screen.getByText('Individual')).toBeInTheDocument();
        expect(screen.getByText('Member since March 2026')).toBeInTheDocument();

        const menu = screen.getByRole('navigation', { name: 'Profile menu' });

        expect(
            within(menu)
                .getAllByRole('link')
                .map((link) => link.textContent),
        ).toEqual(MENU_ROWS);
        expect(
            within(menu)
                .getAllByRole('link')
                .map((link) => link.getAttribute('href')),
        ).toEqual([
            '/preview/investor-profile-personal',
            '/preview/investor-profile-plan',
            '/preview/investor-profile-automation',
            '/preview/investor-profile-alerts',
            '/preview/investor-profile-security',
            '/preview/investor-profile-linked',
            '/preview/investor-profile-statements',
            '/preview/investor-profile-help',
            '/preview/investor-profile-terms',
            '/preview/investor-profile-privacy',
            '/preview/investor-profile-disclaimers',
        ]);
        expect(
            within(menu).queryByText('Identity verification'),
        ).not.toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Sign out' }));
        expect(inertia.posts).toEqual([
            { url: '/preview/investor-login', data: {} },
        ]);
    });

    it('offers every investor the plain support card, whose Message opens the Help center', () => {
        render(<InvestorProfile {...profile()} />);

        const support = screen.getByRole('region', { name: 'Support' });

        expect(support).toHaveTextContent('Talk to Rozine support');
        expect(support).not.toHaveTextContent(/priority/iu);
        expect(
            within(support).getByRole('link', { name: 'Message' }),
        ).toHaveAttribute('href', '/preview/investor-profile-help');
    });

    it('opens linked accounts as its own phone page and links a bank account', async () => {
        const user = userEvent.setup();

        inertia.succeed = true;
        render(<InvestorProfile {...profile(linkedFixture)} />);

        expect(
            screen.getByRole('heading', { name: 'Linked accounts' }),
        ).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute(
            'href',
            '/preview/investor-profile',
        );
        expect(
            screen.queryByRole('navigation', { name: 'Profile menu' }),
        ).not.toBeInTheDocument();
        expect(screen.getByText('+250 788 ···· 456')).toBeInTheDocument();
        expect(screen.getByText('· Verifying')).toBeInTheDocument();

        await user.click(screen.getAllByRole('button', { name: 'Unlink' })[0]);
        expect(inertia.posts[0]).toEqual({
            url: '/preview/investor-profile-linked',
            data: { request_id: expect.stringMatching(/^[0-9a-f-]{36}$/u) },
        });

        await user.click(
            screen.getByRole('button', { name: '+ Link a new account' }),
        );

        const form = screen.getByRole('form', { name: 'Link a new account' });

        expect(
            within(form).getByRole('radio', { name: 'Mobile money' }),
        ).toBeChecked();
        await user.click(
            within(form).getByRole('radio', { name: /Airtel Money/u }),
        );
        expect(
            within(form).getByRole('radio', { name: /Airtel Money/u }),
        ).toBeChecked();
        expect(
            within(form).getByRole('button', { name: 'Link account' }),
        ).toBeDisabled();

        await user.click(
            within(form).getByRole('radio', { name: 'Bank account' }),
        );
        await user.selectOptions(within(form).getByLabelText('BANK'), 'equity');
        await user.type(
            within(form).getByLabelText('ACCOUNT NUMBER'),
            '40-01 2345678',
        );
        expect(within(form).getByLabelText('ACCOUNT NUMBER')).toHaveValue(
            '40012345678',
        );
        await user.click(
            within(form).getByRole('button', { name: 'Link account' }),
        );

        expect(inertia.posts[1]).toEqual({
            url: '/preview/investor-profile-linked',
            data: {
                type: 'bank',
                network: 'airtel',
                bank: 'equity',
                number: '40012345678',
                request_id: expect.stringMatching(/^[0-9a-f-]{36}$/u),
            },
        });
        expect(
            screen.queryByRole('form', { name: 'Link a new account' }),
        ).not.toBeInTheDocument();

        await user.click(
            screen.getByRole('button', { name: '+ Link a new account' }),
        );
        await user.click(screen.getByRole('button', { name: 'Close' }));
        expect(
            screen.queryByRole('form', { name: 'Link a new account' }),
        ).not.toBeInTheDocument();
    });

    it('keeps the form open on a refusal and explains an unverified investor with nothing linked', async () => {
        const user = userEvent.setup();

        inertia.errors = { number: 'That account is already linked.' };
        inertia.processing = true;
        const props = profile(unverifiedFixture);

        props.section = 'linked';
        props.linked = { accounts: [], banks: [] };
        render(<InvestorProfile {...props} />);

        expect(screen.getByText(/No payout account yet/u)).toBeInTheDocument();

        const form = screen.getByRole('form', { name: 'Link a new account' });

        expect(
            within(form).queryByRole('button', { name: 'Close' }),
        ).not.toBeInTheDocument();
        expect(within(form).getByRole('alert')).toHaveTextContent(
            'That account is already linked.',
        );
        expect(within(form).getByLabelText('MOBILE NUMBER')).toHaveAttribute(
            'aria-invalid',
            'true',
        );
        await user.click(
            within(form).getByRole('radio', { name: 'Bank account' }),
        );
        expect(
            within(within(form).getByLabelText('BANK')).queryAllByRole(
                'option',
            ),
        ).toHaveLength(0);
    });

    it('offers only the commands the server links, as the live profile sends them', () => {
        setWide(true);
        const props = profile(linkedFixture);

        props.links.verification = null;
        props.actions.link_account = null;
        props.linked = {
            accounts: profile().linked!.accounts.map((account) => ({
                ...account,
                unlink: null,
            })),
            banks: [],
        };
        const { unmount } = render(<InvestorProfile {...props} />);
        const menu = screen.getByRole('navigation', { name: 'Profile menu' });

        expect(
            within(menu)
                .getAllByRole('link')
                .map((link) => link.textContent),
        ).toEqual(MENU_ROWS);
        expect(screen.getByText('+250 788 ···· 456')).toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Unlink' }),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: '+ Link a new account' }),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByRole('form', { name: 'Link a new account' }),
        ).not.toBeInTheDocument();
        unmount();

        props.linked = { accounts: [], banks: [] };
        render(<InvestorProfile {...props} />);
        expect(
            screen.getByText('No payout account linked yet.'),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('form', { name: 'Link a new account' }),
        ).not.toBeInTheDocument();
    });

    it('lists statements, marks an open period and never asks for a tax identifier', () => {
        render(<InvestorProfile {...profile(statementsFixture)} />);

        expect(
            screen.getByRole('heading', { name: 'Statements & tax' }),
        ).toBeInTheDocument();
        expect(screen.getByText('TAX YEAR 2025')).toBeInTheDocument();
        expect(
            screen.getByText('Total interest earned · fees paid'),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'Download annual summary' }),
        ).toHaveAttribute('href', '/preview/investor-profile-statements');
        expect(
            screen.getByText('Sept 2026 still open · figures may change'),
        ).toBeInTheDocument();
        expect(screen.getAllByText('PDF statement')).toHaveLength(3);
        expect(screen.queryByText(/\bTIN\b/u)).not.toBeInTheDocument();
    });

    it('explains an open year and an empty history', () => {
        const props = profile(statementsFixture);
        const statements = props.statements as NonNullable<
            InvestorProfileProps['statements']
        >;

        statements.annual = {
            ...(statements.annual as NonNullable<typeof statements.annual>),
            complete: false,
        };
        const { unmount } = render(<InvestorProfile {...props} />);

        expect(
            screen.getByText('Year still open · figures still moving'),
        ).toBeInTheDocument();
        unmount();

        render(<InvestorProfile {...profile(emptyStatementsFixture)} />);
        expect(screen.getByText(/No statements yet/u)).toBeInTheDocument();
        expect(screen.queryByText('PDF statement')).not.toBeInTheDocument();
    });

    it('shows each verification state', () => {
        const states = ['pending', 'unverified', 'expired'] as const;
        const labels = [
            'Verification pending',
            'Not verified',
            'Document expired',
        ];

        states.forEach((kyc, index) => {
            const props = profile();

            props.identity.kyc = kyc;
            props.identity.investor_type = 'institution';
            const { unmount } = render(<InvestorProfile {...props} />);

            expect(screen.getByText(labels[index])).toBeInTheDocument();
            expect(screen.getByText('Institution')).toBeInTheDocument();
            expect(
                screen.getByRole('link', { name: /Identity verification/u }),
            ).toHaveAttribute('href', '/preview/investor-verification');
            unmount();
        });
    });

    it('reads an expired identity document from the server', () => {
        render(<InvestorProfile {...profile(expiredFixture)} />);

        expect(screen.getByText('Document expired')).toBeInTheDocument();
        expect(screen.queryByText('✓ KYC Verified')).not.toBeInTheDocument();
    });

    it('shows automatic investing settings, money back and recent commitments, and saves them', async () => {
        const user = userEvent.setup();
        render(<InvestorProfile {...profile(automationFixture)} />);

        expect(
            screen.getByRole('heading', { name: 'Automatic investing' }),
        ).toBeInTheDocument();
        expect(screen.getByRole('switch')).toBeChecked();
        expect(screen.getByLabelText('Monthly budget (RWF)')).toHaveValue(
            '100,000',
        );
        expect(screen.getByRole('radio', { name: /Balanced/u })).toBeChecked();
        expect(
            screen.getByRole('checkbox', { name: 'Beverages' }),
        ).toBeChecked();
        expect(screen.getByText('Get my money back')).toBeInTheDocument();
        expect(screen.getByText('Kivu Harvest')).toBeInTheDocument();
        expect(screen.getByText(/From day 20/u)).toBeInTheDocument();

        await user.click(screen.getByRole('radio', { name: /Steady/u }));
        await user.click(screen.getByRole('checkbox', { name: 'Beverages' }));
        await user.click(screen.getByRole('checkbox', { name: 'Retail' }));
        await user.click(
            screen.getByRole('checkbox', { name: /Reinvest balance/u }),
        );
        await user.clear(screen.getByLabelText('Monthly budget (RWF)'));
        await user.type(
            screen.getByLabelText('Monthly budget (RWF)'),
            '250,000',
        );
        expect(screen.getByLabelText('Monthly budget (RWF)')).toHaveValue(
            '250,000',
        );
        await user.click(screen.getByRole('switch'));
        inertia.succeed = true;
        await user.click(screen.getByRole('button', { name: 'Save settings' }));

        expect(inertia.posts.at(-1)).toEqual({
            url: '/preview/investor-profile-automation',
            data: {
                enabled: false,
                monthly_budget: 250000,
                style: 'steady',
                reinvest: false,
                excluded_sectors: ['Retail'],
            },
        });
        expect(screen.getByRole('status')).toHaveTextContent(
            'Your settings apply to the next commitment',
        );
    });

    it('flags Automatic investing Off and greys its settings out while App Control has it off', () => {
        inertia.shared = { switched_off: ['automatic_investing'] };
        setWide(true);
        render(<InvestorProfile {...profile(automationFixture)} />);

        expect(
            screen.getByRole('link', { name: /Automatic investing/u }),
        ).toHaveTextContent('Automatic investingOff');
        expect(
            screen.getByRole('link', { name: /Notifications|Nearby/u }),
        ).not.toHaveTextContent('Off');
        expect(screen.getAllByRole('status')[0]).toHaveTextContent(
            'Automatic investing is switched off for now',
        );
        const area = screen.getByTestId('switched-off');
        expect(area).toHaveAttribute('inert');
        expect(area).toContainElement(
            screen.getByRole('button', { name: 'Save settings', hidden: true }),
        );
    });

    it('shows no money-back view while switched off, and says what a zero budget means (QA #953)', async () => {
        const user = userEvent.setup();
        const off = structuredClone(automationFixture);
        off.props.automation.settings.enabled = false;
        render(<InvestorProfile {...profile(off)} />);

        expect(screen.queryByText('Get my money back')).not.toBeInTheDocument();
        expect(
            screen.queryByText(/we never remind you/u),
        ).not.toBeInTheDocument();

        await user.clear(screen.getByLabelText('Monthly budget (RWF)'));
        await user.type(screen.getByLabelText('Monthly budget (RWF)'), '0');

        expect(
            screen.getByText(
                'With a budget of 0 we never remind you. Everything in your main wallet is still invested while automatic investing is on.',
            ),
        ).toBeInTheDocument();
    });

    it('lists standby places on full raises and cancels one without saving the settings', async () => {
        const user = userEvent.setup();
        inertia.holdPosts = true;
        render(<InvestorProfile {...profile(automationFixture)} />);

        expect(screen.getByText('On standby')).toBeInTheDocument();
        expect(screen.getByText('Umuganda Supply')).toBeInTheDocument();
        expect(screen.getByText(/RWF 15,000 · placed/u)).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Cancel' }));

        expect(inertia.routerPost).toHaveBeenCalledWith(
            '/investor/profile/automatic-investing/standby/01kbtq8r1x2y3z4a5b6c7d8e9f/cancel',
            {},
            expect.objectContaining({ preserveScroll: true }),
        );
        expect(inertia.posts).toEqual([]);
        expect(
            screen.getByRole('button', { name: 'Cancelling…' }),
        ).toBeDisabled();

        const options = inertia.routerPost.mock.calls[0][2] as {
            onError: (errors: Record<string, string>) => void;
            onFinish: () => void;
        };
        act(() => {
            options.onError({ standby: 'This standby has already ended.' });
            options.onFinish();
        });

        expect(screen.getByRole('alert')).toHaveTextContent(
            'This standby has already ended.',
        );
        expect(screen.getByRole('button', { name: 'Cancel' })).toBeEnabled();
    });

    it('tells an institution its Auto-Deploy minimum, and an unverified person to verify first', () => {
        const institution = structuredClone(automationFixture);
        institution.props.automation.institution = {
            monthly_commitment: 40000000,
            min_budget: 30000000,
        } as never;
        institution.props.automation.money_back = null as never;
        institution.props.automation.recent = [];
        institution.props.automation.sectors = [];
        const { unmount } = render(
            <InvestorProfile {...profile(institution)} />,
        );

        expect(
            screen.getByText(/Auto-Deploy places your institution/u),
        ).toBeInTheDocument();
        expect(
            screen.getByText(/at least RWF 30,000,000 a month/u),
        ).toBeInTheDocument();
        expect(screen.queryByText('Get my money back')).not.toBeInTheDocument();
        expect(screen.getByText(/None yet/u)).toBeInTheDocument();
        expect(
            screen.getByText(/no sectors to choose from/u),
        ).toBeInTheDocument();
        unmount();

        const unavailable = structuredClone(automationFixture);
        unavailable.props.automation.available = false;
        render(<InvestorProfile {...profile(unavailable)} />);
        expect(
            screen.getByText('Verify your identity first'),
        ).toBeInTheDocument();
        expect(screen.queryByRole('switch')).not.toBeInTheDocument();
    });

    it('shows automatic investing errors while saving, and names an unknown raise plainly', () => {
        inertia.errors = {
            enabled: 'We could not save your settings. Try again.',
            monthly_budget:
                'Enter a monthly budget between RWF 0 and RWF 5,000,000,000.',
        };
        inertia.processing = true;
        const unknown = structuredClone(automationFixture);
        unknown.props.automation.recent[0].business = null as never;
        render(<InvestorProfile {...profile(unknown)} />);

        expect(
            screen.getByText('We could not save your settings. Try again.'),
        ).toBeInTheDocument();
        expect(
            screen.getByText(
                'Enter a monthly budget between RWF 0 and RWF 5,000,000,000.',
            ),
        ).toBeInTheDocument();
        expect(screen.getByText('Saving…')).toBeInTheDocument();
        expect(screen.getByText('A raise')).toBeInTheDocument();
    });

    it('lists automatic investing in the menu and marks it open', () => {
        setWide(true);
        render(<InvestorProfile {...profile(automationFixture)} />);
        const menu = screen.getByRole('navigation', { name: 'Profile menu' });

        expect(
            within(menu)
                .getAllByRole('link')
                .map((link) => link.textContent),
        ).toEqual(MENU_ROWS);
        expect(
            within(menu).getByRole('link', { name: /Automatic investing/u }),
        ).toHaveAttribute('aria-current', 'page');
    });

    it('keeps the menu beside the open sub-page on a wide screen', () => {
        setWide(true);
        const { unmount } = render(<InvestorProfile {...profile()} />);

        expect(
            screen.getByRole('link', { name: /Personal information/u }),
        ).toHaveAttribute('aria-current', 'page');
        expect(
            screen.getByRole('heading', { name: 'Personal information' }),
        ).toBeInTheDocument();
        expect(screen.getByText('•••• •••• •••• 5678')).toBeInTheDocument();
        expect(
            screen.queryByRole('link', { name: 'Back' }),
        ).not.toBeInTheDocument();
        unmount();

        render(<InvestorProfile {...profile(statementsFixture)} />);
        expect(
            screen.getByRole('link', { name: /Statements/u }),
        ).toHaveAttribute('aria-current', 'page');
    });

    it('shows personal information read-only, with the masked ID number and no save', () => {
        const { unmount } = render(
            <InvestorProfile {...profile(personalFixture)} />,
        );
        const field = (label: string) =>
            screen.getByText(label).nextElementSibling?.textContent;

        expect(
            screen.getByRole('heading', { name: 'Personal information' }),
        ).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute(
            'href',
            '/preview/investor-profile',
        );
        expect(field('FULL NAME')).toBe('Robert Mugisha');
        expect(field('EMAIL')).toBe('robert.m@example.rw');
        expect(field('PHONE')).toBe('Not provided');
        expect(field('ID TYPE')).toBe('National ID');
        expect(field('ID NUMBER')).toBe('•••• •••• •••• 5678');
        expect(screen.getByText('ADDRESS')).toBeInTheDocument();
        expect(field('COUNTRY')).toBe('Unknown');
        expect(screen.getAllByRole('term')).toHaveLength(10);
        expect(screen.getAllByRole('definition')).toHaveLength(10);

        for (const label of ['PROVINCE', 'DISTRICT', 'SECTOR', 'CELL']) {
            expect(field(label)).toBe('Not provided');
        }

        expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Save changes' }),
        ).not.toBeInTheDocument();
        unmount();

        const passport = profile(personalFixture);

        passport.personal.id_type = 'passport';
        passport.personal.id_number = '•••••4567';
        const { unmount: unmountPassport } = render(
            <InvestorProfile {...passport} />,
        );

        expect(field('ID TYPE')).toBe('Passport');
        expect(field('PASSPORT NUMBER')).toBe('•••••4567');
        unmountPassport();

        const unverified = profile(personalFixture);

        unverified.personal.id_type = null;
        unverified.personal.id_number = null;
        render(<InvestorProfile {...unverified} />);
        expect(field('ID TYPE')).toBe('Not provided');
        expect(field('ID NUMBER')).toBe('Not provided');
        expect(field('COUNTRY')).toBe('Unknown');
    });

    it('shows the identity fields as under review while the check is with Compliance', () => {
        const pending = profile(personalFixture);

        pending.identity.kyc = 'pending';
        pending.personal.id_type = null;
        pending.personal.id_number = null;
        render(<InvestorProfile {...pending} />);
        const field = (label: string) =>
            screen.getByText(label).nextElementSibling?.textContent;

        expect(field('ID TYPE')).toBe('Under review');
        expect(field('ID NUMBER')).toBe('Under review');
        expect(field('COUNTRY')).toBe('Under review');
    });

    it('reports two-factor sign-in and opens the security settings for it and the password', () => {
        const { unmount } = render(
            <InvestorProfile {...profile(securityFixture)} />,
        );

        expect(
            screen.getByRole('heading', { name: 'Security center' }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: /Two-factor authentication/u }),
        ).toHaveTextContent('On · authenticator app code at sign-in');
        expect(
            screen.getByRole('link', { name: /Two-factor authentication/u }),
        ).toHaveAttribute('href', '/preview/investor-profile-security');
        expect(
            screen.getByRole('link', { name: /Change password/u }),
        ).toHaveAttribute('href', '/preview/investor-profile-security');
        expect(
            screen.getByRole('link', { name: /Delete account/u }),
        ).toHaveAttribute('href', '/settings/profile#close-account');
        unmount();

        const off = profile(securityFixture);

        off.security.two_factor = false;
        render(<InvestorProfile {...off} />);
        expect(
            screen.getByRole('link', { name: /Two-factor authentication/u }),
        ).toHaveTextContent('Off · add an authenticator app code at sign-in');
    });

    it('switches the login alert e-mail off and on', async () => {
        const user = userEvent.setup();
        const { unmount } = render(
            <InvestorProfile {...profile(securityFixture)} />,
        );

        expect(
            screen.getByText('Email me on new device sign-in'),
        ).toBeInTheDocument();
        await user.click(screen.getByRole('switch', { name: 'Login alerts' }));
        expect(inertia.posts).toEqual([
            {
                url: '/preview/investor-profile-security',
                data: { enabled: '0' },
            },
        ]);
        expect(inertia.forms).toContainEqual({
            action: '/preview/investor-profile-security',
            method: 'put',
        });
        unmount();

        const off = profile(securityFixture);

        off.security.login_alerts = false;
        render(<InvestorProfile {...off} />);
        expect(
            screen.getByRole('switch', { name: 'Login alerts' }),
        ).not.toBeChecked();
        await user.click(screen.getByRole('switch', { name: 'Login alerts' }));
        expect(inertia.posts[1]).toEqual({
            url: '/preview/investor-profile-security',
            data: { enabled: '1' },
        });
    });

    it.each([
        [
            termsFixture,
            'Terms & Conditions',
            'Terms and Conditions',
            '1. About Rozine',
        ],
        [
            privacyFixture,
            'Privacy Note',
            'Privacy Notice',
            '1. Who we are and the law we follow',
        ],
        [
            disclaimersFixture,
            'Disclaimers',
            'Disclaimers',
            '1. The CMA sandbox notice',
        ],
    ])(
        'shows %#: the full document in place, with its version and fingerprint',
        (fixture, heading, title, section) => {
            const page = profile(fixture);

            render(<InvestorProfile {...page} />);

            expect(
                screen.getByRole('heading', { name: heading }),
            ).toBeInTheDocument();
            const article = screen.getByRole('article', { name: title });
            expect(
                within(article).getByRole('heading', { name: section }),
            ).toBeInTheDocument();
            expect(
                screen.getByText(
                    `Version ${page.legal_document?.version} · Fingerprint (SHA-256) ${page.legal_document?.sha256}`,
                ),
            ).toBeInTheDocument();
            expect(
                screen.queryByRole('link', { name: 'Read the full document' }),
            ).not.toBeInTheDocument();
        },
    );

    it('keeps a link to another legal document inside the profile', () => {
        render(<InvestorProfile {...profile(termsFixture)} />);

        const article = screen.getByRole('article', {
            name: 'Terms and Conditions',
        });
        expect(
            within(article).getAllByRole('link', { name: 'Privacy Notice' })[0],
        ).toHaveAttribute('href', '/preview/investor-profile-privacy');
        expect(
            within(article).getAllByRole('link', { name: 'Disclaimers' })[0],
        ).toHaveAttribute('href', '/preview/investor-profile-disclaimers');
    });

    it.each([[planFixture, 'Rozine Plus', 'Rozine Plus is not open yet']])(
        'shows %#: the design page, empty until its content is approved',
        (fixture, heading, title) => {
            render(<InvestorProfile {...profile(fixture)} />);

            expect(
                screen.getByRole('heading', { name: heading }),
            ).toBeInTheDocument();
            expect(screen.getByText(title)).toBeInTheDocument();
            expect(screen.queryByText(/%|RWF/u)).not.toBeInTheDocument();
            expect(screen.queryByRole('button')).not.toBeInTheDocument();
        },
    );

    it('opens a Help center answer in full, and messages support from it', async () => {
        const user = userEvent.setup();

        render(<InvestorProfile {...profile(helpFixture)} />);

        expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(10);
        expect(screen.getByText('1 answer')).toBeInTheDocument();
        expect(
            screen.getByRole('heading', { name: 'If something goes wrong' }),
        ).toBeInTheDocument();
        expect(
            screen.queryByText(/Academy|points|referral/iu),
        ).not.toBeInTheDocument();

        await user.click(
            screen.getByRole('button', {
                name: /What is the Rozine internal score\?/u,
            }),
        );
        let sheet = screen.getByRole('dialog', {
            name: 'What is the Rozine internal score?',
        });

        expect(
            within(sheet).getByText('Risk & how businesses are vetted'),
        ).toBeInTheDocument();
        expect(sheet).toHaveTextContent(
            'one of three labels: Strong, Stable or Distressed',
        );
        expect(sheet).toHaveTextContent('Every label may raise');
        expect(sheet).not.toHaveTextContent(/Weak|2\.0/u);
        expect(sheet).toHaveTextContent('Last updated 14 December 2026');

        await user.click(within(sheet).getByRole('button', { name: 'Close' }));
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

        await user.click(
            screen.getByRole('button', { name: /Where is my money held\?/u }),
        );
        await user.keyboard('{Escape}');
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

        await user.click(
            screen.getByRole('button', {
                name: /Will a sale be guaranteed\?/u,
            }),
        );
        sheet = screen.getByRole('dialog', {
            name: 'Will a sale be guaranteed?',
        });
        await user.click(
            within(sheet).getByRole('button', { name: 'Message support' }),
        );

        expect(
            screen.queryByRole('dialog', {
                name: 'Will a sale be guaranteed?',
            }),
        ).not.toBeInTheDocument();
        expect(
            within(
                screen.getByRole('dialog', { name: 'Rozine Support' }),
            ).getByText('Reference CMP-00000001'),
        ).toBeInTheDocument();
    });

    it('answers money questions with the BRS v4.1 model, not the old earnings fee (#894)', async () => {
        const user = userEvent.setup();
        const answer = async (question: RegExp, name: string) => {
            await user.click(screen.getByRole('button', { name: question }));
            const sheet = screen.getByRole('dialog', { name });
            const text = sheet.textContent ?? '';
            await user.click(
                within(sheet).getByRole('button', { name: 'Close' }),
            );

            return text;
        };

        render(<InvestorProfile {...profile(helpFixture)} />);

        const answers = [
            await answer(
                /What return can I expect\?/u,
                'What return can I expect?',
            ),
            await answer(
                /Can I reinvest my payouts\?/u,
                'Can I reinvest my payouts?',
            ),
            await answer(
                /Can I exit an investment early\?/u,
                'Can I exit an investment early?',
            ),
            await answer(
                /What fees does Rozine charge investors\?/u,
                'What fees does Rozine charge investors?',
            ),
        ];

        expect(answers[0]).toContain('11% to 14% of principal');
        expect(answers[0]).toContain(
            'You pay no fee on what you earn, and you earn the full rate the business pays.',
        );
        expect(answers[0]).not.toContain('spread');
        expect(answers[1]).toContain('Reinvest balance is on by default');
        expect(answers[1]).toContain(
            'Sale proceeds wallet is never invested automatically',
        );
        expect(answers[2]).toContain('Yes, through resale');
        expect(answers[3]).toContain(
            'None to invest and none on what you earn',
        );
        expect(answers[3]).toContain('2% of the sale price');

        for (const text of answers) {
            expect(text).not.toMatch(
                /earnings fee|10% to 15%|Nothing is reinvested|not open yet/iu,
            );
        }
    });

    it('walks an investor through a raise that does not fill, a business that does not pay and a complaint, step by step (CMA, 13 Dec)', async () => {
        const user = userEvent.setup();

        render(<InvestorProfile {...profile(helpFixture)} />);

        const open = async (name: RegExp): Promise<string> => {
            await user.click(screen.getByRole('button', { name }));
            const sheet = screen.getByRole('dialog');
            const text = sheet.textContent ?? '';

            expect(sheet).toHaveTextContent('If something goes wrong');
            await user.click(
                within(sheet).getByRole('button', { name: 'Close' }),
            );

            return text;
        };

        const unfilled = await open(/I invested in does not fill\?/u);
        const unpaid = await open(/if a business does not pay\?/u);
        const complaint = await open(/How does a complaint work/u);

        expect(unfilled).toContain('The hold is released at once');
        expect(unfilled).toContain('Nothing is charged.');
        expect(unpaid).toContain('3. Day 7: Rozine contacts the business');
        expect(unpaid).toContain('6. Day 31: if arrears remain');
        expect(unpaid).toContain('Rozine does not guarantee repayment');
        expect(complaint).toContain(
            '2. Your complaint gets a reference number',
        );
        expect(complaint).toContain('Capital Market Authority at any stage');
    });

    it('shows the Help center answers, with the support chat over real complaints', async () => {
        const user = userEvent.setup();

        inertia.succeed = true;
        render(<InvestorProfile {...profile(helpFixture)} />);

        expect(
            screen.getByRole('heading', { name: 'Help center' }),
        ).toBeInTheDocument();
        expect(
            screen.queryByText('Coming to the app soon'),
        ).not.toBeInTheDocument();
        expect(
            screen.getByRole('heading', { name: 'Getting started' }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: /CMP-00000001/u }),
        ).toHaveTextContent('Answered');
        expect(
            screen.getByRole('button', { name: /CMP-00000002/u }),
        ).toHaveTextContent('Resolved');

        /* The floating button opens the complaint not yet resolved, and a reply goes to it. */
        await user.click(
            screen.getByRole('button', { name: 'Contact Rozine Support' }),
        );
        let chat = screen.getByRole('dialog', { name: 'Rozine Support' });

        expect(
            within(chat).getByText('Reference CMP-00000001'),
        ).toBeInTheDocument();
        expect(
            within(chat).getByText(/We are checking it with the provider/u),
        ).toBeInTheDocument();
        expect(
            within(chat).getByText(
                'You can take a complaint to the Capital Market Authority at any stage.',
            ),
        ).toBeInTheDocument();
        await user.type(
            within(chat).getByLabelText('Your message'),
            'Any news?',
        );
        await user.click(within(chat).getByRole('button', { name: 'Send' }));
        expect(inertia.posts).toHaveLength(1);
        expect(inertia.posts[0].url).toBe('/preview/investor-profile-help');
        expect(inertia.posts[0].data).toMatchObject({ body: 'Any news?' });
        expect(String(inertia.posts[0].data.request_id)).toMatch(
            /^[0-9a-f-]{36}$/u,
        );
        expect(within(chat).getByLabelText('Your message')).toHaveValue('');

        /* A resolved complaint takes nothing more; a new message starts a new one, then follows it. */
        await user.click(within(chat).getByRole('button', { name: 'Close' }));
        await user.click(screen.getByRole('button', { name: /CMP-00000002/u }));
        chat = screen.getByRole('dialog', { name: 'Rozine Support' });

        expect(
            within(chat).getByText('This complaint is resolved.'),
        ).toBeInTheDocument();
        expect(within(chat).getByText(/^Resolution ·/u)).toBeInTheDocument();
        await user.click(
            within(chat).getByRole('button', { name: 'New message' }),
        );
        expect(
            within(chat).getByText(/Your message opens a complaint/u),
        ).toBeInTheDocument();
        await user.type(
            within(chat).getByLabelText('Your message'),
            'Something else.',
        );
        await user.click(within(chat).getByRole('button', { name: 'Send' }));
        expect(inertia.posts[1].url).toBe('/preview/investor-profile-help');
        expect(
            within(chat).getByText('Reference CMP-00000001'),
        ).toBeInTheDocument();

        /* The scrim closes the panel too. */
        await user.click(screen.getByTestId('support-scrim'));
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

        /* Escape closes it, and focus returns to the button that opened it. */
        const opener = screen.getByRole('button', {
            name: 'Contact Rozine Support',
        });
        await user.click(opener);
        expect(
            screen.getByRole('dialog', { name: 'Rozine Support' }),
        ).toHaveFocus();
        await user.keyboard('{Escape}');
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('opens a fresh conversation when nothing is open, and shows a refusal on the message', async () => {
        const user = userEvent.setup();
        const page = profile(helpFixture);

        page.support.complaints = [];
        inertia.errors = { body: 'Tell us what happened.' };
        render(<InvestorProfile {...page} />);

        expect(screen.queryByText('Your complaints')).not.toBeInTheDocument();
        await user.click(
            screen.getByRole('button', { name: 'Contact Rozine Support' }),
        );
        const chat = screen.getByRole('dialog', { name: 'Rozine Support' });

        expect(
            within(chat).getByText(
                'We acknowledge within 4 hours and resolve within 48',
            ),
        ).toBeInTheDocument();
        expect(within(chat).getByRole('alert')).toHaveTextContent(
            'Tell us what happened.',
        );
        expect(within(chat).getByLabelText('Your message')).toHaveAttribute(
            'aria-invalid',
            'true',
        );
    });
});
