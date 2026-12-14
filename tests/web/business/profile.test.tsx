import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps, ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import BusinessProfile from '@/pages/business/profile';
import type {
    BusinessProfileProps,
    CompanyProfile,
    CompanyRegistration,
} from '@/types/business';
import expiredFixture from '../../../resources/fixtures/ui/business-profile-company-expired.json';
import companyFixture from '../../../resources/fixtures/ui/business-profile-company.json';
import disclaimersFixture from '../../../resources/fixtures/ui/business-profile-disclaimers.json';
import linkedFixture from '../../../resources/fixtures/ui/business-profile-linked.json';
import recordCompanyFixture from '../../../resources/fixtures/ui/business-profile-on-record-company.json';
import recordFixture from '../../../resources/fixtures/ui/business-profile-on-record.json';
import permissionsFixture from '../../../resources/fixtures/ui/business-profile-permissions.json';
import privacyFixture from '../../../resources/fixtures/ui/business-profile-privacy.json';
import securityFixture from '../../../resources/fixtures/ui/business-profile-security.json';
import supportFixture from '../../../resources/fixtures/ui/business-profile-support.json';
import termsFixture from '../../../resources/fixtures/ui/business-profile-terms.json';
import landingFixture from '../../../resources/fixtures/ui/business-profile.json';

const inertia = vi.hoisted(() => ({
    puts: [] as { url: string; data: Record<string, unknown> }[],
    errors: {} as Record<string, string>,
    processing: false,
}));

vi.mock('@inertiajs/react', async () => {
    const { useState } = await import('react');

    return {
        Head: ({ title }: { title: string }) => (
            <span data-testid="head">{title}</span>
        ),
        Link: ({
            href,
            children,
            as,
            ...props
        }: Omit<ComponentProps<'a'>, 'href'> & {
            href: { url: string; method: string };
            as?: string;
        }) => (
            <a
                href={href.url}
                data-method={href.method}
                data-as={as}
                {...props}
            >
                {children}
            </a>
        ),
        Form: ({
            action,
            method,
            children,
            className,
            transform = (data) => data,
        }: {
            action: string;
            method: string;
            children: ReactNode;
            className?: string;
            transform?: (
                data: Record<string, unknown>,
            ) => Record<string, unknown>;
        }) => (
            <form
                className={className}
                onSubmit={(event) => {
                    event.preventDefault();
                    inertia.puts.push({
                        url: `${method} ${action}`,
                        data: transform(
                            Object.fromEntries(
                                new FormData(event.currentTarget),
                            ),
                        ),
                    });
                }}
            >
                {children}
            </form>
        ),
        useForm: <T extends Record<string, unknown>>(initial: T) => {
            const [data, setState] = useState(initial);
            let transform = (current: T): Record<string, unknown> => current;

            return {
                data,
                setData: (
                    key: keyof T | ((current: T) => T),
                    value?: unknown,
                ) =>
                    setState((current) =>
                        typeof key === 'function'
                            ? key(current)
                            : { ...current, [key]: value },
                    ),
                errors: inertia.errors,
                processing: inertia.processing,
                transform: (
                    callback: (current: T) => Record<string, unknown>,
                ) => {
                    transform = callback;
                },
                put: (url: string, options: { onSuccess?: () => void }) => {
                    inertia.puts.push({ url, data: transform(data) });
                    options.onSuccess?.();
                },
                post: (url: string, options: { onSuccess?: () => void }) => {
                    inertia.puts.push({
                        url: `post ${url}`,
                        data: transform(data),
                    });
                    options.onSuccess?.();
                },
                reset: () => setState(initial),
            };
        },
    };
});

/** The design's seven Profile rows (Business.dc.html L5022–5028), in its order, then the Disclaimers. */
const MENU = [
    'Company information›',
    'Security center›',
    'Permissions & roles›',
    'Linked accounts›',
    'Support center›',
    'Terms & Conditions›',
    'Privacy Note›',
    'Disclaimers›',
];

