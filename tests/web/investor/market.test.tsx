import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import InvestorCart from '@/pages/investor/cart';
import InvestorMarket from '@/pages/investor/market';
import type {
    C3InvestorCartProps,
    InvestorMarketProps,
} from '@/types/investor';
import emptyCartFixture from '../../../resources/fixtures/ui/investor-cart-empty.json';
import marketFixture from '../../../resources/fixtures/ui/investor-market.json';
import { inertia, resetInertia, setWide } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

vi.setConfig({ testTimeout: 30_000 });

const props = (fixture: { props: unknown }) =>
    structuredClone(fixture.props) as InvestorMarketProps;

beforeEach(() => {
    resetInertia();
    setWide(false);
});

describe('Investor tabs', () => {
    it('flags the Market tab Off and greys the page out while App Control has resale off', () => {
        inertia.shared = { switched_off: ['resale_market'] };
        render(<InvestorMarket {...props(marketFixture)} />);

        const nav = screen.getAllByRole('navigation')[0];

        expect(
            within(nav)
                .getAllByRole('link')
                .map((link) => link.textContent),
        ).toEqual(['Deals', 'Portfolio', 'MarketOff', 'Profile']);
        expect(screen.getAllByRole('status')[0]).toHaveTextContent(
            'Resale is closed during the sandbox test',
        );
        const area = screen.getByTestId('switched-off');
        expect(area).toHaveAttribute('inert');
        expect(area).toHaveAttribute('aria-disabled', 'true');
        expect(area).toContainElement(screen.getByText('Browse'));
        expect(
            screen.queryByRole('button', { name: 'Browse' }),
        ).not.toBeInTheDocument();
    });

    it('lists the four tabs in order, with Market current on Market', () => {
        render(<InvestorMarket {...props(marketFixture)} />);

        const nav = screen.getAllByRole('navigation')[0];
        const tabs = within(nav)
            .getAllByRole('link')
            .map((link) => link.textContent);

        expect(tabs).toEqual(['Deals', 'Portfolio', 'Market', 'Profile']);
        expect(
            within(nav).getByRole('link', { name: 'Market' }),
        ).toHaveAttribute('href', '/preview/investor-market');
        expect(
            within(nav).getByRole('link', { name: 'Market' }),
        ).toHaveAttribute('aria-current', 'page');
    });

    it('leaves out a tab the server does not link', () => {
        const page = props(marketFixture);
        page.links.portfolio = null;

        render(<InvestorMarket {...page} />);

        expect(
            screen.queryByRole('link', { name: 'Portfolio' }),
        ).not.toBeInTheDocument();
        expect(
            screen.getAllByRole('link', { name: 'Market' })[0],
        ).toHaveAttribute('aria-current', 'page');
    });

    it('draws no Cart tab anywhere (BRS v4.2 APP-I01)', () => {
        render(<InvestorMarket {...props(marketFixture)} />);

        expect(
            screen.queryByRole('link', { name: /Cart/u }),
        ).not.toBeInTheDocument();
    });
});

