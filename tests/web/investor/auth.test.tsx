import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import InvestorAccess from '@/pages/investor/auth/access';
import InvestorIntro from '@/pages/investor/auth/intro';
import InvestorSignUp from '@/pages/investor/auth/sign-up';
import InvestorVerification from '@/pages/investor/verification';
import InvestorVerified from '@/pages/investor/verified';
import type {
    InvestorAuthProps,
    InvestorIntroProps,
    InvestorSignUpProps,
    InvestorVerificationProps,
    InvestorVerifiedProps,
    KycSubmission,
} from '@/types/investor';
import introFixture from '../../../resources/fixtures/ui/investor-intro.json';
import loginFixture from '../../../resources/fixtures/ui/investor-login.json';
import registerInstitutionFixture from '../../../resources/fixtures/ui/investor-register-institution.json';
import registerFixture from '../../../resources/fixtures/ui/investor-register.json';
import signUpAddress from '../../../resources/fixtures/ui/investor-sign-up-address.json';
import signUpAgree from '../../../resources/fixtures/ui/investor-sign-up-agree.json';
import signUpContact from '../../../resources/fixtures/ui/investor-sign-up-contact.json';
import signUpInstitution from '../../../resources/fixtures/ui/investor-sign-up-institution.json';
import signUpPaymentSent from '../../../resources/fixtures/ui/investor-sign-up-payment-sent.json';
import signUpPayment from '../../../resources/fixtures/ui/investor-sign-up-payment.json';
import signUpSecurity from '../../../resources/fixtures/ui/investor-sign-up-security.json';
import signUpIdentity from '../../../resources/fixtures/ui/investor-sign-up.json';
import declarationsFixture from '../../../resources/fixtures/ui/investor-verification-declarations.json';
import documentFixture from '../../../resources/fixtures/ui/investor-verification-document.json';
import entityFixture from '../../../resources/fixtures/ui/investor-verification-entity.json';
import livenessFixture from '../../../resources/fixtures/ui/investor-verification-liveness.json';
import representativeFixture from '../../../resources/fixtures/ui/investor-verification-representative.json';
import personalFixture from '../../../resources/fixtures/ui/investor-verification.json';
import verifiedFixture from '../../../resources/fixtures/ui/investor-verified.json';
import { inertia, resetInertia, setWide } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

vi.setConfig({ testTimeout: 30_000 });

const clone = <T,>(fixture: { props: unknown }) =>
    structuredClone(fixture.props) as T;

beforeEach(() => {
    resetInertia();
    setWide(false);
    window.localStorage.clear();
});

describe('Intro', () => {
    it('walks the three slides with policy figures, then starts', async () => {
        const user = userEvent.setup();

        render(<InvestorIntro {...clone<InvestorIntroProps>(introFixture)} />);

        expect(
            screen.getByRole('heading', {
                name: 'Every business is audited before you see it.',
            }),
        ).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Back' })).toBeDisabled();
        expect(screen.getByRole('link', { name: 'Skip' })).toHaveAttribute(
            'href',
            '/preview/investor-register',
        );

        await user.click(screen.getByRole('button', { name: 'Next' }));
        expect(
            screen.getByRole('heading', {
                name: 'A flat 10–15%, paid back monthly.',
            }),
        ).toBeInTheDocument();
        expect(
            screen.getByText('Terms run 3 to 6 months, repaid every month.'),
        ).toBeInTheDocument();
        expect(
            screen.getByText(
                'From a minimum investment amount of RWF 5,000, across as many businesses as you like.',
            ),
        ).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Back' }));
        await user.click(screen.getByRole('button', { name: 'Next' }));
        await user.click(screen.getByRole('button', { name: 'Next' }));
        expect(
            screen.getByRole('heading', {
                name: 'Need your money early? Sell it back.',
            }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'Get started' }),
        ).toHaveAttribute('href', '/preview/investor-register');
        expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute(
            'href',
            '/preview/investor-login',
        );
    });
});

describe('Log in and role choice', () => {
    it('logs in on a phone with a password or a PIN', async () => {
        const user = userEvent.setup();

        render(<InvestorAccess {...clone<InvestorAuthProps>(loginFixture)} />);

        expect(
            screen.getByRole('heading', { name: 'Welcome back' }),
        ).toBeInTheDocument();
        expect(screen.getByRole('tab', { name: 'Password' })).toHaveAttribute(
            'aria-selected',
            'true',
        );
        await user.type(
            screen.getByLabelText('EMAIL OR PHONE'),
            'robert.m@example.rw',
        );
        await user.type(screen.getByLabelText('PASSWORD'), 'secret123');
        await user.click(screen.getByRole('button', { name: 'Log in' }));
        expect(inertia.posts[0]).toEqual({
            url: '/preview/investor-deals',
            data: { login: 'robert.m@example.rw', password: 'secret123' },
        });

        await user.click(screen.getByRole('tab', { name: 'PIN' }));
        expect(screen.getByLabelText('4-DIGIT PIN')).toHaveAttribute(
            'maxlength',
            '4',
        );
        expect(
            screen.getByText('No OTP required with PIN login.'),
        ).toBeInTheDocument();
        await user.click(
            screen.getByRole('button', { name: 'Use password instead' }),
        );
        await user.click(
            screen.getByRole('button', { name: 'Use PIN instead' }),
        );
        expect(screen.getByLabelText('4-DIGIT PIN')).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'Create account' }),
        ).toHaveAttribute('href', '/preview/investor-register');
    });

    it('shows a refusal, a status and progress', () => {
        inertia.errors = { login: 'Those details do not match.' };
        inertia.processing = true;
        render(
            <InvestorAccess
                {...clone<InvestorAuthProps>(loginFixture)}
                status="Password reset."
            />,
        );

        expect(screen.getByRole('alert')).toHaveTextContent(
            'Those details do not match.',
        );
        expect(screen.getByRole('status')).toHaveTextContent('Password reset.');
        expect(
            screen.getByRole('button', { name: 'Please wait…' }),
        ).toBeDisabled();
        expect(screen.getByLabelText('EMAIL OR PHONE')).toHaveAttribute(
            'aria-invalid',
            'true',
        );
    });

    it('offers the two investor types on a phone', () => {
        render(
            <InvestorAccess {...clone<InvestorAuthProps>(registerFixture)} />,
        );

        expect(screen.getByTestId('head')).toHaveTextContent('Get started');
        expect(screen.getByRole('img', { name: 'Rozine' })).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: /I am an individual/u }),
        ).toHaveAttribute('href', '/preview/investor-sign-up');
        expect(
            screen.getByRole('link', { name: /I am an individual/u }),
        ).toHaveTextContent('from a minimum investment amount of RWF 5,000');
        expect(
            screen.getByRole('link', { name: /I am an institution/u }),
        ).toHaveAttribute('href', '/preview/investor-sign-up-institution');
    });

    it('draws the desktop auth panel for log in and for sign-up', async () => {
        setWide(true);
        const user = userEvent.setup();
        const { unmount } = render(
            <InvestorAccess {...clone<InvestorAuthProps>(loginFixture)} />,
        );

        expect(
            screen.getByRole('heading', {
                name: 'Earn up to 15% backing profitable Rwandan businesses.',
            }),
        ).toBeInTheDocument();
        expect(
            screen.getByText('A flat 10–15% per term, repaid monthly'),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: /Individual/u }),
        ).toHaveAttribute('aria-current', 'true');
        expect(screen.queryByRole('tab')).not.toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Use a PIN' }));
        await user.click(
            screen.getByRole('button', { name: 'Use a password' }),
        );
        expect(
            screen.getByRole('link', { name: 'Create an account' }),
        ).toBeInTheDocument();
        unmount();

        render(
            <InvestorAccess {...clone<InvestorAuthProps>(registerFixture)} />,
        );
        expect(
            screen.getByRole('heading', { name: 'Create your account' }),
        ).toBeInTheDocument();
        await user.type(screen.getByLabelText('FIRST NAME'), 'Robert');
        await user.type(screen.getByLabelText('LAST NAME'), 'Mugisha');
        await user.type(screen.getByLabelText('EMAIL'), 'robert@example.rw');
        await user.type(screen.getByLabelText('PASSWORD'), 'secret123');
        await user.click(screen.getByRole('button', { name: 'Continue' }));
        expect(inertia.posts.at(-1)).toEqual({
            url: '/preview/investor-sign-up-address',
            data: {
                investor_type: 'individual',
                first_name: 'Robert',
                last_name: 'Mugisha',
                email: 'robert@example.rw',
                password: 'secret123',
            },
        });
    });

    it('asks an institution for its entity and representative on the desktop panel', () => {
        setWide(true);
        inertia.errors = { email: 'That email is taken.' };
        inertia.processing = true;
        render(
            <InvestorAccess
                {...clone<InvestorAuthProps>(registerInstitutionFixture)}
            />,
        );

        expect(
            screen.getByRole('link', { name: /Institution/u }),
        ).toHaveAttribute('aria-current', 'true');
        expect(screen.getByLabelText('ENTITY NAME')).toHaveAttribute(
            'placeholder',
            'Horizon Capital Partners',
        );
        expect(screen.getByLabelText('REPRESENTATIVE')).toBeInTheDocument();
        expect(screen.getByRole('alert')).toHaveTextContent(
            'That email is taken.',
        );
        expect(
            screen.getByRole('button', { name: 'Please wait…' }),
        ).toBeDisabled();
    });
});

