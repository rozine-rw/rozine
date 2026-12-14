import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vite-plus/test';
import { POLL_INTERVAL_MS, POLL_LIMIT } from '@/hooks/use-bounded-poll';
import InvestorCommitment from '@/pages/investor/commitment';
import type { C3InvestorCommitmentProps } from '@/types/investor';
import cancelUnconfirmedFixture from '../../../resources/fixtures/ui/investor-commitment-cancel-unconfirmed.json';
import byBusinessFixture from '../../../resources/fixtures/ui/investor-commitment-cancelled-by-business.json';
import cancelledFixture from '../../../resources/fixtures/ui/investor-commitment-cancelled.json';
import confirmedFixture from '../../../resources/fixtures/ui/investor-commitment-confirmed.json';
import expiredFixture from '../../../resources/fixtures/ui/investor-commitment-expired.json';
import failedClosingFixture from '../../../resources/fixtures/ui/investor-commitment-failed-closing.json';
import awaitingFixture from '../../../resources/fixtures/ui/investor-commitment-funded-awaiting.json';
import pendingFixture from '../../../resources/fixtures/ui/investor-commitment-funded-pending.json';
import unknownFixture from '../../../resources/fixtures/ui/investor-commitment-funded-unknown.json';
import issuedFixture from '../../../resources/fixtures/ui/investor-commitment-issued.json';
import minimalFixture from '../../../resources/fixtures/ui/investor-commitment-live-minimal.json';
import lostFixture from '../../../resources/fixtures/ui/investor-commitment-visibility-lost.json';
import { answers, fails, inertia, resetInertia, setWide } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

vi.setConfig({ testTimeout: 30_000 });

const props = (fixture: { props: unknown } = confirmedFixture) =>
    structuredClone(fixture.props) as C3InvestorCommitmentProps;

beforeEach(() => {
    resetInertia();
    setWide(false);
});

afterEach(() => {
    vi.useRealTimers();
});