const props = (fixture: { props: unknown }) =>
    structuredClone(fixture.props) as BusinessProfileProps;

beforeEach(() => {
    inertia.puts = [];
    inertia.errors = {};
    inertia.processing = false;
});

describe('Business Profile menu', () => {
    it("shows the business and the design's seven sections", () => {
        render(<BusinessProfile {...props(landingFixture)} />);

        expect(screen.getByTestId('head')).toHaveTextContent(
            'Company information',
        );
        expect(
            screen.getByRole('heading', { name: 'Profile' }),
        ).toBeInTheDocument();
        expect(screen.getByText('North, Musanze')).toBeInTheDocument();
        expect(screen.getByText('✓ Verified')).toBeInTheDocument();
        expect(screen.getByText('Score 4.8')).toBeInTheDocument();

        const menu = within(
            screen.getByRole('navigation', { name: 'Profile menu' }),
        );

        expect(
            menu.getAllByRole('link').map((link) => link.textContent),
        ).toEqual(MENU);
        expect(
            menu.getByRole('link', { name: /Company information/ }),
        ).toHaveAttribute('aria-current', 'page');
        expect(screen.getByRole('link', { name: 'Sign out' })).toHaveAttribute(
            'data-method',
            'post',
        );
    });

    it('hides the verified chip for an unverified business', () => {
        const page = props(landingFixture);

        page.business.verified = false;
        render(<BusinessProfile {...page} />);

        expect(screen.queryByText('✓ Verified')).not.toBeInTheDocument();
    });
});

