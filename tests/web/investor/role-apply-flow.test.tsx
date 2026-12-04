import { router } from '@inertiajs/react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import RoleApply from '@/pages/role/apply';
import type {
    RoleApplicationAnswers,
    RoleApplicationProps,
    SwitchRole,
} from '@/types/role-application';
import { inertia, resetInertia } from '../admin/inertia-mock';

vi.mock('@inertiajs/react', async () => {
    const mock = await import('../admin/inertia-mock');

    return { ...mock, router: { ...mock.router, post: vi.fn() } };
});

vi.setConfig({ testTimeout: 30_000 });

type Visit = {
    onSuccess?: (page: { props: unknown }) => void;
    onFinish?: () => void;
    onProgress?: (progress?: { percentage?: number }) => void;
    onError?: (errors: Record<string, string>) => void;
};

/** The options of the last visit the page sent. */
const lastVisit = (): Visit =>
    vi.mocked(router.post).mock.calls.at(-1)?.[2] as Visit;

/** The last visit's payload. */
const lastPayload = (): Record<string, unknown> =>
    vi.mocked(router.post).mock.calls.at(-1)?.[1] as Record<string, unknown>;

/** The server saved the step and named the next one. */
const saved = (step: string | null) =>
    act(() => {
        lastVisit().onSuccess?.({ props: { application: { step } } });
        lastVisit().onFinish?.();
    });

const props = (
    role: SwitchRole | null,
    application: Partial<RoleApplicationProps['application']> = {},
    more: Partial<RoleApplicationProps> = {},
): RoleApplicationProps => ({
    role,
    application: {
        status: 'none',
        revision: 1,
        role: null,
        step: null,
        answers: null,
        note: null,
        requested_changes: null,
        uploads: {},
        ...application,
    },
    kyc: 'submitted',
    blockers: [],
    two_factor: true,
    identity_context_revision: 3,
    catalog: {
        institution_types: ['pension_fund', 'bank'],
        min_monthly_commitment: 30000000,
        industries: ['Agriculture', 'Other'],
        districts: ['Gasabo', 'Kicukiro'],
        provinces: { 'Kigali City': ['Gasabo', 'Kicukiro'] },
    },
    ...more,
});

const type = (label: string, value: string, at = 0) =>
    fireEvent.change(screen.getAllByLabelText(label)[at], {
        target: { value },
    });

const fillAddress = (sectorAt = 0) => {
    type('Province', 'Kigali City');
    type('District', 'Gasabo');
    type('Sector', 'Kimihurura', sectorAt);
    type('Cell', 'Rugando');
    type('Street', 'KG 5 Ave');
};

const fillCompany = () => {
    type('RDB company code', '123456789');
    type('Registered name', 'Kivu Harvest Ltd');
    type('TIN', '987654321');
    fireEvent.click(screen.getByRole('button', { name: 'Private limited' }));
    type('Date of incorporation', '2019-05-01');
    type('Sector', 'Agriculture', 0);
    fillAddress(1);
    type('Company phone', '0788000000');
};

const save = () =>
    fireEvent.click(screen.getByRole('button', { name: 'Save and continue' }));

beforeEach(() => {
    resetInertia();
    vi.mocked(router.post).mockReset();
});

describe('Choosing a role', () => {
    it('offers the three roles, with what stands in the way and the identity check still pending', () => {
        const view = render(
            <RoleApply
                {...props(null, {}, { blockers: ['INVESTOR_WALLET_BALANCE'] })}
            />,
        );

        expect(
            screen.getByRole('heading', { name: 'Choose your role' }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'Apply for an institution' }),
        ).toBeInTheDocument();
        expect(
            screen.getByText('Withdraw the money in your Investor wallet.'),
        ).toBeInTheDocument();
        expect(
            screen.getByText('Your identity check is sent and under review.'),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'See your identity check' }),
        ).toBeInTheDocument();

        view.rerender(<RoleApply {...props(null, {}, { kyc: 'approved' })} />);
        expect(
            screen.getByText('Your identity check is approved.'),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('link', { name: 'See your identity check' }),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByText('Before Compliance can switch your role'),
        ).not.toBeInTheDocument();
    });
});

