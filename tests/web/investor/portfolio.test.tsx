import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import InvestorHolding from '@/pages/investor/holding';
import InvestorPortfolio from '@/pages/investor/portfolio';
import type {
    C3InvestorHoldingProps,
    C3InvestorPortfolioProps,
} from '@/types/investor';
import arrearsFixture from '../../../resources/fixtures/ui/investor-holding-arrears.json';
import defaultedFixture from '../../../resources/fixtures/ui/investor-holding-defaulted.json';
import frozenFixture from '../../../resources/fixtures/ui/investor-holding-frozen.json';
import issuedFixture from '../../../resources/fixtures/ui/investor-holding-issued.json';
import holdingMinimalFixture from '../../../resources/fixtures/ui/investor-holding-live-minimal.json';
import maturedFixture from '../../../resources/fixtures/ui/investor-holding-matured.json';
import planFixture from '../../../resources/fixtures/ui/investor-holding-plan.json';
import holdingFixture from '../../../resources/fixtures/ui/investor-holding.json';
import awaitingFixture from '../../../resources/fixtures/ui/investor-portfolio-awaiting-issue.json';
import earningsFixture from '../../../resources/fixtures/ui/investor-portfolio-earnings.json';
import emptyFixture from '../../../resources/fixtures/ui/investor-portfolio-empty.json';
import portfolioMinimalFixture from '../../../resources/fixtures/ui/investor-portfolio-live-minimal.json';
import portfolioMaturedFixture from '../../../resources/fixtures/ui/investor-portfolio-matured.json';
import savedFixture from '../../../resources/fixtures/ui/investor-portfolio-saved.json';
import secondaryFixture from '../../../resources/fixtures/ui/investor-portfolio-secondary.json';
import portfolioFixture from '../../../resources/fixtures/ui/investor-portfolio.json';
import { resetInertia, setWide } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

vi.setConfig({ testTimeout: 30_000 });

const portfolio = (fixture: { props: unknown } = portfolioFixture) =>
    structuredClone(fixture.props) as C3InvestorPortfolioProps;
const holding = (fixture: { props: unknown } = holdingFixture) =>
    structuredClone(fixture.props) as C3InvestorHoldingProps;

beforeEach(() => {
    resetInertia();
    setWide(false);
});