describe('Sign-up', () => {
    it('collects identity and saves the step', async () => {
        const user = userEvent.setup();

        render(
            <InvestorSignUp {...clone<InvestorSignUpProps>(signUpIdentity)} />,
        );

        expect(
            screen.getByText('Step 1 of 6 · Individual'),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('progressbar', { name: 'Sign-up progress' }),
        ).toHaveValue(0);
        await user.type(screen.getByLabelText('FIRST NAME'), 'Robert');
        await user.type(screen.getByLabelText('LAST NAME'), 'Mugisha');
        await user.click(screen.getByRole('radio', { name: 'Passport' }));
        expect(
            screen.getByLabelText('ID / PASSPORT / LICENSE NUMBER'),
        ).toHaveAttribute('placeholder', 'PC1234567');
        await user.type(
            screen.getByLabelText('ID / PASSPORT / LICENSE NUMBER'),
            'PC1234567',
        );
        await user.click(screen.getByRole('button', { name: 'Continue' }));

        expect(inertia.posts[0].url).toBe('/preview/investor-sign-up-address');
        expect(inertia.posts[0].data).toMatchObject({
            step: 'identity',
            first_name: 'Robert',
            last_name: 'Mugisha',
            id_type: 'passport',
            id_number: 'PC1234567',
        });

        await user.click(
            screen.getByRole('radio', { name: 'Institution · Plus' }),
        );
        expect(screen.getByLabelText('INSTITUTION NAME')).toBeInTheDocument();
        expect(screen.getByLabelText('CONTACT PERSON')).toBeInTheDocument();
        expect(screen.queryByText(/\bTIN\b/u)).not.toBeInTheDocument();
    });

    it('asks an institution for its RDB company code rather than a tax identifier', async () => {
        const user = userEvent.setup();

        render(
            <InvestorSignUp
                {...clone<InvestorSignUpProps>(signUpInstitution)}
            />,
        );

        expect(
            screen.getByRole('heading', { name: 'Institution details' }),
        ).toBeInTheDocument();
        await user.type(
            screen.getByLabelText('ADDRESS / LOCATION'),
            'KN 4 Ave',
        );
        await user.type(
            screen.getByLabelText('RDB COMPANY CODE'),
            '10a3847291',
        );
        expect(screen.getByLabelText('RDB COMPANY CODE')).toHaveValue(
            '103847291',
        );
        expect(
            screen.getByText('The 9-digit code on your RDB certificate'),
        ).toBeInTheDocument();
    });

    it('collects address, contact and security', async () => {
        const user = userEvent.setup();
        const { unmount: unmountFirst } = render(
            <InvestorSignUp {...clone<InvestorSignUpProps>(signUpAddress)} />,
        );

        await user.click(screen.getByRole('radio', { name: 'Kenya' }));
        await user.type(screen.getByLabelText('PROVINCE'), 'Kigali City');
        await user.type(screen.getByLabelText('CELL'), 'Bibare');
        await user.click(screen.getByRole('button', { name: 'Continue' }));
        expect(inertia.posts[0].data).toMatchObject({
            step: 'address',
            country: 'Kenya',
            province: 'Kigali City',
            cell: 'Bibare',
        });
        unmountFirst();

        const { unmount: unmountSecond } = render(
            <InvestorSignUp {...clone<InvestorSignUpProps>(signUpContact)} />,
        );

        await user.type(screen.getByLabelText('EMAIL ADDRESS'), 'r@example.rw');
        await user.clear(screen.getByLabelText('Country code'));
        await user.type(screen.getByLabelText('Country code'), '+254');
        await user.type(screen.getByLabelText('PHONE NUMBER'), '788-123-456');
        await user.click(screen.getByRole('button', { name: 'Continue' }));
        expect(inertia.posts[1].data).toMatchObject({
            email: 'r@example.rw',
            phone_country: '+254',
            phone: '788123456',
        });
        unmountSecond();

        render(
            <InvestorSignUp {...clone<InvestorSignUpProps>(signUpSecurity)} />,
        );
        await user.type(screen.getByLabelText('4-DIGIT PIN'), '12a34');
        expect(screen.getByLabelText('4-DIGIT PIN')).toHaveValue('1234');
        await user.click(screen.getByRole('radio', { name: 'Password' }));
        await user.type(screen.getByLabelText('PASSWORD'), 'secret123');
        await user.click(screen.getByRole('button', { name: 'Continue' }));
        expect(inertia.posts[2].data).toMatchObject({
            secret: 'password',
            password: 'secret123',
        });
    });

    it('links a payment method with a one-time code', async () => {
        const user = userEvent.setup();
        const { unmount: unmountFirst } = render(
            <InvestorSignUp {...clone<InvestorSignUpProps>(signUpPayment)} />,
        );

        expect(screen.getByRole('button', { name: 'Send OTP' })).toBeDisabled();
        await user.click(screen.getByRole('radio', { name: /Airtel Money/u }));
        await user.click(screen.getByRole('button', { name: 'Send OTP' }));
        expect(inertia.routerPost).toHaveBeenCalledWith(
            '/preview/investor-sign-up-payment-sent',
            { method: 'airtel' },
            { preserveScroll: true, only: ['draft'] },
        );
        unmountFirst();

        render(
            <InvestorSignUp
                {...clone<InvestorSignUpProps>(signUpPaymentSent)}
            />,
        );
        expect(screen.getByRole('status')).toHaveTextContent('OTP sent');
        await user.type(screen.getByLabelText('One-time code'), '12x3456');
        expect(screen.getByLabelText('One-time code')).toHaveValue('123456');
    });

    it('agrees to the terms by continuing, with no tick box, and creates the account', async () => {
        const user = userEvent.setup();

        inertia.errors = {
            terms: 'Accept the Terms and Privacy Note to continue',
        };
        render(<InvestorSignUp {...clone<InvestorSignUpProps>(signUpAgree)} />);

        expect(screen.getByRole('alert')).toHaveTextContent(
            'Accept the Terms and Privacy Note to continue',
        );
        expect(
            screen.getByRole('link', { name: 'Terms & Conditions' }),
        ).toHaveAttribute('href', '/preview/investor-profile');
        expect(
            screen.getByRole('link', { name: 'Privacy Note' }),
        ).toBeInTheDocument();
        expect(
            screen.getByText(/Continuing means you agree to the/u),
        ).toBeInTheDocument();
        expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
        await user.click(
            screen.getByRole('button', { name: 'Create account' }),
        );
        expect(inertia.posts[0]).toMatchObject({
            url: '/preview/investor-verification',
            data: { step: 'agree', terms: true, privacy: true },
        });
    });

    it('shows progress while a step saves', () => {
        inertia.processing = true;
        render(<InvestorSignUp {...clone<InvestorSignUpProps>(signUpAgree)} />);

        expect(
            screen.getByRole('button', { name: 'Please wait…' }),
        ).toBeDisabled();
    });
});