describe('A business application, step by step', () => {
    it('saves the company, the people and the documents, then sends it', () => {
        render(<RoleApply {...props('business')} />);

        expect(screen.getByLabelText('Back')).not.toHaveRole('button');
        fillCompany();
        save();
        expect(lastPayload()).toMatchObject({
            role: 'business',
            step: 'company',
            expected_revision: 1,
            identity_context_revision: 3,
            answers: {
                rdb_code: '123456789',
                legal_name: 'Kivu Harvest Ltd',
                tin: '987654321',
                company_type: 'private_limited',
                incorporation_date: '2019-05-01',
                industry: 'Agriculture',
                province: 'Kigali City',
                district: 'Gasabo',
                sector: 'Kimihurura',
                cell: 'Rugando',
                street: 'KG 5 Ave',
                phone: '0788000000',
            },
        });
        expect(screen.getByRole('button', { name: 'Saving…' })).toBeDisabled();
        saved('people');

        type('Your title in the company', 'Managing director');
        type('Your phone', '0788111222');
        fireEvent.click(
            screen.getByLabelText(
                'I am authorised to act for this company on Rozine.',
            ),
        );
        type('Full name', 'Jane Walkfive');
        type('ID number', '1198580012345678');
        save();
        expect(lastPayload()).toMatchObject({
            step: 'people',
            answers: {
                representative: {
                    title: 'Managing director',
                    phone: '0788111222',
                    authorised: true,
                },
                directors: [
                    {
                        full_name: 'Jane Walkfive',
                        id_number: '1198580012345678',
                    },
                ],
                owners: [],
                no_major_owner: false,
            },
        });
        saved('documents');

        expect(
            screen.getByText('Needed: you are not listed as a director.'),
        ).toBeInTheDocument();
        expect(
            screen.getByText('Only our Compliance team sees these.'),
        ).toBeInTheDocument();
        const file = new File(['pdf'], 'rdb.pdf', { type: 'application/pdf' });

        fireEvent.change(
            screen.getByLabelText('RDB certificate of incorporation'),
            { target: { files: [file] } },
        );
        expect(lastPayload()).toMatchObject({
            slot: 'rdb_certificate',
            file,
        });
        expect(
            screen.getByRole('button', {
                name: 'Waiting for uploads to finish…',
            }),
        ).toBeDisabled();
        act(() => lastVisit().onProgress?.({ percentage: 40 }));
        act(() => lastVisit().onProgress?.(undefined));
        act(() => {
            lastVisit().onError?.({ file: 'Choose a smaller file.' });
            lastVisit().onFinish?.();
        });
        expect(screen.getByText('Choose a smaller file.')).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText('ID of Jane Walkfive'), {
            target: { files: [] },
        });
        save();
        expect(lastPayload()).toMatchObject({ step: 'documents', answers: {} });
        saved(null);
        expect(
            screen.getByRole('heading', { name: 'Documents' }),
        ).toBeInTheDocument();
        save();
        saved('review');

        expect(
            screen.getByText('Your identity check is still under review'),
        ).toBeInTheDocument();
        expect(
            screen.getByText('Kimihurura', { exact: false }),
        ).toBeInTheDocument();
        fireEvent.click(
            screen.getByLabelText(
                'I confirm these details are true and complete, and that I may act for this company.',
            ),
        );
        fireEvent.click(
            screen.getByRole('button', { name: 'Send to Compliance' }),
        );
        expect(lastPayload()).toMatchObject({ declared: true });
        expect(screen.getByRole('button', { name: 'Sending…' })).toBeDisabled();
        act(() => lastVisit().onFinish?.());

        const summaries = screen.getAllByRole('button', { name: 'Edit' });

        fireEvent.click(summaries[2]);
        expect(
            screen.getByRole('heading', { name: 'Documents' }),
        ).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Back' }));
        expect(
            screen.getByRole('heading', { name: 'People' }),
        ).toBeInTheDocument();
        fireEvent.click(
            within(screen.getByRole('navigation', { name: 'Steps' })).getByRole(
                'button',
                { name: /Your company/u },
            ),
        );
        expect(
            screen.getByRole('heading', { name: 'Your company' }),
        ).toBeInTheDocument();
        type('Province', '');
        expect(screen.getByLabelText('District')).toHaveValue('');
    });

    it('opens the review with every summary and its edit links, and lists what the server says is missing', () => {
        const answers: RoleApplicationAnswers = {
            declared: false,
            directors: [
                {
                    full_name: '',
                    id_type: 'national_id',
                    id_number: '',
                    nationality: 'Rwandan',
                },
            ],
        };

        inertia.errors = {
            form: 'The application changed. Reload and try again.',
            declared: 'Confirm the declaration.',
            'company.legal_name': 'Enter the registered name.',
            'documents.articles': 'Upload the articles of association.',
        };
        render(
            <RoleApply
                {...props(
                    'business',
                    {
                        status: 'draft',
                        role: 'business',
                        step: 'review',
                        answers,
                        uploads: {
                            rdb_certificate: {
                                filename: 'rdb.pdf',
                                media_type: 'application/pdf',
                            },
                        },
                    },
                    {
                        kyc: 'approved',
                        blockers: ['INVESTOR_HOLDINGS'],
                    },
                )}
            />,
        );

        expect(
            screen.getByText('The application changed. Reload and try again.'),
        ).toBeInTheDocument();
        expect(
            screen.getByText('Confirm the declaration.'),
        ).toBeInTheDocument();
        expect(
            screen.getByText('Enter the registered name.'),
        ).toBeInTheDocument();
        expect(
            screen.getByText(
                'You still hold investments. They must be repaid or sold first.',
            ),
        ).toBeInTheDocument();
        expect(
            screen.queryByText('Your identity check is still under review'),
        ).not.toBeInTheDocument();

        fireEvent.click(screen.getAllByRole('button', { name: 'Edit' })[0]);
        expect(screen.getByLabelText('Registered name')).toHaveAttribute(
            'aria-invalid',
            'true',
        );
        type('Registered name', 'Kivu Harvest Ltd');
        type('Province', 'Kigali City');
        expect(
            screen.getByText('Enter the registered name.'),
        ).toBeInTheDocument();
        save();
        saved('people');
        fireEvent.click(screen.getByRole('button', { name: 'Back' }));
        save();
        saved('documents');
        expect(
            screen.getByText('Optional. Needed if you are not a director.'),
        ).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'View' })).toBeInTheDocument();
        expect(
            screen.getByText('rdb.pdf · Replace', { exact: false }),
        ).toBeInTheDocument();
    });
});