describe('Market', () => {
    it('opens on Browse with its filters and the design empty book on a phone', () => {
        render(<InvestorMarket {...props(marketFixture)} />);

        expect(screen.getByRole('heading', { name: 'Market' })).toHaveClass(
            'text-2xl',
        );
        expect(
            screen.getByText(
                'Trade active Rozine Commercial Papers before maturity.',
            ),
        ).toBeInTheDocument();
        expect(screen.getByRole('tab', { name: 'Browse' })).toHaveAttribute(
            'aria-selected',
            'true',
        );

        for (const label of ['Performance', 'Status', 'Industry']) {
            expect(screen.getByText(label)).toBeInTheDocument();
        }

        expect(
            screen.getByText('No commercial papers are for sale yet'),
        ).toBeInTheDocument();
        expect(
            screen.getByText(
                'Commercial papers appear here when investors list them for resale.',
            ),
        ).toBeInTheDocument();
        expect(
            screen.queryByText('No commercial papers match these filters'),
        ).not.toBeInTheDocument();
        expect(screen.getByText('🗂')).toBeInTheDocument();
    });

    it('draws the desktop header without the subtitle, and its Orders view', async () => {
        const user = userEvent.setup();
        setWide(true);

        render(<InvestorMarket {...props(marketFixture)} />);

        expect(screen.getByRole('heading', { name: 'Market' })).toHaveClass(
            'text-[19px]',
        );
        expect(
            screen.queryByText(
                'Trade active Rozine Commercial Papers before maturity.',
            ),
        ).not.toBeInTheDocument();
        expect(screen.getByRole('tab', { name: 'Orders' })).toHaveClass(
            'text-xs',
        );

        expect(screen.queryByText('No order selected')).not.toBeInTheDocument();

        await user.click(screen.getByRole('tab', { name: 'Orders' }));

        expect(screen.getByText('No orders in this tab.')).toBeInTheDocument();
        expect(
            screen.getByRole('complementary', { name: 'Order detail' }),
        ).toHaveTextContent(
            "Order detailNo order selectedPick an order on the left to see why it has or hasn't filled.",
        );
    });

    it('switches to Saved and to Orders, each with its own empty state', async () => {
        const user = userEvent.setup();

        render(<InvestorMarket {...props(marketFixture)} />);

        await user.click(screen.getByRole('tab', { name: 'Saved' }));

        expect(
            screen.getByText('No saved commercial papers yet'),
        ).toBeInTheDocument();
        expect(
            screen.getByText(
                'Swipe a commercial paper up to save it here for later.',
            ),
        ).toBeInTheDocument();
        expect(screen.getByText('🔖')).toBeInTheDocument();

        await user.click(screen.getByRole('tab', { name: 'Orders' }));

        expect(screen.getByRole('tab', { name: 'Orders' })).toHaveAttribute(
            'aria-selected',
            'true',
        );
        expect(screen.queryByText('Performance')).not.toBeInTheDocument();
        expect(screen.getByText('No orders in this tab.')).toBeInTheDocument();

        await user.click(screen.getByRole('tab', { name: 'Cancelled' }));

        expect(screen.getByRole('tab', { name: 'Cancelled' })).toHaveAttribute(
            'aria-selected',
            'true',
        );
        expect(screen.getByText('No orders in this tab.')).toBeInTheDocument();
    });

    it('opens a filter, picks an option and closes on a pick, Escape or a click outside', async () => {
        const user = userEvent.setup();

        render(<InvestorMarket {...props(marketFixture)} />);

        const industry = screen.getAllByRole('button', { name: /All/ })[2];

        await user.click(industry);

        expect(industry).toHaveAttribute('aria-expanded', 'true');

        const list = screen.getByRole('listbox', { name: 'Industry' });

        expect(
            within(list)
                .getAllByRole('option')
                .map((option) => option.textContent),
        ).toEqual([
            'All',
            'Agriculture',
            'Manufacturing',
            'Energy',
            'Technology',
            'Logistics',
            'Finance',
        ]);
        expect(
            within(list).getByRole('option', { name: 'All' }),
        ).toHaveAttribute('aria-selected', 'true');

        await user.click(within(list).getByRole('option', { name: 'Energy' }));

        expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: /Energy/ }),
        ).toHaveTextContent('▼');
        expect(screen.getByText('Energy', { selector: 'span' })).toHaveClass(
            'text-rz-ink',
        );

        await user.click(screen.getByRole('button', { name: /Energy/ }));
        fireEvent.mouseDown(screen.getByRole('listbox'));

        expect(screen.getByRole('listbox')).toBeInTheDocument();

        fireEvent.keyDown(document, { key: 'Tab' });

        expect(screen.getByRole('listbox')).toBeInTheDocument();

        fireEvent.keyDown(document, { key: 'Escape' });

        expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

        await user.click(screen.getAllByRole('button', { name: /All/ })[0]);

        expect(
            screen.getByRole('listbox', { name: 'Performance' }),
        ).toBeInTheDocument();

        fireEvent.mouseDown(document.body);

        expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

        await user.click(screen.getAllByRole('button', { name: /All/ })[1]);
        await user.click(screen.getByRole('option', { name: 'Sold' }));

        expect(
            screen.getByRole('button', { name: /Sold/ }),
        ).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: /All/ }));
        await user.click(screen.getByRole('option', { name: 'Highest Yield' }));

        expect(
            screen.getByRole('button', { name: /Highest Yield/ }),
        ).toBeInTheDocument();
        expect(
            screen.getByText('No commercial papers match these filters'),
        ).toBeInTheDocument();
    });
});

describe('The old Cart address', () => {
    it('says there is no cart and goes on to Deals (BRS v4.2 INV-R02)', () => {
        const page = structuredClone(
            emptyCartFixture.props,
        ) as C3InvestorCartProps;

        render(<InvestorCart {...page} />);

        expect(
            screen.getByRole('heading', { name: 'There is no cart any more' }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'Go to Deals' }),
        ).toHaveAttribute('href', '/preview/investor-deals');
        expect(inertia.visit).toHaveBeenCalledWith(page.links.deals, {
            replace: true,
        });
        expect(
            screen.queryByRole('link', { name: /Cart/u }),
        ).not.toBeInTheDocument();
    });

    it('stays put when the server links no Deals', () => {
        const page = structuredClone(
            emptyCartFixture.props,
        ) as C3InvestorCartProps;
        page.links.deals = null;

        render(<InvestorCart {...page} />);

        expect(inertia.visit).not.toHaveBeenCalled();
        expect(
            screen.queryByRole('link', { name: 'Go to Deals' }),
        ).not.toBeInTheDocument();
    });
});
