import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { LogoLockup, LogoMark } from '@/components/rozine/logo';
import Launcher from '@/pages/dashboard';
import type { IdentityCode, IdentityContext, RoleAccessOffer } from '@/types';
import mfaBlockedFixture from '../../../resources/fixtures/ui/launcher-auditor-mfa-blocked.json';
import auditorFixture from '../../../resources/fixtures/ui/launcher-auditor.json';
import lostMembershipFixture from '../../../resources/fixtures/ui/launcher-lost-membership.json';
import readyFixture from '../../../resources/fixtures/ui/launcher-ready.json';
import selectedFixture from '../../../resources/fixtures/ui/launcher-selected.json';
import staleSwitchFixture from '../../../resources/fixtures/ui/launcher-stale-switch.json';
import pendingFixture from '../../../resources/fixtures/ui/launcher-verification-pending.json';

const mocks = vi.hoisted(() => ({
    command: { processing: false, transform: vi.fn(), submit: vi.fn() },
    visit: vi.fn(),
    reload: vi.fn(),
    form: {
        errors: {} as Record<string, string>,
        processing: false,
        submit: vi.fn(),
        data: {} as Record<string, string>,
    },
}));
vi.mock('@inertiajs/react', async () => {
    const { useState } = await import('react');

    return {
        Head: ({ title }: { title: string }) => (
            <span data-testid="page-title">{title}</span>
        ),
        Link: ({
            children,
            href,
            as,
            preserveState: _preserveState,
            ...props
        }: Omit<ComponentProps<'a'>, 'href'> & {
            href: string | { url: string };
            as?: string;
            preserveState?: boolean;
        }) =>
            as === 'button' ? (
                <button>{children}</button>
            ) : (
                <a href={typeof href === 'string' ? href : href.url} {...props}>
                    {children}
                </a>
            ),
        useHttp: () => mocks.command,
        useForm: (initial: Record<string, string>) => {
            const [data, setData] = useState(initial);
            mocks.form.data = data;

            return {
                data,
                errors: mocks.form.errors,
                processing: mocks.form.processing,
                setData: (key: string, value: string) =>
                    setData((current) => ({ ...current, [key]: value })),
                submit: mocks.form.submit,
            };
        },
        router: { visit: mocks.visit, reload: mocks.reload },
    };
});
const identityFrom = (fixture: { props: { identity: unknown } }) =>
    fixture.props.identity as IdentityContext;
const ready = identityFrom(readyFixture);
const selected = (
    role: 'investor' | 'business' | 'auditor',
): IdentityContext => ({
    ...ready,
    active_role: role,
    context_revision: 1,
    allowed_actions: ['identity.select_role', 'identity.view_role'],
});
beforeEach(() => {
    vi.clearAllMocks();
    mocks.command.processing = false;
    mocks.form.errors = {};
    mocks.form.processing = false;
});

