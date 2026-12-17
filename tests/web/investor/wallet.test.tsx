import { act, fireEvent, render, screen, within } from '@testing-library/react';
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
import InvestorWallet from '@/pages/investor/wallet';
import type { C3InvestorWalletProps } from '@/types/investor';
import failedFixture from '../../../resources/fixtures/ui/investor-wallet-deposit-failed.json';
import pendingFixture from '../../../resources/fixtures/ui/investor-wallet-deposit-pending.json';
import unknownFixture from '../../../resources/fixtures/ui/investor-wallet-deposit-unknown.json';
import depositFixture from '../../../resources/fixtures/ui/investor-wallet-deposit.json';
import emptyFixture from '../../../resources/fixtures/ui/investor-wallet-empty.json';
import internalReceiptFixture from '../../../resources/fixtures/ui/investor-wallet-internal-receipt.json';
import internalFixture from '../../../resources/fixtures/ui/investor-wallet-internal.json';
import minimalFixture from '../../../resources/fixtures/ui/investor-wallet-live-minimal.json';
import unverifiedFixture from '../../../resources/fixtures/ui/investor-wallet-method-unverified.json';
import pagedFixture from '../../../resources/fixtures/ui/investor-wallet-paged.json';
import missingFixture from '../../../resources/fixtures/ui/investor-wallet-policy-missing.json';
import receiptFixture from '../../../resources/fixtures/ui/investor-wallet-receipt.json';
import restrictedFixture from '../../../resources/fixtures/ui/investor-wallet-restricted.json';
import unconfirmedFixture from '../../../resources/fixtures/ui/investor-wallet-unconfirmed.json';
import walletFixture from '../../../resources/fixtures/ui/investor-wallet.json';
import {
    answers,
    fails,
    finishReloads,
    inertia,
    offline,
    resetInertia,
    setWide,
} from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

vi.setConfig({ testTimeout: 30_000 });

const wallet = (fixture: { props: unknown } = walletFixture) =>
    structuredClone(fixture.props) as C3InvestorWalletProps;

beforeEach(() => {
    resetInertia();
    setWide(false);
});

afterEach(() => {
    vi.useRealTimers();
});