describe('Commitment', () => {
    it('shows no fee row on a commitment priced without an earnings fee (QA #1055)', () => {
        const base = props();
        const commitment = base.commitment;

        if (commitment === null) {
            throw new Error('The confirmed fixture has a commitment.');
        }

        commitment.terms = {
            ...commitment.terms,
            earnings_fee: {
                ...commitment.terms.earnings_fee,
                tier: 'none',
                rate_bps: 0,
            },
        };
        render(<InvestorCommitment {...base} />);

        expect(document.body).not.toHaveTextContent('Fee on earnings');
        expect(document.body).not.toHaveTextContent(
            'Charged on your return only',
        );
        expect(document.body).toHaveTextContent(
            'No fee on your earnings: you receive the full 13.5%.',
        );
    });

    it('shows a confirmed commitment with its units, undated rights, terms and receipt', () => {
        render(<InvestorCommitment {...props()} />);

        expect(screen.getByTestId('head')).toHaveTextContent('Commitment');
        expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute(
            'href',
            '/preview/investor-portfolio-awaiting-issue',
        );
        expect(
            screen.getByText('Committed — issued after disbursement'),
        ).toBeInTheDocument();
        expect(
            screen.getByText(
                "The raise is still open. You can withdraw this commitment for a full refund until the raise reaches 100%. If the raise doesn't fill, your money comes back to your wallet.",
            ),
        ).toBeInTheDocument();

        const page = document.body;

        expect(page).toHaveTextContent(
            'Amount6 × minimum amount · #1201–#1206',
        );
        expect(page).toHaveTextContent('PrincipalRWF 30,000');
        expect(page).toHaveTextContent('Terms13.5% return · 6 months');
        expect(page).toHaveTextContent(
            'Fee on earnings · 15.0% (Standard)RWF 606',
        );
        expect(page).toHaveTextContent(
            'Charged on your return only, never on your principal. This rate is fixed for this commercial paper.',
        );
        expect(page).toHaveTextContent(
            'Maturity dateSet when commercial papers are issued',
        );
        // No engineering policy ids on an investor screen (#593); this disclosure carries no date.
        expect(page).not.toHaveTextContent('synthetic-primary-policy-0');
        expect(page).not.toHaveTextContent('Disclosure');
        expect(page).toHaveTextContent('Total returnRWF 4,050');

        const receipt = screen.getByRole('region', {
            name: 'CONFIRMATION RECEIPT',
        });

        expect(receipt).toHaveTextContent('AmountRWF 30,000');
        expect(receipt).toHaveTextContent('Recorded23 Sept 2026 · 09:02');
        expect(receipt).toHaveTextContent('ReferenceRZ-CMT-CMT1');
        expect(
            screen.queryByRole('region', { name: 'REFUND RECEIPT' }),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByRole('link', { name: 'View holding' }),
        ).not.toBeInTheDocument();
    });

    it('says when the 12-hour cooling-off ends while it runs (QA #1055, INV-R08)', () => {
        const page = props();
        const until = new Date(Date.now() + 6 * 3600 * 1000);

        page.commitment!.cooling_off_until = until.toISOString();
        render(<InvestorCommitment {...page} />);

        expect(document.body).toHaveTextContent(
            'the end of its 12-hour cooling-off',
        );
        expect(document.body).not.toHaveTextContent(
            'for a full refund until the raise reaches 100%',
        );
    });

    it('drops the cooling-off line once it has ended', () => {
        const page = props();

        page.commitment!.cooling_off_until = null;
        render(<InvestorCommitment {...page} />);

        expect(document.body).not.toHaveTextContent('cooling-off');
    });

    it('names the disclosure by its date rather than its id (#593)', () => {
        const page = props();

        page.commitment!.terms.disclosure_version =
            'primary-disclosure-2026-10-13';
        render(<InvestorCommitment {...page} />);

        expect(document.body).toHaveTextContent(
            'DisclosureVersion of 13 Oct 2026',
        );
        expect(document.body).not.toHaveTextContent('primary-disclosure');
    });

    it('cancels a confirmed commitment only after a second step, fee-free', async () => {
        const user = userEvent.setup();

        render(<InvestorCommitment {...props()} />);
        await user.click(
            screen.getByRole('button', { name: 'Withdraw commitment' }),
        );

        const step = screen.getByRole('group', {
            name: 'Withdraw this commitment?',
        });

        // On a phone the confirm opens below the fold, so focus moves to it (#593).
        expect(step).toHaveFocus();

        expect(step).toHaveTextContent(
            'Your full amount goes back to Available at once, with no fee. You can withdraw until the raise reaches 100%.',
        );
        expect(step).not.toHaveTextContent(/released|back on sale/i);
        await user.click(within(step).getByRole('button', { name: 'Keep it' }));
        expect(
            screen.queryByRole('group', { name: 'Withdraw this commitment?' }),
        ).not.toBeInTheDocument();

        await user.click(
            screen.getByRole('button', { name: 'Withdraw commitment' }),
        );
        inertia.queue.push(
            answers({
                status: 'completed',
                code: 'PRIMARY_COMMITMENT_CANCELLED',
                data: {
                    receipt: { code: 'COMMITMENT_REFUNDED' },
                    current: null,
                    next: {
                        url: '/preview/investor-commitment-cancelled',
                        method: 'get',
                    },
                },
            }),
        );
        await user.click(
            screen.getByRole('button', { name: 'Yes, withdraw and refund' }),
        );
        expect(inertia.calls[0]).toMatchObject({
            url: '/preview/investor-commitment-cancelled',
            method: 'post',
            body: {
                identity_context_revision: 5,
                commitment_id: 'cmt1_01k6r3',
                expected_commitment_revision: 2,
            },
        });
        expect(inertia.visit).toHaveBeenCalledWith({
            url: '/preview/investor-commitment-cancelled',
            method: 'get',
        });
    });

    it('states a cancel lost to full funding and reads the locked commitment afresh', async () => {
        const user = userEvent.setup();
        const { rerender } = render(<InvestorCommitment {...props()} />);

        inertia.queue.push(fails(409, { code: 'COMMITMENT_LOCKED' }));
        await user.click(
            screen.getByRole('button', { name: 'Withdraw commitment' }),
        );
        await user.click(
            screen.getByRole('button', { name: 'Yes, withdraw and refund' }),
        );

        expect(
            await screen.findByText(
                'The raise is fully funded, so this can no longer be cancelled.',
            ),
        ).toBeInTheDocument();
        expect(inertia.calls).toHaveLength(1);
        expect(inertia.reload).toHaveBeenCalledWith(
            expect.objectContaining({
                only: ['commitment', 'allowed_actions'],
            }),
        );
        expect(inertia.visit).not.toHaveBeenCalled();
        expect(
            screen.queryByRole('region', { name: 'REFUND RECEIPT' }),
        ).not.toBeInTheDocument();

        rerender(<InvestorCommitment {...props(awaitingFixture)} />);
        expect(
            screen.getByText('Fully funded — awaiting payout'),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Withdraw commitment' }),
        ).not.toBeInTheDocument();
    });

    it('offers no cancel once the server stops listing it', () => {
        const data = props();

        data.allowed_actions = [];
        render(<InvestorCommitment {...data} />);

        expect(
            screen.queryByRole('button', { name: 'Withdraw commitment' }),
        ).not.toBeInTheDocument();
    });

    it('holds an unconfirmed cancel and keeps it from being sent again', async () => {
        const user = userEvent.setup();

        render(<InvestorCommitment {...props(cancelUnconfirmedFixture)} />);

        expect(screen.getByText('Not yet confirmed')).toBeInTheDocument();
        await user.click(
            screen.getByRole('button', { name: 'Withdraw commitment' }),
        );
        expect(
            screen.getByRole('button', { name: 'Yes, withdraw and refund' }),
        ).toBeDisabled();
    });

    it('shows a funded commitment locked, awaiting the payout', () => {
        render(<InvestorCommitment {...props(awaitingFixture)} />);

        expect(
            screen.getByText('Fully funded — awaiting payout'),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Withdraw commitment' }),
        ).not.toBeInTheDocument();
        expect(inertia.reload).not.toHaveBeenCalled();
    });

    it('keeps a pending or unknown payout “not yet confirmed” and polls it boundedly', () => {
        vi.useFakeTimers();
        const { unmount } = render(
            <InvestorCommitment {...props(pendingFixture)} />,
        );

        expect(
            screen.getByText('Payout not yet confirmed'),
        ).toBeInTheDocument();
        unmount();

        render(<InvestorCommitment {...props(unknownFixture)} />);
        expect(
            screen.getByText('Payout not yet confirmed — checking'),
        ).toBeInTheDocument();
        expect(document.body).toHaveTextContent(
            "It isn't paid, failed or refunded",
        );
        expect(document.body).not.toHaveTextContent(/provider_reference|op_/u);

        for (let poll = 0; poll < POLL_LIMIT; poll += 1) {
            act(() => vi.advanceTimersByTime(POLL_INTERVAL_MS));
        }

        expect(inertia.reload).toHaveBeenCalledTimes(POLL_LIMIT);
        expect(inertia.reload).toHaveBeenLastCalledWith({
            only: ['commitment', 'allowed_actions'],
        });
        expect(
            screen.getByText(/We've stopped checking automatically/u),
        ).toBeInTheDocument();
    });

    it('shows each refunded ending with its refund receipt', () => {
        const { unmount } = render(
            <InvestorCommitment {...props(cancelledFixture)} />,
        );

        expect(screen.getByText('Cancelled — refunded')).toBeInTheDocument();
        expect(
            screen.getByText(
                'Cancelled by you. Your principal was refunded in full, with no fee.',
            ),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('region', { name: 'REFUND RECEIPT' }),
        ).toHaveTextContent('RZ-RFD-RFD1');
        unmount();

        const { unmount: second } = render(
            <InvestorCommitment {...props(byBusinessFixture)} />,
        );

        expect(
            screen.getByText(/Cancelled by the business/u),
        ).toBeInTheDocument();
        second();

        const { unmount: third } = render(
            <InvestorCommitment {...props(expiredFixture)} />,
        );

        expect(screen.getByText("Didn't fill — refunded")).toBeInTheDocument();
        third();

        const data = props(failedClosingFixture);

        render(<InvestorCommitment {...data} />);
        expect(screen.getByText('Closed — refunded')).toBeInTheDocument();
        expect(
            screen.getByText(
                "The payout to the business didn't go ahead. Your principal was refunded in full, with no fee.",
            ),
        ).toBeInTheDocument();
    });

    it('links an issued commitment to its holding', () => {
        render(<InvestorCommitment {...props(issuedFixture)} />);

        expect(screen.getByText('Issued')).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'View holding' }),
        ).toHaveAttribute('href', '/preview/investor-holding-issued');
        // Issued commercial papers show their real maturity (QA #1089).
        expect(document.body).toHaveTextContent('Maturity date13 Jun 2027');
        expect(document.body).not.toHaveTextContent(
            'Set when commercial papers are issued',
        );
    });

    it('shows only a scoped refusal once the investor may no longer read the commitment', () => {
        const { unmount } = render(
            <InvestorCommitment {...props(lostFixture)} />,
        );

        expect(screen.getByRole('alert')).toHaveTextContent(
            'You can no longer view this record.',
        );
        expect(
            screen.getByRole('link', { name: 'Back to portfolio' }),
        ).toHaveAttribute('href', '/preview/investor-portfolio');
        expect(document.body).not.toHaveTextContent(/GreenLeaf|RWF/u);
        unmount();

        const data = props(lostFixture);

        data.refusal = null;
        render(<InvestorCommitment {...data} />);
        expect(screen.getByRole('alert')).toHaveTextContent(
            'You can no longer view this record.',
        );
    });

    it('renders the live-minimal shape on a wide screen', () => {
        setWide(true);
        render(<InvestorCommitment {...props(minimalFixture)} />);

        expect(
            screen.getByText('Committed — issued after disbursement'),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Withdraw commitment' }),
        ).not.toBeInTheDocument();
    });
});