describe('An institution application', () => {
    it('takes the commitment and account, keeps Financial services among the sectors, and allows no major owner', () => {
        render(
            <RoleApply
                {...props('institution', {
                    status: 'draft',
                    role: 'institution',
                    step: 'people',
                    answers: {
                        declared: false,
                        company: {
                            legal_name: 'Umurage Pension Fund',
                            rdb_code: '111222333',
                            tin: '',
                            company_type: 'other',
                            incorporation_date: '',
                            industry: 'Financial services',
                            province: '',
                            district: '',
                            sector: '',
                            cell: '',
                            street: '',
                            phone: '',
                        },
                    },
                })}
            />,
        );

        fireEvent.click(
            screen.getByLabelText(/No one owns or controls 25% or more/u),
        );
        save();
        expect(lastPayload()).toMatchObject({
            answers: { owners: [], no_major_owner: true },
        });
        saved('institution');

        fireEvent.click(screen.getByRole('button', { name: 'Pension fund' }));
        type('Monthly distribution (RWF)', '45,000,000x');
        expect(screen.getByLabelText('Monthly distribution (RWF)')).toHaveValue(
            '45,000,000',
        );
        type('Bank', 'Bank of Kigali');
        type('Account number', '00040-0123456');
        type('Account name', 'Umurage Pension Fund');
        expect(
            screen.getByText(
                'Must be the registered name: Umurage Pension Fund',
            ),
        ).toBeInTheDocument();
        fireEvent.click(
            screen.getByLabelText(
                /will distribute RWF 45,000,000 every month/u,
            ),
        );
        fireEvent.click(screen.getByLabelText(/sets its own investing rules/u));
        type('Monthly distribution (RWF)', '');
        expect(
            screen.getByLabelText(
                /will distribute RWF 30,000,000 every month/u,
            ),
        ).toBeChecked();
        type('Monthly distribution (RWF)', '45000000');
        save();
        expect(lastPayload()).toMatchObject({
            step: 'institution',
            answers: {
                type: 'pension_fund',
                monthly_commitment: '45000000',
                bank_name: 'Bank of Kigali',
                account_number: '00040-0123456',
                account_name: 'Umurage Pension Fund',
                automates: true,
                own_rules: true,
            },
        });
        saved('documents');
        expect(
            screen.getByLabelText(
                'Bank letter confirming the account is in the institution’s name',
            ),
        ).toBeInTheDocument();
        save();
        saved('review');

        expect(screen.getByText('Pension fund')).toBeInTheDocument();
        expect(screen.getByText('RWF 45,000,000 / month')).toBeInTheDocument();
        expect(screen.getAllByText(/No one owns or controls/u)).toHaveLength(1);
        fireEvent.click(screen.getAllByRole('button', { name: 'Edit' })[2]);
        expect(
            screen.getByRole('heading', { name: 'Commitment and account' }),
        ).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Back' }));
        fireEvent.click(screen.getByRole('button', { name: 'Back' }));
        const sector = screen.getAllByLabelText('Sector')[0];

        expect(
            within(sector)
                .getAllByRole('option')
                .map((o) => o.textContent),
        ).toEqual(['Choose…', 'Agriculture', 'Financial services', 'Other']);
    });

    it('sums up a blank institution on the review step', () => {
        render(
            <RoleApply
                {...props('institution', {
                    status: 'draft',
                    role: 'institution',
                    step: 'review',
                    answers: { declared: false },
                })}
            />,
        );

        expect(screen.getByText(/^RWF\s+\/ month$/u)).toBeInTheDocument();
        fireEvent.click(screen.getAllByRole('button', { name: 'Edit' })[1]);
        expect(
            screen.getByRole('heading', { name: 'People' }),
        ).toBeInTheDocument();
    });
});