describe('Portfolio', () => {
    it('counts a single business in the singular', () => {
        const props = portfolio();

        props.totals.businesses = 1;
        render(<InvestorPortfolio {...props} />);

        expect(
            screen.getByRole('region', { name: 'TOTAL VALUE' }),
        ).toHaveTextContent(/1 business(?!es)/);
    });

    it('shows value, holdings and health from server facts, three at a time on a phone', async () => {
        const user = userEvent.setup();

        render(<InvestorPortfolio {...portfolio()} />);

        expect(
            screen.getByRole('heading', { name: 'Portfolio' }),
        ).toBeInTheDocument();

        const total = screen.getByRole('region', { name: 'TOTAL VALUE' });

        expect(total).toHaveTextContent('6 businesses');
        expect(total).toHaveTextContent('RWF 4,484,386');
        expect(total).toHaveTextContent('RWF 4.2M');
        expect(total).toHaveTextContent('+RWF 309K');
        expect(total).toHaveTextContent('Next: RWF 701K · Oct ’26');
        expect(total).toHaveTextContent('THIS MONTH+RWF 96K');
        expect(total).toHaveTextContent('AVG / MORWF 540K');

        const tabs = screen.getByRole('navigation', { name: 'Holdings' });

        expect(
            within(tabs).getByRole('link', { name: 'Active' }),
        ).toHaveAttribute('aria-current', 'page');
        expect(
            within(tabs).getByRole('link', { name: 'Matured' }),
        ).not.toHaveAttribute('aria-current');
        expect(
            within(tabs)
                .getAllByRole('link')
                .map((link) => link.textContent),
        ).toEqual(['Active', 'Matured', 'Secondary', 'Saved']);

        const cards = () => screen.getAllByRole('link', { name: /Details/u });

        expect(cards()).toHaveLength(3);
        expect(cards()[0]).toHaveTextContent('GreenLeaf Agro');
        expect(cards()[0]).toHaveTextContent('+11.3%');
        expect(cards()[0]).toHaveTextContent('Invested RWF 800,000');
        expect(cards()[0]).toHaveTextContent('Matures Oct 2026 · 5/6 payments');
        expect(cards()[2]).toHaveTextContent('In arrears');

        await user.click(
            screen.getByRole('button', { name: 'See all 3 more ›' }),
        );
        expect(cards()).toHaveLength(6);
        expect(cards()[5]).toHaveTextContent('Watch');
    });

    it('lists who pays in each upcoming month and the exposure by industry and rating', async () => {
        const user = userEvent.setup();

        render(<InvestorPortfolio {...portfolio()} />);

        const payouts = screen.getByRole('region', {
            name: 'UPCOMING PAYOUTS · RWF',
        });

        expect(
            within(payouts).getByText('October 2026', { selector: 'span' }),
        ).toBeInTheDocument();
        expect(
            within(payouts).getByText('4 businesses pay this month'),
        ).toBeInTheDocument();
        await user.click(
            within(payouts).getByRole('radio', { name: 'December 2026' }),
        );
        expect(
            within(payouts).getByRole('radio', { name: 'December 2026' }),
        ).toBeChecked();
        expect(
            within(payouts).getByText(/business(es)? pays? this month/u),
        ).toBeInTheDocument();

        const industries = screen.getByRole('region', {
            name: 'DIVERSIFICATION BY INDUSTRY',
        });

        expect(within(industries).getByText('Agriculture')).toBeInTheDocument();
        expect(within(industries).getByText('30%')).toBeInTheDocument();

        const risk = screen.getByRole('region', { name: 'RISK BALANCE' });

        expect(within(risk).getByText('55%')).toBeInTheDocument();
        expect(screen.getByText('Well diversified')).toBeInTheDocument();
        expect(
            screen.getByText(
                'Your capital is spread across 6 businesses with no single position dominating. Keep it up.',
            ),
        ).toBeInTheDocument();
        expect(screen.getByText('IDLE IN WALLET')).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'Reinvest ›' }),
        ).toHaveAttribute('href', '/preview/investor-deals');
    });

    it('flags a concentrated position and hides callouts the server does not send', () => {
        const props = portfolio();

        props.concentration = {
            status: 'concentrated',
            business: 'Intare Supply',
            share_pct: 42,
        };
        props.idle = null;
        props.payouts[1].payers = [props.payouts[1].payers[0]];
        const { unmount } = render(<InvestorPortfolio {...props} />);

        expect(screen.getByText('Concentrated position')).toBeInTheDocument();
        expect(
            screen.getByText(/Intare Supply is 42% of your invested capital/u),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'Browse to diversify' }),
        ).toBeInTheDocument();
        expect(screen.queryByText('IDLE IN WALLET')).not.toBeInTheDocument();
        unmount();

        props.concentration = null;
        props.totals.next_payout = null;
        render(<InvestorPortfolio {...props} />);
        expect(screen.queryByText('Well diversified')).not.toBeInTheDocument();
        expect(
            screen.queryByText('Concentrated position'),
        ).not.toBeInTheDocument();
        expect(screen.queryByText(/Next:/u)).not.toBeInTheDocument();
    });

    it('explains an empty portfolio and the matured tab', () => {
        const { unmount } = render(
            <InvestorPortfolio {...portfolio(emptyFixture)} />,
        );

        expect(screen.getByText('Nothing held yet')).toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'Browse opportunities' }),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('region', { name: 'UPCOMING PAYOUTS · RWF' }),
        ).not.toBeInTheDocument();
        unmount();

        const matured = portfolio(emptyFixture);

        matured.tab = 'matured';
        render(<InvestorPortfolio {...matured} />);
        expect(screen.getByText('Nothing here yet')).toBeInTheDocument();
        expect(
            screen.queryByRole('link', { name: 'Browse opportunities' }),
        ).not.toBeInTheDocument();
    });

    it("opens the design's Secondary and Saved tabs with their empty states", () => {
        const { unmount } = render(
            <InvestorPortfolio {...portfolio(secondaryFixture)} />,
        );

        expect(
            within(
                screen.getByRole('navigation', { name: 'Holdings' }),
            ).getByRole('link', { name: 'Secondary' }),
        ).toHaveAttribute('aria-current', 'page');
        expect(screen.getByText('Nothing here yet')).toBeInTheDocument();
        expect(
            screen.getByText('Holdings in this category will appear here.'),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('link', { name: 'Browse opportunities' }),
        ).not.toBeInTheDocument();
        unmount();

        render(<InvestorPortfolio {...portfolio(savedFixture)} />);

        expect(
            within(
                screen.getByRole('navigation', { name: 'Holdings' }),
            ).getByRole('link', { name: 'Saved' }),
        ).toHaveAttribute('aria-current', 'page');
        expect(screen.getByText('No saved deals yet')).toBeInTheDocument();
        // No deal can be saved yet, so the design's "tap the heart" hint is left out.
        expect(screen.queryByText(/heart/u)).not.toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'Browse opportunities' }),
        ).toHaveAttribute('href', '/preview/investor-deals');
    });

    it('lists units bought on the market on the Secondary tab (QA #656)', () => {
        const props = portfolio(secondaryFixture);

        props.bought = [
            {
                lot_id: 'lot-1',
                note_id: 'note-1',
                name: 'Kivu Harvest Ltd',
                accent: props.industries[0]?.accent ?? 'blue',
                industry: 'Agriculture',
                units: '2',
                price: { currency: 'RWF', amount: '4500' },
                paid: { currency: 'RWF', amount: '9000' },
                bought_at: '2026-11-16T16:16:00+00:00',
                link: { url: '/investor/market', method: 'get' },
            },
        ];
        render(<InvestorPortfolio {...props} />);

        const section = screen.getByRole('region', {
            name: 'Bought on the market',
        });

        expect(within(section).getByRole('link')).toHaveTextContent(
            /Kivu Harvest Ltd2 × minimum amount at RWF 4,500 each · bought .*RWF 9,000/u,
        );
        expect(screen.queryByText('Nothing here yet')).not.toBeInTheDocument();
    });

    it('shows units sold on the market on the Holding, with those still held (QA #656)', () => {
        const props = holding(holdingMinimalFixture);

        props.holding.resold_units = '2';
        render(<InvestorHolding {...props} />);

        expect(screen.getByText('Sold on the market')).toBeInTheDocument();
        expect(
            screen.getByText(
                `2 × minimum amount · ${Number(props.holding.issue.units) - 2} still held`,
            ),
        ).toBeInTheDocument();
    });

    it('marks a paid instalment with its date and net, and shows the rest as scheduled (QA #645)', () => {
        const props = holding(holdingMinimalFixture);
        const [first, ...rest] = props.holding.issue.schedule;

        props.holding.schedule = [
            {
                ...first,
                principal: { currency: 'RWF', amount: '500000' },
                return: { currency: 'RWF', amount: '55500' },
                paid_on: '2026-11-16',
                net: { currency: 'RWF', amount: '548840' },
            },
            ...rest.map((row) => ({ ...row, paid_on: null, net: null })),
        ];
        render(<InvestorHolding {...props} />);

        const rows = screen
            .getAllByRole('row')
            .filter((row) => /Paid/u.test(row.textContent ?? ''));
        expect(rows).toHaveLength(1);
        expect(rows[0]).toHaveTextContent(/RWF 548,840 net/u);
        expect(rows[0]).toHaveTextContent('RWF 500,000');
        expect(rows[0]).toHaveTextContent('RWF 55,500');
    });

    it('marks an instalment paid before it fell due as paid early', () => {
        const props = holding(holdingMinimalFixture);
        const [first, ...rest] = props.holding.issue.schedule;

        props.holding.schedule = [
            {
                ...first,
                principal: { currency: 'RWF', amount: '500000' },
                return: { currency: 'RWF', amount: '55500' },
                paid_on: '2000-01-01',
                net: { currency: 'RWF', amount: '548840' },
            },
            ...rest.map((row) => ({ ...row, paid_on: null, net: null })),
        ];
        render(<InvestorHolding {...props} />);

        expect(screen.getAllByText(/^Paid early/u).length).toBeGreaterThan(0);
    });

    it('renders the live empty portfolio with no empty breakdowns and no unlinked tab', () => {
        const props = portfolio(portfolioMinimalFixture);

        props.links.notifications = null;
        props.idle = null;
        render(<InvestorPortfolio {...props} />);

        expect(screen.getByText('Nothing held yet')).toBeInTheDocument();
        expect(
            within(
                screen.getByRole('region', { name: 'TOTAL VALUE' }),
            ).getByText('0 businesses'),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('region', {
                name: 'DIVERSIFICATION BY INDUSTRY',
            }),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByRole('region', { name: 'RISK BALANCE' }),
        ).not.toBeInTheDocument();
        expect(screen.queryByText('IDLE IN WALLET')).not.toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: 'Browse opportunities' }),
        ).toHaveAttribute('href', '/investor/deals');
    });

    it('lists a fully repaid note on the matured tab, with no awaiting commitments', () => {
        render(<InvestorPortfolio {...portfolio(portfolioMaturedFixture)} />);

        const tabs = screen.getByRole('navigation', { name: 'Holdings' });

        expect(
            within(tabs).getByRole('link', { name: 'Matured' }),
        ).toHaveAttribute('aria-current', 'page');
        expect(
            within(tabs).getByRole('link', { name: 'Active' }),
        ).not.toHaveAttribute('aria-current');

        const cards = screen.getAllByRole('link', { name: /Details/u });

        expect(cards).toHaveLength(1);
        expect(cards[0]).toHaveTextContent('Bugesera Haulage');
        expect(cards[0]).toHaveTextContent('Matured');
        expect(cards[0]).toHaveAttribute(
            'href',
            '/preview/investor-holding-matured',
        );
        expect(
            screen.queryByRole('region', { name: 'Awaiting issue' }),
        ).not.toBeInTheDocument();
    });

    it('shows a falling holding in red', () => {
        const props = portfolio();

        props.holdings[0].gain = { currency: 'RWF', amount: '-12000' };
        props.holdings[0].gain_pct = '-1.5';
        render(<InvestorPortfolio {...props} />);

        expect(screen.getByText('-1.5%')).toBeInTheDocument();
        expect(screen.getByText('-RWF 12,000')).toHaveClass(
            'text-rz-danger-text',
        );
    });

    it('splits list and insights into two columns on a wide screen, four holdings first', () => {
        setWide(true);
        render(<InvestorPortfolio {...portfolio()} />);

        expect(screen.getAllByRole('link', { name: /Details/u })).toHaveLength(
            4,
        );
        expect(
            screen.getByRole('button', { name: 'See all 2 more ›' }),
        ).toBeInTheDocument();
    });
});