describe('Suite launcher', () => {
    it('shows authorized roles and selects the role before visiting its authorized return position', async () => {
        mocks.command.submit.mockResolvedValue({ data: selected('investor') });
        render(<Launcher identity={ready} />);
        expect(screen.getByRole('img', { name: 'Rozine' })).toBeInTheDocument();
        expect(screen.getByTestId('page-title')).toHaveTextContent('Your apps');
        const apps = screen.getAllByRole('listitem');
        expect(apps.map((app) => app.dataset.audience)).toEqual([
            'investor',
            'business',
            'auditor',
        ]);
        expect(within(apps[0]).getByRole('button')).toHaveTextContent(
            'Discover verified businesses, invest, track returns.',
        );
        expect(within(apps[2]).queryByRole('button')).not.toBeInTheDocument();
        expect(within(apps[2]).queryByRole('link')).not.toBeInTheDocument();
        expect(apps[2]).toHaveTextContent(
            /^Auditor.*Not available with your current access$/u,
        );
        await userEvent.click(within(apps[0]).getByRole('button'));
        expect(mocks.command.transform.mock.calls[0][0]()).toEqual({
            role: 'investor',
            expected_revision: 0,
            request_id: expect.any(String),
        });
        expect(mocks.command.submit).toHaveBeenCalledWith(
            expect.objectContaining({
                url: '/identity/active-role',
                method: 'post',
            }),
            expect.any(Object),
        );
        expect(mocks.visit).toHaveBeenCalledWith(
            expect.objectContaining({ url: '/identity/roles/investor/resume' }),
        );
    });
    it('uses explicitly marked synthetic preview links without changing a real account role', async () => {
        render(
            <Launcher
                identity={ready}
                preview_links={readyFixture.props.preview_links as never}
            />,
        );
        expect(
            screen.getByText('Preview with sample data'),
        ).toBeInTheDocument();
        await userEvent.click(screen.getByRole('button', { name: 'Investor' }));
        expect(mocks.visit).toHaveBeenCalledWith({
            url: '/preview/investor-deals',
            method: 'get',
        });
        expect(mocks.command.submit).not.toHaveBeenCalled();
    });
    it('resumes an already selected authorized role without generating another switch', async () => {
        render(<Launcher identity={selected('business')} />);
        await userEvent.click(screen.getByRole('button', { name: 'Business' }));
        expect(mocks.command.submit).not.toHaveBeenCalled();
        expect(mocks.visit).toHaveBeenCalledWith(
            expect.objectContaining({ url: '/identity/roles/business/resume' }),
        );
    });
    it('opens the Auditor app only for that membership and enables MFA setup when selection is denied', async () => {
        mocks.command.submit.mockResolvedValue({ data: selected('auditor') });
        const view = render(
            <Launcher identity={identityFrom(auditorFixture)} />,
        );
        expect(screen.getAllByRole('listitem')).toHaveLength(3);
        expect(
            within(screen.getByRole('list')).getAllByRole('button'),
        ).toHaveLength(1);
        await userEvent.click(screen.getByRole('button', { name: 'Auditor' }));
        expect(mocks.visit).toHaveBeenCalledWith(
            expect.objectContaining({ url: '/identity/roles/auditor/resume' }),
        );
        view.rerender(
            <Launcher
                identity={{
                    ...identityFrom(auditorFixture),
                    allowed_actions: [],
                }}
            />,
        );
        expect(screen.getByRole('button', { name: 'Auditor' })).toBeDisabled();
        expect(
            screen.getByRole('link', {
                name: 'Set up two-factor authentication',
            }),
        ).toHaveAttribute('href', '/settings/security');
    });
    it('does not treat an available role or ready code as permission to select it', () => {
        render(<Launcher identity={{ ...ready, allowed_actions: [] }} />);
        expect(screen.getByRole('button', { name: 'Investor' })).toBeDisabled();
    });
    it('allows resuming the selected role when viewing is granted but selection is unavailable', async () => {
        render(
            <Launcher
                identity={{
                    ...selected('investor'),
                    allowed_actions: ['identity.view_role'],
                }}
            />,
        );
        expect(screen.getByRole('button', { name: 'Business' })).toBeDisabled();
        await userEvent.click(screen.getByRole('button', { name: 'Investor' }));
        expect(mocks.visit).toHaveBeenCalledOnce();
    });
    it('gives an explicit staff grant its own entry without inventing a marketplace role', () => {
        const view = render(
            <Launcher
                identity={identityFrom(pendingFixture)}
                staff_access={{
                    contract_version: 'staff-access-v1',
                    can_open_admin: true,
                    allowed_actions: ['admin.open'],
                }}
            />,
        );
        expect(
            screen.getByRole('link', { name: 'Open staff workspace' }),
        ).toHaveAttribute('href', '/admin/dashboard');
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
        expect(screen.queryByRole('list')).not.toBeInTheDocument();
        view.rerender(
            <Launcher
                identity={ready}
                staff_access={{
                    contract_version: 'staff-access-v1',
                    can_open_admin: true,
                    allowed_actions: [],
                }}
            />,
        );
        expect(
            screen.queryByRole('link', { name: 'Open staff workspace' }),
        ).not.toBeInTheDocument();
        view.rerender(
            <Launcher
                identity={ready}
                staff_access={{
                    contract_version: 'staff-access-v1',
                    can_open_admin: false,
                    allowed_actions: [],
                }}
            />,
        );
        expect(
            screen.queryByRole('link', { name: 'Open staff workspace' }),
        ).not.toBeInTheDocument();
    });
    it('keeps the role buttons disabled while a command is in flight', async () => {
        let resolve: (value: { data: IdentityContext }) => void = () => {};
        mocks.command.submit.mockReturnValue(
            new Promise((done) => {
                resolve = done;
            }),
        );
        render(<Launcher identity={ready} />);
        await userEvent.click(screen.getByRole('button', { name: 'Investor' }));
        expect(screen.getByRole('status')).toHaveTextContent(
            'Opening your app',
        );
        expect(screen.getByRole('button', { name: 'Business' })).toBeDisabled();
        await act(async () => {
            resolve({ data: selected('investor') });
        });
    });
    it('ignores a duplicate click when the HTTP request has started before the next render', () => {
        render(<Launcher identity={ready} />);
        mocks.command.processing = true;
        fireEvent.click(screen.getByRole('button', { name: 'Investor' }));
        expect(mocks.command.submit).not.toHaveBeenCalled();
    });
    it.each([
        { ...selected('business') },
        { ...selected('investor'), allowed_actions: [] },
    ])(
        'does not navigate on an old replay or response lacking current authority',
        async (data) => {
            mocks.command.submit.mockResolvedValue({ data });
            render(<Launcher identity={ready} />);
            await userEvent.click(
                screen.getByRole('button', { name: 'Investor' }),
            );
            expect(await screen.findByRole('alert')).toHaveTextContent(
                'Your access or active app has changed',
            );
            expect(mocks.visit).not.toHaveBeenCalled();
        },
    );
    it.each([
        'ACTIVE_ROLE_REVISION_CONFLICT',
        'IDEMPOTENCY_KEY_REUSED',
        'ROLE_NOT_AVAILABLE',
        'ACTIVE_ROLE_REQUIRED',
        'MFA_REQUIRED',
        'IDENTITY_VERIFICATION_REQUIRED',
    ])('clears stale role content and offers recovery for %s', async (code) => {
        mocks.command.submit.mockImplementation(async (_route, options) => {
            options.onHttpException({
                status:
                    code.includes('CONFLICT') ||
                    code === 'IDEMPOTENCY_KEY_REUSED'
                        ? 409
                        : 403,
                data: JSON.stringify({ code }),
            });

            throw new Error(code);
        });
        render(<Launcher identity={ready} />);
        await userEvent.click(screen.getByRole('button', { name: 'Investor' }));
        expect(await screen.findByRole('alert')).toBeInTheDocument();
        expect(screen.queryByRole('list')).not.toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'Refresh access' }),
        ).toHaveAttribute('href', '/dashboard');
        expect(
            screen.queryByRole('button', { name: 'Retry switch' }),
        ).not.toBeInTheDocument();

        if (code === 'MFA_REQUIRED') {
            expect(
                screen.getByRole('link', {
                    name: 'Set up two-factor authentication',
                }),
            ).toHaveAttribute('href', '/settings/security');
        }

        expect(mocks.visit).not.toHaveBeenCalled();
    });
    it.each(['not-json', '{}', '{"code":42}', 'null'])(
        'handles an unexpected server error body without displaying it (%s)',
        async (data) => {
            mocks.command.submit.mockImplementation(async (_route, options) => {
                options.onHttpException({ status: 500, data });

                throw new Error('failed');
            });
            render(<Launcher identity={ready} />);
            await userEvent.click(
                screen.getByRole('button', { name: 'Investor' }),
            );
            expect(await screen.findByRole('alert')).toHaveTextContent(
                'Refresh your access',
            );
            expect(mocks.visit).not.toHaveBeenCalled();
        },
    );
    it('handles input validation as a failed command requiring a fresh decision', async () => {
        mocks.command.submit.mockImplementation(async (_route, options) => {
            options.onError({ request_id: 'Invalid' });

            throw new Error('validation');
        });
        render(<Launcher identity={ready} />);
        await userEvent.click(screen.getByRole('button', { name: 'Investor' }));
        expect(await screen.findByRole('alert')).toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Retry switch' }),
        ).not.toBeInTheDocument();
    });
    it('retries an uncertain network result with the identical command UUID and payload', async () => {
        mocks.command.submit
            .mockRejectedValueOnce(new Error('Connection lost'))
            .mockResolvedValueOnce({ data: selected('investor') });
        render(<Launcher identity={ready} />);
        await userEvent.click(screen.getByRole('button', { name: 'Investor' }));
        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Check your connection',
        );
        await userEvent.click(
            screen.getByRole('button', { name: 'Retry switch' }),
        );
        expect(mocks.command.transform.mock.calls[0][0]()).toEqual(
            mocks.command.transform.mock.calls[1][0](),
        );
        expect(mocks.visit).toHaveBeenCalledOnce();
    });
    it('disables app choices while fresh access is being loaded after returning to the tab', () => {
        render(<Launcher identity={ready} />);
        act(() => {
            window.dispatchEvent(new Event('focus'));
        });
        expect(screen.getByRole('button', { name: 'Investor' })).toBeDisabled();
        act(() => {
            mocks.reload.mock.calls[0][0].onFinish();
        });
        expect(screen.getByRole('button', { name: 'Investor' })).toBeEnabled();
    });
    it('opens the Investor deals while the identity is verified and offers the other apps on request', () => {
        render(
            <Launcher
                identity={identityFrom(pendingFixture)}
                role_application={{ kyc: 'none', status: 'none', role: null }}
            />,
        );
        const apps = screen.getAllByRole('listitem');

        expect(apps.map((app) => app.dataset.audience)).toEqual([
            'investor',
            'business',
            'auditor',
        ]);
        expect(
            within(screen.getByRole('list')).queryByRole('button'),
        ).not.toBeInTheDocument();
        expect(within(apps[0]).getByRole('link')).toHaveAttribute(
            'href',
            '/investor/deals',
        );
        expect(within(apps[0]).getByRole('link')).toHaveTextContent(
            'Browse open deals now. Investing opens once your identity is verified.Browse deals →',
        );

        // Everyone starts with the same identity check (KYC); a role switch is offered once it is sent.
        for (const app of [apps[1], apps[2]]) {
            expect(within(app).getByRole('link')).toHaveAttribute(
                'href',
                '/investor/verification',
            );
            expect(within(app).getByRole('link')).toHaveTextContent(
                /Verify your identity first →$/u,
            );
        }

        expect(screen.getByRole('status')).toHaveTextContent(
            'Ready to invest?',
        );
        expect(
            screen.getByRole('link', { name: 'Verify your identity →' }),
        ).toHaveAttribute('href', '/investor/verification');
    });
    it('keeps a business application with Compliance in view while the identity check waits on fixes (#766)', () => {
        render(
            <Launcher
                identity={identityFrom(pendingFixture)}
                role_application={{
                    kyc: 'draft',
                    status: 'submitted',
                    role: 'business',
                }}
            />,
        );
        const business = screen
            .getAllByRole('listitem')
            .find((app) => app.dataset.audience === 'business')!;

        expect(within(business).getByRole('link')).toHaveAttribute(
            'href',
            '/investor/verification',
        );
        expect(within(business).getByRole('link')).toHaveTextContent(
            'Your application is with Compliance. They can approve it once you fix what they asked on your identity check.Fix your identity check →',
        );
    });
    it('says a check already with Compliance is under review instead of asking for it again', () => {
        render(
            <Launcher
                identity={identityFrom(pendingFixture)}
                verification="pending"
            />,
        );

        expect(screen.getByRole('status')).toHaveTextContent(
            "Your identity check is with our Compliance team. You can invest once it's confirmed.",
        );
        expect(
            screen.queryByRole('link', { name: 'Verify your identity →' }),
        ).not.toBeInTheDocument();
    });
    it.each<[Exclude<IdentityCode, 'IDENTITY_READY'>, string, string, string]>([
        [
            'EMAIL_VERIFICATION_REQUIRED',
            'Verify your email first',
            'Verify your email →',
            '/email/verify',
        ],
        [
            'IDENTITY_NOT_LINKED',
            'Your identity is not set up yet',
            'Contact Rozine support →',
            'mailto:hello@rozine.rw',
        ],
        [
            'PARTY_AUTHORITY_REQUIRED',
            'Signing authority is needed',
            'Contact Rozine support →',
            'mailto:hello@rozine.rw',
        ],
        [
            'ROLE_MEMBERSHIP_INVALID',
            'Your account needs attention',
            'Contact Rozine support →',
            'mailto:hello@rozine.rw',
        ],
        [
            'ROLE_MEMBERSHIP_CONFLICT',
            'These apps cannot be combined',
            'Contact Rozine support →',
            'mailto:hello@rozine.rw',
        ],
    ])(
        'gives %s a titled notice and its next step',
        (code, title, action, href) => {
            render(
                <Launcher
                    identity={{
                        ...identityFrom(pendingFixture),
                        code,
                        available_roles: [],
                    }}
                />,
            );

            const notice = screen.getByRole('status');

            expect(notice).toHaveTextContent(title);
            expect(
                within(notice).getByRole('link', { name: action }),
            ).toHaveAttribute('href', href);
        },
    );
});