describe('An Auditor application', () => {
    it('asks for two-factor first, then takes the licence and coverage', () => {
        render(<RoleApply {...props('auditor', {}, { two_factor: false })} />);

        expect(
            screen.getByRole('link', { name: 'Open security settings' }),
        ).toBeInTheDocument();
        type('ICPAR membership number', 'M-1234');
        type('Practising certificate number', 'PC-2026-77');
        type('Valid until', '2027-12-31');
        type('Audit firm (optional)', 'Kigali Audit Partners');
        save();
        expect(lastPayload()).toMatchObject({
            step: 'licence',
            answers: {
                membership_number: 'M-1234',
                licence_number: 'PC-2026-77',
                expires_on: '2027-12-31',
                firm: 'Kigali Audit Partners',
            },
        });
        saved('coverage');

        fillAddress();

        fireEvent.click(screen.getByRole('button', { name: 'Gasabo' }));
        fireEvent.click(screen.getByRole('button', { name: 'Kicukiro' }));
        fireEvent.click(screen.getByRole('button', { name: 'Gasabo' }));

        for (const label of [
            /no financial or family interest/u,
            /declare any conflict/u,
            /ICPAR code of ethics/u,
        ]) {
            fireEvent.click(screen.getByLabelText(label));
        }

        save();
        expect(lastPayload()).toMatchObject({
            step: 'coverage',
            answers: {
                districts: ['Kicukiro'],
                no_conflicts: true,
                will_declare: true,
                ethics: true,
                address: { district: 'Gasabo', street: 'KG 5 Ave' },
            },
        });
        saved('review');

        expect(screen.getByText('PC-2026-77')).toBeInTheDocument();
        expect(screen.getByText('2027-12-31')).toBeInTheDocument();
        expect(
            screen.getByText('KG 5 Ave, Rugando, Kimihurura, Gasabo'),
        ).toBeInTheDocument();
        fireEvent.click(screen.getAllByRole('button', { name: 'Edit' })[1]);
        expect(
            screen.getByRole('heading', { name: 'Coverage and conflicts' }),
        ).toBeInTheDocument();
        save();
        saved('review');
        fireEvent.click(screen.getAllByRole('button', { name: 'Edit' })[0]);
        expect(
            screen.getByRole('heading', { name: 'ICPAR licence' }),
        ).toBeInTheDocument();
    });
});