describe('Wallet (C3)', () => {
    it('offers the statement as a PDF or a spreadsheet download, and nothing in a preview', async () => {
        const user = userEvent.setup();
        const props = wallet();

        props.exports = {
            csv: { url: '/investor/wallet/statement.csv', method: 'get' },
            pdf: { url: '/investor/wallet/statement.pdf', method: 'get' },
        };
        const { unmount } = render(<InvestorWallet {...props} />);
        const toggle = screen.getByRole('button', { name: 'Export' });

        expect(toggle).toHaveAttribute('aria-expanded', 'false');
        await user.click(toggle);
        expect(
            screen.getByRole('link', { name: /Download PDF/u }),
        ).toHaveAttribute('href', '/investor/wallet/statement.pdf');
        expect(
            screen.getByRole('link', { name: /Download CSV/u }),
        ).toHaveAttribute('href', '/investor/wallet/statement.csv');
        fireEvent.click(screen.getByRole('link', { name: /Download CSV/u }));
        expect(
            screen.queryByRole('link', { name: /Download PDF/u }),
        ).not.toBeInTheDocument();
        unmount();

        render(<InvestorWallet {...wallet()} />);
        expect(
            screen.queryByRole('button', { name: 'Export' }),
        ).not.toBeInTheDocument();
    });

    it('shows the total with its breakdown, the live hold and the history, with withdraw beside deposit', () => {
        vi.useFakeTimers({ now: new Date('2026-10-02T07:00:00Z') });
        render(<InvestorWallet {...wallet()} />);

        const balance = screen.getByRole('region', {
            name: 'Available balance',
        });

        expect(balance).toHaveTextContent('RWF 1,733,485');
        expect(balance).toHaveTextContent('Available balanceRWF 1,253,485');
        /* A clipped figure reads as a different amount, so a long one wraps instead. */
        expect(within(balance).getByText('RWF 1,253,485')).not.toHaveClass(
            'truncate',
        );
        expect(balance).toHaveTextContent('HeldRWF 30,000');
        expect(balance).toHaveTextContent('CommittedRWF 450,000');
        expect(balance).toHaveTextContent(
            'Only Available can be spent. Held is in a live checkout; Committed awaits issue.',
        );
        expect(balance).toHaveTextContent('Instantly available to invest');
        expect(screen.getByRole('link', { name: 'Deposit' })).toHaveAttribute(
            'href',
            '/preview/investor-wallet-deposit',
        );
        expect(screen.getByRole('link', { name: 'Withdraw' })).toHaveAttribute(
            'href',
            '/preview/investor-wallet-withdraw',
        );
        expect(
            screen.queryByRole('region', { name: 'Withdrawals' }),
        ).not.toBeInTheDocument();
        expect(screen.queryByText('Earnings history')).not.toBeInTheDocument();

        const holds = screen.getByRole('region', { name: 'Held for checkout' });

        expect(holds).toHaveTextContent('GreenLeaf Agro · 6 × minimum amount');
        expect(holds).toHaveTextContent(
            'Released in 00:03:00 unless you confirm',
        );
        act(() => vi.advanceTimersByTime(60_000));
        expect(holds).toHaveTextContent('00:02:00');

        // A credited deposit shows once, as its credit in the history, not again under Deposits.
        expect(
            screen.queryByRole('region', { name: 'Deposits' }),
        ).not.toBeInTheDocument();

        const history = screen.getByRole('region', {
            name: 'Transaction history',
        });

        expect(
            within(history).getByRole('link', { name: 'Cash in and out' }),
        ).toHaveAttribute('aria-current', 'true');
        expect(history).toHaveTextContent('Deposit · Bank of Kigali');
        expect(
            screen
                .getAllByRole('link', { name: /Deals/u })
                .some((link) => link.getAttribute('aria-current') === 'page'),
        ).toBe(true);
        expect(
            within(history).queryByRole('link', { name: 'Show older' }),
        ).not.toBeInTheDocument();
        expect(inertia.reload).not.toHaveBeenCalled();
    });

    it('prices a deposit under the synthetic policy and records the intent without crediting it', async () => {
        vi.useFakeTimers();
        const props = wallet(depositFixture);

        render(<InvestorWallet {...props} />);

        const panel = screen.getByRole('form', { name: 'Add money' });

        expect(panel).toHaveTextContent(
            'Minimum RWF 1,000 · Maximum RWF 5,000,000',
        );
        expect(panel).not.toHaveTextContent('synthetic-deposit-policy');
        expect(panel).toHaveTextContent('Credited once confirmedRWF 100,000');
        expect(panel).toHaveTextContent(
            'This records your deposit request. Nothing is credited until the payment is confirmed.',
        );
        expect(within(panel).getByLabelText('AMOUNT')).toHaveValue('100,000');
        expect(within(panel).getByTestId('deposit-amount-field')).toHaveClass(
            'rz-prefixed-field',
        );
        expect(
            within(
                within(panel).getByTestId('deposit-amount-field'),
            ).getByLabelText('AMOUNT'),
        ).toBeInTheDocument();

        fireEvent.change(within(panel).getByLabelText('AMOUNT'), {
            target: { value: '250,000' },
        });
        act(() => vi.advanceTimersByTime(300));
        expect(inertia.reload).toHaveBeenLastCalledWith(
            expect.objectContaining({
                only: ['funding'],
                data: { kind: 'deposit', amount: '250000' },
            }),
        );

        const reload = inertia.reload.mock.lastCall?.[0] as {
            onStart: () => void;
            onFinish: () => void;
        };

        act(() => reload.onStart());
        expect(
            within(panel).getByRole('button', { name: 'Confirm deposit' }),
        ).toBeDisabled();
        act(() => reload.onFinish());

        fireEvent.click(within(panel).getByRole('button', { name: '100K' }));
        fireEvent.click(within(panel).getByRole('radio', { name: /Airtel/u }));
        expect(
            within(panel).getByRole('radio', { name: /Airtel/u }),
        ).toBeChecked();

        inertia.queue.push(
            answers({
                status: 'completed',
                code: 'DEPOSIT_INTENT_RECORDED',
                data: {
                    receipt: { code: 'DEPOSIT_INTENT_RECORDED' },
                    current: null,
                    next: {
                        url: '/preview/investor-wallet-deposit-pending',
                        method: 'get',
                    },
                },
            }),
        );
        fireEvent.submit(panel);

        expect(
            within(panel).getByRole('button', { name: 'Sending deposit…' }),
        ).toBeDisabled();
        expect(inertia.calls[0]).toMatchObject({
            url: '/preview/investor-wallet-deposit-pending',
            method: 'post',
            body: {
                identity_context_revision: 5,
                amount: { currency: 'RWF', amount: '100000' },
                method_id: 'airtel-1',
            },
        });
        expect(
            (inertia.calls[0].body as { request_id: string }).request_id,
        ).toMatch(/^[0-9a-f-]{36}$/u);
        await act(async () => {
            await Promise.resolve();
        });
        expect(inertia.visit).toHaveBeenCalledWith(
            {
                url: '/preview/investor-wallet-deposit-pending',
                method: 'get',
            },
            { onFinish: expect.any(Function) },
        );
        expect(
            screen.getByRole('region', { name: 'Available balance' }),
        ).toHaveTextContent('RWF 1,733,485');
    });

    it('asks for the risk statements on Deposit instead of on every wallet visit (#663)', () => {
        inertia.shared = {
            risk_acknowledgement: {
                version: 'brs-4.1-kyc-r05',
                statements_sha256: 'a'.repeat(64),
                statements: [
                    {
                        key: 'total_loss',
                        text: 'I can lose all the money I invest.',
                    },
                ],
                identity_context_revision: 5,
                action: {
                    url: '/investor/risk-statements/acknowledgements',
                    method: 'post',
                },
            },
        };
        const requested = vi.fn();
        window.addEventListener('rozine:risk-statements', requested);

        render(<InvestorWallet {...wallet(depositFixture)} />);
        fireEvent.submit(screen.getByRole('form', { name: 'Add money' }));

        expect(requested).toHaveBeenCalledTimes(1);
        expect(inertia.calls).toHaveLength(0);
        window.removeEventListener('rozine:risk-statements', requested);
    });

    it('keeps "Sending deposit…" until the refresh lands, then confirms what was recorded and clears the quoted amount (#461)', async () => {
        window.history.replaceState(
            null,
            '',
            '/wallet?kind=deposit&amount=100000',
        );
        render(<InvestorWallet {...wallet(depositFixture)} />);

        const panel = screen.getByRole('form', { name: 'Add money' });

        inertia.queue.push(
            answers({
                status: 'completed',
                code: 'DEPOSIT_INTENT_RECORDED',
                data: {
                    receipt: { code: 'DEPOSIT_INTENT_RECORDED' },
                    current: { state: 'pending' },
                    next: null,
                },
            }),
        );
        fireEvent.submit(panel);
        await act(async () => {
            await Promise.resolve();
        });

        const refresh = inertia.reload.mock.lastCall?.[0] as {
            onFinish: () => void;
        };

        expect(
            within(panel).getByRole('button', { name: 'Sending deposit…' }),
        ).toBeDisabled();
        expect(within(panel).getByRole('status')).toHaveTextContent(
            "Deposit of RWF 100,000 requested. We'll credit it once MTN MoMo confirms.",
        );
        expect(within(panel).getByLabelText('AMOUNT')).toHaveValue('');
        expect(inertia.replace).not.toHaveBeenCalled();

        await act(async () => {
            refresh.onFinish();
            await Promise.resolve();
        });
        expect(
            within(panel).getByRole('button', { name: 'Confirm deposit' }),
        ).toBeInTheDocument();
        expect(inertia.replace).toHaveBeenCalledWith({
            url: '/wallet?kind=deposit',
            preserveState: true,
            preserveScroll: true,
        });

        fireEvent.change(within(panel).getByLabelText('AMOUNT'), {
            target: { value: '5,000' },
        });
        expect(within(panel).queryByRole('status')).not.toBeInTheDocument();
        window.history.replaceState(null, '', '/');
    });

    it.each([
        ['succeeded', 'RWF 100,000 from MTN MoMo is now in your wallet.'],
        [
            'failed',
            "The RWF 100,000 deposit from MTN MoMo didn't go through. Nothing was credited.",
        ],
        [
            'unknown',
            "Deposit of RWF 100,000 requested. We'll credit it once MTN MoMo confirms.",
        ],
    ])('says a %s deposit as the server recorded it', async (state, text) => {
        finishReloads();
        render(<InvestorWallet {...wallet(depositFixture)} />);

        const panel = screen.getByRole('form', { name: 'Add money' });

        inertia.queue.push(
            answers({
                status: 'completed',
                code: 'DEPOSIT_INTENT_RECORDED',
                data: {
                    receipt: { code: 'DEPOSIT_INTENT_RECORDED' },
                    current: { state },
                    next: null,
                },
            }),
        );
        fireEvent.submit(panel);
        await act(async () => {
            await Promise.resolve();
        });

        expect(within(panel).getByRole('status')).toHaveTextContent(text);
        expect(
            within(panel).getByRole('button', { name: 'Confirm deposit' }),
        ).toBeInTheDocument();
    });

    it('confirms a succeeded deposit at what was credited after the fee, not the amount asked', async () => {
        finishReloads();
        const props = wallet(depositFixture);
        const quote = props.funding.quote!;

        quote.fee = { currency: 'RWF', amount: '1000' };
        quote.credited = { currency: 'RWF', amount: '99000' };
        render(<InvestorWallet {...props} />);

        const panel = screen.getByRole('form', { name: 'Add money' });

        inertia.queue.push(
            answers({
                status: 'completed',
                code: 'DEPOSIT_INTENT_RECORDED',
                data: {
                    receipt: { code: 'DEPOSIT_INTENT_RECORDED' },
                    current: { state: 'succeeded' },
                    next: null,
                },
            }),
        );
        fireEvent.submit(panel);
        await act(async () => {
            await Promise.resolve();
        });

        expect(within(panel).getByRole('status')).toHaveTextContent(
            'RWF 99,000 from MTN MoMo is now in your wallet.',
        );
    });

    it('sends the chosen method even when a refresh no longer lists it', async () => {
        finishReloads();
        const { rerender } = render(
            <InvestorWallet {...wallet(depositFixture)} />,
        );
        const refreshed = wallet(depositFixture);

        refreshed.funding.methods = refreshed.funding.methods.map((option) => ({
            ...option,
            id: `${option.id}-renamed`,
        }));
        rerender(<InvestorWallet {...refreshed} />);
        inertia.queue.push(
            answers({
                status: 'completed',
                code: 'DEPOSIT_INTENT_RECORDED',
                data: null,
            }),
        );
        fireEvent.submit(screen.getByRole('form', { name: 'Add money' }));
        await act(async () => {
            await Promise.resolve();
        });

        expect(inertia.calls[0]).toMatchObject({
            body: { method_id: 'mtn-1' },
        });
    });

    it('sends nothing for an amount edited after its quote until the new quote arrives', async () => {
        vi.useFakeTimers();
        const props = wallet(depositFixture);

        props.funding.quote!.credited = { currency: 'RWF', amount: '99000' };
        const { rerender } = render(<InvestorWallet {...props} />);
        const panel = screen.getByRole('form', { name: 'Add money' });

        fireEvent.change(within(panel).getByLabelText('AMOUNT'), {
            target: { value: '50,000' },
        });
        expect(
            within(panel).getByRole('button', { name: 'Confirm deposit' }),
        ).toBeDisabled();
        fireEvent.submit(panel);
        expect(inertia.calls).toHaveLength(0);

        const requoted = wallet(depositFixture);

        requoted.funding.quote!.amount = { currency: 'RWF', amount: '50000' };
        requoted.funding.quote!.credited = { currency: 'RWF', amount: '49500' };
        rerender(<InvestorWallet {...requoted} />);
        vi.useRealTimers();
        inertia.queue.push(
            answers({
                status: 'completed',
                code: 'DEPOSIT_INTENT_RECORDED',
                data: {
                    receipt: { code: 'DEPOSIT_INTENT_RECORDED' },
                    current: { state: 'succeeded' },
                    next: null,
                },
            }),
        );
        fireEvent.submit(panel);
        await act(async () => {
            await Promise.resolve();
        });

        expect(inertia.calls[0].body).toMatchObject({
            amount: { currency: 'RWF', amount: '50000' },
        });
        expect(within(panel).getByRole('status')).toHaveTextContent(
            'RWF 49,500 from MTN MoMo is now in your wallet.',
        );
    });

    it('marks a deposit in the history as credited (#461)', () => {
        render(<InvestorWallet {...wallet(depositFixture)} />);

        const history = screen.getByRole('region', {
            name: 'Transaction history',
        });

        expect(within(history).getAllByText('Credited').length).toBeGreaterThan(
            0,
        );
    });

    it('marks a withdrawal in the history as paid out (#461)', () => {
        const props = wallet(depositFixture);

        props.history.items = [
            {
                id: 'entry_withdrawal_1',
                movement: 'external',
                kind: 'withdrawal',
                direction: 'out',
                amount: { currency: 'RWF', amount: '5000' },
                counterparty: 'MTN MoMo',
                occurred_at: '2026-11-01T09:00:00Z',
                link: {
                    url: '/investor/wallet?entry=entry_withdrawal_1',
                    method: 'get',
                },
            },
        ];
        render(<InvestorWallet {...props} />);

        const history = screen.getByRole('region', {
            name: 'Transaction history',
        });

        expect(within(history).getByText('Paid out')).toBeInTheDocument();
        expect(within(history).queryByText('Credited')).not.toBeInTheDocument();
    });

    it('reloads the facts when the server refuses, and resends nothing after an uncertain answer', async () => {
        finishReloads();
        render(<InvestorWallet {...wallet(depositFixture)} />);

        const panel = screen.getByRole('form', { name: 'Add money' });

        inertia.queue.push(fails(409, { code: 'VERSION_CONFLICT' }));
        fireEvent.submit(panel);
        expect(
            await screen.findByText(
                /Something changed since this page loaded/u,
            ),
        ).toBeInTheDocument();
        expect(inertia.reload).toHaveBeenCalledTimes(1);

        inertia.queue.push(fails(503, { code: 'RETRYABLE_CONTENTION' }));
        inertia.queue.push(fails(404, { code: 'OPERATION_NOT_FOUND' }));
        fireEvent.submit(panel);
        expect(
            await screen.findByText('Nothing was recorded'),
        ).toBeInTheDocument();
        expect(inertia.calls).toHaveLength(3);
        expect(inertia.calls[2]).toMatchObject({
            method: 'get',
            body: { identity_context_revision: 5, command: 'wallet.deposit' },
        });
        expect(inertia.calls[2].url).toBe(
            `/preview/investor-wallet-operation-${(inertia.calls[1].body as { request_id: string }).request_id}`,
        );
        expect(
            within(panel).getByRole('button', { name: 'Confirm deposit' }),
        ).toBeDisabled();

        inertia.queue.push(
            answers({ status: 'pending', code: 'DEPOSIT_INTENT_RECORDED' }),
        );
        fireEvent.click(
            screen.getByRole('button', { name: 'Send the same request again' }),
        );
        expect(
            await screen.findByText('Recorded, not yet confirmed'),
        ).toBeInTheDocument();
        expect(inertia.calls[3].body).toEqual(inertia.calls[1].body);
    });

    it('seeds an unconfirmed deposit from the preview and only looks it up again', async () => {
        render(<InvestorWallet {...wallet(unconfirmedFixture)} />);

        expect(screen.getByText('Not yet confirmed')).toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: 'Confirm deposit' }),
        ).toBeDisabled();

        inertia.queue.push(
            answers({
                status: 'completed',
                code: 'DEPOSIT_INTENT_RECORDED',
                data: null,
            }),
        );
        fireEvent.click(screen.getByRole('button', { name: 'Check again' }));
        await act(async () => {
            await Promise.resolve();
        });
        expect(inertia.calls).toEqual([
            {
                url: '/preview/investor-wallet-operation-9d3e7a10-2b4c-4d6e-8f10-a1b2c3d4e5f6',
                method: 'get',
                body: {
                    identity_context_revision: 5,
                    command: 'wallet.deposit',
                },
            },
        ]);
        expect(inertia.reload).toHaveBeenCalledWith(
            expect.objectContaining({
                only: [
                    'wallet',
                    'funding',
                    'deposits',
                    'history',
                    'allowed_actions',
                ],
            }),
        );
    });

    it('offers no same-key retry once deposit is no longer allowed', () => {
        const props = wallet(unconfirmedFixture);

        props.allowed_actions = [];
        props.preview_outcome = {
            ...(props.preview_outcome as {
                kind: 'unconfirmed';
                command: never;
            }),
            kind: 'not_recorded',
        };
        render(<InvestorWallet {...props} />);

        expect(
            screen.getByText(
                'Nothing was recorded, and this action is no longer available with the current details.',
            ),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('button', {
                name: 'Send the same request again',
            }),
        ).not.toBeInTheDocument();
        expect(
            screen.getByText(
                "Deposits aren't open on this account yet. Rozine turns them on once the account is cleared for money movement.",
            ),
        ).toBeInTheDocument();
    });

    it('keeps pending and unknown deposits “not yet confirmed”, outside the total, and polls boundedly', () => {
        vi.useFakeTimers();
        render(<InvestorWallet {...wallet(pendingFixture)} />);

        expect(
            screen.getByRole('region', { name: 'Available balance' }),
        ).toHaveTextContent('RWF 200,000 not yet confirmed — not in the total');

        const deposits = screen.getByRole('region', { name: 'Deposits' });

        expect(deposits).toHaveTextContent('Not yet confirmed');
        expect(deposits).not.toHaveTextContent(/failed|paid/iu);

        act(() => vi.advanceTimersByTime(POLL_INTERVAL_MS));
        expect(inertia.reload).toHaveBeenLastCalledWith({
            only: ['wallet', 'deposits', 'withdrawals', 'history'],
        });

        for (let poll = 1; poll < POLL_LIMIT; poll += 1) {
            act(() => vi.advanceTimersByTime(POLL_INTERVAL_MS));
        }

        expect(inertia.reload).toHaveBeenCalledTimes(POLL_LIMIT);
        act(() => vi.advanceTimersByTime(POLL_INTERVAL_MS * 3));
        expect(inertia.reload).toHaveBeenCalledTimes(POLL_LIMIT);

        expect(
            screen.getByText(/We've stopped checking automatically/u),
        ).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Refresh' }));
        expect(inertia.reload).toHaveBeenCalledTimes(POLL_LIMIT + 1);
        expect(
            screen.queryByText(/We've stopped checking automatically/u),
        ).not.toBeInTheDocument();
        act(() => vi.advanceTimersByTime(POLL_INTERVAL_MS));
        expect(inertia.reload).toHaveBeenCalledTimes(POLL_LIMIT + 2);
    });

    it('opens an unknown deposit’s receipt without any provider reference, and never as credited', () => {
        render(<InvestorWallet {...wallet(unknownFixture)} />);

        const sheet = screen.getByRole('dialog', {
            name: 'Transaction receipt',
        });

        expect(sheet).toHaveTextContent('Deposit · Airtel');
        expect(sheet).toHaveTextContent(
            "Not yet confirmed — we're checking with the provider",
        );
        expect(sheet).toHaveTextContent(
            'Recorded, not yet confirmed. Nothing has been credited',
        );
        expect(sheet).toHaveTextContent('synthetic-deposit-policy-0');
        expect(sheet).not.toHaveTextContent(
            /Credit receipt|provider_reference/u,
        );

        fireEvent.click(within(sheet).getByRole('button', { name: 'Done' }));
        expect(inertia.visit).toHaveBeenCalledWith(
            { url: '/preview/investor-wallet', method: 'get' },
            { preserveScroll: true },
        );
    });

    it('tells the investor what to do next beside a failed deposit (QA #1057)', () => {
        const props = wallet(failedFixture);

        props.receipt = null;
        render(<InvestorWallet {...props} />);

        const deposits = screen.getByRole('region', { name: 'Deposits' });

        expect(deposits).toHaveTextContent(
            'The provider declined it and nothing was taken. Try again, or use another method. If it keeps failing, contact support@rozine.rw.',
        );
    });

    it('shows a verified failure as not credited', () => {
        render(<InvestorWallet {...wallet(failedFixture)} />);

        const sheet = screen.getByRole('dialog', {
            name: 'Transaction receipt',
        });

        expect(sheet).toHaveTextContent("Didn't go through — nothing credited");
        expect(sheet).toHaveTextContent(
            'The payment was confirmed as not completed. Nothing was credited.',
        );
    });

    it('shows a credited deposit’s immutable receipt', () => {
        render(<InvestorWallet {...wallet(receiptFixture)} />);

        const sheet = screen.getByRole('dialog', {
            name: 'Transaction receipt',
        });

        expect(sheet).toHaveTextContent('Deposit · MTN MoMo');
        expect(sheet).toHaveTextContent('RWF 500,000');
        expect(sheet).toHaveTextContent('RZ-DEP-5520');
        expect(sheet).toHaveTextContent('30 Sept 2026 · 10:04');
    });

    it('reads a credited intent with its credit receipt', () => {
        const props = wallet();

        props.receipt = structuredClone(props.deposits[0]);
        render(<InvestorWallet {...props} />);

        const sheet = screen.getByRole('dialog', {
            name: 'Transaction receipt',
        });

        expect(sheet).toHaveTextContent('Credit receipt');
        expect(sheet).toHaveTextContent('RZ-DEP-0930C');
    });

    it('lists holds and commitments apart from external cash', () => {
        render(<InvestorWallet {...wallet(internalFixture)} />);

        const history = screen.getByRole('region', {
            name: 'Transaction history',
        });

        expect(
            within(history).getByRole('link', {
                name: 'Holds and commitments',
            }),
        ).toHaveAttribute('aria-current', 'true');
        expect(history).toHaveTextContent('Held for GreenLeaf Agro');
        expect(history).toHaveTextContent('Available → Held');
        expect(history).toHaveTextContent('Investment · Kivu Coffee');
        expect(history).not.toHaveTextContent('Refund · Nyamirambo Bakery');

        fireEvent.click(
            within(history).getByRole('button', { name: 'Show more' }),
        );
        expect(history).toHaveTextContent('Hold released · Umucyo Solar');
        expect(history).toHaveTextContent('Refund · Nyamirambo Bakery');

        fireEvent.click(
            within(history).getByRole('button', { name: 'Show less' }),
        );
        expect(history).not.toHaveTextContent('Refund · Nyamirambo Bakery');
    });

    it('narrows the history to today, 7 days, 30 days or all, from the server’s links', () => {
        const page = wallet();

        page.history.period = '7d';
        page.history.periods = page.history.periods.map((period) => ({
            ...period,
            active: period.key === '7d',
            link: {
                url: `/investor/wallet?movement=external&period=${period.key}`,
                method: 'get',
            },
        }));
        const { unmount } = render(<InvestorWallet {...page} />);

        const ranges = screen.getByRole('navigation', { name: 'Time range' });

        expect(
            within(ranges)
                .getAllByRole('link')
                .map((link) => link.textContent),
        ).toEqual(['Today', '7 days', '30 days', 'All time']);
        expect(
            within(ranges).getByRole('link', { name: '7 days' }),
        ).toHaveAttribute('aria-current', 'true');
        expect(
            within(ranges).getByRole('link', { name: '30 days' }),
        ).toHaveAttribute(
            'href',
            '/investor/wallet?movement=external&period=30d',
        );
        expect(
            within(ranges).getByRole('link', { name: 'All time' }),
        ).not.toHaveAttribute('aria-current');
        unmount();

        // The wide design titles the history Transactions and its widest range All.
        setWide(true);
        render(<InvestorWallet {...page} />);
        expect(
            screen.getByRole('region', { name: 'Transactions' }),
        ).toBeInTheDocument();
        expect(
            within(
                screen.getByRole('navigation', { name: 'Time range' }),
            ).getByRole('link', { name: 'All' }),
        ).toBeInTheDocument();
    });

    it('opens an internal transfer’s receipt', () => {
        render(<InvestorWallet {...wallet(internalReceiptFixture)} />);

        const sheet = screen.getByRole('dialog', {
            name: 'Transaction receipt',
        });

        expect(sheet).toHaveTextContent('Investment · Kivu Coffee');
        expect(sheet).toHaveTextContent('RZ-CMT-7731');
    });

    it('says the history is loading while a filter, range or older page is on its way', () => {
        render(<InvestorWallet {...wallet(pagedFixture)} />);
        const history = screen.getByRole('region', {
            name: 'Transaction history',
        });
        const status = within(history).getByRole('status');
        const list = within(history).getByRole('list');
        const links = [
            within(
                within(history).getByRole('navigation', {
                    name: 'Movement type',
                }),
            ).getAllByRole('link')[1],
            within(
                within(history).getByRole('navigation', { name: 'Time range' }),
            ).getByRole('link', { name: '30 days' }),
            within(history).getByRole('link', { name: 'Show older' }),
        ];

        for (const link of links) {
            fireEvent.click(link);
            expect(status).toHaveTextContent('Loading transaction history…');
            expect(list).toHaveAttribute('aria-busy', 'true');
            act(() => inertia.linkVisits.shift()?.());
            expect(status).toBeEmptyDOMElement();
            expect(list).not.toHaveAttribute('aria-busy');
        }
    });

    it('pages older history and states a restriction', () => {
        const { unmount } = render(
            <InvestorWallet {...wallet(pagedFixture)} />,
        );

        expect(
            screen.getByRole('link', { name: 'Show older' }),
        ).toHaveAttribute('href', '/preview/investor-wallet-paged-older');
        unmount();
        render(<InvestorWallet {...wallet(restrictedFixture)} />);
        expect(
            screen.getByRole('region', { name: 'Available balance' }),
        ).toHaveTextContent(
            'A restriction has applied since 25 Sept 2026. Deposits still work.',
        );
        expect(screen.getByText('Restricted')).toBeInTheDocument();
    });

    it('keeps the deposit form for a restricted but otherwise eligible Investor (§11.4)', () => {
        const props = wallet(restrictedFixture);

        props.funding = structuredClone(wallet(depositFixture).funding);
        render(<InvestorWallet {...props} />);

        expect(props.allowed_actions).toContain('wallet.deposit');
        expect(screen.getByText('Restricted')).toBeInTheDocument();
        expect(
            screen.getByRole('region', { name: 'Available balance' }),
        ).toHaveTextContent('Deposits still work.');
        expect(
            screen.getByRole('form', { name: 'Add money' }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: 'Confirm deposit' }),
        ).toBeEnabled();
    });

    it('explains a missing deposit policy instead of offering a form', () => {
        render(<InvestorWallet {...wallet(missingFixture)} />);

        const panel = screen.getByRole('region', { name: 'Add money' });

        expect(panel).toHaveTextContent(
            "Deposits aren't available yet: no deposit policy has been set.",
        );
        expect(within(panel).queryByRole('button')).not.toBeInTheDocument();
        fireEvent.click(within(panel).getByRole('link', { name: 'Close' }));
    });

    it("keeps a live policy's id to itself and reads an unlisted refusal generically", () => {
        const props = wallet(depositFixture);

        props.funding.policy = {
            version: 'deposit-policy-1',
            synthetic: false,
            fee: { currency: 'RWF', amount: '0' },
            minimum: null,
            maximum: null,
        };
        props.preview_outcome = {
            kind: 'refused',
            code: 'SOMETHING_NEW',
            status: 409,
        };
        render(<InvestorWallet {...props} />);

        expect(
            screen.queryByText(/deposit-policy-1|Minimum|Maximum/u),
        ).not.toBeInTheDocument();
        expect(
            screen.getByText(
                'This request was refused. Refresh and try again.',
            ),
        ).toBeInTheDocument();
    });

    it('states a quote refusal and keeps deposit closed', () => {
        render(<InvestorWallet {...wallet(unverifiedFixture)} />);

        expect(screen.getByRole('alert')).toHaveTextContent(
            "That account isn't verified for deposits yet.",
        );
        expect(
            screen.getByRole('button', { name: 'Confirm deposit' }),
        ).toBeDisabled();
    });

    it('names the policy bounds for an amount outside them and credits nothing', () => {
        const props = wallet(depositFixture);
        const quote = props.funding.quote!;

        quote.amount = { currency: 'RWF', amount: '6000000' };
        quote.credited = { currency: 'RWF', amount: '6000000' };
        quote.refusal = 'VALIDATION_FAILED';
        const { unmount } = render(<InvestorWallet {...props} />);
        const panel = screen.getByRole('form', { name: 'Add money' });

        expect(within(panel).getByRole('alert')).toHaveTextContent(
            'Enter an amount between RWF 1,000 and RWF 5,000,000.',
        );
        expect(panel).toHaveTextContent('Credited once confirmed—');
        expect(
            within(panel).getByRole('button', { name: 'Confirm deposit' }),
        ).toBeDisabled();
        unmount();

        const bounds = (
            minimum: string | null,
            maximum: string | null,
            text: string,
        ) => {
            const next = wallet(depositFixture);

            next.funding.quote = { ...quote };
            next.funding.policy = {
                ...next.funding.policy!,
                minimum:
                    minimum === null
                        ? null
                        : { currency: 'RWF', amount: minimum },
                maximum:
                    maximum === null
                        ? null
                        : { currency: 'RWF', amount: maximum },
            };
            const view = render(<InvestorWallet {...next} />);

            expect(screen.getByRole('alert')).toHaveTextContent(text);
            view.unmount();
        };

        bounds('1000', null, 'Enter at least RWF 1,000.');
        bounds(null, '5000000', 'Enter at most RWF 5,000,000.');
        bounds(
            null,
            null,
            'Some details need correcting before this can go ahead.',
        );
    });

    it('shows a field error the server returns', async () => {
        const user = userEvent.setup();

        inertia.httpErrors = { amount: 'Enter at least RWF 1,000.' };
        inertia.queue.push(() => Promise.resolve(undefined));
        render(<InvestorWallet {...wallet(depositFixture)} />);
        await user.click(
            screen.getByRole('button', { name: 'Confirm deposit' }),
        );
        expect(
            await screen.findByText('Enter at least RWF 1,000.'),
        ).toBeInTheDocument();
    });

    it('shows an empty wallet with a way to link an account', () => {
        render(<InvestorWallet {...wallet(emptyFixture)} />);

        expect(
            screen.getByRole('link', { name: 'Link an account' }),
        ).toHaveAttribute('href', '/preview/investor-profile-linked');
        expect(
            screen.getByText('No transactions in this range.'),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('region', { name: 'Held for checkout' }),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByRole('region', { name: 'Deposits' }),
        ).not.toBeInTheDocument();
    });

    it('keeps the deposit panel open beside the history on a wide screen', () => {
        setWide(true);
        const { unmount } = render(<InvestorWallet {...wallet()} />);

        const panel = screen.getByRole('form', { name: 'Add money' });

        expect(
            within(panel).queryByRole('link', { name: 'Close' }),
        ).not.toBeInTheDocument();
        expect(panel).toHaveTextContent('Credited once confirmed—');
        unmount();

        const props = wallet(emptyFixture);

        render(<InvestorWallet {...props} />);
        expect(
            screen.getByText(
                "Deposits aren't open on this account yet. Rozine turns them on once the account is cleared for money movement.",
            ),
        ).toBeInTheDocument();
    });

    it('renders the live-minimal shape', () => {
        render(<InvestorWallet {...wallet(minimalFixture)} />);

        expect(
            screen.getByRole('region', { name: 'Available balance' }),
        ).toHaveTextContent('RWF 0');
        expect(screen.getByRole('link', { name: 'Deposit' })).toHaveAttribute(
            'href',
            '/investor/wallet?kind=deposit',
        );
    });

    it('hides destinations with no live route rather than sending the Investor elsewhere', () => {
        const live = () => {
            const props = wallet(minimalFixture);

            props.links = {
                ...props.links,
                deals: null,
                portfolio: null,
                profile: null,
                notifications: null,
                link_account: null,
                launcher: { url: '/dashboard', method: 'get' },
                operation: {
                    url: '/investor/wallet-operations/{request_id}',
                    method: 'get',
                },
            };
            props.actions.deposit.url = '/investor/wallet/deposits';

            return props;
        };
        const hrefs = () =>
            screen
                .getAllByRole('link')
                .map((link) => link.getAttribute('href') ?? '');

        const { unmount } = render(<InvestorWallet {...live()} />);

        expect(
            screen.queryByRole('link', { name: 'Back' }),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByRole('link', { name: 'Link an account' }),
        ).not.toBeInTheDocument();
        expect(
            screen.getByText('No payout account linked yet.'),
        ).toBeInTheDocument();
        expect(hrefs().filter((href) => href.includes('/preview/'))).toEqual(
            [],
        );
        unmount();

        setWide(true);
        render(<InvestorWallet {...live()} />);

        for (const name of ['Deals', 'Portfolio', 'Profile']) {
            expect(
                screen.queryByRole('link', { name }),
            ).not.toBeInTheDocument();
        }

        expect(hrefs()).toContain('/dashboard');
        expect(hrefs().filter((href) => href.includes('/preview/'))).toEqual(
            [],
        );
    });

    describe('S3-B binding contract', () => {
        const RELOADED = [
            'wallet',
            'funding',
            'deposits',
            'history',
            'allowed_actions',
        ];
        const requestId = (index: number) =>
            (inertia.calls[index].body as { request_id: string }).request_id;

        it('keeps pending deposits outside the total, drawing the server’s figures as sent', () => {
            render(<InvestorWallet {...wallet(pendingFixture)} />);

            const balance = screen.getByRole('region', {
                name: 'Available balance',
            });

            expect(balance).toHaveTextContent('RWF 1,733,485');
            expect(balance).not.toHaveTextContent('RWF 1,933,485');
            expect(balance).toHaveTextContent('Available balanceRWF 1,253,485');
            expect(balance).toHaveTextContent(
                'RWF 200,000 not yet confirmed — not in the total',
            );
        });

        it('offers no form without a linked method, even under a policy', () => {
            const props = wallet(depositFixture);

            props.funding.methods = [];
            render(<InvestorWallet {...props} />);

            expect(
                screen.queryByRole('form', { name: 'Add money' }),
            ).not.toBeInTheDocument();
            expect(
                screen.getByRole('region', { name: 'Add money' }),
            ).toHaveTextContent(
                "Deposits aren't open on this account yet. Rozine turns them on once the account is cleared for money movement.",
            );
            expect(screen.queryByLabelText('AMOUNT')).not.toBeInTheDocument();
            expect(
                screen.getByRole('link', { name: 'Link an account' }),
            ).toBeInTheDocument();
        });

        it('names a restriction neutrally when the server withholds deposit, and offers no form', () => {
            const props = wallet(restrictedFixture);

            props.allowed_actions = [];
            props.funding = structuredClone(wallet(depositFixture).funding);
            render(<InvestorWallet {...props} />);

            expect(
                screen.getByRole('region', { name: 'Available balance' }),
            ).toHaveTextContent(
                'A restriction has applied since 25 Sept 2026. Deposits are not currently available.',
            );
            expect(screen.getByText('Restricted')).toBeInTheDocument();
            expect(
                screen.queryByRole('form', { name: 'Add money' }),
            ).not.toBeInTheDocument();
            expect(
                screen.getByRole('region', { name: 'Add money' }),
            ).toHaveTextContent(
                "Deposits aren't open on this account yet. Rozine turns them on once the account is cleared for money movement.",
            );
            expect(
                screen.queryByRole('button', { name: 'Confirm deposit' }),
            ).not.toBeInTheDocument();
        });

        it('never renders a provider reference the server might leak', () => {
            const props = wallet(unknownFixture);
            const leak = { provider_reference: 'MTN-TXN-884213' };

            Object.assign(props.deposits[0], leak);
            Object.assign(props.deposits[0].intent_receipt, leak);
            Object.assign(props.receipt as object, leak);
            Object.assign(
                (props.receipt as { intent_receipt: object }).intent_receipt,
                leak,
            );
            const { container } = render(<InvestorWallet {...props} />);

            expect(container).not.toHaveTextContent('MTN-TXN-884213');
            expect(document.body).not.toHaveTextContent('MTN-TXN-884213');
        });

        it('reloads exactly the wallet facts when a recorded intent carries no next page', async () => {
            finishReloads();
            render(<InvestorWallet {...wallet(depositFixture)} />);

            inertia.queue.push(
                answers({
                    status: 'completed',
                    code: 'DEPOSIT_INTENT_RECORDED',
                    data: {
                        receipt: { code: 'DEPOSIT_INTENT_RECORDED' },
                        current: null,
                        next: null,
                    },
                }),
            );
            fireEvent.submit(screen.getByRole('form', { name: 'Add money' }));
            await act(async () => {
                await Promise.resolve();
            });

            expect(Object.keys(inertia.calls[0].body as object).sort()).toEqual(
                [
                    'amount',
                    'identity_context_revision',
                    'method_id',
                    'request_id',
                ],
            );
            expect(inertia.visit).not.toHaveBeenCalled();
            expect(inertia.reload).toHaveBeenCalledTimes(1);
            expect(screen.getByLabelText('AMOUNT')).toHaveValue('');
            expect(inertia.reload).toHaveBeenCalledWith(
                expect.objectContaining({ only: RELOADED }),
            );
            expect(
                screen.getByRole('region', { name: 'Available balance' }),
            ).toHaveTextContent('RWF 1,733,485');
        });

        it('recovers a lost answer by looking up the same request_id, sending no second intent', async () => {
            render(<InvestorWallet {...wallet(depositFixture)} />);

            inertia.queue.push(offline());
            inertia.queue.push(
                answers({
                    status: 'completed',
                    code: 'DEPOSIT_INTENT_RECORDED',
                    data: {
                        receipt: { code: 'DEPOSIT_INTENT_RECORDED' },
                        current: null,
                        next: {
                            url: '/preview/investor-wallet-deposit-pending',
                            method: 'get',
                        },
                    },
                }),
            );
            fireEvent.submit(screen.getByRole('form', { name: 'Add money' }));
            await act(async () => {
                await Promise.resolve();
            });

            expect(inertia.calls).toHaveLength(2);
            expect(inertia.calls[1]).toEqual({
                url: `/preview/investor-wallet-operation-${requestId(0)}`,
                method: 'get',
                body: {
                    identity_context_revision: 5,
                    command: 'wallet.deposit',
                },
            });
            expect(
                inertia.calls.filter((call) => call.method === 'post'),
            ).toHaveLength(1);
            expect(inertia.visit).toHaveBeenCalledWith(
                {
                    url: '/preview/investor-wallet-deposit-pending',
                    method: 'get',
                },
                { onFinish: expect.any(Function) },
            );
        });

        it('treats IDEMPOTENCY_CONFLICT as final: no refresh, no lookup and no same-key retry', async () => {
            render(<InvestorWallet {...wallet(depositFixture)} />);

            inertia.queue.push(fails(409, { code: 'IDEMPOTENCY_CONFLICT' }));
            fireEvent.submit(screen.getByRole('form', { name: 'Add money' }));

            expect(
                await screen.findByText(
                    'This request was already used for something else. Start again from the current details.',
                ),
            ).toBeInTheDocument();
            expect(inertia.calls).toHaveLength(1);
            expect(inertia.reload).not.toHaveBeenCalled();
            expect(
                screen.queryByRole('button', {
                    name: 'Send the same request again',
                }),
            ).not.toBeInTheDocument();
            expect(
                screen.queryByRole('button', { name: 'Check again' }),
            ).not.toBeInTheDocument();

            inertia.queue.push(fails(409, { code: 'VERSION_CONFLICT' }));
            fireEvent.submit(screen.getByRole('form', { name: 'Add money' }));
            await act(async () => {
                await Promise.resolve();
            });
            expect(requestId(1)).not.toBe(requestId(0));
        });

        it('withdraws the same-key retry when the refreshed facts no longer allow deposit', async () => {
            const props = wallet(depositFixture);
            const { rerender } = render(<InvestorWallet {...props} />);

            inertia.reload.mockImplementation(
                (options: { onFinish: () => void }) => {
                    rerender(
                        <InvestorWallet {...props} allowed_actions={[]} />,
                    );
                    options.onFinish();
                },
            );
            inertia.queue.push(fails(503, { code: 'RETRYABLE_CONTENTION' }));
            inertia.queue.push(fails(404, { code: 'OPERATION_NOT_FOUND' }));
            fireEvent.submit(screen.getByRole('form', { name: 'Add money' }));

            expect(
                await screen.findByText(
                    'Nothing was recorded, and this action is no longer available with the current details.',
                ),
            ).toBeInTheDocument();
            expect(inertia.reload).toHaveBeenCalledWith(
                expect.objectContaining({ only: RELOADED }),
            );
            expect(
                screen.queryByRole('button', {
                    name: 'Send the same request again',
                }),
            ).not.toBeInTheDocument();
            expect(
                screen.queryByRole('form', { name: 'Add money' }),
            ).not.toBeInTheDocument();
            expect(inertia.calls).toHaveLength(2);
        });

        it('keeps the live-minimal shape free of a preview outcome and seeds no notice', () => {
            const props = wallet(minimalFixture);

            expect(props).not.toHaveProperty('preview_outcome');
            props.funding.kind = 'deposit';
            render(<InvestorWallet {...props} />);

            const panel = screen.getByRole('region', { name: 'Add money' });

            expect(panel).toHaveTextContent(
                "Deposits aren't available yet: no deposit policy has been set.",
            );
            expect(within(panel).queryByRole('button')).not.toBeInTheDocument();
        });
    });
});