describe('Suite launcher preview states', () => {
    it('resumes the already selected Business app from its fixture without switching', async () => {
        render(<Launcher identity={identityFrom(selectedFixture)} />);

        expect(screen.getAllByRole('listitem')).toHaveLength(3);
        await userEvent.click(screen.getByRole('button', { name: 'Business' }));
        expect(mocks.command.submit).not.toHaveBeenCalled();
        expect(mocks.visit).toHaveBeenCalledWith(
            expect.objectContaining({ url: '/identity/roles/business/resume' }),
        );
    });

    it('sends a switch from the stale fixture at its revision and recovers from the conflict', async () => {
        mocks.command.submit.mockImplementation(async (_route, options) => {
            options.onHttpException({
                status: 409,
                data: JSON.stringify({ code: 'ACTIVE_ROLE_REVISION_CONFLICT' }),
            });

            throw new Error('ACTIVE_ROLE_REVISION_CONFLICT');
        });
        render(<Launcher identity={identityFrom(staleSwitchFixture)} />);

        await userEvent.click(screen.getByRole('button', { name: 'Business' }));
        expect(mocks.command.transform.mock.calls[0][0]()).toMatchObject({
            role: 'business',
            expected_revision: 4,
        });
        expect(await screen.findByRole('alert')).toBeInTheDocument();
        expect(screen.queryByRole('list')).not.toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'Refresh access' }),
        ).toHaveAttribute('href', '/dashboard');
        expect(mocks.visit).not.toHaveBeenCalled();
    });

    it('explains every app it cannot open after a lost membership', () => {
        render(<Launcher identity={identityFrom(lostMembershipFixture)} />);

        const apps = screen.getAllByRole('listitem');

        expect(apps).toHaveLength(3);
        expect(
            within(screen.getByRole('list')).queryByRole('button'),
        ).not.toBeInTheDocument();
        expect(screen.queryByRole('status')).not.toBeInTheDocument();

        for (const app of apps) {
            expect(within(app).queryByRole('link')).not.toBeInTheDocument();
            expect(app).toHaveTextContent(
                /Not available with your current access$/u,
            );
        }
    });

    it('holds the Auditor app closed until two-factor authentication is set up', () => {
        render(<Launcher identity={identityFrom(mfaBlockedFixture)} />);

        expect(screen.getByRole('button', { name: 'Auditor' })).toBeDisabled();
        expect(screen.getByRole('status')).toHaveTextContent(
            'Set up two-factor authentication to open the Auditor app.',
        );
        expect(
            screen.getByRole('link', {
                name: 'Set up two-factor authentication',
            }),
        ).toHaveAttribute('href', '/settings/security');
    });
});