describe('Company information', () => {
    it('keeps the RDB name read-only and saves contact details', async () => {
        const user = userEvent.setup();

        render(<BusinessProfile {...props(companyFixture)} />);

        expect(
            screen.getByRole('link', { name: 'Back to Profile' }),
        ).toHaveAttribute('href', '/preview/business-profile');
        expect(
            screen.getByRole('textbox', { name: 'Company name' }),
        ).toBeDisabled();

        const phone = screen.getByRole('textbox', { name: 'Business phone' });

        expect(phone).toHaveAttribute('placeholder', '07XX XXX XXX');
        expect(
            screen.getByRole('textbox', { name: 'Business email' }),
        ).toHaveAccessibleDescription(
            "Where Rozine sends the business's receipts, notices and statements.",
        );

        await user.clear(phone);
        await user.type(phone, '0788-555 111');

        expect(phone).toHaveValue('0788555111');

        await user.clear(
            screen.getByRole('textbox', { name: 'Business email' }),
        );
        await user.type(
            screen.getByRole('textbox', { name: 'Business email' }),
            'hello@greenleaf.rw',
        );
        await user.selectOptions(
            screen.getByRole('combobox', { name: 'Province' }),
            'kigali',
        );

        expect(screen.getByRole('combobox', { name: 'District' })).toHaveValue(
            '',
        );

        await user.selectOptions(
            screen.getByRole('combobox', { name: 'District' }),
            'gasabo',
        );
        await user.clear(screen.getByRole('textbox', { name: 'Sector' }));
        await user.type(
            screen.getByRole('textbox', { name: 'Sector' }),
            'Remera',
        );
        await user.clear(screen.getByRole('textbox', { name: 'Cell' }));
        await user.type(
            screen.getByRole('textbox', { name: 'Cell' }),
            'Rukiri',
        );
        await user.clear(screen.getByRole('textbox', { name: 'Street' }));
        await user.type(
            screen.getByRole('textbox', { name: 'Street' }),
            'KG 11 Ave',
        );
        await user.click(screen.getByRole('button', { name: 'Save changes' }));

        expect(inertia.puts).toEqual([
            {
                url: '/preview/business-profile-company',
                data: {
                    email: 'hello@greenleaf.rw',
                    phone: '0788555111',
                    province: 'kigali',
                    district: 'gasabo',
                    sector: 'Remera',
                    cell: 'Rukiri',
                    street: 'KG 11 Ave',
                    request_id: expect.stringMatching(
                        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u,
                    ),
                },
            },
        ]);
        expect(
            screen.getByText('Company information saved'),
        ).toBeInTheDocument();
    });

    it('offers no districts for a province the server does not list', async () => {
        const user = userEvent.setup();
        const page = props(companyFixture);

        (page.company as CompanyProfile).address.province = 'unknown';
        render(<BusinessProfile {...page} />);

        expect(
            within(
                screen.getByRole('combobox', { name: 'District' }),
            ).getAllByRole('option'),
        ).toHaveLength(1);

        await user.selectOptions(
            screen.getByRole('combobox', { name: 'Province' }),
            'northern',
        );

        expect(
            within(
                screen.getByRole('combobox', { name: 'District' }),
            ).getAllByRole('option'),
        ).toHaveLength(6);
    });

    it('shows saving and the fields the server refused', () => {
        inertia.processing = true;
        inertia.errors = {
            email: 'Enter a valid business email',
            phone: 'Phone number must be 10 digits (9 so far)',
            district: 'Choose a district',
        };
        render(<BusinessProfile {...props(companyFixture)} />);

        expect(screen.getByRole('button', { name: 'Saving…' })).toBeDisabled();
        expect(
            screen.getByRole('textbox', { name: 'Business phone' }),
        ).toHaveAttribute('aria-invalid', 'true');
        expect(
            screen.getByRole('textbox', { name: 'Business email' }),
        ).toHaveAttribute('aria-invalid', 'true');
        expect(
            screen.getByText('Phone number must be 10 digits (9 so far)'),
        ).toBeInTheDocument();
        expect(screen.getByText('Choose a district')).toBeInTheDocument();
    });

    it('shows the certificate and the signatories on the mandate', () => {
        render(<BusinessProfile {...props(companyFixture)} />);

        expect(screen.getByText('RDB/2019/004512')).toBeInTheDocument();
        expect(screen.getByText('Verified')).toBeInTheDocument();
        expect(screen.getByText('No expiry')).toBeInTheDocument();
        expect(
            screen.getByText('2 on the mandate · need 2+'),
        ).toBeInTheDocument();
        expect(screen.getByText('Aline Uwase')).toBeInTheDocument();
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('warns when the certificate has expired', () => {
        render(<BusinessProfile {...props(expiredFixture)} />);

        expect(screen.getByRole('alert')).toHaveTextContent(
            'Your RDB certificate has expired.',
        );
        expect(screen.getByText('Expired')).toBeInTheDocument();
        expect(screen.getByText('31 Aug 2026')).toBeInTheDocument();
    });
});

describe('Linked accounts', () => {
    it('lets only removable accounts be unlinked', async () => {
        const user = userEvent.setup();

        render(<BusinessProfile {...props(linkedFixture)} />);

        expect(
            screen.getByRole('heading', { name: 'Linked accounts' }),
        ).toBeInTheDocument();
        expect(
            screen.getByText('Business account ····2231'),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Unlink Bank of Kigali' }),
        ).not.toBeInTheDocument();
        await user.click(
            screen.getByRole('button', { name: 'Unlink MTN Mobile Money' }),
        );
        expect(inertia.puts).toEqual([
            {
                url: 'post /preview/business-profile-linked',
                data: {
                    request_id: expect.stringMatching(/^[0-9a-f-]{36}$/u),
                },
            },
        ]);
        expect(
            screen.queryByRole('button', { name: '+ Link a payout account' }),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByRole('form', { name: 'Link a new account' }),
        ).not.toBeInTheDocument();
    });

    it("links an account in the business's name from the form", async () => {
        const user = userEvent.setup();
        const page = props(linkedFixture);

        page.linked = {
            accounts: [],
            add: { url: '/business/linked', method: 'post' },
            banks: [{ code: 'bk', name: 'Bank of Kigali' }],
        };
        render(<BusinessProfile {...page} />);

        expect(
            screen.getByText(
                'No account linked yet. Link one to deposit and withdraw.',
            ),
        ).toBeInTheDocument();
        const form = screen.getByRole('form', { name: 'Link a new account' });

        expect(
            within(form).getByText(
                "Only an account held in the business's registered name can be linked. Withdrawals go only to a linked account.",
            ),
        ).toBeInTheDocument();
        await user.type(
            within(form).getByLabelText('MOBILE NUMBER'),
            '0781234567',
        );
        await user.click(
            within(form).getByRole('button', { name: 'Link account' }),
        );

        expect(inertia.puts).toEqual([
            {
                url: 'post /business/linked',
                data: {
                    type: 'mobile',
                    network: 'mtn',
                    bank: 'bk',
                    number: '0781234567',
                    request_id: expect.stringMatching(/^[0-9a-f-]{36}$/u),
                },
            },
        ]);
        expect(
            screen.getByRole('button', { name: '+ Link a payout account' }),
        ).toBeInTheDocument();
    });

    it('says linking is not open yet, that nothing is needed, and where to ask, rather than leaving a dead end (#592)', () => {
        const page = props(linkedFixture);

        page.linked = { accounts: [], add: null, banks: [], open: false };
        page.links.sections.support = {
            url: '/business/profile/support',
            method: 'get',
        };
        render(<BusinessProfile {...page} />);

        expect(
            screen.getByText(
                /Rozine hasn't opened payout accounts for businesses yet, so there is nothing for you to do now\./u,
            ),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('link', {
                name: 'Questions? Ask Rozine support.',
            }),
        ).toHaveAttribute('href', '/business/profile/support');
    });

    it('tells a holder who cannot withdraw that a signatory links the account', () => {
        const page = props(linkedFixture);

        page.linked = { accounts: [], add: null, banks: [] };
        render(<BusinessProfile {...page} />);

        expect(
            screen.getByText(
                'No account linked yet. Only a signatory who can withdraw for this business can link a payout account. Ask one of them to link it here.',
            ),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('link', {
                name: 'Questions? Ask Rozine support.',
            }),
        ).not.toBeInTheDocument();
    });

    it('shows nothing until the accounts arrive', () => {
        const page = props(linkedFixture);

        page.linked = null;
        render(<BusinessProfile {...page} />);

        expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
    });
});

describe('Legal documents', () => {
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
        'shows %#: the full current document in place, with its version and fingerprint',
        (fixture, heading, title, section) => {
            const page = props(fixture);

            render(<BusinessProfile {...page} />);

            expect(
                screen.getByRole('heading', { name: heading }),
            ).toBeInTheDocument();
            const article = screen.getByRole('article', { name: title });
            expect(
                within(article).getByRole('heading', { name: section }),
            ).toBeInTheDocument();
            expect(
                screen.getByText(
                    `Version ${page.legal?.version} · Fingerprint (SHA-256) ${page.legal?.sha256}`,
                ),
            ).toBeInTheDocument();
        },
    );

    it('keeps a link to another legal document inside the profile', () => {
        render(<BusinessProfile {...props(termsFixture)} />);

        expect(
            within(
                screen.getByRole('article', { name: 'Terms and Conditions' }),
            ).getAllByRole('link', { name: 'Privacy Notice' })[0],
        ).toHaveAttribute('href', '/preview/business-profile-privacy');
    });

    it('shows nothing until the document arrives', () => {
        const page = props(termsFixture);

        page.legal = null;
        render(<BusinessProfile {...page} />);

        expect(screen.queryByRole('article')).not.toBeInTheDocument();
    });
});

describe('Company information on record', () => {
    it('shows the verified registration and mandate read-only, beside every design section', () => {
        render(<BusinessProfile {...props(recordFixture)} />);

        expect(screen.queryByText(/^Score/u)).not.toBeInTheDocument();
        expect(screen.getByText('✓ Verified')).toBeInTheDocument();
        expect(
            within(screen.getByRole('navigation', { name: 'Profile menu' }))
                .getAllByRole('link')
                .map((link) => link.textContent),
        ).toEqual(MENU);
        expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Save changes' }),
        ).not.toBeInTheDocument();
        expect(screen.queryByText('RDB certificate')).not.toBeInTheDocument();

        expect(screen.getByText('On record')).toBeInTheDocument();
        expect(screen.getByText('RDB company code')).toBeInTheDocument();
        expect(screen.getByText('RDB-104512')).toBeInTheDocument();
        expect(screen.getByText('Agriculture')).toBeInTheDocument();
        expect(screen.getByText('Established')).toBeInTheDocument();
        expect(screen.getByText('2019')).toBeInTheDocument();
        expect(
            screen.getByText(
                'From your verified registration and mandate. They change only when Rozine verifies new records.',
            ),
        ).toBeInTheDocument();
        expect(screen.getByText('People on the mandate')).toBeInTheDocument();
        expect(
            screen.getByText('3 on the mandate · need 2+'),
        ).toBeInTheDocument();
        expect(
            screen.getByText('Controller · Owner · Signatory'),
        ).toBeInTheDocument();
        expect(screen.getByText('Director · Signatory')).toBeInTheDocument();
        expect(screen.getByText('Representative')).toBeInTheDocument();
        expect(screen.getAllByText('Required signatory')).toHaveLength(2);
    });

    it('opens the record as its own page on a phone, and leaves out what is not on file', () => {
        const page = props(recordCompanyFixture);
        const registration = page.registration as CompanyRegistration;

        registration.company_code = null;
        registration.established_year = null;
        registration.people = [
            {
                name: 'Claudine Ingabire',
                roles: ['beneficial_owner', 'owner', 'signatory'],
                signatory: true,
            },
        ];
        registration.signatories_required = 1;
        render(<BusinessProfile {...page} />);

        expect(page.landing).toBe(false);
        expect(
            screen.getByRole('heading', { name: 'Company information' }),
        ).toBeInTheDocument();
        expect(screen.queryByText('RDB company code')).not.toBeInTheDocument();
        expect(screen.queryByText('Established')).not.toBeInTheDocument();
        expect(
            screen.getByText('Beneficial owner · Owner · Signatory'),
        ).toBeInTheDocument();
        expect(
            screen.getByText('1 on the mandate · need 1+'),
        ).toBeInTheDocument();
    });

    it('edits the contact details beside the registration record while no RDB certificate is held', () => {
        const page = props(companyFixture);

        page.company = {
            ...(page.company as CompanyProfile),
            certificate: null,
            signatories: [],
        };
        page.registration = props(recordFixture).registration;
        render(<BusinessProfile {...page} />);

        expect(
            screen.getByRole('button', { name: 'Save changes' }),
        ).toBeInTheDocument();
        expect(screen.queryByText('RDB certificate')).not.toBeInTheDocument();
        expect(screen.getByText('On record')).toBeInTheDocument();
        expect(screen.getByText('People on the mandate')).toBeInTheDocument();
    });

    it('shows contact details read-only when the server offers no save', () => {
        const page = props(companyFixture);

        page.actions.save_company = null;
        render(<BusinessProfile {...page} />);

        expect(
            screen.queryByRole('button', { name: 'Save changes' }),
        ).not.toBeInTheDocument();
        expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
        expect(screen.getByText('RDB/2019/004512')).toBeInTheDocument();
        expect(screen.queryByText('On record')).not.toBeInTheDocument();
    });
});