describe('A sent application', () => {
    it('shows it under review, with the identity check ticked once approved', () => {
        const view = render(
            <RoleApply
                {...props('auditor', {
                    status: 'submitted',
                    role: 'auditor',
                    step: 'review',
                    answers: { declared: true },
                })}
            />,
        );

        expect(
            screen.getByRole('heading', { name: 'Application sent' }),
        ).toBeInTheDocument();
        expect(screen.getByRole('progressbar')).toHaveValue(100);
        expect(
            screen.getByText('Your identity check approved', { exact: false }),
        ).toHaveTextContent(/^○/u);
        expect(screen.getByLabelText('Back')).not.toHaveRole('button');

        view.rerender(
            <RoleApply
                {...props(
                    'auditor',
                    {
                        status: 'submitted',
                        role: 'auditor',
                        step: 'review',
                        answers: { declared: true },
                    },
                    { kyc: 'approved' },
                )}
            />,
        );
        expect(
            screen.getByText('Your identity check approved', { exact: false }),
        ).toHaveTextContent(/^✓/u);
    });

    it('starts a fresh application when the saved one is for another role', () => {
        render(
            <RoleApply
                {...props('business', {
                    status: 'rejected',
                    role: 'auditor',
                    step: 'coverage',
                    note: 'The licence had lapsed.',
                    answers: { declared: false },
                })}
            />,
        );

        expect(
            screen.getByText('Your last application was not approved'),
        ).toBeInTheDocument();
        expect(
            screen.getByText('“The licence had lapsed.”'),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('heading', { name: 'Your company' }),
        ).toBeInTheDocument();
    });
});

describe('The people on an application', () => {
    const jane = {
        full_name: 'Jane Walkfive',
        id_type: 'national_id' as const,
        id_number: '1198580012345678',
        nationality: 'Rwandan',
    };
    const bob = {
        full_name: 'Bob Mugisha',
        id_type: 'national_id' as const,
        id_number: '1199080012345678',
        nationality: 'Rwandan',
    };

    it('edits, adds and removes directors and owners, and keeps a director’s owner entry in step', () => {
        render(
            <RoleApply
                {...props('business', {
                    status: 'draft',
                    role: 'business',
                    step: 'people',
                    answers: {
                        declared: false,
                        directors: [jane, bob],
                        owners: [{ ...jane, ownership_pct: '60', pep: false }],
                    },
                })}
            />,
        );

        fireEvent.click(screen.getAllByRole('button', { name: 'Passport' })[1]);
        type('Nationality', 'Ugandan', 1);
        type('Full name', 'Jane Walkfive Uwase', 0);
        expect(screen.getByText('Jane Walkfive Uwase')).toBeInTheDocument();
        fireEvent.click(
            screen.getByRole('button', { name: '+ Add a director' }),
        );
        expect(screen.getAllByLabelText('ID number')).toHaveLength(3);
        type('Full name', 'Not yet named', 2);
        fireEvent.click(screen.getAllByRole('button', { name: 'Remove' })[2]);
        expect(screen.getAllByLabelText('ID number')).toHaveLength(2);

        fireEvent.click(screen.getByRole('button', { name: '+ Bob Mugisha' }));
        expect(
            screen.getByText('Shares listed: 100% of 100%'),
        ).toBeInTheDocument();
        type('Share (%)', '30', 1);
        fireEvent.click(
            screen.getByRole('button', {
                name: '+ Add an owner who isn’t a director',
            }),
        );
        type('Full name', 'Alice Keza', 2);
        fireEvent.click(screen.getAllByRole('button', { name: 'Passport' })[2]);
        type('ID number', 'PC1234567', 2);
        type('Nationality', 'Kenyan', 2);
        type('Share (%)', '10,5', 2);
        expect(screen.getAllByLabelText('Share (%)')[2]).toHaveValue('10.5');
        fireEvent.click(
            screen.getAllByLabelText(
                'Holds or held a prominent public position (PEP)',
            )[2],
        );
        save();
        expect(lastPayload()).toMatchObject({
            answers: {
                directors: [
                    { full_name: 'Jane Walkfive Uwase' },
                    {
                        full_name: 'Bob Mugisha',
                        id_type: 'passport',
                        nationality: 'Ugandan',
                    },
                ],
                owners: [
                    { full_name: 'Jane Walkfive Uwase', ownership_pct: '60' },
                    { full_name: 'Bob Mugisha', ownership_pct: '30' },
                    {
                        full_name: 'Alice Keza',
                        id_type: 'passport',
                        id_number: 'PC1234567',
                        nationality: 'Kenyan',
                        ownership_pct: '10.5',
                        pep: true,
                    },
                ],
            },
        });
        const removes = screen.getAllByRole('button', { name: 'Remove' });

        fireEvent.click(removes.at(-1) as HTMLElement);
        expect(screen.getAllByLabelText('Full name')).toHaveLength(2);
        type('Share (%)', '50', 1);
        expect(
            screen.getByText(
                'Shares listed: 110% of 100% · The shares add up to more than 100%. Lower a share.',
            ),
        ).toBeInTheDocument();
        expect(
            screen.queryByText(
                'The shares add up to 100%, so no more owners can be added.',
            ),
        ).not.toBeInTheDocument();
    });

    it('brings back the listed owners once an institution unticks having no major owner', () => {
        render(
            <RoleApply
                {...props('institution', {
                    status: 'draft',
                    role: 'institution',
                    step: 'people',
                    answers: {
                        declared: false,
                        directors: [jane],
                        owners: [bob],
                        no_major_owner: true,
                    },
                })}
            />,
        );
        const none = screen.getByLabelText(/No one owns or controls/u);

        expect(screen.queryByLabelText('Share (%)')).not.toBeInTheDocument();
        fireEvent.click(none);
        expect(
            screen.getByRole('button', { name: '+ Jane Walkfive' }),
        ).toBeInTheDocument();
        expect(screen.getByLabelText('Share (%)')).toHaveValue('');
        expect(
            screen.getByText('Shares listed: 0% of 100%'),
        ).toBeInTheDocument();
    });

    it('keeps the district when another province holds it too', () => {
        render(
            <RoleApply
                {...props(
                    'auditor',
                    {
                        status: 'draft',
                        role: 'auditor',
                        step: 'coverage',
                        answers: { declared: false },
                    },
                    {
                        catalog: {
                            institution_types: [],
                            min_monthly_commitment: 30000000,
                            industries: [],
                            districts: ['Gasabo'],
                            provinces: {
                                'Kigali City': ['Gasabo'],
                                'Kigali (old)': ['Gasabo'],
                            },
                        },
                    },
                )}
            />,
        );

        type('Province', 'Kigali City');
        type('District', 'Gasabo');
        type('Province', 'Kigali (old)');
        expect(screen.getByLabelText('District')).toHaveValue('Gasabo');
    });
});