describe('Holding detail', () => {
    it.each([
        ['2026-09-23T09:00:00+02:00', 'in 10 days'],
        ['2026-10-02T09:00:00+02:00', 'Tomorrow'],
        ['2026-10-03T09:00:00+02:00', 'Today'],
    ])('counts the next payment from the server clock at %s', (now, due) => {
        render(<InvestorHolding {...{ ...holding(), server_time: now }} />);

        expect(screen.getAllByText(due)).toHaveLength(2);
    });

    it('shows the note’s figures, payments, rating and audited reports', async () => {
        const user = userEvent.setup();

        render(<InvestorHolding {...holding()} />);

        expect(
            screen.getByRole('heading', { name: 'GreenLeaf Agro' }),
        ).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute(
            'href',
            '/preview/investor-portfolio',
        );
        expect(screen.getByText('800,000')).toBeInTheDocument();
        expect(screen.getByText('108,000')).toBeInTheDocument();
        expect(screen.getByText('13.5% yield')).toBeInTheDocument();
        expect(screen.getByText('891,800')).toBeInTheDocument();
        expect(screen.getByText('5/6 payments')).toBeInTheDocument();
        expect(screen.getAllByText('RWF 151,333')).toHaveLength(2);
        expect(screen.getByText('5/5')).toBeInTheDocument();
        expect(screen.getByText('All on time')).toBeInTheDocument();
        expect(screen.getByText('1 month left')).toBeInTheDocument();
        expect(screen.getByText('83%')).toBeInTheDocument();
        expect(
            screen.getByRole('progressbar', { name: 'REPAYMENT PROGRESS' }),
        ).toHaveValue(83);
        expect(screen.getByText('5 of 6 payments made')).toBeInTheDocument();
        expect(screen.getByText('647 investors')).toBeInTheDocument();
        expect(screen.queryByText('Payment delayed')).not.toBeInTheDocument();

        await user.click(screen.getAllByRole('button', { name: /net/u })[0]);
        expect(
            screen.getByRole('dialog', { name: 'August 2026 monthly report' }),
        ).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Close' }));
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('surfaces arrears, the rating change and the recovery timeline at once', () => {
        render(<InvestorHolding {...holding(arrearsFixture)} />);

        expect(screen.getByText('In arrears')).toBeInTheDocument();
        expect(screen.getByText('Payment delayed')).toBeInTheDocument();
        expect(screen.getByText('11 days overdue')).toBeInTheDocument();
        expect(screen.getByText('IN RECOVERY')).toBeInTheDocument();
        expect(
            screen.getByText('Internal score has changed'),
        ).toBeInTheDocument();
        expect(
            screen.getByText(
                'Rated Strong 4.0 when you invested · now Stable 3.1',
            ),
        ).toBeInTheDocument();
        expect(screen.getByText('-0.6')).toHaveClass('text-rz-danger-text');
        expect(screen.getByText('Recovery plan agreed')).toBeInTheDocument();
        expect(screen.getByText('Repayments resume')).toHaveClass(
            'text-rz-secondary',
        );
        expect(
            screen.getByText(/Your principal remains a claim on the business/u),
        ).toBeInTheDocument();
        expect(screen.getByText('Paused')).toBeInTheDocument();
        expect(screen.getByText('Off track')).toBeInTheDocument();
        expect(
            screen.getByText('Grid outage halted production'),
        ).toBeInTheDocument();
    });

    it('discloses a declared recovery plan, a default, a freeze and a matured note', () => {
        const { unmount } = render(
            <InvestorHolding {...holding(planFixture)} />,
        );

        expect(screen.getByText('One payment deferred')).toBeInTheDocument();
        expect(screen.getByText('On track')).toBeInTheDocument();
        expect(
            screen.getByText('Harvest delayed by late rains'),
        ).toBeInTheDocument();
        expect(
            screen.getAllByRole('definition').map((row) => row.textContent),
        ).toContain('RWF 167,250');
        expect(
            screen.queryByText(/Extra paid to you/u),
        ).not.toBeInTheDocument();
        unmount();

        const { unmount: unmountSecond } = render(
            <InvestorHolding {...holding(defaultedFixture)} />,
        );

        expect(screen.getByText('Payments defaulted')).toBeInTheDocument();
        expect(screen.getByText('2 payments late')).toBeInTheDocument();
        expect(screen.getByText('4 months left')).toBeInTheDocument();
        expect(screen.getByText('-0.4')).toHaveClass('text-rz-danger-text');
        expect(
            screen.queryByText('One payment deferred'),
        ).not.toBeInTheDocument();
        unmountSecond();

        const { unmount: unmountThird } = render(
            <InvestorHolding {...holding(frozenFixture)} />,
        );

        expect(screen.getByRole('status')).toHaveTextContent(
            'This commercial paper is frozen',
        );
        expect(screen.getByText('1 payment late')).toBeInTheDocument();
        expect(screen.queryByText('PHOTOS')).not.toBeInTheDocument();
        unmountThird();

        render(<InvestorHolding {...holding(maturedFixture)} />);
        expect(screen.getAllByText('Matured')).toHaveLength(1);
        expect(screen.getByText('Fully repaid')).toBeInTheDocument();
        expect(screen.getByText('+0.4')).not.toHaveClass('text-rz-danger-text');
    });

    it('says the business is on plan, or on watch, from its newest published report', () => {
        const props = holding(issuedFixture);

        props.holding.latest_report = {
            month: '2026-09-01T00:00:00+02:00',
            status: 'healthy',
            summary: 'Coupon repaid on time.',
        };
        const { unmount } = render(<InvestorHolding {...props} />);
        const report = screen.getByRole('region', { name: 'Latest report' });

        expect(report).toHaveTextContent('September 2026 report');
        expect(report).toHaveTextContent('On plan');
        expect(report).toHaveTextContent('Coupon repaid on time.');
        unmount();

        props.holding.latest_report = {
            month: '2026-09-01T00:00:00+02:00',
            status: 'watch',
            summary: '',
        };
        render(<InvestorHolding {...props} />);
        expect(
            screen.getByRole('region', { name: 'Latest report' }),
        ).toHaveTextContent('Watchlist · under review');
    });

    it('keeps the plain diversification note where the page states no business count', () => {
        render(<InvestorPortfolio {...portfolio(earningsFixture)} />);

        expect(
            screen.getByText(
                'Your capital is spread across several businesses with no single position dominating. Keep it up.',
            ),
        ).toBeInTheDocument();
    });

    it('lays a holding out in two columns on a wide screen', () => {
        setWide(true);
        const props = holding();

        props.holding.health = 'frozen';
        render(<InvestorHolding {...props} />);

        expect(screen.getByRole('status')).toHaveTextContent(
            'This commercial paper is frozen',
        );
        expect(
            screen.getByRole('progressbar', { name: 'REPAYMENT PROGRESS' }),
        ).toBeInTheDocument();
    });
});

describe('Commitments and issue (C3)', () => {
    it('lists commitments awaiting issue apart from holdings, never counted among them', () => {
        const { unmount } = render(<InvestorPortfolio {...portfolio()} />);

        const awaiting = screen.getByRole('region', { name: 'Awaiting issue' });

        expect(awaiting).toHaveTextContent('Commitments, not yet holdings');
        expect(
            within(awaiting).getByRole('link', { name: /GreenLeaf Agro/u }),
        ).toHaveAttribute('href', '/preview/investor-commitment-confirmed');
        expect(awaiting).toHaveTextContent(
            'Committed — issued after disbursement',
        );
        expect(
            within(awaiting).getByRole('link', { name: /Kivu Coffee/u }),
        ).toHaveTextContent('Payout not yet confirmed — checking');
        expect(awaiting).not.toHaveTextContent(/failed|paid out|refunded/iu);
        expect(awaiting).toHaveTextContent('RWF 30,0006 × minimum amount');
        unmount();

        render(<InvestorPortfolio {...portfolio(awaitingFixture)} />);
        expect(
            screen.getByRole('region', { name: 'Awaiting issue' }),
        ).toBeInTheDocument();
        // A commitment awaiting issue is not "nothing": a short note stands in for the empty state.
        expect(screen.queryByText('Nothing held yet')).not.toBeInTheDocument();
        expect(
            screen.queryByRole('link', { name: 'Browse opportunities' }),
        ).not.toBeInTheDocument();
        expect(
            screen.getByText(
                'Your commercial papers move into your holdings here once they are issued, after disbursement.',
            ),
        ).toBeInTheDocument();
    });

    it('keeps the awaiting section to the active tab and renders the live-minimal shape', () => {
        const matured = portfolio();

        matured.tab = 'matured';
        const { unmount } = render(<InvestorPortfolio {...matured} />);

        expect(
            screen.queryByRole('region', { name: 'Awaiting issue' }),
        ).not.toBeInTheDocument();
        unmount();

        render(<InvestorPortfolio {...portfolio(portfolioMinimalFixture)} />);
        expect(
            screen.queryByRole('region', { name: 'Awaiting issue' }),
        ).not.toBeInTheDocument();
    });

    it('shows how a holding was issued: its receipt, units, local issue time, effective date and dated schedule', () => {
        render(<InvestorHolding {...holding(issuedFixture)} />);

        const record = screen.getByRole('region', { name: 'Issue record' });

        expect(record).toHaveTextContent(
            'Amount6 × minimum amount · #1201–#1206',
        );
        expect(record).toHaveTextContent('PrincipalRWF 30,000');
        expect(record).toHaveTextContent('Issued21 Sept 2026 · 15:20');
        expect(record).toHaveTextContent(
            'Payout effective21 Sept 2026 · 15:18',
        );
        expect(record).toHaveTextContent('Effective date (Kigali)21 Sept 2026');
        expect(record).toHaveTextContent('RZ-HLD-2201');
        expect(record).toHaveTextContent('Fee on earnings15.0% (Standard)');

        const schedule = within(record).getByRole('table');

        expect(within(schedule).getAllByRole('row')).toHaveLength(7);
        expect(schedule).toHaveTextContent('21 Oct 2026RWF 5,000RWF 675');
        expect(
            screen.getByRole('progressbar', { name: 'REPAYMENT PROGRESS' }),
        ).toHaveValue(0);
        expect(
            screen.getByText('No monthly reports published yet.'),
        ).toBeInTheDocument();
    });

    it('renders the holding live-minimal shape', () => {
        render(<InvestorHolding {...holding(holdingMinimalFixture)} />);

        expect(
            screen.getByRole('region', { name: 'Issue record' }),
        ).toBeInTheDocument();
    });
});