describe('Verification', () => {
    it('names an Auditor check and sends its purpose with the first step', async () => {
        const user = userEvent.setup();
        render(
            <InvestorVerification
                {...({
                    ...clone<InvestorVerificationProps>(personalFixture),
                    purpose: 'auditor',
                } as InvestorVerificationProps)}
            />,
        );

        expect(
            screen.getAllByText('IDENTITY CHECK FOR AUDITOR ACCESS')[0],
        ).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText('DATE OF BIRTH'), {
            target: { value: '1990-02-01' },
        });
        await user.click(screen.getByRole('button', { name: 'Continue' }));
        expect(inertia.posts.at(-1)).toMatchObject({
            data: { step: 'personal', purpose: 'auditor' },
        });
    });

    it('lists what Compliance asked to change while the check is reopened, and hides it once sent', () => {
        const requested = {
            reason: 'The selfie is too dark.',
            requested_at: '2026-11-24T08:27:00+02:00',
            items: [
                { key: 'selfie', label: 'Selfie', note: 'Use daylight.' },
                { key: 'date_of_birth', label: 'Date of birth', note: '' },
            ],
        };
        const { unmount } = render(
            <InvestorVerification
                {...({
                    ...clone<InvestorVerificationProps>(personalFixture),
                    status: 'draft',
                    requested_changes: requested,
                } as InvestorVerificationProps)}
            />,
        );
        const panel = screen.getByRole('region', {
            name: 'Compliance asked you to change',
        });
        expect(panel).toHaveTextContent('“The selfie is too dark.”');
        expect(panel).toHaveTextContent('Selfie: Use daylight.');
        expect(panel).toHaveTextContent('Date of birth');
        unmount();
        const { unmount: unmountQuiet } = render(
            <InvestorVerification
                {...({
                    ...clone<InvestorVerificationProps>(personalFixture),
                    status: 'draft',
                    requested_changes: { ...requested, reason: '' },
                } as InvestorVerificationProps)}
            />,
        );
        expect(
            screen.getByRole('region', {
                name: 'Compliance asked you to change',
            }),
        ).not.toHaveTextContent('“');
        unmountQuiet();
        render(
            <InvestorVerification
                {...({
                    ...clone<InvestorVerificationProps>(personalFixture),
                    status: 'submitted',
                    requested_changes: requested,
                } as InvestorVerificationProps)}
            />,
        );
        expect(
            screen.queryByRole('region', {
                name: 'Compliance asked you to change',
            }),
        ).not.toBeInTheDocument();
    });

    it('shows the staff note once on a sent-back check, not again above Continue', () => {
        render(
            <InvestorVerification
                {...({
                    ...clone<InvestorVerificationProps>(personalFixture),
                    status: 'rejected',
                    decision_reason: 'The selfie is too dark.',
                    requested_changes: {
                        reason: 'The selfie is too dark.',
                        requested_at: '2026-11-24T08:27:00+02:00',
                        items: [{ key: 'selfie', label: 'Selfie', note: '' }],
                    },
                } as InvestorVerificationProps)}
            />,
        );

        expect(screen.getAllByText(/The selfie is too dark\./)).toHaveLength(1);
    });

    it('opens a sent-back check on the earliest step holding a flagged item (#766)', () => {
        render(
            <InvestorVerification
                {...({
                    ...clone<InvestorVerificationProps>(personalFixture),
                    status: 'draft',
                    step: 'liveness',
                    requested_changes: {
                        reason: '',
                        requested_at: '2026-11-24T08:27:00+02:00',
                        items: [
                            {
                                key: 'id_number',
                                label: 'National ID number',
                                note: '',
                            },
                        ],
                    },
                } as InvestorVerificationProps)}
            />,
        );

        expect(
            screen.getByRole('heading', { level: 1, name: 'Verify your ID' }),
        ).toBeInTheDocument();
    });

    it('verifies an individual: date of birth, document photos, then a selfie', async () => {
        const user = userEvent.setup();
        const { unmount: unmountFirst } = render(
            <InvestorVerification
                {...clone<InvestorVerificationProps>(personalFixture)}
            />,
        );

        expect(
            screen.getAllByText('IDENTITY VERIFICATION')[0],
        ).toBeInTheDocument();
        expect(screen.getByText('Rwanda')).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText('DATE OF BIRTH'), {
            target: { value: '1990-02-01' },
        });
        await user.click(screen.getByRole('button', { name: 'Continue' }));
        expect(inertia.posts[0]).toMatchObject({
            url: '/preview/investor-verification-document',
            data: { step: 'personal', date_of_birth: '01 / 02 / 1990' },
        });
        unmountFirst();

        const { unmount: unmountSecond } = render(
            <InvestorVerification
                {...clone<InvestorVerificationProps>(documentFixture)}
            />,
        );

        expect(
            screen.getByRole('progressbar', { name: 'Verification progress' }),
        ).toHaveValue(33);
        expect(screen.getByText('Front uploaded')).toBeInTheDocument();
        // BRS KYC-R02: an individual verifies with a national ID or passport only.
        expect(
            screen.getAllByRole('radio').map((radio) => radio.textContent),
        ).toEqual(['National ID', 'Passport']);
        const file = new File(['id'], 'back.jpg', { type: 'image/jpeg' });

        await user.upload(screen.getByLabelText('Upload back'), file);
        expect(inertia.routerPost).toHaveBeenCalledWith(
            '/preview/investor-verification-document',
            { slot: 'id_back', file },
            {
                forceFormData: true,
                preserveScroll: true,
                onProgress: expect.any(Function),
                onError: expect.any(Function),
                onSuccess: expect.any(Function),
                onFinish: expect.any(Function),
            },
        );
        // A passport has one photo page: no back, and its own number guidance.
        await user.click(screen.getByRole('radio', { name: 'Passport' }));
        expect(screen.queryByLabelText('Upload back')).not.toBeInTheDocument();
        expect(
            screen.getByText('Passport photo page uploaded'),
        ).toBeInTheDocument();
        expect(screen.getByLabelText('ID NUMBER')).toHaveAttribute(
            'placeholder',
            'PC1234567',
        );
        const page = new File(['id'], 'passport.jpg', { type: 'image/jpeg' });

        await user.upload(
            screen.getByLabelText('Upload passport photo page'),
            page,
        );
        expect(inertia.routerPost).toHaveBeenLastCalledWith(
            '/preview/investor-verification-document',
            { slot: 'id_front', file: page },
            {
                forceFormData: true,
                preserveScroll: true,
                onProgress: expect.any(Function),
                onError: expect.any(Function),
                onSuccess: expect.any(Function),
                onFinish: expect.any(Function),
            },
        );
        unmountSecond();

        inertia.processing = true;
        render(
            <InvestorVerification
                {...clone<InvestorVerificationProps>(livenessFixture)}
            />,
        );
        expect(screen.getByLabelText('Tap to capture selfie')).toHaveAttribute(
            'capture',
            'user',
        );
        expect(screen.getByRole('status')).toHaveTextContent(
            'Verifying your identity…',
        );
        expect(
            screen.getByRole('button', { name: 'Review my details' }),
        ).toBeDisabled();
    });

    it('verifies an institution without a tax identifier', async () => {
        const user = userEvent.setup();
        const { unmount: unmountFirst } = render(
            <InvestorVerification
                {...clone<InvestorVerificationProps>(entityFixture)}
            />,
        );

        expect(
            screen.getAllByText('ENTITY VERIFICATION')[0],
        ).toBeInTheDocument();
        await user.click(screen.getByRole('radio', { name: 'SACCO' }));
        await user.type(screen.getByLabelText('RDB COMPANY CODE'), '103847291');
        await user.type(screen.getByLabelText('INCORPORATED'), '03 / 2019');
        expect(screen.queryByText(/\bTIN\b/u)).not.toBeInTheDocument();
        await user.upload(
            screen.getByLabelText('Upload certificate'),
            new File(['c'], 'c.pdf', { type: 'application/pdf' }),
        );
        // A cancelled picker sends nothing.
        fireEvent.change(screen.getByLabelText('Upload certificate'), {
            target: { files: [] },
        });
        await user.click(screen.getByRole('button', { name: 'Continue' }));
        expect(inertia.posts[0].data).toMatchObject({
            step: 'entity',
            entity_type: 'sacco',
            company_code: '103847291',
            incorporated: '03 / 2019',
        });
        unmountFirst();

        const { unmount: unmountMissing } = render(
            <InvestorVerification
                {...clone<InvestorVerificationProps>(representativeFixture)}
            />,
        );

        expect(screen.getByText('Upload board resolution')).toBeInTheDocument();
        expect(
            screen.getByText('Liveness check on the representative'),
        ).toBeInTheDocument();
        unmountMissing();

        const rep = clone<InvestorVerificationProps>(representativeFixture);

        if (rep.investor_type === 'institution') {
            rep.uploads.resolution = { status: 'uploaded' };
            rep.uploads.selfie = { status: 'verified' };
        }

        const { unmount: unmountSecond } = render(
            <InvestorVerification {...rep} />,
        );

        expect(
            screen.getByText('Board resolution uploaded'),
        ).toBeInTheDocument();
        expect(screen.getByText('Selfie captured')).toBeInTheDocument();
        await user.type(screen.getByLabelText('FULL NAME'), 'Aline Uwase');
        await user.type(screen.getByLabelText('ROLE'), 'Head of Treasury');
        unmountSecond();

        inertia.processing = true;
        render(
            <InvestorVerification
                {...clone<InvestorVerificationProps>(declarationsFixture)}
            />,
        );
        await user.click(
            screen.getByRole('radio', { name: 'Member deposits' }),
        );
        await user.click(
            screen.getByRole('checkbox', { name: /beneficial owners/u }),
        );
        await user.click(
            screen.getByRole('checkbox', { name: /target, not a guarantee/u }),
        );
        expect(screen.getByRole('status')).toHaveTextContent(
            'Verifying the entity…',
        );
    });

    it('shows one full review of every step before submitting, and opens a step to edit', async () => {
        const user = userEvent.setup();

        render(
            <InvestorVerification
                {...clone<InvestorVerificationProps>(livenessFixture)}
            />,
        );
        await user.click(
            screen.getByRole('button', { name: 'Review my details' }),
        );

        /* Nothing is sent yet: the review shows every step's answers, and only them. */
        expect(inertia.posts).toHaveLength(0);
        expect(
            screen.getByRole('heading', { name: 'Check your details' }),
        ).toBeInTheDocument();
        expect(
            screen.queryByLabelText('Tap to capture selfie'),
        ).not.toBeInTheDocument();

        for (const step of [
            'Personal details',
            'Verify your ID',
            'Liveness check',
        ]) {
            expect(
                screen.getByRole('region', { name: step }),
            ).toBeInTheDocument();
        }

        expect(
            within(
                screen.getByRole('region', { name: 'Liveness check' }),
            ).getByText(/^(Uploaded|Not uploaded yet)$/u),
        ).toBeInTheDocument();

        /* Back leaves the review for the last step; Edit opens the step it names. */
        await user.click(screen.getByRole('button', { name: 'Previous step' }));
        expect(
            screen.getByLabelText('Tap to capture selfie'),
        ).toBeInTheDocument();
        await user.click(
            screen.getByRole('button', { name: 'Review my details' }),
        );
        await user.click(
            screen.getByRole('button', { name: 'Edit Verify your ID' }),
        );
        expect(
            screen.getByRole('heading', { name: 'Verify your ID' }),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('heading', { name: 'Check your details' }),
        ).not.toBeInTheDocument();
    });

    it('reviews an institution’s entity, representative and declarations before submitting', async () => {
        const user = userEvent.setup();

        render(
            <InvestorVerification
                {...clone<InvestorVerificationProps>(declarationsFixture)}
            />,
        );
        await user.click(
            screen.getByRole('button', { name: 'Review my details' }),
        );
        const declarations = screen.getByRole('region', {
            name: 'Source of funds & declarations',
        });

        expect(
            within(declarations).getByText('Not yet confirmed'),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('region', { name: 'Entity verification' }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('region', { name: 'Authorised representative' }),
        ).toBeInTheDocument();
        expect(inertia.posts).toHaveLength(0);

        await user.click(
            screen.getByRole('button', {
                name: 'Edit Source of funds & declarations',
            }),
        );
        await user.click(
            screen.getByRole('radio', { name: 'Member deposits' }),
        );
        await user.click(
            screen.getByRole('checkbox', { name: /beneficial owners/u }),
        );
        await user.click(
            screen.getByRole('checkbox', { name: /target, not a guarantee/u }),
        );
        await user.click(
            screen.getByRole('button', { name: 'Review my details' }),
        );
        expect(
            within(
                screen.getByRole('region', {
                    name: 'Source of funds & declarations',
                }),
            ).getByText('Both confirmed'),
        ).toBeInTheDocument();
        expect(screen.getByText('Member deposits')).toBeInTheDocument();
        await user.click(
            screen.getByRole('button', { name: 'Submit for verification' }),
        );
        expect(inertia.posts[0].data).toMatchObject({
            step: 'declarations',
            funds_source: 'member_savings',
            aml: true,
            target: true,
        });
    });

    it('reads an institution’s filled answers back and opens each step to edit', async () => {
        const user = userEvent.setup();
        const props = clone<InvestorVerificationProps>(declarationsFixture);

        if (props.investor_type === 'institution') {
            props.entity_type = 'sacco';
            props.company_code = '103847291';
            props.incorporated = '03 / 2019';
            props.representative = {
                name: 'Aline Uwase',
                role: 'Head of Treasury',
                id_number: '1199080012345678',
            };
            props.annual_commitment = '500,000,000';
            props.uploads.certificate = { status: 'uploaded' };
        }

        render(<InvestorVerification {...props} />);
        const review = () =>
            user.click(
                screen.getByRole('button', { name: 'Review my details' }),
            );

        await review();
        const entity = within(
            screen.getByRole('region', { name: 'Entity verification' }),
        );

        expect(entity.getByText('SACCO')).toBeInTheDocument();
        expect(entity.getByText('103847291')).toBeInTheDocument();
        expect(entity.getByText('03 / 2019')).toBeInTheDocument();
        expect(entity.getByText('Uploaded')).toBeInTheDocument();
        expect(
            within(
                screen.getByRole('region', {
                    name: 'Authorised representative',
                }),
            ).getByText('Aline Uwase'),
        ).toBeInTheDocument();
        expect(screen.getByText('500,000,000')).toBeInTheDocument();

        await user.click(
            screen.getByRole('button', { name: 'Edit Entity verification' }),
        );
        expect(screen.getByLabelText('RDB COMPANY CODE')).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Continue' }));
        expect(inertia.posts[0].data).toMatchObject({ step: 'entity' });
    });

    it('opens the representative and liveness steps from the review', async () => {
        const user = userEvent.setup();
        const { unmount } = render(
            <InvestorVerification
                {...clone<InvestorVerificationProps>(declarationsFixture)}
            />,
        );

        await user.click(
            screen.getByRole('button', { name: 'Review my details' }),
        );
        await user.click(
            screen.getByRole('button', {
                name: 'Edit Authorised representative',
            }),
        );
        expect(screen.getByLabelText('FULL NAME')).toBeInTheDocument();
        unmount();

        render(
            <InvestorVerification
                {...clone<InvestorVerificationProps>(livenessFixture)}
            />,
        );
        await user.click(
            screen.getByRole('button', { name: 'Review my details' }),
        );
        await user.click(
            screen.getByRole('button', { name: 'Edit Liveness check' }),
        );
        expect(
            screen.getByLabelText('Tap to capture selfie'),
        ).toBeInTheDocument();
    });

    it('submits the last step for verification', async () => {
        const user = userEvent.setup();

        render(
            <InvestorVerification
                {...clone<InvestorVerificationProps>(livenessFixture)}
            />,
        );
        await user.click(
            screen.getByRole('button', { name: 'Review my details' }),
        );
        await user.click(
            screen.getByRole('button', { name: 'Submit for verification' }),
        );

        expect(inertia.posts[0]).toMatchObject({
            url: '/preview/investor-verified',
            data: { step: 'liveness' },
        });
    });

    it('shows an individual’s uploaded selfie and a certificate on file', () => {
        const liveness = clone<InvestorVerificationProps>(livenessFixture);

        if (liveness.investor_type === 'individual') {
            liveness.uploads.selfie = { status: 'verified' };
        }

        inertia.errors = { date_of_birth: 'Enter your date of birth' };
        const { unmount } = render(<InvestorVerification {...liveness} />);

        expect(screen.getByText('Selfie captured')).toBeInTheDocument();
        expect(screen.getByRole('alert')).toHaveTextContent(
            'Enter your date of birth',
        );
        unmount();

        const entity = clone<InvestorVerificationProps>(entityFixture);

        if (entity.investor_type === 'institution') {
            entity.uploads.certificate = { status: 'verified' };
        }

        render(<InvestorVerification {...entity} />);
        expect(screen.getByText('Certificate uploaded')).toBeInTheDocument();
    });
});