describe('Business account sections', () => {
    it('reports two-factor sign-in and opens the security settings for it and the password', () => {
        const { unmount } = render(
            <BusinessProfile {...props(securityFixture)} />,
        );

        expect(
            screen.getByRole('heading', { name: 'Security center' }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: /Two-factor authentication/u }),
        ).toHaveTextContent('On · authenticator app code at sign-in');
        expect(
            screen.getByRole('link', { name: /Change password/u }),
        ).toHaveAttribute('href', '/preview/business-profile-security');
        expect(
            screen.getByRole('link', { name: /Delete account/u }),
        ).toHaveAttribute('href', '/settings/profile#close-account');
        unmount();

        const off = props(securityFixture);

        off.security.two_factor = false;
        render(<BusinessProfile {...off} />);
        expect(
            screen.getByRole('link', { name: /Two-factor authentication/u }),
        ).toHaveTextContent('Off · add an authenticator app code at sign-in');
    });

    it('switches the sign-in alert e-mail off', async () => {
        const user = userEvent.setup();

        render(<BusinessProfile {...props(securityFixture)} />);

        expect(screen.getByText('Email on new device')).toBeInTheDocument();
        const toggle = screen.getByRole('switch', { name: 'Sign-in alerts' });

        expect(toggle).toBeChecked();
        await user.click(toggle);
        expect(inertia.puts).toEqual([
            {
                url: 'put /preview/business-profile-security',
                data: { enabled: '0' },
            },
        ]);
    });

    it('lists the people on the mandate with their roles and permissions, read-only', () => {
        render(<BusinessProfile {...props(permissionsFixture)} />);

        expect(
            screen.getByRole('heading', { name: 'Permissions & roles' }),
        ).toBeInTheDocument();
        const people = screen.getAllByRole('listitem');

        expect(people).toHaveLength(3);
        expect(people[0]).toHaveTextContent('Robert Mugisha');
        expect(people[0]).toHaveTextContent('ControllerOwnerSignatory');
        expect(people[1]).toHaveTextContent(
            'Sign applications · View the business · Co-sign reports',
        );
        expect(people[2]).toHaveTextContent('View the business');
        expect(
            screen.queryByRole('button', { name: /Invite|Remove|Transfer/u }),
        ).not.toBeInTheDocument();
    });

    it('leaves out a section the server sends no link for', () => {
        const page = props(landingFixture);

        page.links.sections.support = null;
        render(<BusinessProfile {...page} />);
        expect(
            within(screen.getByRole('navigation', { name: 'Profile menu' }))
                .getAllByRole('link')
                .map((link) => link.textContent),
        ).toEqual(MENU.filter((row) => row !== 'Support center›'));
    });

    it('says when a person on the mandate holds no permission', () => {
        const page = props(permissionsFixture);

        page.team = [{ ...page.team[2], permissions: [] }];
        render(<BusinessProfile {...page} />);
        expect(
            screen.getByText('No permissions on this business'),
        ).toBeInTheDocument();
    });

    it.each([
        [linkedFixture, 'Linked accounts', 'No payout account yet', 'linked'],
    ] as const)(
        'shows %#: the design section, empty until there is something to read',
        (fixture, heading, title, empty) => {
            const page = props(fixture);

            if (empty === 'linked') {
                page.linked = null;
            }

            render(<BusinessProfile {...page} />);
            expect(
                screen.getByRole('heading', { name: heading }),
            ).toBeInTheDocument();
            expect(screen.getByText(title)).toBeInTheDocument();
        },
    );

    it('opens a support center answer in full, and messages support from it', async () => {
        const user = userEvent.setup();

        render(<BusinessProfile {...props(supportFixture)} />);
        await user.click(
            screen.getByRole('button', { name: /Can I repay early\?/u }),
        );
        const sheet = screen.getByRole('dialog', {
            name: 'Can I repay early?',
        });

        expect(within(sheet).getByText('Repayments')).toBeInTheDocument();
        expect(sheet).toHaveTextContent(
            'investors receive exactly the scheduled amounts still owed',
        );
        await user.click(
            within(sheet).getByRole('button', { name: 'Message support' }),
        );

        expect(
            within(
                screen.getByRole('dialog', { name: 'Rozine Support' }),
            ).getByText('Our disbursement has not reached the bank account.'),
        ).toBeInTheDocument();
    });

    it('answers pricing and fee questions with the no-spread model (#894, CMA sandbox)', async () => {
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

        render(<BusinessProfile {...props(supportFixture)} />);

        const rate = await answer(
            /What return will I pay\?/u,
            'What return will I pay?',
        );
        const size = await answer(
            /How is the size of my commercial paper decided\?/u,
            'How is the size of my commercial paper decided?',
        );
        const fees = await answer(
            /What fees does Rozine charge\?/u,
            'What fees does Rozine charge?',
        );
        const more = await answer(
            /Can I raise more than I am offered\?/u,
            'Can I raise more than I am offered?',
        );

        expect(rate).toContain('11% to 14% of principal');
        expect(rate).toContain(
            'Investors receive this same rate: there is no spread.',
        );
        expect(size).toContain(
            'you are offered the amount that keeps it at 1.5 times',
        );
        expect(size).not.toContain('1.25');
        expect(fees).toContain('A platform fee on the principal raised');
        expect(fees).toContain(
            'every franc of interest goes to your investors',
        );
        expect(more).toContain('final month of your current commercial paper');
        const schedule = await answer(
            /When do I know my repayment schedule\?/u,
            'When do I know my repayment schedule?',
        );
        const rating = await answer(
            /How is my Rozine internal score set\?/u,
            'How is my Rozine internal score set?',
        );
        const eligible = await answer(
            /Which businesses can raise\?/u,
            'Which businesses can raise?',
        );

        expect(schedule).toContain('14.5%');
        expect(schedule).toContain('2,290,000 a month');
        expect(rating).toContain('Strong, Stable or Distressed');
        expect(eligible).toContain('Every rating label may raise.');
        expect(`${rating}${eligible}`).not.toMatch(/Weak|at least 2\.0/u);
        expect(`${rate}${size}${fees}${more}`).not.toMatch(/10\.0% to 15\.0%/u);
    });

    it('walks a business through a raise that does not fill, a missed instalment and a complaint, step by step (CMA, 13 Dec)', async () => {
        const user = userEvent.setup();

        render(<BusinessProfile {...props(supportFixture)} />);
        expect(
            screen.getByRole('heading', { name: 'If something goes wrong' }),
        ).toBeInTheDocument();

        const open = async (name: RegExp): Promise<string> => {
            await user.click(screen.getByRole('button', { name }));
            const sheet = screen.getByRole('dialog');
            const text = sheet.textContent ?? '';

            await user.click(
                within(sheet).getByRole('button', { name: 'Close' }),
            );

            return text;
        };

        const unfilled = await open(/my raise does not fill\?/u);
        const unpaid = await open(/can't pay an instalment\?/u);
        const complaint = await open(/How does a complaint work/u);

        expect(unfilled).toContain('Every commitment is released in full');
        expect(unfilled).toContain('5. You can apply again after 60 days.');
        expect(unpaid).toContain('1. Tell us as soon as you expect a problem');
        expect(unpaid).toContain('7. Day 31: if arrears remain');
        expect(unpaid).toContain('there is no rescheduling');
        expect(complaint).toContain('3. We acknowledge it within 4 hours.');
        expect(complaint).toContain('Compliance Officer');
        expect(complaint).toContain('Capital Market Authority at any stage');
    });

    it('shows the support center answers, with the support chat over the Business complaints', async () => {
        const user = userEvent.setup();

        render(<BusinessProfile {...props(supportFixture)} />);
        expect(
            screen.getByRole('heading', { name: 'Support center' }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('heading', { name: 'Capacity & pricing' }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: /CMP-00000003/u }),
        ).toHaveTextContent('Awaiting reply');

        expect(screen.getByTestId('support-chat-clearance')).toHaveClass(
            'h-20',
        );
        await user.click(
            screen.getByRole('button', { name: 'Contact Rozine Support' }),
        );
        const chat = screen.getByRole('dialog', { name: 'Rozine Support' });

        expect(
            within(chat).getByText(
                'Our disbursement has not reached the bank account.',
            ),
        ).toBeInTheDocument();
        await user.type(
            within(chat).getByLabelText('Your message'),
            'The bank reference is FT123.',
        );
        await user.click(within(chat).getByRole('button', { name: 'Send' }));
        expect(inertia.puts.at(-1)?.url).toBe(
            'post /preview/business-profile-support',
        );
        expect(inertia.puts.at(-1)?.data).toMatchObject({
            body: 'The bank reference is FT123.',
        });
    });
});