describe('Rozine logo', () => {
    it('names itself once when titled and hides itself when decorative', () => {
        render(
            <>
                <LogoLockup title="Rozine" data-testid="lockup" />
                <LogoMark data-testid="mark" />
            </>,
        );

        expect(screen.getByRole('img', { name: 'Rozine' })).toBe(
            screen.getByTestId('lockup'),
        );
        expect(screen.getByTestId('mark')).toHaveAttribute(
            'aria-hidden',
            'true',
        );
        expect(screen.getByTestId('mark')).not.toHaveAttribute('role');
    });
});

describe('Adding Investor access to a verified Business member', () => {
    const businessMember: IdentityContext = {
        ...ready,
        available_roles: ['business'],
        allowed_actions: ['identity.select_role', 'identity.add_investor'],
        context_revision: 4,
    };
    const offer = {
        terms: {
            version: 'investor-access-2026-10-26',
            text: 'I accept the Rozine Investor Terms.',
            sha256: 'a'.repeat(64),
        },
        link: { url: '/identity/investor-access', method: 'post' as const },
    };

    it('shows the Investor terms, agrees by continuing, then adds the role and opens the Investor app', async () => {
        mocks.command.submit
            .mockResolvedValueOnce({
                data: {
                    ...businessMember,
                    available_roles: ['investor', 'business'],
                    allowed_actions: ['identity.select_role'],
                },
            })
            .mockResolvedValueOnce({ data: selected('investor') });
        render(<Launcher identity={businessMember} investor_access={offer} />);

        const investor = screen.getAllByRole('listitem')[0];

        expect(within(investor).queryByRole('link')).not.toBeInTheDocument();
        await userEvent.click(
            within(investor).getByRole('button', {
                name: /Start investing →/u,
            }),
        );

        const panel = screen.getByRole('region', {
            name: 'Add Investor access',
        });
        const confirm = within(panel).getByRole('button', {
            name: 'Add Investor access',
        });

        expect(panel).toHaveTextContent('I accept the Rozine Investor Terms.');
        expect(panel).toHaveTextContent(
            'Continuing means you agree to these Investor terms.',
        );
        expect(within(panel).queryByRole('checkbox')).not.toBeInTheDocument();
        expect(confirm).toBeEnabled();
        await userEvent.click(confirm);

        expect(mocks.command.submit.mock.calls[0][0]).toEqual(offer.link);
        expect(mocks.command.transform.mock.calls[0][0]()).toEqual({
            expected_revision: 4,
            terms_version: 'investor-access-2026-10-26',
            terms_sha256: 'a'.repeat(64),
            accepted: true,
            request_id: expect.any(String),
        });
        expect(mocks.command.transform.mock.calls[1][0]()).toEqual({
            role: 'investor',
            expected_revision: 4,
            request_id: expect.any(String),
        });
        expect(mocks.visit).toHaveBeenCalledWith(
            expect.objectContaining({ url: '/identity/roles/investor/resume' }),
        );
    });

    it('agrees to the terms on screen when they change while the panel is open', async () => {
        const { rerender } = render(
            <Launcher identity={businessMember} investor_access={offer} />,
        );
        await userEvent.click(
            screen.getByRole('button', { name: /Start investing →/u }),
        );

        rerender(
            <Launcher
                identity={businessMember}
                investor_access={{
                    ...offer,
                    terms: {
                        version: 'investor-access-2026-11-01',
                        text: 'I accept the revised Rozine Investor Terms.',
                        sha256: 'b'.repeat(64),
                    },
                }}
            />,
        );

        const panel = screen.getByRole('region', {
            name: 'Add Investor access',
        });

        expect(panel).toHaveTextContent(
            'I accept the revised Rozine Investor Terms.',
        );
        await userEvent.click(
            within(panel).getByRole('button', { name: 'Add Investor access' }),
        );
        expect(mocks.command.transform.mock.calls[0][0]()).toMatchObject({
            terms_version: 'investor-access-2026-11-01',
            terms_sha256: 'b'.repeat(64),
            accepted: true,
        });
    });

    it.each([
        ['INVESTOR_TERMS_CHANGED', 'The Investor terms have changed.'],
        ['INVESTOR_ACCESS_UNAVAILABLE', "Investor access can't be added"],
        ['NETWORK_ERROR', 'We could not add Investor access.'],
    ])(
        'explains a refused grant (%s) and keeps the panel open',
        async (code, message) => {
            mocks.command.submit.mockImplementation(async (_route, options) => {
                if (code !== 'NETWORK_ERROR') {
                    options.onHttpException({
                        status: 409,
                        data: JSON.stringify({ code }),
                    });
                }

                throw new Error(code);
            });
            render(
                <Launcher identity={businessMember} investor_access={offer} />,
            );
            await userEvent.click(
                screen.getByRole('button', { name: /Start investing →/u }),
            );
            await userEvent.click(
                screen.getByRole('button', { name: 'Add Investor access' }),
            );

            expect(await screen.findByRole('alert')).toHaveTextContent(message);
            expect(screen.getAllByRole('listitem')).toHaveLength(3);
            expect(mocks.visit).not.toHaveBeenCalled();
        },
    );

    it.each([
        ['an unreadable body', 'not-json'],
        ['no code', '{}'],
    ])('treats a refusal with %s as unavailable', async (_label, data) => {
        mocks.command.submit.mockImplementation(async (_route, options) => {
            options.onHttpException({ status: 500, data });

            throw new Error('failed');
        });
        render(<Launcher identity={businessMember} investor_access={offer} />);
        await userEvent.click(
            screen.getByRole('button', { name: /Start investing →/u }),
        );
        await userEvent.click(
            screen.getByRole('button', { name: 'Add Investor access' }),
        );

        expect(await screen.findByRole('alert')).toHaveTextContent(
            "Investor access can't be added",
        );
    });

    it('says the grant is unavailable when the answer still lacks the Investor role, or a field was refused', async () => {
        mocks.command.submit
            .mockResolvedValueOnce({ data: businessMember })
            .mockImplementationOnce(async (_route, options) => {
                options.onError({ accepted: 'required' });

                throw new Error('invalid');
            });
        render(<Launcher identity={businessMember} investor_access={offer} />);
        await userEvent.click(
            screen.getByRole('button', { name: /Start investing →/u }),
        );

        const confirm = screen.getByRole('button', {
            name: 'Add Investor access',
        });

        await userEvent.click(confirm);
        expect(await screen.findByRole('alert')).toHaveTextContent(
            "Investor access can't be added",
        );
        await userEvent.click(confirm);
        expect(await screen.findByRole('alert')).toHaveTextContent(
            "Investor access can't be added",
        );
        expect(mocks.visit).not.toHaveBeenCalled();
    });

    it('closes the panel on cancel, and offers nothing to open when the server sends no offer', async () => {
        const { unmount } = render(
            <Launcher identity={businessMember} investor_access={offer} />,
        );

        await userEvent.click(
            screen.getByRole('button', { name: /Start investing →/u }),
        );
        await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
        expect(
            screen.queryByRole('region', { name: 'Add Investor access' }),
        ).not.toBeInTheDocument();
        unmount();

        render(<Launcher identity={businessMember} />);
        expect(screen.getAllByRole('listitem')[0]).toHaveTextContent(
            /Not available with your current access$/u,
        );
    });
});