describe('Verification submission', () => {
    const live = (
        fixture: { props: unknown },
        submission: Partial<KycSubmission> &
            Partial<
                Extract<
                    InvestorVerificationProps,
                    { investor_type: 'individual' }
                >
            >,
    ): InvestorVerificationProps => {
        const props = clone<InvestorVerificationProps>(fixture);

        if (props.investor_type !== 'individual') {
            throw new Error('An individual fixture is required.');
        }

        return {
            ...props,
            identity_context_revision: 3,
            revision: 4,
            status: 'draft',
            decision_reason: null,
            ...submission,
        };
    };

    it('reviews an Audit Partner’s licence with their ID, and edits personal details from the review', async () => {
        const user = userEvent.setup();

        render(
            <InvestorVerification
                {...live(livenessFixture, {
                    purpose: 'auditor',
                    date_of_birth: '02 / 05 / 1990',
                    id_type: 'passport',
                    id_number: 'pc1234567',
                    licence_number: 'ICPAR-2024-0042',
                    licence_expires_on: '2027-06-30',
                    uploads: {
                        front: { status: 'uploaded' },
                        back: { status: 'missing' },
                        selfie: { status: 'verified' },
                        certificate: { status: 'uploaded' },
                    },
                })}
            />,
        );
        await user.click(
            screen.getByRole('button', { name: 'Review my details' }),
        );
        const id = within(
            screen.getByRole('region', { name: 'Verify your ID' }),
        );

        expect(id.getByText('PC1234567')).toBeInTheDocument();
        expect(id.getByText('Passport photo page')).toBeInTheDocument();
        expect(id.queryByText('ID back')).not.toBeInTheDocument();
        expect(id.getByText('ICPAR-2024-0042')).toBeInTheDocument();
        expect(id.getByText('2027-06-30')).toBeInTheDocument();
        expect(id.getByText('ICPAR licence certificate')).toBeInTheDocument();
        expect(
            within(
                screen.getByRole('region', { name: 'Personal details' }),
            ).getByText('02 / 05 / 1990'),
        ).toBeInTheDocument();

        await user.click(
            screen.getByRole('button', { name: 'Edit Personal details' }),
        );
        expect(screen.getByLabelText('DATE OF BIRTH')).toBeInTheDocument();
    });

    it('reviews an Audit Partner with nothing on file yet as dashes', async () => {
        const user = userEvent.setup();

        render(
            <InvestorVerification
                {...live(livenessFixture, { purpose: 'auditor' })}
            />,
        );
        await user.click(
            screen.getByRole('button', { name: 'Review my details' }),
        );

        expect(
            within(
                screen.getByRole('region', { name: 'Verify your ID' }),
            ).getAllByText('—'),
        ).toHaveLength(3);
    });

    it('sends each step and upload with a fresh request and its revision', async () => {
        const user = userEvent.setup();
        const { unmount } = render(
            <InvestorVerification {...live(documentFixture, {})} />,
        );
        const file = new File(['id'], 'back.jpg', { type: 'image/jpeg' });

        await user.upload(screen.getByLabelText('Upload back'), file);
        expect(inertia.routerPost).toHaveBeenCalledWith(
            '/preview/investor-verification-document',
            {
                slot: 'id_back',
                file,
                request_id: expect.stringMatching(/^[0-9a-f-]{36}$/u),
                identity_context_revision: 3,
                expected_revision: 4,
            },
            {
                forceFormData: true,
                preserveScroll: true,
                onProgress: expect.any(Function),
                onError: expect.any(Function),
                onSuccess: expect.any(Function),
                onFinish: expect.any(Function),
            },
        );
        await user.click(screen.getByRole('button', { name: 'Continue' }));
        expect(inertia.posts[0].data).toMatchObject({
            step: 'document',
            identity_context_revision: 3,
            expected_revision: 4,
            request_id: expect.stringMatching(/^[0-9a-f-]{36}$/u),
        });
        unmount();
    });

    it('locks a submitted case and shows why a rejected one reopened', () => {
        const { unmount } = render(
            <InvestorVerification
                {...live(livenessFixture, { status: 'submitted' })}
            />,
        );

        expect(screen.getByRole('note')).toHaveTextContent(
            'Your details are with our Compliance team.',
        );
        expect(
            screen.getByRole('heading', { name: 'Under review' }),
        ).toBeInTheDocument();
        expect(screen.getByRole('progressbar')).toHaveValue(100);
        expect(
            screen.queryByRole('button', { name: 'Submit for verification' }),
        ).not.toBeInTheDocument();
        expect(screen.getByLabelText('Tap to capture selfie')).toBeDisabled();
        unmount();

        render(
            <InvestorVerification
                {...live(livenessFixture, {
                    status: 'rejected',
                    decision_reason: 'The ID photo is blurred',
                })}
            />,
        );
        expect(
            screen.getByText(
                'Compliance could not verify these details: The ID photo is blurred. Correct them and submit again.',
            ),
        ).toBeInTheDocument();
        expect(screen.queryByRole('note')).not.toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: 'Review my details' }),
        ).toBeEnabled();
    });

    it('lets a rejected participant step back to replace an ID image, then returns to the server step', async () => {
        const user = userEvent.setup();

        render(
            <InvestorVerification
                {...live(livenessFixture, {
                    status: 'rejected',
                    decision_reason: 'The ID photo is blurred',
                })}
            />,
        );
        await user.click(screen.getByRole('button', { name: 'Previous step' }));
        expect(
            screen.getByRole('heading', { name: 'Verify your ID' }),
        ).toBeInTheDocument();
        const file = new File(['id'], 'front.jpg', { type: 'image/jpeg' });

        await user.upload(screen.getByLabelText('Upload front'), file);
        expect(inertia.routerPost.mock.calls[0][1]).toMatchObject({
            slot: 'id_front',
            file,
        });
        inertia.succeed = true;
        await user.click(screen.getByRole('button', { name: 'Continue' }));
        expect(inertia.posts[0].data).toMatchObject({ step: 'document' });
        expect(
            screen.getByRole('button', { name: 'Review my details' }),
        ).toBeInTheDocument();
    });

    it('lets a rejected participant go back two steps to correct their date of birth', async () => {
        const user = userEvent.setup();

        render(
            <InvestorVerification
                {...live(livenessFixture, {
                    status: 'rejected',
                    decision_reason: 'The date of birth does not match the ID',
                })}
            />,
        );
        await user.click(screen.getByRole('button', { name: 'Previous step' }));
        await user.click(screen.getByRole('button', { name: 'Previous step' }));
        expect(
            screen.getByRole('heading', { name: 'Personal details' }),
        ).toBeInTheDocument();
        const dob = screen.getByLabelText('DATE OF BIRTH');

        fireEvent.change(dob, { target: { value: '1990-05-02' } });
        await user.click(screen.getByRole('button', { name: 'Continue' }));
        expect(inertia.posts[0].data).toMatchObject({
            step: 'personal',
            date_of_birth: '02 / 05 / 1990',
            expected_revision: 4,
        });
    });

    it('offers no step back from the first step or while a case is with Compliance', () => {
        const { unmount } = render(
            <InvestorVerification {...live(personalFixture, {})} />,
        );

        expect(
            screen.queryByRole('button', { name: 'Previous step' }),
        ).not.toBeInTheDocument();
        unmount();
        render(
            <InvestorVerification
                {...live(livenessFixture, { status: 'submitted' })}
            />,
        );
        expect(
            screen.queryByRole('button', { name: 'Previous step' }),
        ).not.toBeInTheDocument();
    });

    it('shows each document uploading and holds the step until it arrives', async () => {
        const user = userEvent.setup();
        let visit: {
            onProgress: (progress: { percentage: number } | undefined) => void;
            onSuccess: () => void;
            onFinish: () => void;
        } | null = null;

        inertia.holdPosts = true;
        inertia.routerPost.mockImplementation(
            (
                _url: string,
                _data: unknown,
                options: NonNullable<typeof visit>,
            ) => {
                visit = options;
            },
        );
        render(<InvestorVerification {...live(documentFixture, {})} />);

        await user.upload(
            screen.getByLabelText('Upload back'),
            new File(['id'], 'back.jpg', { type: 'image/jpeg' }),
        );
        expect(screen.getByRole('status')).toHaveTextContent('Uploading…');
        // A progress event without a measurable size keeps the bare label.
        act(() => visit?.onProgress(undefined));
        expect(screen.getByRole('status')).toHaveTextContent(/^Uploading…$/);
        act(() => visit?.onProgress({ percentage: 42 }));
        expect(screen.getByRole('status')).toHaveTextContent('Uploading… 42%');
        act(() => visit?.onProgress({ percentage: 100 }));
        expect(screen.getByRole('status')).toHaveTextContent(
            'Checking the file…',
        );
        // Another upload or the step's own visit would cancel this one, so both wait.
        expect(screen.getByLabelText('Upload front')).toBeDisabled();
        expect(screen.getByLabelText('Upload back')).toBeDisabled();
        expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();
        expect(
            screen.getByRole('button', { name: 'Previous step' }),
        ).toBeDisabled();

        act(() => {
            visit?.onSuccess();
            visit?.onFinish();
        });
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
        expect(screen.getByLabelText('Upload back')).toBeEnabled();
        expect(screen.getByRole('button', { name: 'Continue' })).toBeEnabled();
        expect(inertia.routerPost).toHaveBeenCalledTimes(1);
    });

    it('shows why an upload was refused, and clears it once an upload succeeds', async () => {
        const user = userEvent.setup();
        const reply = { refuse: true };

        inertia.routerPost.mockImplementation(
            (
                _url: string,
                _data: unknown,
                options: {
                    onError: (errors: Record<string, string>) => void;
                    onSuccess: () => void;
                },
            ) =>
                reply.refuse
                    ? options.onError({
                          file: 'Choose a PDF, PNG or JPEG of at most 10 MB.',
                      })
                    : options.onSuccess(),
        );
        render(<InvestorVerification {...live(documentFixture, {})} />);
        const file = new File(['id'], 'back.gif', { type: 'image/gif' });

        await user.upload(screen.getByLabelText('Upload back'), file);
        expect(
            screen.getByText('Choose a PDF, PNG or JPEG of at most 10 MB.'),
        ).toBeInTheDocument();
        reply.refuse = false;
        await user.upload(
            screen.getByLabelText('Upload back'),
            new File(['id'], 'back.jpg', { type: 'image/jpeg' }),
        );
        expect(
            screen.queryByText('Choose a PDF, PNG or JPEG of at most 10 MB.'),
        ).not.toBeInTheDocument();
    });

    it('picks a date of birth from a date control and refuses an impossible or under-18 one inline', async () => {
        const user = userEvent.setup();

        render(<InvestorVerification {...live(personalFixture, {})} />);
        const dob = screen.getByLabelText('DATE OF BIRTH');
        const now = new Date();

        expect(dob).toHaveAttribute('type', 'date');
        expect(dob).toHaveAttribute('min', '1900-01-01');
        expect(dob).toHaveAttribute(
            'max',
            `${now.getFullYear() - 18}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`,
        );
        expect(
            screen.getByText(
                'Pick the day you were born. You must be at least 18.',
            ),
        ).toBeInTheDocument();

        fireEvent.change(dob, {
            target: { value: `${now.getFullYear() - 10}-01-01` },
        });
        expect(screen.getByRole('alert')).toHaveTextContent(
            'You must be at least 18 to invest.',
        );
        await user.click(screen.getByRole('button', { name: 'Continue' }));
        expect(inertia.posts).toHaveLength(0);
        // A browser that skips constraint validation still reaches the form's own refusal.
        fireEvent.submit(dob);
        expect(inertia.posts).toHaveLength(0);

        fireEvent.change(dob, { target: { value: '1899-12-31' } });
        expect(screen.getByRole('alert')).toHaveTextContent(
            'Enter a real date of birth.',
        );

        fireEvent.change(dob, { target: { value: '' } });
        expect(dob).toHaveValue('');

        fireEvent.change(dob, { target: { value: '1990-06-15' } });
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
        inertia.succeed = true;
        await user.click(screen.getByRole('button', { name: 'Continue' }));
        expect(inertia.posts[0].data).toMatchObject({
            date_of_birth: '15 / 06 / 1990',
        });
    });

    it('shows the saved ID number and its document type once the document step is saved', () => {
        const props = live(documentFixture, {});

        if (props.investor_type !== 'individual') {
            throw new Error('The document fixture is an individual case.');
        }

        render(
            <InvestorVerification
                {...props}
                id_type="passport"
                id_number="PC1234567"
            />,
        );

        expect(screen.getByLabelText('ID NUMBER')).toHaveValue('PC1234567');
        expect(screen.getByRole('radio', { name: /Passport/u })).toBeChecked();
    });

    it('checks the ID number for the chosen document once the field is left', async () => {
        const user = userEvent.setup();

        render(<InvestorVerification {...live(documentFixture, {})} />);
        const number = screen.getByLabelText('ID NUMBER');

        expect(
            screen.getByText('The 16 digits on your national ID.'),
        ).toBeInTheDocument();
        await user.type(number, '12345');
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
        await user.tab();
        expect(screen.getByRole('alert')).toHaveTextContent(
            'Enter the 16-digit number on the card.',
        );
        await user.clear(number);
        await user.type(number, '1 1990 8 0012345 6 78');
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();

        await user.click(screen.getByRole('radio', { name: 'Passport' }));
        expect(screen.getByRole('alert')).toHaveTextContent(
            'Enter the passport number, 6 to 12 letters or digits.',
        );
        await user.clear(number);
        await user.type(number, 'pc1234567');
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
        expect(
            screen.getByText(
                '6 to 12 letters or digits, as printed on the photo page.',
            ),
        ).toBeInTheDocument();
    });

    it('keeps a picked passport across a reload until the document step is saved', async () => {
        const user = userEvent.setup();
        inertia.shared = { auth: { user: { id: 7 } } };
        const document = clone<InvestorVerificationProps>(documentFixture);
        const { unmount } = render(<InvestorVerification {...document} />);

        await user.click(screen.getByRole('radio', { name: 'Passport' }));
        unmount();

        const { unmount: unmountReloaded } = render(
            <InvestorVerification
                {...clone<InvestorVerificationProps>(documentFixture)}
            />,
        );
        expect(screen.getByRole('radio', { name: 'Passport' })).toBeChecked();
        expect(
            screen.getByLabelText('Upload passport photo page'),
        ).toBeInTheDocument();
        expect(screen.queryByLabelText('Upload back')).not.toBeInTheDocument();

        inertia.succeed = true;
        await user.type(screen.getByLabelText('ID NUMBER'), 'PC1234567');
        await user.click(screen.getByRole('button', { name: 'Continue' }));
        expect(inertia.posts.at(-1)?.data).toMatchObject({
            step: 'document',
            id_type: 'passport',
        });
        unmountReloaded();

        render(
            <InvestorVerification
                {...clone<InvestorVerificationProps>(documentFixture)}
            />,
        );
        expect(
            screen.getByRole('radio', { name: 'National ID' }),
        ).toBeChecked();
    });

    it('never carries one account’s unsaved passport choice into another account', async () => {
        const user = userEvent.setup();
        inertia.shared = { auth: { user: { id: 7 } } };
        const { unmount } = render(
            <InvestorVerification
                {...clone<InvestorVerificationProps>(documentFixture)}
            />,
        );

        await user.click(screen.getByRole('radio', { name: 'Passport' }));
        unmount();

        inertia.shared = { auth: { user: { id: 8 } } };
        const { unmount: unmountOther } = render(
            <InvestorVerification
                {...clone<InvestorVerificationProps>(documentFixture)}
            />,
        );
        expect(
            screen.getByRole('radio', { name: 'National ID' }),
        ).toBeChecked();
        unmountOther();

        // With no signed-in account nothing is kept on the device at all.
        inertia.shared = {};
        render(
            <InvestorVerification
                {...clone<InvestorVerificationProps>(documentFixture)}
            />,
        );
        await user.click(screen.getByRole('radio', { name: 'Passport' }));
        expect(window.localStorage.length).toBe(1);
    });

    it('starts the form afresh when another account signs in on the open page', async () => {
        const user = userEvent.setup();
        inertia.shared = { auth: { user: { id: 7 } } };
        const { rerender } = render(
            <InvestorVerification
                {...clone<InvestorVerificationProps>(documentFixture)}
            />,
        );

        await user.click(screen.getByRole('radio', { name: 'Passport' }));
        inertia.shared = { auth: { user: { id: 8 } } };
        rerender(
            <InvestorVerification
                {...clone<InvestorVerificationProps>(documentFixture)}
            />,
        );

        expect(
            screen.getByRole('radio', { name: 'National ID' }),
        ).toBeChecked();

        // The first account's choice is still waiting for it.
        inertia.shared = { auth: { user: { id: 7 } } };
        rerender(
            <InvestorVerification
                {...clone<InvestorVerificationProps>(documentFixture)}
            />,
        );
        expect(screen.getByRole('radio', { name: 'Passport' })).toBeChecked();
    });

    it('falls back to the saved document type when the device cannot keep the draft', async () => {
        const user = userEvent.setup();

        inertia.shared = { auth: { user: { id: 7 } } };
        window.localStorage.setItem('rozine.kyc.id_type.7', 'drivers_license');
        const { unmount } = render(
            <InvestorVerification
                {...clone<InvestorVerificationProps>(documentFixture)}
            />,
        );
        expect(
            screen.getByRole('radio', { name: 'National ID' }),
        ).toBeChecked();
        unmount();

        const blocked = () => {
            throw new Error('storage blocked');
        };
        const getItem = vi
            .spyOn(Storage.prototype, 'getItem')
            .mockImplementation(blocked);
        const setItem = vi
            .spyOn(Storage.prototype, 'setItem')
            .mockImplementation(blocked);
        const removeItem = vi
            .spyOn(Storage.prototype, 'removeItem')
            .mockImplementation(blocked);

        render(
            <InvestorVerification
                {...clone<InvestorVerificationProps>(documentFixture)}
            />,
        );
        await user.click(screen.getByRole('radio', { name: 'Passport' }));
        expect(screen.getByRole('radio', { name: 'Passport' })).toBeChecked();
        inertia.succeed = true;
        await user.type(screen.getByLabelText('ID NUMBER'), 'PC1234567');
        await user.click(screen.getByRole('button', { name: 'Continue' }));
        expect(inertia.posts.at(-1)?.data).toMatchObject({
            id_type: 'passport',
        });

        getItem.mockRestore();
        setItem.mockRestore();
        removeItem.mockRestore();
    });

    it('shows each upload back to its owner, opens it, and offers to replace it', () => {
        const props = live(documentFixture, {});

        if (props.investor_type !== 'individual') {
            throw new Error('The document fixture is an individual case.');
        }

        const { rerender } = render(
            <InvestorVerification
                {...props}
                uploads={{
                    ...props.uploads,
                    front: {
                        status: 'uploaded',
                        filename: 'front.jpg',
                        media_type: 'image/jpeg',
                        link: {
                            url: '/investor/verification/documents/front',
                            method: 'get',
                        },
                    },
                    back: {
                        status: 'uploaded',
                        filename: 'back.pdf',
                        media_type: 'application/pdf',
                        link: {
                            url: '/investor/verification/documents/back',
                            method: 'get',
                        },
                    },
                }}
            />,
        );

        expect(screen.getByRole('presentation')).toHaveAttribute(
            'src',
            '/investor/verification/documents/front',
        );
        expect(screen.getByText('back.pdf')).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'View the front' }),
        ).toHaveAttribute('href', '/investor/verification/documents/front');
        expect(
            screen.getByRole('link', { name: 'View the back' }),
        ).toHaveAttribute('target', '_blank');
        expect(screen.getAllByText('Tap to replace')).toHaveLength(2);

        rerender(
            <InvestorVerification
                {...live(livenessFixture, { status: 'submitted' })}
            />,
        );
        expect(screen.queryByText('Tap to replace')).not.toBeInTheDocument();
    });

    it('shows every missing item at once, and drops an error once its answer changes (QA #747)', async () => {
        const user = userEvent.setup();
        inertia.errors = {
            id_number: 'Enter the 16-digit number on the card.',
            id_front:
                'Upload both sides of your ID, or the passport photo page.',
        };
        render(<InvestorVerification {...live(documentFixture, {})} />);

        expect(screen.getByRole('alert')).toHaveTextContent(
            'Enter the 16-digit number on the card. Upload both sides of your ID, or the passport photo page.',
        );

        await user.click(screen.getByRole('radio', { name: 'Passport' }));

        // The number's error goes with the type, and the front already on file answers a passport.
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('stops showing the missing-photo error once both sides are uploaded', () => {
        const missing =
            'Upload both sides of your ID, or the passport photo page.';
        inertia.errors = { id_front: missing };
        const props = live(documentFixture, {});
        const { rerender } = render(<InvestorVerification {...props} />);

        expect(screen.getByText(missing)).toBeInTheDocument();

        if (props.investor_type === 'individual') {
            rerender(
                <InvestorVerification
                    {...props}
                    uploads={{ ...props.uploads, back: { status: 'uploaded' } }}
                />,
            );
        }

        expect(screen.queryByText(missing)).not.toBeInTheDocument();
    });

    it('shows the captured selfie back inside the round frame', () => {
        const props = live(livenessFixture, {});

        if (props.investor_type !== 'individual') {
            throw new Error('The liveness fixture is an individual case.');
        }

        render(
            <InvestorVerification
                {...props}
                uploads={{
                    ...props.uploads,
                    selfie: {
                        status: 'uploaded',
                        filename: 'selfie.jpg',
                        media_type: 'image/jpeg',
                        link: {
                            url: '/investor/verification/documents/selfie',
                            method: 'get',
                        },
                    },
                }}
            />,
        );

        expect(screen.getByRole('presentation')).toHaveClass('rounded-full');
    });

    it('stops showing the missing-selfie error once the selfie is uploaded', () => {
        const missing = 'Take a selfie to finish.';
        inertia.errors = { selfie: missing };
        const props = live(livenessFixture, {});

        if (props.investor_type !== 'individual') {
            throw new Error('The liveness fixture is an individual case.');
        }

        const { rerender } = render(
            <InvestorVerification
                {...props}
                uploads={{ ...props.uploads, selfie: { status: 'missing' } }}
            />,
        );

        expect(screen.getByText(missing)).toBeInTheDocument();
        rerender(
            <InvestorVerification
                {...props}
                uploads={{ ...props.uploads, selfie: { status: 'uploaded' } }}
            />,
        );
        expect(screen.queryByText(missing)).not.toBeInTheDocument();
    });

    it('opens a finished step from the side rail, and starts the licence blank when the check turns into an Auditor check', async () => {
        const user = userEvent.setup();
        const props = live(documentFixture, {});
        const { rerender } = render(<InvestorVerification {...props} />);

        rerender(
            <InvestorVerification
                {...({
                    ...props,
                    purpose: 'auditor',
                } as InvestorVerificationProps)}
            />,
        );
        expect(screen.getByLabelText('Licence number')).toHaveValue('');
        expect(screen.getByLabelText('Licence expiry date')).toHaveValue('');

        await user.click(
            within(screen.getByRole('navigation', { name: 'Steps' })).getByRole(
                'button',
                { name: /Personal details/u },
            ),
        );
        expect(screen.getByLabelText('DATE OF BIRTH')).toBeInTheDocument();
    });

    it('takes an Auditor’s ICPAR licence with the ID, and stops showing the missing-certificate error once it is uploaded (AUD-R01)', async () => {
        const user = userEvent.setup();
        const missing = 'Upload your ICPAR certificate.';
        inertia.errors = { icpar_certificate: missing };
        const props = {
            ...live(documentFixture, {}),
            purpose: 'auditor',
        } as InvestorVerificationProps;
        const { rerender } = render(<InvestorVerification {...props} />);
        const licence = screen.getByRole('region', {
            name: 'Your ICPAR licence',
        });

        expect(screen.getByText(missing)).toBeInTheDocument();
        expect(
            within(licence).getByText('Upload your ICPAR certificate'),
        ).toBeInTheDocument();
        await user.type(
            within(licence).getByLabelText('Licence number'),
            'ICPAR-2024-0042',
        );
        fireEvent.change(
            within(licence).getByLabelText('Licence expiry date'),
            {
                target: { value: '2027-06-30' },
            },
        );
        expect(within(licence).getByLabelText('Licence number')).toHaveValue(
            'ICPAR-2024-0042',
        );
        expect(
            within(licence).getByLabelText('Licence expiry date'),
        ).toHaveValue('2027-06-30');

        const uploaded = {
            ...props,
            licence_number: 'ICPAR-2024-0042',
            licence_expires_on: '2027-06-30',
            uploads: {
                ...(props as { uploads: object }).uploads,
                certificate: { status: 'uploaded' },
            },
        } as InvestorVerificationProps;

        rerender(<InvestorVerification {...uploaded} />);
        expect(screen.queryByText(missing)).not.toBeInTheDocument();
        expect(
            within(licence).getByText('Certificate uploaded'),
        ).toBeInTheDocument();
        expect(within(licence).getByText('Tap to replace')).toBeInTheDocument();

        rerender(
            <InvestorVerification
                {...({
                    ...uploaded,
                    status: 'submitted',
                } as InvestorVerificationProps)}
            />,
        );
        expect(
            within(
                screen.getByRole('region', { name: 'Your ICPAR licence' }),
            ).queryByText('Tap to replace'),
        ).not.toBeInTheDocument();
    });
});

describe('Verified', () => {
    it('confirms verification with the server’s wallet and deal count', () => {
        render(
            <InvestorVerified
                {...clone<InvestorVerifiedProps>(verifiedFixture)}
            />,
        );

        expect(
            screen.getByRole('heading', { name: "You're verified" }),
        ).toBeInTheDocument();
        expect(
            screen.getByText(/6 verified opportunities are waiting for you/u),
        ).toBeInTheDocument();
        expect(screen.getByText('RWF 0')).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'Start exploring' }),
        ).toHaveAttribute('href', '/preview/investor-deals');
    });
});
