import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import InvestorDeals from '@/pages/investor/deals';
import type { C3InvestorDealsProps, InvestorNotices } from '@/types/investor';
import inbox from '../../../resources/fixtures/investor-notices.json';
import dealsFixture from '../../../resources/fixtures/ui/investor-deals.json';
import { answers, fails, inertia, resetInertia, setWide } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

vi.setConfig({ testTimeout: 30_000 });

const deals = () =>
    structuredClone(dealsFixture.props) as unknown as C3InvestorDealsProps;
const notices = () => structuredClone(inbox) as unknown as InvestorNotices;

const openBell = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.click(
        screen.getByRole('button', { name: 'Notifications, 2 unread' }),
    );

    return screen.getByRole('dialog', { name: 'Notifications' });
};

beforeEach(() => {
    resetInertia();
    setWide(false);
});

describe('Notices behind the bell (BRS NTF-R01)', () => {
    it('counts each notice’s age from the server clock, keeping the exact time on hover', async () => {
        const user = userEvent.setup();
        const page = notices();
        const times = [
            '2026-10-13T08:59:30+02:00',
            '2026-10-13T08:42:00+02:00',
            '2026-10-13T08:00:00+02:00',
            '2026-10-13T05:00:00+02:00',
            '2026-10-12T08:00:00+02:00',
            '2026-10-08T09:00:00+02:00',
        ];

        page.notices = page.notices
            .slice(0, times.length)
            .map((notice, index) => ({ ...notice, created_at: times[index] }));
        inertia.shared = { server_time: '2026-10-13T09:00:00+02:00' };
        render(<InvestorDeals {...deals()} />);
        inertia.queue.push(answers({ data: page }));

        const panel = await openBell(user);
        const stamps = await within(panel).findAllByText(/ago|Just now/u);

        expect(stamps.map((stamp) => stamp.textContent)).toEqual([
            'Just now',
            '18 min ago',
            '1 hour ago',
            '4 hours ago',
            '1 day ago',
            '5 days ago',
        ]);
        expect(stamps[1]).toHaveAttribute('title', '13 Oct 2026 · 08:42');
    });

    it('loads the notices as the bell opens them, newest first, worded by kind', async () => {
        const user = userEvent.setup();
        render(<InvestorDeals {...deals()} />);
        const panel = await openBell(user);

        expect(
            within(panel).getByLabelText('Loading notifications'),
        ).toHaveAttribute('aria-busy', 'true');
        expect(inertia.calls[0]).toMatchObject({
            url: '/preview/investor-notices',
            method: 'get',
        });

        inertia.queue.push(answers({ data: notices() }));
        await user.click(
            screen.getByRole('button', { name: 'Notifications, 2 unread' }),
        );

        const items = await within(panel).findAllByRole('button', {
            name: /RWF|verified|another look|password/u,
        });

        expect(items).toHaveLength(8);
        expect(items[0]).toHaveTextContent(
            'Deposit receivedRWF 250,000 is now in your wallet.',
        );
        expect(items[0]).toHaveTextContent('13 Oct 2026 · 08:42');
        expect(items[1]).toHaveTextContent(
            'You are verifiedYour identity is verified and your wallet is ready to invest.',
        );
        expect(items[2]).toHaveTextContent(
            'Compliance could not verify your details: The photo of your ID is blurred. Upload a sharper photo.',
        );
        expect(items[3]).toHaveTextContent(
            'Investment confirmedYour commercial paper in Karongi Freight Ltd is issued (40 × minimum investment amount): RWF 200,000 invested, RWF 211,400 expected at maturity on 10 Apr 2027.',
        );
        expect(items[4]).toHaveTextContent(
            'Raise fundedThe Karongi Freight Ltd raise is fully funded. Your RWF 200,000 (40 × minimum investment amount) is set aside until the funds are sent.',
        );
        expect(items[5]).toHaveTextContent(
            'Monthly report publishedKarongi Freight Ltd published its September 2026 report, verified by Diane Uwase, CPA.',
        );
        expect(items[6]).toHaveTextContent(
            'Raise refundedThe Karongi Freight Ltd raise closed without reaching its target. RWF 150,000 is back in your wallet, with no fee.',
        );
        expect(items[7]).toHaveTextContent(
            'Your password was changedIf this was not you, reset your password now and contact Rozine support.',
        );
        expect(within(items[0]).getByLabelText('Unread')).toBeInTheDocument();
        expect(
            within(items[2]).queryByLabelText('Unread'),
        ).not.toBeInTheDocument();
        expect(within(panel).getByLabelText('2 unread')).toHaveTextContent('2');
    });

    it('words a confirmed purchase with its business, amount and locked fee (INV-R05)', async () => {
        const user = userEvent.setup();
        const page = notices();

        page.notices = [
            {
                ...page.notices[0],
                kind: 'primary.commitment_confirmed',
                facts: {
                    business: 'Umuganda Supply',
                    units: '100',
                    amount: '500000',
                    currency: 'RWF',
                    fee_tier: 'standard',
                    fee_rate_bps: '1500',
                    reference: 'RZC-01K7NQ0C2Y',
                },
            },
            {
                ...page.notices[0],
                id: 'one-note',
                kind: 'primary.commitment_confirmed',
                facts: {
                    business: 'Rugali Textiles',
                    units: '1',
                    amount: '5000',
                    currency: 'RWF',
                    fee_tier: 'standard',
                    fee_rate_bps: '1500',
                    reference: 'RZC-01K7NQ0C3Z',
                },
            },
        ] as InvestorNotices['notices'];
        render(<InvestorDeals {...deals()} />);
        inertia.queue.push(answers({ data: page }));
        const panel = await openBell(user);
        const [item] = await within(panel).findAllByRole('button', {
            name: /Umuganda/u,
        });

        expect(item).toHaveTextContent(
            'Purchase confirmedYou committed RWF 500,000 to Umuganda Supply (100 × minimum investment amount), at a 15.0% earnings fee. Reference RZC-01K7NQ0C2Y.',
        );
        expect(
            within(panel).getByRole('button', { name: /Rugali/u }),
        ).toHaveTextContent(
            'You committed RWF 5,000 to Rugali Textiles (1 × minimum investment amount), at a 15.0% earnings fee.',
        );
    });

    it('words an automatic commitment and a budget top-up reminder (INV-R04)', async () => {
        const user = userEvent.setup();
        const page = notices();

        page.notices = [
            {
                ...page.notices[0],
                kind: 'primary.automatic_commitment',
                facts: {
                    business: 'Umuganda Supply',
                    label: 'Strong',
                    term_months: '6',
                    rate_pct: '14.5',
                    units: '2',
                    amount: '10000',
                    currency: 'RWF',
                },
            },
            {
                ...page.notices[0],
                id: 'standby',
                kind: 'primary.automatic_standby',
                facts: {
                    business: 'Kivu Harvest',
                    units: '3',
                    campaign_id: '01kbtq9r1x2y3z4a5b6c7d8e9f',
                    amount: '15000',
                    currency: 'RWF',
                },
            },
            {
                ...page.notices[0],
                id: 'budget',
                kind: 'wallet.budget_reminder',
                facts: {
                    budget: '100000',
                    received: '45000',
                    due: '25000',
                    gap: '30000',
                    month: '2026-12',
                    amount: '30000',
                    currency: 'RWF',
                },
            },
        ] as InvestorNotices['notices'];
        render(<InvestorDeals {...deals()} />);
        inertia.queue.push(answers({ data: page }));
        const panel = await openBell(user);

        expect(
            await within(panel).findByRole('button', { name: /Umuganda/u }),
        ).toHaveTextContent(
            'Automatic commitmentAutomatic investing committed RWF 10,000 to Umuganda Supply (Strong, 6 months, 14.5%) for 2 × the minimum investment amount. You can withdraw it within 12 hours.',
        );
        expect(
            within(panel).getByRole('button', { name: /Kivu Harvest/u }),
        ).toHaveTextContent(
            'On standbyKivu Harvest is full. Automatic investing put RWF 15,000 on standby (3 × minimum investment amount), used only if another investor withdraws. You can cancel it in Automatic investing.',
        );
        expect(
            within(panel).getByRole('button', { name: /budget/u }),
        ).toHaveTextContent(
            'Top up to your budgetAdd RWF 30,000 to reach your monthly investing budget of RWF 100,000.',
        );
    });

    it('words a Flash audit red flag for a failed visit and for a business that could not be visited', async () => {
        const user = userEvent.setup();
        const page = notices();

        page.notices = [
            {
                ...page.notices[0],
                kind: 'primary.flash_audit_red_flag',
                facts: { business: 'Umuganda Supply', outcome: 'fail' },
            },
            {
                ...page.notices[0],
                id: 'no-access',
                kind: 'primary.flash_audit_red_flag',
                facts: { business: 'Rugali Textiles', outcome: 'no_access' },
            },
        ] as InvestorNotices['notices'];
        render(<InvestorDeals {...deals()} />);
        inertia.queue.push(answers({ data: page }));
        const panel = await openBell(user);

        expect(
            await within(panel).findByRole('button', { name: /Umuganda/u }),
        ).toHaveTextContent(
            "Audit alertAn Audit Partner's on-site visit to Umuganda Supply found it was not as declared. Rozine's team is reviewing it.",
        );
        expect(
            within(panel).getByRole('button', { name: /Rugali/u }),
        ).toHaveTextContent(
            "An Audit Partner couldn't access Rugali Textiles for its on-site check. Rozine's team is following up.",
        );
    });

    it('marks a notice read on the way to its record, and opens a read one directly', async () => {
        const user = userEvent.setup();
        render(<InvestorDeals {...deals()} />);
        inertia.queue.push(answers({ data: notices() }));
        const panel = await openBell(user);
        const items = await within(panel).findAllByRole('button', {
            name: /RWF|verified|another look/u,
        });

        inertia.queue.push(answers({ data: { unread: 1 } }));
        await user.click(items[0]);

        expect(inertia.calls[1]).toMatchObject({
            url: '/preview/investor-notices/read',
            method: 'post',
        });
        expect(inertia.visit).toHaveBeenCalledWith({
            url: '/preview/investor-wallet',
            method: 'get',
        });

        await user.click(items[2]);

        expect(inertia.calls).toHaveLength(2);
        expect(inertia.visit).toHaveBeenLastCalledWith({
            url: '/preview/investor-verification',
            method: 'get',
        });

        inertia.queue.push(fails(500));
        await user.click(items[1]);

        expect(inertia.visit).toHaveBeenLastCalledWith({
            url: '/preview/investor-deals',
            method: 'get',
        });
    });

    it('marks everything read, refreshes the bell and reloads the notices', async () => {
        const user = userEvent.setup();
        render(<InvestorDeals {...deals()} />);
        inertia.queue.push(answers({ data: notices() }));
        const panel = await openBell(user);
        const read = notices();

        read.unread = 0;
        read.actions.read_all = null;
        read.notices = read.notices.map((notice) => ({
            ...notice,
            read: true,
            read_action: null,
        }));
        inertia.queue.push(
            answers({ data: { unread: 0 } }),
            answers({ data: read }),
        );
        await user.click(
            await within(panel).findByRole('button', { name: 'Mark all read' }),
        );

        expect(inertia.calls[1]).toMatchObject({
            url: '/preview/investor-notices/read',
            method: 'post',
        });
        expect(inertia.reload).toHaveBeenCalledWith({
            only: ['unread_notifications'],
        });
        await vi.waitFor(() =>
            expect(
                within(panel).queryByRole('button', { name: 'Mark all read' }),
            ).not.toBeInTheDocument(),
        );
        expect(
            within(panel).queryByLabelText('Unread'),
        ).not.toBeInTheDocument();
        expect(
            within(panel).queryByLabelText(/unread$/u),
        ).not.toBeInTheDocument();
    });

    it('marks a notice read without leaving the page when this transport has no screen for it', async () => {
        const user = userEvent.setup();
        render(<InvestorDeals {...deals()} />);
        const inbox = notices();

        inbox.notices[0].link = null;
        inertia.queue.push(answers({ data: inbox }));
        const panel = await openBell(user);
        const items = await within(panel).findAllByRole('button', {
            name: /RWF/u,
        });

        inertia.queue.push(answers({ data: { unread: 1 } }));
        await user.click(items[0]);

        expect(inertia.calls[1]).toMatchObject({
            url: '/preview/investor-notices/read',
            method: 'post',
        });
        expect(inertia.visit).not.toHaveBeenCalled();
    });

    it('says when the notices could not be loaded, retries, and says when there are none', async () => {
        const user = userEvent.setup();
        render(<InvestorDeals {...deals()} />);
        inertia.queue.push(fails(503));
        const panel = await openBell(user);

        expect(await within(panel).findByRole('alert')).toHaveTextContent(
            'Your notifications could not be loaded.',
        );

        inertia.queue.push(
            answers({
                data: { unread: 0, notices: [], actions: { read_all: null } },
            }),
        );
        await user.click(
            within(panel).getByRole('button', { name: 'Try again' }),
        );

        expect(
            await within(panel).findByText('No notifications yet.'),
        ).toBeInTheDocument();
    });

    it('closes on the close button, the scrim and Escape, and ignores other keys', async () => {
        const user = userEvent.setup();
        render(<InvestorDeals {...deals()} />);

        await openBell(user);
        await user.click(
            screen.getByRole('button', { name: 'Close notifications' }),
        );
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

        await openBell(user);
        fireEvent.keyDown(window, { key: 'Enter' });
        expect(screen.getByRole('dialog')).toBeInTheDocument();
        fireEvent.keyDown(window, { key: 'Escape' });
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

        await openBell(user);
        fireEvent.click(screen.getByTestId('notices-scrim'));
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('opens the same panel from the wide-screen bell', async () => {
        setWide(true);
        const user = userEvent.setup();
        render(<InvestorDeals {...deals()} />);

        expect(await openBell(user)).toBeInTheDocument();
    });

    it('words monthly and Flash Audit reminders with their own business and deadline', async () => {
        const user = userEvent.setup();
        const inbox = notices();
        const [first] = inbox.notices;

        inbox.notices = [
            {
                ...first,
                id: 'monthly-reminder',
                kind: 'auditor.report_reminder',
                facts: {
                    business: 'Kigali Fresh Foods Ltd',
                    kind: 'monthly',
                    period: '2026-09',
                    due_at: '2026-10-07T21:59:59Z',
                    assignment_id: 'monthly-assignment',
                },
            },
            {
                ...first,
                id: 'flash-reminder',
                kind: 'auditor.report_reminder',
                facts: {
                    business: 'Huye Motors',
                    kind: 'flash',
                    period: '',
                    due_at: '2026-10-04T14:00:00Z',
                    assignment_id: 'flash-assignment',
                },
            },
        ];
        inertia.queue.push(answers({ data: inbox }));
        render(<InvestorDeals {...deals()} />);

        const panel = await openBell(user);
        const items = await within(panel).findAllByRole('button', {
            name: /Audit report reminder/u,
        });

        expect(items).toHaveLength(2);
        expect(items[0]).toHaveTextContent(
            'Audit report reminderRozine reminds you that the September 2026 audit for Kigali Fresh Foods Ltd is due by 7 Oct 2026.',
        );
        expect(items[1]).toHaveTextContent(
            'Audit report reminderRozine reminds you that the Flash Audit for Huye Motors is due by 4 Oct 2026.',
        );
        expect(items[1]).not.toHaveTextContent('Invalid Date');
    });

    it('words a resale bought and sold with its units, amount and fee (QA #656)', async () => {
        const user = userEvent.setup();
        const inbox = notices();
        const [first] = inbox.notices;

        inbox.notices = [
            {
                ...first,
                id: 'bought',
                kind: 'market.units_bought',
                facts: {
                    amount: '9000',
                    currency: 'RWF',
                    units: '2',
                    title: 'Kivu Harvest Ltd',
                },
            },
            {
                ...first,
                id: 'sold',
                kind: 'market.units_sold',
                facts: {
                    amount: '8820',
                    currency: 'RWF',
                    units: '1',
                    fee: '180',
                    title: 'Kivu Harvest Ltd',
                },
            },
        ] as InvestorNotices['notices'];
        render(<InvestorDeals {...deals()} />);
        const panel = await openBell(user);

        inertia.queue.push(answers({ data: inbox }));
        await user.click(
            screen.getByRole('button', { name: 'Notifications, 2 unread' }),
        );

        const items = await within(panel).findAllByRole('button', {
            name: /Units/u,
        });

        expect(items[0]).toHaveTextContent(
            'Units boughtYou bought 2 × minimum amount of Kivu Harvest Ltd on the market for RWF 9,000.',
        );
        expect(items[1]).toHaveTextContent(
            'Units soldYour 1 × minimum amount of Kivu Harvest Ltd sold. RWF 8,820 reached your wallet after the RWF 180 resale fee.',
        );
    });

    it('words a cancelled listing, a released reservation and a reopened market with the reason Compliance gave (SEC-R08, SEC-R09)', async () => {
        const user = userEvent.setup();
        const inbox = notices();
        const [first] = inbox.notices;

        inbox.notices = [
            {
                ...first,
                id: 'cancelled',
                kind: 'market.listing_cancelled',
                facts: {
                    title: 'Kivu Harvest Ltd',
                    units: '10',
                    reason: 'Price misleads buyers.',
                    by: 'staff',
                },
            },
            {
                ...first,
                id: 'halted',
                kind: 'market.listing_cancelled',
                facts: {
                    title: 'Kivu Harvest Ltd',
                    units: '1',
                    reason: 'Business under review.',
                    by: 'halt',
                },
            },
            {
                ...first,
                id: 'released',
                kind: 'market.reservation_released',
                facts: {
                    title: 'Kivu Harvest Ltd',
                    units: '2',
                    reason: 'Business under review.',
                },
            },
            {
                ...first,
                id: 'market-halted',
                kind: 'market.listing_cancelled',
                facts: {
                    title: 'Kivu Harvest Ltd',
                    units: '3',
                    reason: 'Market review.',
                    by: 'halt',
                    scope: 'market',
                },
            },
            {
                ...first,
                id: 'market-released',
                kind: 'market.reservation_released',
                facts: {
                    title: 'Kivu Harvest Ltd',
                    units: '1',
                    reason: 'Market review.',
                    scope: 'market',
                },
            },
            {
                ...first,
                id: 'reopened',
                kind: 'market.resale_reopened',
                facts: { title: '', reason: 'Review closed.' },
            },
        ] as InvestorNotices['notices'];
        render(<InvestorDeals {...deals()} />);
        const panel = await openBell(user);

        inertia.queue.push(answers({ data: inbox }));
        await user.click(
            screen.getByRole('button', { name: 'Notifications, 2 unread' }),
        );

        const items = await within(panel).findAllByRole('button', {
            name: /Listing cancelled|Reservation released|Resale reopened/u,
        });

        expect(items.map((item) => item.textContent)).toEqual([
            expect.stringContaining(
                'Rozine cancelled your listing of 10 × minimum amount of Kivu Harvest Ltd. Reason: Price misleads buyers.',
            ),
            expect.stringContaining(
                'Resale of Kivu Harvest Ltd is halted, so your listing of 1 × minimum amount was cancelled. Reason: Business under review.',
            ),
            expect.stringContaining(
                'Resale of Kivu Harvest Ltd is halted, so your reservation of 2 × minimum amount ended. Its cash is back in your wallet. Reason: Business under review.',
            ),
            expect.stringContaining(
                'The resale market is halted, so your listing of 3 × minimum amount of Kivu Harvest Ltd was cancelled. Reason: Market review.',
            ),
            expect.stringContaining(
                'The resale market is halted, so your reservation of 1 × minimum amount of Kivu Harvest Ltd ended. Its cash is back in your wallet. Reason: Market review.',
            ),
            expect.stringContaining(
                'The resale market has reopened. Reason: Review closed.',
            ),
        ]);
    });

    it('words a sent and a returned withdrawal with the account they went to', async () => {
        const user = userEvent.setup();
        const inbox = notices();
        const [first] = inbox.notices;

        inbox.notices = [
            {
                ...first,
                id: 'sent',
                kind: 'wallet.withdrawal_sent',
                facts: {
                    amount: '100000',
                    currency: 'RWF',
                    account: 'MTN MoMo +250 788 ···· 456',
                    received: '100000',
                },
            },
            {
                ...first,
                id: 'returned',
                kind: 'wallet.withdrawal_returned',
                facts: {
                    amount: '50000',
                    currency: 'RWF',
                    account: 'Bank of Kigali ···· 4417',
                },
            },
        ] as InvestorNotices['notices'];
        render(<InvestorDeals {...deals()} />);
        const panel = await openBell(user);

        inertia.queue.push(answers({ data: inbox }));
        await user.click(
            screen.getByRole('button', { name: 'Notifications, 2 unread' }),
        );

        const items = await within(panel).findAllByRole('button', {
            name: /Withdrawal/u,
        });

        expect(items[0]).toHaveTextContent(
            'Withdrawal sentRWF 100,000 was sent to MTN MoMo +250 788 ···· 456.',
        );
        expect(items[1]).toHaveTextContent(
            "Withdrawal returnedThe payout of RWF 50,000 to Bank of Kigali ···· 4417 didn't go through. It's back in your wallet.",
        );
    });
    it('words a failed deposit with what to do next (QA #1057)', async () => {
        const user = userEvent.setup();
        const inbox = notices();
        const [first] = inbox.notices;

        inbox.notices = [
            {
                ...first,
                id: 'failed',
                kind: 'wallet.deposit_failed',
                facts: { amount: '30000', currency: 'RWF' },
            },
        ] as InvestorNotices['notices'];
        render(<InvestorDeals {...deals()} />);
        const panel = await openBell(user);

        inertia.queue.push(answers({ data: inbox }));
        await user.click(
            screen.getByRole('button', { name: 'Notifications, 2 unread' }),
        );

        const item = await within(panel).findByRole('button', {
            name: /Deposit didn't go through/u,
        });

        expect(item).toHaveTextContent(
            "Deposit didn't go throughYour deposit of RWF 30,000 didn't go through, so nothing was credited and nothing was taken. Try again, or use another method. If it keeps failing, contact support@rozine.rw.",
        );
    });
    it('words a funds-sent notice with the platform fee taken, and one sent before the fee without it', async () => {
        const user = userEvent.setup();
        const inbox = notices();
        const [first] = inbox.notices;

        inbox.notices = [
            {
                ...first,
                id: 'fee',
                kind: 'business.disbursement_sent',
                facts: {
                    amount: '11640000',
                    currency: 'RWF',
                    title: 'Bakery ovens',
                    account: 'Bank of Kigali ···· 4417',
                    principal: '12000000',
                    platform_fee: '360000',
                },
            },
            {
                ...first,
                id: 'before-fee',
                kind: 'business.disbursement_sent',
                facts: {
                    amount: '3000000',
                    currency: 'RWF',
                    title: 'Cold room',
                    account: 'Bank of Kigali ···· 4417',
                },
            },
        ] as InvestorNotices['notices'];
        render(<InvestorDeals {...deals()} />);
        const panel = await openBell(user);

        inertia.queue.push(answers({ data: inbox }));
        await user.click(
            screen.getByRole('button', { name: 'Notifications, 2 unread' }),
        );

        const items = await within(panel).findAllByRole('button', {
            name: /Funds sent/u,
        });

        expect(items[0]).toHaveTextContent(
            'Funds sentRWF 11,640,000 for Bakery ovens was sent to Bank of Kigali ···· 4417: the RWF 12,000,000 raised less the 2% platform fee of RWF 360,000.',
        );
        expect(items[1]).toHaveTextContent(
            'Funds sentRWF 3,000,000 for Cold room was sent to Bank of Kigali ···· 4417.',
        );
    });

    it('words readiness notices with the stage moved and the requirement and its day', async () => {
        const user = userEvent.setup();
        const inbox = notices();
        const [first] = inbox.notices;
        const requirement = {
            business_id: 'b',
            code: 'F2',
            due_on: '2027-01-08',
        };

        inbox.notices = [
            {
                ...first,
                id: 'stage',
                kind: 'business.readiness_stage_changed',
                facts: {
                    business_id: 'b',
                    stage: '3',
                    previous: '2',
                    period: '2026-10',
                },
            },
            {
                ...first,
                id: 'due',
                kind: 'business.readiness_requirement_due',
                facts: requirement,
            },
            {
                ...first,
                id: 'closing',
                kind: 'business.readiness_requirement_closing',
                facts: requirement,
            },
            {
                ...first,
                id: 'overdue',
                kind: 'business.readiness_requirement_overdue',
                facts: requirement,
            },
        ] as InvestorNotices['notices'];
        render(<InvestorDeals {...deals()} />);
        const panel = await openBell(user);

        inertia.queue.push(answers({ data: inbox }));
        await user.click(
            screen.getByRole('button', { name: 'Notifications, 2 unread' }),
        );

        expect(
            await within(panel).findByRole('button', {
                name: /Readiness stage changed/u,
            }),
        ).toHaveTextContent(
            'Your October 2026 report moved you from Stage 2 · Growth to Stage 3 · Scale.',
        );
        expect(
            within(panel).getByRole('button', {
                name: /New readiness requirement/u,
            }),
        ).toHaveTextContent(
            'Qualified accountant now applies to your business. Meet it by 8 Jan 2027.',
        );
        expect(
            within(panel).getByRole('button', {
                name: /Requirement due soon/u,
            }),
        ).toHaveTextContent(
            'Qualified accountant is due by 8 Jan 2027. Your CPA confirms it at the next visit.',
        );
        expect(
            within(panel).getByRole('button', { name: /Requirement overdue/u }),
        ).toHaveTextContent(
            'Qualified accountant was due on 8 Jan 2027. Your next raise waits until it is met.',
        );
    });

    it('words joining, redating and leaving the business waitlist (BRS v4.1 UW-R07)', async () => {
        const user = userEvent.setup();
        const inbox = notices();
        const [first] = inbox.notices;
        const facts = { business_id: 'b', expected_start_on: '2027-03-10' };

        inbox.notices = [
            { ...first, id: 'joined', kind: 'business.waitlist_joined', facts },
            {
                ...first,
                id: 'rescheduled',
                kind: 'business.waitlist_rescheduled',
                facts,
            },
            {
                ...first,
                id: 'released',
                kind: 'business.waitlist_released',
                facts,
            },
        ] as InvestorNotices['notices'];
        render(<InvestorDeals {...deals()} />);
        const panel = await openBell(user);

        inertia.queue.push(answers({ data: inbox }));
        await user.click(
            screen.getByRole('button', { name: 'Notifications, 2 unread' }),
        );

        expect(
            await within(panel).findByRole('button', {
                name: /You joined the waitlist/u,
            }),
        ).toHaveTextContent('Your expected start date is 10 Mar 2027.');
        expect(
            within(panel).getByRole('button', {
                name: /Your start date changed/u,
            }),
        ).toHaveTextContent('Your expected start date is now 10 Mar 2027.');
        expect(
            within(panel).getByRole('button', { name: /Your turn has come/u }),
        ).toHaveTextContent('You left the waitlist on 10 Mar 2027.');
    });

    it('words a scheduled raise opening and its 14-day statement refresh (BRS v4.1 NOTE-R03)', async () => {
        const user = userEvent.setup();
        const inbox = notices();
        const [first] = inbox.notices;

        inbox.notices = [
            {
                ...first,
                id: 'opened',
                kind: 'business.raise_opened',
                facts: {
                    title: 'Cold room',
                    business_id: 'b',
                    campaign_id: 'c',
                },
            },
            {
                ...first,
                id: 'refresh',
                kind: 'business.raise_refresh_due',
                facts: {
                    title: 'Cold room',
                    business_id: 'b',
                    application_id: 'a',
                },
            },
        ] as InvestorNotices['notices'];
        render(<InvestorDeals {...deals()} />);
        const panel = await openBell(user);

        inertia.queue.push(answers({ data: inbox }));
        await user.click(
            screen.getByRole('button', { name: 'Notifications, 2 unread' }),
        );

        expect(
            await within(panel).findByRole('button', {
                name: /Your raise is open/u,
            }),
        ).toHaveTextContent('Cold room is now open to investors for 30 days.');
        expect(
            within(panel).getByRole('button', {
                name: /Upload your latest statements/u,
            }),
        ).toHaveTextContent('Cold room has waited 14 days to open.');
    });

    it('words a linked and an unlinked payout account as security notices', async () => {
        const user = userEvent.setup();
        const inbox = notices();
        const [first] = inbox.notices;

        inbox.notices = [
            {
                ...first,
                id: 'linked',
                kind: 'security.payout_account_linked',
                facts: { account: 'Airtel Money +250 731 ···· 567' },
            },
            {
                ...first,
                id: 'unlinked',
                kind: 'security.payout_account_unlinked',
                facts: { account: 'MTN MoMo +250 788 ···· 456' },
            },
        ] as InvestorNotices['notices'];
        render(<InvestorDeals {...deals()} />);
        const panel = await openBell(user);

        inertia.queue.push(answers({ data: inbox }));
        await user.click(
            screen.getByRole('button', { name: 'Notifications, 2 unread' }),
        );

        const items = await within(panel).findAllByRole('button', {
            name: /Payout account/u,
        });

        expect(items[0]).toHaveTextContent(
            'Payout account linkedAirtel Money +250 731 ···· 567 is now linked for deposits and withdrawals. If this was not you, contact Rozine support now.',
        );
        expect(items[1]).toHaveTextContent(
            'Payout account unlinkedMTN MoMo +250 788 ···· 456 is no longer linked. If this was not you, contact Rozine support now.',
        );
    });
    it('words payouts, reopened notes, identity and role application notices, repayments and complaints by kind', async () => {
        const user = userEvent.setup();
        const inbox = notices();
        const [first] = inbox.notices;
        const role = (
            kind: string,
            facts: Record<string, unknown> | never[],
            id: string,
        ) => ({ ...first, id, kind, facts });

        inbox.notices = [
            role(
                'wallet.payout_received',
                {
                    currency: 'RWF',
                    amount: '10200',
                    gross: '10500',
                    fee: '300',
                    title: 'Karongi Freight Ltd',
                    instalments: '2',
                },
                'payout',
            ),
            role(
                'market.resale_reopened',
                { title: 'Karongi Freight Ltd', reason: 'Review finished.' },
                'reopened',
            ),
            role('verification.submitted', [], 'submitted'),
            role(
                'role.application_submitted',
                { role: 'institution', company: null },
                'sub-institution',
            ),
            role(
                'role.application_submitted',
                { role: 'business', company: null },
                'sub-business',
            ),
            role(
                'role.application_submitted',
                { role: 'auditor', company: null },
                'sub-auditor',
            ),
            role(
                'role.application_returned',
                {
                    role: 'business',
                    company: 'Kivu Harvest Ltd',
                    note: 'Two fixes',
                    items: [
                        { label: 'TIN certificate', note: 'Blurred' },
                        { label: 'Address', note: 'Add the cell' },
                    ],
                },
                'returned',
            ),
            role(
                'role.application_approved',
                { role: 'institution', company: null },
                'ok-institution',
            ),
            role(
                'role.application_approved',
                { role: 'business', company: null },
                'ok-business',
            ),
            role(
                'role.application_approved',
                { role: 'auditor', company: null },
                'ok-auditor',
            ),
            role(
                'role.application_rejected',
                {
                    role: 'auditor',
                    company: null,
                    note: 'The licence has lapsed.',
                },
                'rejected',
            ),
            role(
                'business.repayment_received',
                {
                    currency: 'RWF',
                    amount: '75000',
                    repayment_id: 'r1',
                    title: 'Kivu Harvest Ltd',
                    instalments: '3',
                },
                'repaid',
            ),
            role(
                'support.complaint_acknowledged',
                { reference: 'CMP-0042' },
                'complaint',
            ),
        ] as InvestorNotices['notices'];
        render(<InvestorDeals {...deals()} />);
        const panel = await openBell(user);

        inertia.queue.push(answers({ data: inbox }));
        await user.click(
            screen.getByRole('button', { name: 'Notifications, 2 unread' }),
        );

        for (const text of [
            'RWF 10,200 reached your wallet from Karongi Freight Ltd, instalment 2: RWF 10,500 less the RWF 300 earnings fee.',
            'Resale of Karongi Freight Ltd has reopened. Reason: Review finished.',
            'Compliance has your details and usually decides within 1 working day. We will email you.',
            'Compliance has your Auditor application. It is decided once your identity is approved.',
            'Change TIN certificate, Address, then send your application again.',
            'Your account is now a Business account.',
            'You now invest for it.',
            'Your ICPAR licence is approved. Your account is now an Auditor account.',
            'Compliance could not approve it: The licence has lapsed.',
            'RWF 75,000 was paid from your wallet to Kivu Harvest Ltd, instalment 3.',
            'We have received complaint CMP-0042 and are looking into it. We aim to resolve it within 48 hours.',
        ]) {
            expect(
                await within(panel).findByText(text, { exact: false }),
            ).toBeInTheDocument();
        }

        expect(
            within(panel).getAllByText(
                'Compliance has the application for . It is decided once your identity is approved.',
            ),
        ).toHaveLength(2);
    });

    it('words a new device sign-in as a security notice', async () => {
        const user = userEvent.setup();
        const inbox = notices();
        const [first] = inbox.notices;

        inbox.unread = 1;
        inbox.notices = [
            {
                ...first,
                id: 'device',
                kind: 'security.new_device',
                facts: { device: 'Firefox on Android' },
            },
        ] as InvestorNotices['notices'];
        render(<InvestorDeals {...deals()} />);
        const panel = await openBell(user);

        inertia.queue.push(answers({ data: inbox }));
        await user.click(
            screen.getByRole('button', { name: /Notifications, \d+ unread/u }),
        );

        expect(
            await within(panel).findByRole('button', {
                name: /A new device signed in/u,
            }),
        ).toHaveTextContent(
            'A new device signed inFirefox on Android signed in to your account. If this was not you, reset your password now and contact Rozine support.',
        );
    });

    it('words an answered and a resolved complaint with its reference', async () => {
        const user = userEvent.setup();
        const inbox = notices();
        const [first] = inbox.notices;

        inbox.unread = 2;
        inbox.notices = [
            {
                ...first,
                id: 'answered',
                kind: 'support.complaint_answered',
                facts: { reference: 'CMP-00000001' },
            },
            {
                ...first,
                id: 'resolved',
                kind: 'support.complaint_resolved',
                facts: { reference: 'CMP-00000002' },
            },
        ] as InvestorNotices['notices'];
        render(<InvestorDeals {...deals()} />);
        const panel = await openBell(user);

        inertia.queue.push(answers({ data: inbox }));
        await user.click(
            screen.getByRole('button', { name: /Notifications, \d+ unread/u }),
        );

        expect(
            await within(panel).findByRole('button', {
                name: /Rozine answered your complaint/u,
            }),
        ).toHaveTextContent(
            'Rozine answered your complaintThere is a new answer on complaint CMP-00000001.',
        );
        expect(
            within(panel).getByRole('button', { name: /Complaint resolved/u }),
        ).toHaveTextContent(
            'Complaint resolvedComplaint CMP-00000002 is resolved. Open it to read the resolution.',
        );
    });

    it('shows a broadcast from Rozine with the subject and message staff wrote (#823)', async () => {
        const user = userEvent.setup();
        const inbox = notices();
        const [first] = inbox.notices;

        inbox.unread = 1;
        inbox.notices = [
            {
                ...first,
                id: 'announcement',
                kind: 'platform.announcement',
                facts: {
                    subject: 'Resale market paused',
                    body: 'Trading is paused while we reconcile.',
                },
            },
        ] as InvestorNotices['notices'];
        render(<InvestorDeals {...deals()} />);
        const panel = await openBell(user);

        inertia.queue.push(answers({ data: inbox }));
        await user.click(
            screen.getByRole('button', { name: /Notifications, \d+ unread/u }),
        );

        expect(
            await within(panel).findByRole('button', {
                name: /Resale market paused/u,
            }),
        ).toHaveTextContent(
            'Resale market pausedTrading is paused while we reconcile.',
        );
    });
});