describe('Asking for Business or Auditor access', () => {
    const offer = (
        requestable: ('business' | 'auditor')[],
        sent: Partial<Record<'business' | 'auditor', string>> = {},
        unavailable: RoleAccessOffer['unavailable'] = {},
    ) => ({
        requestable,
        sent,
        unavailable,
        link: { url: '/identity/access-requests', method: 'post' as const },
    });
    const investor: IdentityContext = {
        ...ready,
        available_roles: ['investor'],
    };

    it('offers to switch to Business or Auditor once the person has sent their own KYC', () => {
        render(
            <Launcher
                identity={investor}
                role_application={{
                    kyc: 'submitted',
                    status: 'none',
                    role: null,
                }}
            />,
        );
        const [, business, auditor] = screen.getAllByRole('listitem');

        expect(within(business).getByRole('link')).toHaveAttribute(
            'href',
            '/role?for=business',
        );
        expect(business).toHaveTextContent(/Switch to this role →$/u);
        expect(within(auditor).getByRole('link')).toHaveAttribute(
            'href',
            '/role?for=auditor',
        );
    });

    it('offers no switch to a person who already holds Business, however it was granted (QA #956)', () => {
        render(
            <Launcher
                identity={{
                    ...ready,
                    available_roles: ['investor', 'business'],
                }}
                role_application={{
                    kyc: 'approved',
                    status: 'none',
                    role: null,
                    held: 'business',
                }}
            />,
        );

        expect(
            screen.queryByText(/Switch to this role/u),
        ).not.toBeInTheDocument();
        expect(
            screen.getByText(
                'An account holds one role at a time, and yours is Business.',
            ),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('link', {
                name: 'Apply as an institutional investor →',
            }),
        ).not.toBeInTheDocument();
    });

    it('offers the institutional investor application under the apps, and follows it through review (QA #800)', () => {
        const { rerender } = render(
            <Launcher
                identity={investor}
                role_application={{
                    kyc: 'submitted',
                    status: 'none',
                    role: null,
                }}
            />,
        );

        expect(
            screen.getByRole('link', {
                name: 'Apply as an institutional investor →',
            }),
        ).toHaveAttribute('href', '/role?for=institution');

        rerender(
            <Launcher
                identity={investor}
                role_application={{
                    kyc: 'submitted',
                    status: 'changes_requested',
                    role: 'institution',
                }}
            />,
        );
        expect(
            screen.getByRole('link', { name: 'Fix and send again →' }),
        ).toHaveAttribute('href', '/role?for=institution');

        rerender(
            <Launcher
                identity={investor}
                role_application={{
                    kyc: 'approved',
                    status: 'draft',
                    role: 'institution',
                }}
            />,
        );
        expect(
            screen.getByRole('link', { name: 'Continue your application →' }),
        ).toHaveAttribute('href', '/role?for=institution');

        rerender(
            <Launcher
                identity={investor}
                role_application={{
                    kyc: 'submitted',
                    status: 'submitted',
                    role: 'institution',
                }}
            />,
        );
        expect(
            screen.getByText(
                'Your institutional investor application is with Compliance for review.',
            ),
        ).toBeInTheDocument();

        // Hidden before the person's own KYC is sent, and while another role is pending.
        rerender(
            <Launcher
                identity={investor}
                role_application={{
                    kyc: 'submitted',
                    status: 'submitted',
                    role: 'business',
                }}
            />,
        );
        expect(
            screen.queryByText(/institutional investor/u),
        ).not.toBeInTheDocument();
        rerender(
            <Launcher
                identity={investor}
                role_application={{ kyc: 'none', status: 'none', role: null }}
            />,
        );
        expect(
            screen.queryByText(/institutional investor/u),
        ).not.toBeInTheDocument();
    });

    it('shows a sent application on its card and keeps the other role closed, since an account holds one role', () => {
        render(
            <Launcher
                identity={investor}
                role_application={{
                    kyc: 'submitted',
                    status: 'submitted',
                    role: 'business',
                }}
            />,
        );
        const [, business, auditor] = screen.getAllByRole('listitem');

        expect(within(business).getByRole('status')).toHaveTextContent(
            /Under review$/u,
        );
        expect(within(business).queryByRole('link')).not.toBeInTheDocument();
        expect(auditor).toHaveTextContent(
            'An account holds one role at a time.',
        );
        expect(within(auditor).queryByRole('link')).not.toBeInTheDocument();
    });

    it('says which role the account already holds once an application is approved', () => {
        render(
            <Launcher
                identity={investor}
                role_application={{
                    kyc: 'approved',
                    status: 'approved',
                    role: 'business',
                }}
            />,
        );
        const auditor = screen.getAllByRole('listitem')[2];

        expect(auditor).toHaveTextContent(
            'An account holds one role at a time, and yours is Business.',
        );
        expect(auditor).not.toHaveTextContent(/with Compliance/u);
        expect(within(auditor).queryByRole('link')).not.toBeInTheDocument();
    });

    it('sends the person back to fix an application Compliance returned, or to continue a draft', () => {
        const { rerender } = render(
            <Launcher
                identity={investor}
                role_application={{
                    kyc: 'approved',
                    status: 'changes_requested',
                    role: 'auditor',
                }}
            />,
        );

        expect(screen.getAllByRole('listitem')[2]).toHaveTextContent(
            /Compliance asked for a few changes\..*Fix and send again →$/u,
        );

        rerender(
            <Launcher
                identity={investor}
                role_application={{
                    kyc: 'approved',
                    status: 'draft',
                    role: 'business',
                }}
            />,
        );
        expect(screen.getAllByRole('listitem')[1]).toHaveTextContent(
            /Continue your application →$/u,
        );
        expect(screen.getAllByRole('listitem')[2]).toHaveTextContent(
            /Switch to this role →$/u,
        );
    });

    it('says why a card cannot be asked for (#622)', () => {
        const { rerender } = render(
            <Launcher
                identity={investor}
                access_requests={offer(
                    [],
                    {},
                    {
                        business: 'ROLE_ON_RECORD',
                        auditor: 'AUDITOR_ONLY_ROLE',
                    },
                )}
            />,
        );
        const [, business, auditor] = screen.getAllByRole('listitem');

        expect(business).toHaveTextContent(
            'Your Business access is already on record with Rozine. Contact Rozine support to change it.',
        );
        expect(auditor).toHaveTextContent(
            'Audit Partners can’t hold another Rozine role, so this account can’t ask for Auditor access.',
        );
        expect(auditor).toHaveTextContent(
            /Not available with your current access$/u,
        );

        rerender(
            <Launcher
                identity={investor}
                access_requests={offer(
                    [],
                    {},
                    {
                        business: 'AUDITOR_ACCOUNT',
                        auditor: 'ROLE_ON_RECORD',
                    },
                )}
            />,
        );
        expect(screen.getAllByRole('listitem')[1]).toHaveTextContent(
            'Audit Partners can’t hold another Rozine role, so this Auditor account can’t ask for Business access.',
        );
        expect(screen.getAllByRole('listitem')[2]).toHaveTextContent(
            'Your Auditor access is already on record with Rozine. Contact Rozine support to change it.',
        );

        // A reason the card has no wording for keeps the card's own description.
        rerender(
            <Launcher
                identity={investor}
                access_requests={offer(
                    [],
                    {},
                    {
                        business: 'AUDITOR_ONLY_ROLE',
                    },
                )}
            />,
        );
        expect(screen.getAllByRole('listitem')[1]).not.toHaveTextContent(
            'Audit Partners',
        );
    });
});