describe('Fixing a sent-back application', () => {
    it('opens an Auditor’s flagged document on the licence step and lists what is still unchanged', () => {
        render(
            <RoleApply
                {...props('auditor', {
                    status: 'changes_requested',
                    role: 'auditor',
                    step: 'review',
                    note: null,
                    answers: {
                        declared: false,
                        licence: {
                            membership_number: 'M-1',
                            licence_number: 'PC-1',
                            expires_on: '2027-01-01',
                            firm: '',
                        },
                    },
                    uploads: {
                        practising_certificate: {
                            filename: 'pc.pdf',
                            media_type: 'application/pdf',
                        },
                    },
                    requested_changes: {
                        note: null,
                        requested_at: '2026-12-01T09:00:00+02:00',
                        items: [
                            {
                                key: 'documents.practising_certificate',
                                label: 'Practising certificate',
                                note: '',
                            },
                            {
                                key: 'licence.firm',
                                label: 'Audit firm',
                                note: 'Name your firm',
                            },
                        ],
                    },
                })}
            />,
        );

        expect(
            screen.getByRole('heading', { name: 'ICPAR licence' }),
        ).toBeInTheDocument();
        expect(
            screen.getByText('Compliance: Name your firm'),
        ).toBeInTheDocument();
        save();
        saved('coverage');
        const unchanged = screen.getByRole('status');

        expect(
            within(unchanged).getByRole('button', {
                name: 'Practising certificate',
            }),
        ).toBeInTheDocument();
        fireEvent.click(
            within(unchanged).getByRole('button', { name: 'Audit firm' }),
        );
        expect(
            screen.getByRole('heading', { name: 'ICPAR licence' }),
        ).toBeInTheDocument();
    });

    it('shows Compliance’s note even when no items came with it', () => {
        render(
            <RoleApply
                {...props('business', {
                    status: 'changes_requested',
                    role: 'business',
                    step: 'company',
                    note: 'Use the name on the RDB certificate.',
                    answers: { declared: false },
                    requested_changes: undefined,
                })}
            />,
        );

        expect(
            screen.getByText('“Use the name on the RDB certificate.”'),
        ).toBeInTheDocument();
        expect(
            screen.queryByText('Change these, then send it again:'),
        ).not.toBeInTheDocument();
    });
});
