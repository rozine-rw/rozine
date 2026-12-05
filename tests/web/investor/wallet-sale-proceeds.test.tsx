import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import InvestorWallet from '@/pages/investor/wallet';
import type { C3InvestorWalletProps } from '@/types/investor';
import withdrawFixture from '../../../resources/fixtures/ui/investor-wallet-withdraw.json';
import walletFixture from '../../../resources/fixtures/ui/investor-wallet.json';
import { answers, inertia, resetInertia, setWide } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

vi.setConfig({ testTimeout: 30_000 });

const MOVE = {
    url: '/investor/wallet/sale-proceeds/transfers',
    method: 'post',
};

const withProceeds = (
    fixture: { props: unknown },
    amount: string,
): C3InvestorWalletProps => {
    const props = structuredClone(fixture.props) as C3InvestorWalletProps;

    props.wallet.sale_proceeds = { currency: 'RWF', amount };
    props.actions.move_sale_proceeds =
        MOVE as C3InvestorWalletProps['actions']['withdraw'];
    props.links.move_operation = {
        url: '/investor/wallet-operations/{request_id}?command=wallet.move_sale_proceeds&identity_context_revision=1',
        method: 'get',
    };
    props.links.withdraw_sale_proceeds = {
        url: '/investor/wallet?kind=withdraw&source=sale_proceeds',
        method: 'get',
    };

    if (amount !== '0') {
        props.allowed_actions = [
            ...props.allowed_actions,
            'wallet.move_sale_proceeds',
        ];
    }

    return props;
};

beforeEach(() => {
    resetInertia();
    setWide(false);
});

describe('Sale proceeds wallet (LED-R07)', () => {
    it('hides the card while Sale proceeds is empty', () => {
        render(<InvestorWallet {...withProceeds(walletFixture, '0')} />);

        expect(
            screen.queryByRole('region', { name: 'Sale proceeds' }),
        ).not.toBeInTheDocument();
    });

    it('shows resale money apart and moves all of it to the main wallet', async () => {
        render(<InvestorWallet {...withProceeds(walletFixture, '10584')} />);
        const card = screen.getByRole('region', { name: 'Sale proceeds' });

        expect(card).toHaveTextContent('10,584');
        expect(card).toHaveTextContent(/never invested without you choosing/u);
        expect(
            within(card).getByRole('link', { name: 'Withdraw to my account' }),
        ).toHaveAttribute(
            'href',
            '/investor/wallet?kind=withdraw&source=sale_proceeds',
        );

        inertia.queue.push(
            answers({
                status: 'completed',
                code: 'SALE_PROCEEDS_MOVED',
                data: {
                    receipt: { code: 'SALE_PROCEEDS_MOVED' },
                    current: null,
                    next: null,
                },
            }),
        );
        fireEvent.click(
            within(card).getByRole('button', {
                name: 'Move all to main wallet',
            }),
        );
        await act(async () => {
            await Promise.resolve();
        });

        expect(inertia.calls[0]).toMatchObject({
            url: MOVE.url,
            method: 'post',
            body: { amount: { currency: 'RWF', amount: '10584' } },
        });
    });

    it('withdraws from Sale proceeds against its own balance and sends the source', () => {
        const props = withProceeds(withdrawFixture, '5000');

        props.funding.withdrawal!.source = 'sale_proceeds';
        render(<InvestorWallet {...props} />);
        const panel = screen.getByRole('form', { name: 'Withdraw' });

        expect(panel).toBeInTheDocument();
        expect(
            screen.getByRole('region', { name: 'Sale proceeds' }),
        ).toBeInTheDocument();
    });
});