describe('Your business on the investor map (BRS v4.1 MAP-R01)', () => {
    const map = (
        visibility: 'exact' | 'district' | 'hidden' | null,
        canSave = true,
    ): NonNullable<BusinessProfileProps['map']> => ({
        visibility,
        sites: [
            {
                id: 's1',
                label: 'Kimihurura café',
                street: 'KG 7 Ave 12',
                district: 'Gasabo',
                sells_direct: true,
                pinned_at: '2026-12-05T08:00:00Z',
            },
        ],
        save: canSave
            ? { url: '/business/b/profile/map', method: 'put' }
            : null,
    });

    it('lists the pinned sites and saves the chosen visibility', async () => {
        const user = userEvent.setup();
        render(<BusinessProfile {...props(companyFixture)} map={map(null)} />);
        const card = screen.getByRole('form', {
            name: 'Your business on the investor map',
        });

        expect(within(card).getByText('Kimihurura café')).toBeInTheDocument();
        const save = within(card).getByRole('button', {
            name: 'Save map setting',
        });
        expect(save).toBeDisabled();
        await user.click(
            within(card).getByRole('radio', { name: /^Exact pin/u }),
        );
        expect(save).toBeEnabled();
        await user.click(save);

        expect(inertia.puts).toEqual([
            {
                url: '/business/b/profile/map',
                data: { map_visibility: 'exact' },
            },
        ]);
        expect(await within(card).findByRole('status')).toHaveTextContent(
            'Map setting saved.',
        );
        // The confirmation stays until the owner picks another choice.
        await user.click(
            within(card).getByRole('radio', { name: /^District only/u }),
        );
        expect(within(card).getByRole('status')).toBeEmptyDOMElement();
    });

    it('is read-only without permission, and says when no site is pinned', () => {
        render(
            <BusinessProfile
                {...props(companyFixture)}
                map={{ ...map('district', false), sites: [] }}
            />,
        );
        const card = screen.getByRole('form', {
            name: 'Your business on the investor map',
        });

        expect(
            within(card).getByText(
                'No site is pinned yet. Your Audit Partner pins it at the next visit.',
            ),
        ).toBeInTheDocument();
        expect(
            within(card).getByRole('radio', { name: /^District only/u }),
        ).toBeChecked();
        expect(
            within(card).getByRole('radio', { name: /^Hidden/u }),
        ).toBeDisabled();
        expect(
            within(card).queryByRole('button', { name: 'Save map setting' }),
        ).not.toBeInTheDocument();
    });

    it('shows saving and a refusal', () => {
        inertia.processing = true;
        inertia.errors = {
            map_visibility:
                'You do not have permission to change the map setting.',
        };
        render(
            <BusinessProfile {...props(companyFixture)} map={map('hidden')} />,
        );

        const card = screen.getByRole('form', {
            name: 'Your business on the investor map',
        });

        expect(
            within(card).getByRole('button', { name: 'Saving…' }),
        ).toBeDisabled();
        expect(
            within(card).getByText(
                'You do not have permission to change the map setting.',
            ),
        ).toBeInTheDocument();
    });
});
