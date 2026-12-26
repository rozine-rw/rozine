import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { SECTION_DESIGNS } from '@/components/admin/section-designs';
import en from '@/lib/i18n/catalogs/en';
import type { MessageCode } from '@/lib/i18n/types';
import AdminPendingSection from '@/pages/admin/section';
import type {
    AdminPendingSectionProps,
    PolicyChange,
    PolicyChangeBoard,
    PolicySetting,
} from '@/types/admin';
import sectionFixture from '../../../resources/fixtures/ui/admin-section.json';
import { inertia, resetInertia } from './inertia-mock';

vi.mock('@inertiajs/react', () => import('./inertia-mock'));

const props = (overrides: Partial<AdminPendingSectionProps> = {}) => ({
    ...(structuredClone(sectionFixture.props) as AdminPendingSectionProps),
    ...overrides,
});

/** The English text of a plain message code. */
const text = (code: MessageCode): string => String(en[code]);

const designed = Object.entries(SECTION_DESIGNS).flatMap(([section, design]) =>
    design === undefined
        ? []
        : [[section as AdminPendingSectionProps['section'], design] as const],
);

beforeEach(() => {
    resetInertia();
    // A tab click keeps its tab in the address; each test opens the page fresh.
    window.history.replaceState(null, '', '/');
});

describe('A designed section that is not wired yet', () => {
    it.each(['policies', 'academies', 'plus'] as const)(
        '%s offers no search box, since nothing on it is searched',
        (section) => {
            render(<AdminPendingSection {...props({ section })} />);

            expect(screen.queryByRole('search')).not.toBeInTheDocument();
            expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
        },
    );

    it('lays out every console section the design shows, Engines included', () => {
        expect(designed.map(([section]) => section)).toEqual([
            'notes',
            'primary_market',
            'secondary_market',
            'reports',
            'risk',
            'compliance',
            'payments',
            'ratings',
            'deferrals',
            'plus',
            'finance',
            'messaging',
            'app_control',
            'engines',
            'policies',
            'system_health',
        ]);
    });

    it.each(designed)(
        '%s shows its design with blank figures, empty tables and no actions',
        (section, design) => {
            render(<AdminPendingSection {...props({ section })} />);

            const title = text(`admin.section.${section}.title`);

            expect(screen.getByTestId('head')).toHaveTextContent(title);

            const region = screen.getByRole('region', { name: title });
            const kpis = design.kpis ?? [];

            // Every tile keeps its place with no figure in it.
            expect(within(region).queryAllByText('—')).toHaveLength(
                kpis.length,
            );

            for (const kpi of kpis) {
                // A tile label is the one bare span carrying its text.
                expect(
                    within(region).getByText(text(kpi.label), {
                        selector: 'span:not([role])',
                    }),
                ).toBeVisible();

                if (kpi.sub !== undefined) {
                    expect(
                        within(region).getByText(text(kpi.sub)),
                    ).toBeVisible();
                }
            }

            const tabs = within(region).queryAllByRole('tab');
            // App Control's Pauses and Legal texts tabs come only with their boards, sent to staff allowed them.
            const shown = (design.tabs ?? []).filter(
                (tab) =>
                    section !== 'app_control' ||
                    !['pauses', 'legal'].includes(tab.key),
            );

            expect(tabs.map((tab) => tab.textContent)).toEqual(
                shown.map((tab) => text(tab.label)),
            );
            expect(within(region).queryAllByRole('button')).toEqual([]);
            expect(within(region).queryAllByRole('link')).toEqual([]);

            const first = shown[0]?.key;

            for (const block of design.blocks) {
                if (
                    design.tabs !== undefined &&
                    block.tab !== undefined &&
                    block.tab !== first
                ) {
                    expect(
                        within(region).queryByRole('heading', {
                            name: text(block.title),
                        }),
                    ).not.toBeInTheDocument();

                    continue;
                }

                expect(
                    within(region).getByRole('heading', {
                        name: text(block.title),
                    }),
                ).toBeInTheDocument();
                // Groups shown together may share one empty message.
                expect(
                    within(region).getAllByText(text(block.empty))[0],
                ).toBeVisible();

                if (block.sub !== undefined) {
                    expect(
                        within(region).getByText(text(block.sub)),
                    ).toBeVisible();
                }

                if (block.chart === true) {
                    expect(
                        within(region).getByRole('region', {
                            name: text(block.title),
                        }),
                    ).toHaveTextContent(text(block.empty));

                    continue;
                }

                const table = within(region).getByRole('table', {
                    name: text(block.title),
                });

                expect(
                    within(table)
                        .getAllByRole('columnheader')
                        .map((head) => head.textContent),
                ).toEqual(
                    (block.columns ?? []).map((column) =>
                        text(`admin.design.col.${column}`),
                    ),
                );
                expect(within(table).getAllByRole('row')).toHaveLength(1);
            }

            expect(region).not.toHaveTextContent(/admin\.|RWF|%/u);
        },
    );

    it('switches the tabbed table in place, keeping the page', () => {
        render(<AdminPendingSection {...props({ section: 'finance' })} />);

        const tabs = screen.getByRole('tablist', {
            name: 'Finance Dashboard views',
        });
        expect(
            within(tabs).getByRole('tab', { name: 'Revenue streams' }),
        ).toHaveAttribute('aria-selected', 'true');
        expect(screen.getByText('No raise fees to show yet.')).toBeVisible();

        fireEvent.click(
            within(tabs).getByRole('tab', { name: 'Every charge' }),
        );

        expect(
            within(tabs).getByRole('tab', { name: 'Every charge' }),
        ).toHaveAttribute('aria-selected', 'true');
        expect(
            within(tabs).getByRole('tab', { name: 'Revenue streams' }),
        ).toHaveAttribute('aria-selected', 'false');
        expect(
            screen.getByText('No fees were charged in this period.'),
        ).toBeVisible();
        expect(
            screen.queryByText('No raise fees to show yet.'),
        ).not.toBeInTheDocument();
        expect(screen.getAllByRole('tab', { selected: true })).toHaveLength(1);
    });

    it('keeps an untabbed table in view whichever tab is chosen', () => {
        render(<AdminPendingSection {...props({ section: 'notes' })} />);

        fireEvent.click(screen.getByRole('tab', { name: 'Matured' }));

        expect(screen.getByRole('tab', { name: 'Matured' })).toHaveAttribute(
            'aria-selected',
            'true',
        );
        expect(
            screen.getByText('No commercial papers to show yet.'),
        ).toBeVisible();
    });

    it('lists Engines in the console group between App Control and Policies, and lights it', () => {
        render(<AdminPendingSection {...props({ section: 'engines' })} />);

        const nav = screen.getByRole('navigation', {
            name: 'Console navigation',
        });
        const names = within(nav)
            .getAllByRole('link')
            .map((link) => link.textContent);
        expect(names).toEqual(
            expect.arrayContaining(['App Control', 'Engines', 'Policies']),
        );
        expect(names.indexOf('Engines')).toBe(names.indexOf('App Control') + 1);
        expect(names.indexOf('Policies')).toBe(names.indexOf('Engines') + 1);
        expect(
            within(nav).getByRole('link', { name: 'Engines' }),
        ).toHaveAttribute('aria-current', 'page');
        expect(screen.getByTestId('head')).toHaveTextContent('Engines');
    });
});

describe('Deferrals', () => {
    it('says no plans are read yet rather than claiming every plan was decided', () => {
        render(<AdminPendingSection {...props({ section: 'deferrals' })} />);

        expect(
            screen.getByText('No plans awaiting a decision to show yet.'),
        ).toBeInTheDocument();
        expect(
            screen.getByText('No decisions to show yet.'),
        ).toBeInTheDocument();
        expect(
            screen.queryByText(/Every plan has been decided/u),
        ).not.toBeInTheDocument();
    });
});

describe('The title ⓘ', () => {
    it('takes no layout while closed and opens on hover or keyboard focus', () => {
        render(<AdminPendingSection {...props({ section: 'reports' })} />);

        const tip = screen.getByRole('tooltip', { hidden: true });

        expect(tip).toHaveTextContent(
            'Business performance reports published to investors',
        );
        // Closed it is display:none, not just invisible, so it never widens a phone screen.
        expect(tip).toHaveClass(
            'hidden',
            'group-hover:block',
            'group-focus:block',
        );
        expect(tip).not.toHaveClass('invisible');
    });
});

describe('Policies', () => {
    it("lists every group's rules on one page, in the design's order, with each rule's version", () => {
        render(
            <AdminPendingSection
                {...props({
                    section: 'policies',
                    rules: [
                        {
                            tab: 'fees',
                            key: 'platform_fee',
                            value: '3%',
                            version: 'brs-2.0-fee-r01',
                        },
                        {
                            tab: 'fees',
                            key: 'withdrawal_fee',
                            value: '',
                            term: 'none',
                            version: 'brs-2.0-led-r04',
                        },
                        {
                            tab: 'kyc',
                            key: 'minimum_age',
                            value: '18',
                            version: null,
                        },
                        {
                            tab: 'investor',
                            key: 'institution_cap_percent',
                            value: '25%',
                            version: null,
                        },
                    ],
                })}
            />,
        );

        const rules = screen.getByRole('table', { name: 'Fees' });
        expect(
            screen.getByText(
                'What each side pays Rozine, and the share that goes to the auditor of record.',
            ),
        ).toBeInTheDocument();
        expect(within(rules).getAllByRole('row')).toHaveLength(3);
        expect(within(rules).getAllByRole('row')[1]).toHaveTextContent(
            'Platform fee · at disbursementTaken from the raise when it is disbursed to the business.3%brs-2.0-fee-r01',
        );
        expect(within(rules).getAllByRole('row')[2]).toHaveTextContent(
            "Withdrawal feeFlat amount Rozine takes from each withdrawal that is paid out, on top of the provider's charge. 0 means none (LED-R04 today). Charged only while the platform fee is switched on in App Control.Nonebrs-2.0-led-r04",
        );
        expect(screen.queryByRole('tab')).not.toBeInTheDocument();
        expect(
            screen
                .getAllByRole('heading', { level: 2 })
                .map((heading) => heading.textContent),
        ).toEqual([
            'Fees',
            'Underwriting',
            'Business eligibility',
            'Investor eligibility',
            'KYC requirements',
            'Compliance & penalties',
            'Limits',
        ]);
        expect(
            within(
                screen.getByRole('table', { name: 'KYC requirements' }),
            ).getAllByRole('row')[1],
        ).toHaveTextContent('Minimum ageYoungest an investor may be.18—');
        expect(
            within(
                screen.getByRole('table', { name: 'Investor eligibility' }),
            ).getAllByRole('row')[1],
        ).toHaveTextContent(
            'Most one institution may hold of a raiseCap one institutional investor can hold of any one raise. Founders approve changes.25%—',
        );
        // Four groups have no rule in this fixture, so each shows its empty state.
        expect(screen.getAllByText('No rules to show yet.')).toHaveLength(4);
    });
});

describe('Finance', () => {
    it('shows the fee revenue the ledger holds, stream by stream, and leaves uncharged fees blank', () => {
        render(
            <AdminPendingSection
                {...props({
                    section: 'finance',
                    figures: {
                        revenue: { currency: 'RWF', amount: '1950000' },
                        primary: { currency: 'RWF', amount: '1800000' },
                    },
                    streams: [
                        {
                            key: 'platform_fee',
                            rate: { key: 'platform_fee', value: '4%' },
                            charged: [
                                {
                                    unit: 'percent',
                                    value: '2%',
                                    listing_fee: null,
                                    application_fee: null,
                                    collected: {
                                        currency: 'RWF',
                                        amount: '1200000',
                                    },
                                    charged_on: {
                                        currency: 'RWF',
                                        amount: '100000000',
                                    },
                                },
                                {
                                    unit: 'percent',
                                    value: '3%',
                                    listing_fee: '1%',
                                    application_fee: '5000',
                                    collected: {
                                        currency: 'RWF',
                                        amount: '600000',
                                    },
                                    charged_on: {
                                        currency: 'RWF',
                                        amount: '20000000',
                                    },
                                },
                            ],
                            unrated: null,
                            off: true,
                            paid_by: 'business',
                            collected: { currency: 'RWF', amount: '1800000' },
                        },
                        {
                            key: 'spread',
                            rate: null,
                            charged: [
                                {
                                    unit: 'points',
                                    value: '2',
                                    listing_fee: null,
                                    application_fee: null,
                                    collected: {
                                        currency: 'RWF',
                                        amount: '45000',
                                    },
                                    charged_on: null,
                                },
                            ],
                            unrated: null,
                            off: false,
                            paid_by: 'business',
                            collected: { currency: 'RWF', amount: '45000' },
                        },
                        {
                            key: 'deposit_fees',
                            rate: null,
                            charged: [],
                            unrated: null,
                            off: false,
                            paid_by: 'investor',
                            collected: { currency: 'RWF', amount: '150000' },
                        },
                        {
                            key: 'resale_fee',
                            rate: { key: 'resale_fee', value: '2%' },
                            charged: [],
                            unrated: null,
                            off: false,
                            paid_by: 'seller',
                            collected: null,
                        },
                        {
                            key: 'withdrawal_fee',
                            rate: {
                                key: 'withdrawal_fee',
                                value: '',
                                term: 'none',
                            },
                            charged: [
                                {
                                    unit: 'flat',
                                    value: '500',
                                    listing_fee: null,
                                    application_fee: null,
                                    collected: {
                                        currency: 'RWF',
                                        amount: '1000',
                                    },
                                    charged_on: {
                                        currency: 'RWF',
                                        amount: '100000',
                                    },
                                },
                            ],
                            unrated: null,
                            off: false,
                            paid_by: null,
                            collected: null,
                        },
                    ],
                })}
            />,
        );

        const region = screen.getByRole('region', {
            name: 'Finance Dashboard',
        });
        expect(within(region).getAllByText('—')).toHaveLength(8);
        expect(within(region).getAllByText('Not tracked yet')).toHaveLength(1);
        expect(region).toHaveTextContent('All revenueRWF 2M');
        expect(region).toHaveTextContent(
            'Primary marketRWF 1.8MPlatform fee and spread, Rozine share',
        );

        const raise = screen.getByRole('table', { name: 'Primary market' });
        expect(
            screen.getByText('What businesses pay to raise money'),
        ).toBeVisible();
        expect(within(raise).getAllByRole('row')).toHaveLength(3);
        expect(within(raise).getAllByRole('row')[2]).toHaveTextContent(
            'Spread · Rozine shareOlder papers only. Papers priced since 14 Dec 2026 have no spread.No amount recorded2 points—BusinessesRWF 45,000',
        );
        expect(within(raise).getAllByRole('row')[1]).toHaveTextContent(
            'Platform fee · Rozine shareRWF 120,000,000RWF 100,000,000 at 2% · RWF 20,000,000 at 3% + 1% listing fee + RWF 5,000 application fee2% (RWF 1,200,000), 3% + 1% listing fee + RWF 5,000 application fee (RWF 600,000)Switched off4% once switched onBusinessesRWF 1,800,000',
        );
        expect(screen.getByText('No earnings fees to show yet.')).toBeVisible();
        expect(
            within(
                screen.getByRole('table', {
                    name: 'Secondary market',
                }),
            ).getAllByRole('row')[1],
        ).toHaveTextContent('Resale fee——2%SellerNot tracked yet');
        const residual = screen.getByRole('table', {
            name: 'Cost recovery and residuals',
        });
        expect(
            screen.getByText('Small lines. Forecast nothing from them.'),
        ).toBeVisible();
        expect(within(residual).getAllByRole('row')[1]).toHaveTextContent(
            'Deposit feesNo amount recordedNo rate recorded—InvestorsRWF 150,000',
        );
        expect(within(residual).getAllByRole('row')[2]).toHaveTextContent(
            'Withdrawal feeRWF 100,000RWF 500 eachNone——',
        );
    });

    it('names what came in with no recorded rate beside a known rate, never as charged at it', () => {
        render(
            <AdminPendingSection
                {...props({
                    section: 'finance',
                    streams: [
                        {
                            key: 'repayment_fee',
                            rate: { key: 'repayment_fee', value: '1%' },
                            charged: [
                                {
                                    unit: 'percent',
                                    value: '1%',
                                    listing_fee: null,
                                    application_fee: null,
                                    collected: {
                                        currency: 'RWF',
                                        amount: '33',
                                    },
                                    charged_on: {
                                        currency: 'RWF',
                                        amount: '3300',
                                    },
                                },
                            ],
                            unrated: {
                                collected: { currency: 'RWF', amount: '100' },
                                charged_on: {
                                    currency: 'RWF',
                                    amount: '10000',
                                },
                            },
                            off: false,
                            paid_by: 'business',
                            collected: { currency: 'RWF', amount: '140' },
                        },
                    ],
                })}
            />,
        );

        expect(
            screen.getByRole('row', { name: /^Repayment fee/ }),
        ).toHaveTextContent(
            'Repayment feeRWF 13,300RWF 3,300 at 1% · RWF 10,000 with no rate recorded · No amount recorded for RWF 7 of fees1% (RWF 33), No rate recorded (RWF 107)1%',
        );
    });

    it('says how much was raised at each fee and how much paid none, and that a share is charged on the whole fee', () => {
        const rwf = (amount: string) => ({ currency: 'RWF' as const, amount });
        const percent = (value: string) => ({
            unit: 'percent' as const,
            value,
            listing_fee: null,
            application_fee: null,
        });
        const paid = {
            rate: percent('3%'),
            no_fee: null,
            partner_rate: '40%',
            count: 2,
            raised: rwf('10000000'),
            fee: rwf('300000'),
            rozine: rwf('180000'),
            partner: rwf('120000'),
        };
        const page = (raises: AdminPendingSectionProps['raises']) => (
            <AdminPendingSection
                {...props({
                    section: 'finance',
                    raises,
                    streams: [
                        {
                            key: 'audit_partner_share',
                            rate: null,
                            charged: [
                                {
                                    ...percent('40%'),
                                    collected: rwf('120000'),
                                    charged_on: rwf('300000'),
                                },
                            ],
                            unrated: null,
                            off: false,
                            paid_by: 'business',
                            collected: rwf('120000'),
                        },
                    ],
                })}
            />
        );
        const { rerender } = render(
            page([
                paid,
                {
                    rate: null,
                    no_fee: 'switched_off',
                    partner_rate: null,
                    count: 1,
                    raised: rwf('4000000'),
                    fee: rwf('0'),
                    rozine: rwf('0'),
                    partner: rwf('0'),
                },
            ]),
        );
        const rows = () =>
            within(screen.getByRole('table', { name: 'Money raised' }))
                .getAllByRole('row')
                .map((row) => row.textContent);

        expect(rows()).toEqual([
            'Rate chargedRaisesRaisedFeeRozine keepsAudit Partner',
            '3%2RWF 10,000,000RWF 300,000RWF 180,000RWF 120,00040% of the platform fee',
            'No feePaid out while Rozine’s fee was switched off1RWF 4,000,000RWF 0RWF 0RWF 0',
            'Total3RWF 14,000,000RWF 4,000,000 of it paid no feeRWF 300,000RWF 180,000RWF 120,000',
        ]);
        expect(
            screen.getByRole('row', { name: /RWF 300,000The whole/ }),
        ).toHaveTextContent('RWF 300,000The whole platform fee40%');

        rerender(page([paid]));
        expect(rows()[2]).toBe(
            'Total2RWF 10,000,000RWF 300,000RWF 180,000RWF 120,000',
        );

        rerender(page([]));
        expect(
            screen.getByText('No raises paid out in this period.'),
        ).toBeVisible();
    });

    it('filters every figure by a window of Kigali dates, from a quick window or two dates', () => {
        const { rerender } = render(
            <AdminPendingSection
                {...props({
                    section: 'finance',
                    period: { from: null, to: null },
                })}
            />,
        );

        expect(screen.getByText('Showing')).toBeVisible();
        expect(
            screen.getByText('Filters every figure on this page'),
        ).toBeVisible();
        expect(
            screen.getByRole('button', { name: 'All time' }),
        ).toHaveAttribute('aria-pressed', 'true');
        expect(screen.getByText('Every stream, all time')).toBeVisible();

        fireEvent.click(screen.getByRole('button', { name: '7 days' }));
        fireEvent.click(screen.getByRole('button', { name: '1 year' }));
        fireEvent.change(screen.getByLabelText('From date'), {
            target: { value: '2026-09-01' },
        });
        expect(inertia.reload.map((options) => options.data)).toEqual([
            { from: '2026-09-17', to: '2026-09-23', before: null },
            { from: '2025-09-24', to: '2026-09-23', before: null },
            { from: '2026-09-01', to: null, before: null },
        ]);
        expect(inertia.reload[0].only).toEqual([
            'figures',
            'streams',
            'raises',
            'charges',
            'months',
            'businesses',
            'period',
            'errors',
        ]);

        rerender(
            <AdminPendingSection
                {...props({
                    section: 'finance',
                    period: { from: '2026-09-17', to: '2026-09-23' },
                })}
            />,
        );
        expect(screen.getByRole('button', { name: '7 days' })).toHaveAttribute(
            'aria-pressed',
            'true',
        );
        expect(screen.getByText('Every stream, this period')).toBeVisible();
        fireEvent.click(screen.getByRole('button', { name: 'All time' }));
        fireEvent.change(screen.getByLabelText('From date'), {
            target: { value: '' },
        });
        expect(inertia.reload.slice(-2).map((options) => options.data)).toEqual(
            [
                { from: null, to: null, before: null },
                { from: null, to: '2026-09-23', before: null },
            ],
        );

        rerender(
            <AdminPendingSection
                {...props({
                    section: 'finance',
                    period: { from: '2026-09-01', to: null },
                })}
            />,
        );
        expect(screen.getByText(/^Since /)).toBeVisible();
        fireEvent.change(screen.getByLabelText('To date'), {
            target: { value: '2026-09-10' },
        });
        expect(inertia.reload.at(-1)?.data).toEqual({
            from: '2026-09-01',
            to: '2026-09-10',
            before: null,
        });

        rerender(
            <AdminPendingSection
                {...props({
                    section: 'finance',
                    period: { from: null, to: '2026-09-10' },
                })}
            />,
        );
        expect(screen.getByText(/^Until /)).toBeVisible();

        rerender(
            <AdminPendingSection
                {...props({
                    section: 'finance',
                    period: { from: '2026-09-01', to: '2026-09-10' },
                })}
            />,
        );
        expect(screen.getByText(/ → /)).toBeVisible();
    });

    it('says when the server refused a reversed window', () => {
        inertia.errors = {
            to: 'The to field must be a date after or equal to from.',
        };
        render(
            <AdminPendingSection
                {...props({
                    section: 'finance',
                    period: { from: null, to: null },
                })}
            />,
        );

        expect(screen.getByRole('alert')).toHaveTextContent(
            'Choose a To date on or after the From date.',
        );
        expect(screen.getByLabelText('From date')).toHaveAttribute(
            'aria-invalid',
            'true',
        );
    });

    it('says the same when the server refused the From date alone', () => {
        inertia.errors = {
            from: 'The from field must match the format Y-m-d.',
        };
        render(
            <AdminPendingSection
                {...props({
                    section: 'finance',
                    period: { from: null, to: null },
                })}
            />,
        );

        expect(screen.getByRole('alert')).toHaveTextContent(
            'Choose a To date on or after the From date.',
        );
    });
});

describe('Engines and Ratings', () => {
    it("lists the engine's settings under their tab, with the rule set each comes from", () => {
        render(
            <AdminPendingSection
                {...props({
                    section: 'engines',
                    engine: [
                        {
                            tab: 'sizing',
                            key: 'target_dscr',
                            value: '1.50×',
                            source: 'loan-capacity-v1',
                        },
                        {
                            tab: 'cpa',
                            key: 'cpa_share',
                            value: '40%',
                            source: 'brs-2.0-fee-r01',
                        },
                    ],
                })}
            />,
        );

        const sizing = screen.getByRole('table', { name: 'Sizing' });
        expect(within(sizing).getAllByRole('row')).toHaveLength(2);
        expect(within(sizing).getAllByRole('row')[1]).toHaveTextContent(
            'Target DSCR1.50×loan-capacity-v1',
        );

        fireEvent.click(screen.getByRole('tab', { name: 'CPA split' }));
        expect(
            within(
                screen.getByRole('table', { name: 'CPA split' }),
            ).getAllByRole('row')[1],
        ).toHaveTextContent('Audit Partner share of the fee40%brs-2.0-fee-r01');

        fireEvent.click(screen.getByRole('tab', { name: 'Refinance' }));
        expect(
            screen.getByText('No refinance inputs to show yet.'),
        ).toBeVisible();
    });

    it('explains how a rating is computed: the weights, the caps and the bands', () => {
        render(
            <AdminPendingSection
                {...props({
                    section: 'ratings',
                    engine: [
                        {
                            tab: 'weights',
                            key: 'coverage',
                            value: '30% · 1.00×–1.50×',
                            source: 'scorecard-v1',
                        },
                        {
                            tab: 'movers',
                            key: 'default_cap',
                            value: '1.9',
                            source: 'scorecard-v1',
                        },
                        {
                            tab: 'bands',
                            key: 'distressed',
                            value: '< 2.0',
                            source: 'scorecard-v1',
                        },
                    ],
                })}
            />,
        );

        expect(
            within(
                screen.getByRole('table', { name: 'How a rating is computed' }),
            ).getAllByRole('row')[1],
        ).toHaveTextContent('Debt coverage30% · 1.00×–1.50×scorecard-v1');
        expect(
            within(screen.getByRole('table', { name: 'Bands' })).getAllByRole(
                'row',
            )[1],
        ).toHaveTextContent('Distressed< 2.0scorecard-v1');
        expect(
            within(
                screen.getByRole('table', { name: 'What moves a rating' }),
            ).getAllByRole('row')[1],
        ).toHaveTextContent('Rating cap · default1.9scorecard-v1');
        expect(screen.getByText('No ratings to show yet.')).toBeVisible();
    });
});

describe('The rating book', () => {
    it('lists every rated Business under All, counts them, and keeps band changes empty', () => {
        render(
            <AdminPendingSection
                {...props({
                    section: 'ratings',
                    counts: { rated: 1 },
                    book: [
                        {
                            key: 'b-1',
                            business: 'GreenLeaf Agro',
                            sector: 'Agriculture',
                            rating: { band: 'strong', score: '4.6' },
                        },
                    ],
                })}
            />,
        );

        expect(
            screen.getByRole('region', { name: 'Ratings' }),
        ).toHaveTextContent('Published ratings1');
        expect(
            screen.getByText(
                'Businesses whose rating was published with a raise. Ratings on applications still under review are provisional and show in the Applications queue.',
            ),
        ).toBeInTheDocument();
        expect(
            within(
                screen.getByRole('table', { name: 'The rating book' }),
            ).getAllByRole('row')[1],
        ).toHaveTextContent('GreenLeaf AgroAgricultureStrong · 4.6——');

        fireEvent.click(screen.getByRole('tab', { name: 'Band changed' }));
        expect(screen.getByText('No ratings to show yet.')).toBeVisible();
    });
});

describe('A designed screen whose live data is wired elsewhere', () => {
    it('opens the console frame with its title, its sidebar entry lit and the plain empty state', () => {
        render(<AdminPendingSection {...props({ section: 'businesses' })} />);

        expect(screen.getByTestId('head')).toHaveTextContent(
            'Business Directory',
        );
        expect(
            within(
                screen.getByRole('navigation', { name: 'Console navigation' }),
            ).getByRole('link', { name: 'Businesses' }),
        ).toHaveAttribute('aria-current', 'page');
        const section = screen.getByRole('region', {
            name: 'Business Directory',
        });
        expect(
            within(section).getByText('Nothing here yet'),
        ).toBeInTheDocument();
        expect(
            within(section).getByText(
                /isn’t connected yet|isn't connected yet/u,
            ),
        ).toBeInTheDocument();
        expect(within(section).queryByRole('tab')).not.toBeInTheDocument();
    });
});

describe('App Control', () => {
    it('shows how much of each sandbox limit is used, as counts and RWF', () => {
        render(
            <AdminPendingSection
                {...props({
                    section: 'app_control',
                    sandbox: [
                        {
                            key: 'businesses',
                            used: '12',
                            cap: '100',
                            used_pct: 12,
                        },
                        {
                            key: 'investors',
                            used: '2400',
                            cap: '10000',
                            used_pct: 24,
                        },
                        {
                            key: 'principal',
                            used: '250000000',
                            cap: '5000000000',
                            used_pct: 5,
                        },
                    ],
                })}
            />,
        );

        const limits = screen.getByRole('table', { name: 'Sandbox limits' });
        const rows = within(limits).getAllByRole('row');

        expect(rows).toHaveLength(4);
        expect(rows[1]).toHaveTextContent(
            'Businesses with an active mandate1210012%',
        );
        expect(rows[2]).toHaveTextContent('Verified investors2,40010,00024%');
        expect(rows[3]).toHaveTextContent(
            'Principal outstandingRWF 250,000,000RWF 5,000,000,0005%',
        );
        expect(
            screen.queryByRole('table', { name: 'Apps' }),
        ).not.toBeInTheDocument();
    });

    it('lists each app as online, with whether each of its features is built', () => {
        render(
            <AdminPendingSection
                {...props({
                    section: 'app_control',
                    apps: [
                        {
                            key: 'investor',
                            features: [
                                { key: 'sign_ups', state: 'live' },
                                { key: 'secondary_market', state: 'not_built' },
                            ],
                        },
                        {
                            key: 'auditor',
                            features: [{ key: 'flash_audits', state: 'live' }],
                        },
                    ],
                })}
            />,
        );

        fireEvent.click(screen.getByRole('tab', { name: 'Apps & content' }));

        const rows = within(
            screen.getByRole('table', { name: 'Apps' }),
        ).getAllByRole('row');

        expect(rows).toHaveLength(3);
        expect(rows[1]).toHaveTextContent(
            'Investor AppOnlineNew sign-ups · Live, Secondary Market · Not built yet',
        );
        expect(rows[2]).toHaveTextContent(
            'Auditor AppOnlineFlash Audits (24h) · Live',
        );
    });

    it('lists the businesses that raised most, rated or not, with nothing to edit', () => {
        render(
            <AdminPendingSection
                {...props({
                    section: 'app_control',
                    content: [
                        {
                            key: 'b1',
                            type: 'business',
                            name: 'GreenLeaf Agro',
                            sector: 'Agriculture',
                            rating: { band: 'strong', score: '4.2' },
                            state: 'active',
                        },
                        {
                            key: 'b2',
                            type: 'business',
                            name: 'Sebeya Logistics',
                            sector: 'Logistics',
                            rating: null,
                            state: 'pending',
                        },
                    ],
                })}
            />,
        );

        fireEvent.click(screen.getByRole('tab', { name: 'Apps & content' }));

        const rows = within(
            screen.getByRole('table', { name: 'Content' }),
        ).getAllByRole('row');

        expect(rows[1]).toHaveTextContent(
            'BusinessGreenLeaf Agro · Agriculture · Strong 4.2Active',
        );
        expect(rows[2]).toHaveTextContent(
            'BusinessSebeya Logistics · Logistics · Not rated yetPending verification',
        );
        expect(
            within(
                screen.getByRole('table', { name: 'Content' }),
            ).queryAllByRole('button'),
        ).toEqual([]);
    });
});

describe('App Control tabs', () => {
    const ACTION = { url: '/admin/app-control', method: 'post' as const };
    const everyBoard = () =>
        props({
            section: 'app_control',
            platform_pauses: {
                switches: [],
                businesses: [],
                pausable: [],
                pause_business: ACTION,
                history: [],
            },
            platform_features: { features: [], history: [], action: ACTION },
            legal_texts: { texts: [], action: ACTION },
        });

    it('puts each board under its own tab and opens on Pauses', () => {
        render(<AdminPendingSection {...everyBoard()} />);

        expect(
            screen.getAllByRole('tab').map((tab) => tab.textContent),
        ).toEqual(['Pauses', 'Sandbox', 'Apps & content', 'Legal texts']);
        expect(screen.getByRole('tab', { name: 'Pauses' })).toHaveAttribute(
            'aria-selected',
            'true',
        );
        expect(
            screen.getByRole('region', { name: 'Pause switches' }),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('region', { name: 'Sandbox feature switches' }),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByRole('table', { name: 'Sandbox limits' }),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByRole('region', { name: 'Legal texts' }),
        ).not.toBeInTheDocument();
    });

    it('shows the switches with the limits under Sandbox and keeps the tab in the address', () => {
        render(<AdminPendingSection {...everyBoard()} />);
        fireEvent.click(screen.getByRole('tab', { name: 'Sandbox' }));

        expect(
            screen.getByRole('region', { name: 'Sandbox feature switches' }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('table', { name: 'Sandbox limits' }),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole('region', { name: 'Pause switches' }),
        ).not.toBeInTheDocument();
        expect(new URL(window.location.href).searchParams.get('tab')).toBe(
            'sandbox',
        );
    });

    it('opens the tab the address names, so a command lands back on it', () => {
        window.history.replaceState(null, '', '/admin/app-control?tab=legal');
        render(<AdminPendingSection {...everyBoard()} />);

        expect(
            screen.getByRole('tab', { name: 'Legal texts' }),
        ).toHaveAttribute('aria-selected', 'true');
        expect(
            screen.getByRole('region', { name: 'Legal texts' }),
        ).toBeInTheDocument();
    });

    it('opens the first tab it shows when the address names one the viewer may not see', () => {
        window.history.replaceState(null, '', '/admin/app-control?tab=pauses');
        render(<AdminPendingSection {...props({ section: 'app_control' })} />);

        expect(
            screen.getAllByRole('tab').map((tab) => tab.textContent),
        ).toEqual(['Sandbox', 'Apps & content']);
        expect(screen.getByRole('tab', { name: 'Sandbox' })).toHaveAttribute(
            'aria-selected',
            'true',
        );
    });
});

describe('Policies the founders approve', () => {
    const setting = (
        overrides: Partial<PolicySetting> = {},
    ): PolicySetting => ({
        key: 'investor_cap_percent',
        tab: 'investor',
        unit: 'percent',
        value: 10,
        min: 1,
        max: 100,
        step: 1,
        options: null,
        zero: null,
        impact: null,
        revision: 1,
        updated_at: '2026-11-26T06:00:00+00:00',
        pending: null,
        ...overrides,
    });
    const change = (overrides: Partial<PolicyChange> = {}): PolicyChange => ({
        id: '01jgpolicychange00000000001',
        key: 'institution_cap_percent',
        from_value: 25,
        to_value: 30,
        status: 'pending',
        reason: 'More room for pension funds.',
        proposed_by: 'Erastus Kirui',
        proposed_at: '2026-11-26T06:10:00+00:00',
        decided_at: null,
        decisions: [
            {
                by: 'Erastus Kirui',
                decision: 'approve',
                reason: 'Agreed.',
                at: '2026-11-26T06:11:00+00:00',
            },
        ],
        viewer_decided: false,
        approve: {
            url: '/admin/policies/changes/01jgpolicychange00000000001/approve',
            method: 'post',
        },
        reject: {
            url: '/admin/policies/changes/01jgpolicychange00000000001/reject',
            method: 'post',
        },
        ...overrides,
    });
    const board = (
        overrides: Partial<PolicyChangeBoard> = {},
    ): PolicyChangeBoard => ({
        settings: [
            setting(),
            setting({
                key: 'institution_cap_percent',
                value: 25,
                pending: change(),
            }),
            setting({
                key: 'institution_min_commitment',
                unit: 'rwf',
                value: 30000000,
                min: 1000000,
                max: 5000000000,
            }),
            setting({
                key: 'institution_reminder_day',
                unit: 'day',
                value: 25,
                max: 28,
            }),
            setting({
                key: 'sandbox_investors',
                tab: 'limits',
                unit: 'count',
                value: 10000,
                max: 10000,
            }),
        ],
        history: [
            change({
                id: '01jgpolicychange00000000002',
                key: 'investor_cap_percent',
                from_value: 50,
                to_value: 10,
                status: 'applied',
                decided_at: '2026-11-26T05:00:00+00:00',
                decisions: [
                    {
                        by: 'Erastus Kirui',
                        decision: 'approve',
                        reason: 'Agreed.',
                        at: '2026-11-26T04:00:00+00:00',
                    },
                    {
                        by: 'Robert Mugisha',
                        decision: 'approve',
                        reason: 'Agreed.',
                        at: '2026-11-26T05:00:00+00:00',
                    },
                ],
                approve: null,
                reject: null,
            }),
        ],
        approvals_needed: 2,
        propose: { url: '/admin/policies/changes', method: 'post' },
        can_approve: true,
        ...overrides,
    });

    it('shows each value in force, the change waiting for founders, and recent decisions', () => {
        render(
            <AdminPendingSection
                {...props({ section: 'policies', policy_changes: board() })}
            />,
        );
        const panel = screen.getByRole('region', {
            name: 'Policies the founders approve',
        });

        expect(panel).toHaveTextContent('10%');
        expect(panel).toHaveTextContent('RWF 30,000,000');
        expect(panel).toHaveTextContent('Day 25');
        expect(panel).toHaveTextContent('is removed.10,000Propose change');
        expect(panel).toHaveTextContent('Waiting · 1 of 2 approvals');
        expect(panel).toHaveTextContent('25% → 30%, proposed by Erastus Kirui');
        expect(panel).toHaveTextContent('Approved by Erastus Kirui');
        expect(
            within(
                screen.getByRole('region', { name: 'Recent decisions' }),
            ).getByText(
                'Most one individual may hold of a raise: 50% → 10% · Erastus Kirui, Robert Mugisha',
            ),
        ).toBeInTheDocument();
        // A setting with a change waiting cannot get a second one.
        expect(
            screen.getAllByRole('button', { name: 'Propose change' }),
        ).toHaveLength(4);
    });

    it('lists every engine value under its group, with what a change affects, and takes a coverage as it reads', () => {
        render(
            <AdminPendingSection
                {...props({
                    section: 'policies',
                    policy_changes: board({
                        settings: [
                            setting({
                                key: 'target_dscr',
                                tab: 'underwriting',
                                unit: 'ratio',
                                value: 150,
                                min: 100,
                                max: 300,
                            }),
                            setting({
                                key: 'min_principal',
                                tab: 'underwriting',
                                unit: 'rwf',
                                value: 3000000,
                                min: 1000000,
                                max: 1000000000,
                                step: 5000,
                            }),
                            setting({
                                key: 'sandbox_businesses',
                                tab: 'elsewhere',
                                unit: 'count',
                                value: 100,
                                max: 100,
                            }),
                            setting({
                                key: 'complaint_resolve',
                                tab: 'penalties',
                                unit: 'hours',
                                value: 48,
                                max: 720,
                                impact: 3,
                            }),
                        ],
                        history: [],
                    }),
                })}
            />,
        );
        const panel = screen.getByRole('region', {
            name: 'Policies the founders approve',
        });

        expect(panel).toHaveTextContent('1.50×');
        expect(panel).toHaveTextContent('48 hours');
        expect(panel).toHaveTextContent(
            'Open complaints now: 3. They keep their deadlines.',
        );
        // A value in no listed group still shows, last and without a heading.
        expect(
            within(panel)
                .getAllByRole('heading', { level: 3 })
                .map((heading) => heading.textContent),
        ).toEqual(['Underwriting', 'Compliance & penalties']);
        expect(panel).toHaveTextContent(
            'No business already active is removed.',
        );

        fireEvent.click(
            screen.getAllByRole('button', { name: 'Propose change' })[1],
        );
        const principal = screen.getByLabelText(
            'From RWF 1,000,000 to RWF 1,000,000,000 · In steps of 5,000',
        );
        fireEvent.change(principal, { target: { value: '3,002,000' } });
        expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
        fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

        fireEvent.click(
            screen.getAllByRole('button', { name: 'Propose change' })[0],
        );
        const coverage = screen.getByLabelText('From 1.00× to 3.00×');
        expect(coverage).toHaveValue('1.50');
        fireEvent.change(coverage, { target: { value: '1.75' } });
        fireEvent.click(screen.getByRole('button', { name: 'Next' }));
        const stage = screen.getByRole('form', {
            name: /from 1\.50× to 1\.75×\?$/u,
        });
        fireEvent.change(within(stage).getByRole('textbox'), {
            target: { value: 'More headroom for steady businesses.' },
        });
        fireEvent.click(
            within(stage).getByRole('button', { name: 'Propose change' }),
        );

        expect(inertia.posts[0]?.data).toEqual(
            expect.objectContaining({ key: 'target_dscr', value: '175' }),
        );
    });

    it('offers a worded policy as a choice and reads an unset cap as none (Erastus, 16 Dec 2026)', () => {
        render(
            <AdminPendingSection
                {...props({
                    section: 'policies',
                    policy_changes: board({
                        settings: [
                            setting({
                                key: 'min_rating',
                                tab: 'underwriting',
                                unit: 'choice',
                                value: 0,
                                min: 0,
                                max: 3,
                                options: [
                                    'none',
                                    'distressed',
                                    'stable',
                                    'strong',
                                ],
                                impact: 4,
                            }),
                            setting({
                                key: 'withdrawal_daily_cap',
                                tab: 'limits',
                                unit: 'rwf',
                                value: 0,
                                min: 0,
                                max: 1000000000,
                                zero: 'none',
                            }),
                        ],
                        history: [],
                    }),
                })}
            />,
        );
        const panel = screen.getByRole('region', {
            name: 'Policies the founders approve',
        });

        expect(panel).toHaveTextContent('None · every rating may raise');
        expect(panel).toHaveTextContent('Daily withdrawal cap');
        expect(panel).toHaveTextContent('None');

        fireEvent.click(
            screen.getAllByRole('button', { name: 'Propose change' })[0],
        );
        const rating = screen.getByRole('combobox');
        expect(rating).toHaveValue('0');
        fireEvent.change(rating, { target: { value: '2' } });
        fireEvent.click(screen.getByRole('button', { name: 'Next' }));
        const stage = screen.getByRole('form', {
            name: /to Stable or better\?$/u,
        });
        fireEvent.change(within(stage).getByRole('textbox'), {
            target: { value: 'Only Stable businesses raise in the sandbox.' },
        });
        fireEvent.click(
            within(stage).getByRole('button', { name: 'Propose change' }),
        );

        expect(inertia.posts[0]?.data).toEqual(
            expect.objectContaining({ key: 'min_rating', value: '2' }),
        );
    });

    it('takes a fee rate as a percent and keeps it in basis points, saying which raises keep their fee', () => {
        render(
            <AdminPendingSection
                {...props({
                    section: 'policies',
                    policy_changes: board({
                        settings: [
                            setting({
                                key: 'platform_fee',
                                tab: 'fees',
                                unit: 'bps',
                                value: 200,
                                min: 10,
                                max: 1000,
                                impact: 1,
                            }),
                        ],
                        history: [],
                        // Someone who may propose but not decide: both founders still approve.
                        can_approve: false,
                    }),
                })}
            />,
        );
        const panel = screen.getByRole('region', {
            name: 'Policies the founders approve',
        });

        expect(panel).toHaveTextContent('2%');
        expect(panel).toHaveTextContent(
            'Raises paid out so far: 1. Each keeps the fee it was paid out under.',
        );

        fireEvent.click(screen.getByRole('button', { name: 'Propose change' }));
        const fee = screen.getByLabelText('From 0.1% to 10%');
        expect(fee).toHaveValue('2');
        fireEvent.change(fee, { target: { value: '2.5%' } });
        fireEvent.click(screen.getByRole('button', { name: 'Next' }));
        const stage = screen.getByRole('form', {
            name: /from 2% to 2\.5%\?$/u,
        });
        expect(stage).toHaveTextContent(
            'Nothing changes yet. Both founders must approve this',
        );
        fireEvent.change(within(stage).getByRole('textbox'), {
            target: { value: 'The CMA agreed a higher fee.' },
        });
        fireEvent.click(
            within(stage).getByRole('button', { name: 'Propose change' }),
        );

        expect(inertia.posts[0]?.data).toEqual(
            expect.objectContaining({ key: 'platform_fee', value: '250' }),
        );
    });

    it('proposes a new value in range with a reason, and refuses one out of range', () => {
        render(
            <AdminPendingSection
                {...props({ section: 'policies', policy_changes: board() })}
            />,
        );
        fireEvent.click(
            screen.getAllByRole('button', { name: 'Propose change' })[2],
        );
        const field = screen.getByLabelText('From Day 1 to Day 28');
        fireEvent.change(field, { target: { value: '31' } });
        expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
        fireEvent.submit(field);
        expect(
            screen.queryByRole('form', { name: /^Change Top-up reminders/u }),
        ).not.toBeInTheDocument();
        fireEvent.change(field, { target: { value: '20' } });
        fireEvent.click(screen.getByRole('button', { name: 'Next' }));

        const stage = screen.getByRole('form', {
            name: 'Change Top-up reminders start · day of month from Day 25 to Day 20?',
        });
        // A founder's proposal is their own approval (Erastus, 23 Dec 2026).
        expect(stage).toHaveTextContent(
            'Your proposal counts as your approval; the other founder must approve it too',
        );
        fireEvent.change(within(stage).getByRole('textbox'), {
            target: { value: 'Funds asked for more notice.' },
        });
        fireEvent.click(
            within(stage).getByRole('button', { name: 'Propose change' }),
        );

        expect(inertia.posts).toEqual([
            {
                url: '/admin/policies/changes',
                data: expect.objectContaining({
                    key: 'institution_reminder_day',
                    value: '20',
                    reason: 'Funds asked for more notice.',
                }),
            },
        ]);
    });

    it('puts a value being edited away on Cancel', () => {
        render(
            <AdminPendingSection
                {...props({ section: 'policies', policy_changes: board() })}
            />,
        );
        fireEvent.click(
            screen.getAllByRole('button', { name: 'Propose change' })[2],
        );
        expect(
            screen.getByLabelText('From Day 1 to Day 28'),
        ).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
        expect(
            screen.queryByLabelText('From Day 1 to Day 28'),
        ).not.toBeInTheDocument();
    });

    it('lets a founder approve or refuse the waiting change, and cancel', () => {
        render(
            <AdminPendingSection
                {...props({ section: 'policies', policy_changes: board() })}
            />,
        );
        fireEvent.click(screen.getByRole('button', { name: 'Refuse' }));
        fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
        fireEvent.click(screen.getByRole('button', { name: 'Approve' }));
        const stage = screen.getByRole('form', {
            name: 'Approve Most one institution may hold of a raise: 25% → 30%?',
        });
        fireEvent.change(within(stage).getByRole('textbox'), {
            target: { value: 'Agreed with Robert.' },
        });
        fireEvent.click(
            within(stage).getByRole('button', { name: 'Approve change' }),
        );

        expect(inertia.posts[0]?.url).toBe(
            '/admin/policies/changes/01jgpolicychange00000000001/approve',
        );
    });

    it('says when the viewer already decided, offers no proposal without the right, and shows a refusal', () => {
        inertia.errors = { form: 'This change was already decided.' };
        render(
            <AdminPendingSection
                {...props({
                    section: 'policies',
                    policy_changes: board({
                        propose: null,
                        can_approve: false,
                        history: [
                            change({
                                status: 'rejected',
                                decided_at: '2026-11-26T05:00:00+00:00',
                                approve: null,
                                reject: null,
                            }),
                        ],
                        settings: [
                            setting({
                                pending: change({
                                    key: 'investor_cap_percent',
                                    from_value: 10,
                                    to_value: 12,
                                    viewer_decided: true,
                                    approve: null,
                                    reject: null,
                                }),
                            }),
                        ],
                    }),
                })}
            />,
        );

        expect(screen.getByRole('alert')).toHaveTextContent(
            'This change was already decided.',
        );
        expect(
            screen.getByText(
                'You decided this. The other founder decides next.',
            ),
        ).toBeInTheDocument();
        expect(screen.getByText('Refused')).toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Propose change' }),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByRole('button', { name: 'Approve' }),
        ).not.toBeInTheDocument();
    });
});

describe('Fee sweep and Audit Partner pay', () => {
    const money = (amount: string) => ({ currency: 'RWF' as const, amount });
    const finance = (overrides: Partial<AdminPendingSectionProps> = {}) =>
        props({ section: 'finance', ...overrides });
    const openTab = (name: string) =>
        fireEvent.click(screen.getByRole('tab', { name }));

    const NONE = {
        platform_fee: money('0'),
        spread: money('0'),
        earnings_fee: money('0'),
        resale_fee: money('0'),
        other: money('0'),
        total: money('0'),
    };

    it('charts what each month earned and lists it newest first, with the total', () => {
        render(
            <AdminPendingSection
                {...finance({
                    months: [
                        {
                            ...NONE,
                            month: '2026-10',
                            platform_fee: money('216000'),
                            total: money('216000'),
                        },
                        {
                            ...NONE,
                            month: '2026-11',
                            spread: money('45000'),
                            total: money('45000'),
                        },
                    ],
                })}
            />,
        );
        openTab('By month');

        const chart = screen.getByRole('list', { name: 'Earned each month' });
        expect(
            within(chart)
                .getAllByRole('listitem')
                .map((bar) => bar.getAttribute('aria-label')),
        ).toEqual(['Oct 2026: RWF 216,000', 'Nov 2026: RWF 45,000']);
        const rows = within(
            screen.getByRole('table', { name: 'Month by month' }),
        ).getAllByRole('row');
        expect(rows).toHaveLength(4);
        expect(rows[1]).toHaveTextContent(
            'Nov 2026RWF 0RWF 45,000RWF 0RWF 0RWF 0RWF 45,000',
        );
        expect(rows[3]).toHaveTextContent(
            'TotalRWF 216,000RWF 45,000RWF 0RWF 0RWF 0RWF 261,000',
        );
    });

    it('lists what each business earned Rozine, naming what investors paid directly', () => {
        render(
            <AdminPendingSection
                {...finance({
                    businesses: [
                        {
                            ...NONE,
                            business_id: null,
                            name: null,
                            other: money('500'),
                            total: money('500'),
                        },
                        {
                            ...NONE,
                            business_id: '01kivu',
                            name: 'Kivu Harvest',
                            platform_fee: money('216000'),
                            total: money('216000'),
                        },
                        { ...NONE, business_id: '01unnamed', name: null },
                    ],
                })}
            />,
        );
        openTab('By business');

        const rows = within(
            screen.getByRole('table', { name: 'Business by business' }),
        ).getAllByRole('row');
        expect(rows[1]).toHaveTextContent(
            'Investors’ own deposits and withdrawals',
        );
        expect(rows[2]).toHaveTextContent('Kivu HarvestRWF 216,000');
        expect(rows[3]).toHaveTextContent('—RWF 0');
        expect(rows[4]).toHaveTextContent('RWF 216,500');
    });

    it('says when a period earned nothing', () => {
        render(
            <AdminPendingSection
                {...finance({ months: [], businesses: [] })}
            />,
        );
        openTab('By month');
        expect(
            screen.getAllByText('Nothing earned in this period.'),
        ).toHaveLength(2);
        openTab('By business');
        expect(
            screen.getByText('Nothing earned in this period.'),
        ).toBeVisible();
        openTab('Every charge');
        expect(
            screen.getByText('No fees were charged in this period.'),
        ).toBeVisible();
    });

    it('lists every charge with its amount, recorded rate and split, and pages through them', () => {
        const charge = {
            at: '2026-10-10T08:00:00Z',
            payer: 'Kivu Harvest',
            business: 'Kivu Harvest',
            url: '/admin/ledger?entry=01first',
        };
        const { rerender } = render(
            <AdminPendingSection
                {...finance({
                    charges: {
                        rows: [
                            {
                                ...charge,
                                id: '01first',
                                stream: 'platform_fee',
                                charged_on: money('10800000'),
                                rate: {
                                    unit: 'percent',
                                    value: '2%',
                                    listing_fee: null,
                                    application_fee: null,
                                },
                                partner_rate: '40%',
                                fee: money('216000'),
                                rozine: money('129600'),
                                partner: money('86400'),
                            },
                            {
                                ...charge,
                                id: '01second',
                                stream: 'earnings_fee',
                                payer: 'Aline Investor',
                                charged_on: null,
                                rate: null,
                                partner_rate: null,
                                fee: money('900'),
                                rozine: money('900'),
                                partner: money('0'),
                            },
                            {
                                ...charge,
                                id: '01third',
                                stream: 'withdrawal_fee',
                                payer: null,
                                business: null,
                                charged_on: money('1000'),
                                rate: null,
                                partner_rate: null,
                                fee: money('10'),
                                rozine: money('10'),
                                partner: money('0'),
                            },
                        ],
                        total: 51,
                        next: '01third',
                        before: null,
                    },
                })}
            />,
        );
        openTab('Every charge');

        const rows = within(
            screen.getByRole('table', { name: 'Every charge' }),
        ).getAllByRole('row');
        expect(rows[1]).toHaveTextContent(
            '2026-10-10 10:00:00 CATPlatform feeKivu HarvestRWF 10,800,0002%RWF 216,000RWF 129,600RWF 86,40040% of the fee',
        );
        expect(within(rows[1]).getByRole('link')).toHaveAttribute(
            'href',
            '/admin/ledger?entry=01first',
        );
        expect(rows[2]).toHaveTextContent(
            'Earnings feeAline InvestorOn Kivu Harvest——RWF 900RWF 900—',
        );
        expect(rows[3]).toHaveTextContent('Withdrawal fee—RWF 1,000');
        expect(screen.getByText('Showing 3 of 51 charges')).toBeVisible();
        expect(
            screen.queryByRole('button', { name: 'Back to newest' }),
        ).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Older charges' }));
        expect(inertia.reload.at(-1)).toEqual({
            data: { before: '01third' },
            only: ['charges'],
        });

        rerender(
            <AdminPendingSection
                {...finance({
                    charges: {
                        rows: [],
                        total: 51,
                        next: null,
                        before: '01third',
                    },
                })}
            />,
        );
        expect(
            screen.queryByRole('button', { name: 'Older charges' }),
        ).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Back to newest' }));
        expect(inertia.reload.at(-1)?.data).toEqual({ before: null });
    });

    it('shows each stream earned, swept and awaiting the sweep, with the total', () => {
        render(
            <AdminPendingSection
                {...finance({
                    sweep: [
                        {
                            key: 'platform_fee',
                            earned: money('194400'),
                            swept: money('0'),
                            awaiting: money('194400'),
                        },
                        {
                            key: 'resale_fee',
                            earned: money('5600'),
                            swept: money('0'),
                            awaiting: money('5600'),
                        },
                    ],
                })}
            />,
        );
        openTab('Fee sweep');

        const table = screen.getByRole('table', { name: 'Fee sweep' });
        const rows = within(table).getAllByRole('row');
        expect(rows).toHaveLength(4);
        expect(rows[0]).toHaveTextContent('StreamEarnedSweptAwaiting sweep');
        expect(rows[1]).toHaveTextContent(
            'Platform fee · Rozine shareRWF 194,400RWF 0RWF 194,400',
        );
        expect(rows[3]).toHaveTextContent(
            'TotalSwept daily after reconciliation once the operating account is connectedRWF 200,000RWF 0RWF 200,000',
        );
        expect(
            screen.getByText(/No operating account is connected yet/u),
        ).toBeVisible();
    });

    it('says nothing is earned yet when the ledger holds no fees', () => {
        render(<AdminPendingSection {...finance({ sweep: [] })} />);
        openTab('Fee sweep');

        expect(screen.getByText('No fees earned yet.')).toBeVisible();
    });

    it('lists what each partner is owed and holds one with a written reason', () => {
        render(
            <AdminPendingSection
                {...finance({
                    partner_pay: [
                        {
                            party_id: '01partner',
                            name: 'Aline Uwase',
                            credits: 2,
                            owed: money('129600'),
                            paid: money('0'),
                            hold: null,
                            actions: {
                                hold: {
                                    url: '/admin/finance/partner-pay/01partner/hold',
                                    method: 'post',
                                },
                            },
                        },
                    ],
                })}
            />,
        );
        openTab('Audit Partner pay');

        const table = screen.getByRole('table', { name: 'Audit Partner pay' });
        expect(within(table).getAllByRole('row')[1]).toHaveTextContent(
            'Aline Uwase2RWF 129,600RWF 0OwedHold pay',
        );

        fireEvent.click(
            screen.getByRole('button', { name: 'Hold Aline Uwase’s pay' }),
        );
        let stage = screen.getByRole('form', {
            name: 'Hold Aline Uwase’s pay',
        });
        fireEvent.click(within(stage).getByRole('button', { name: 'Cancel' }));
        expect(screen.queryByRole('form')).not.toBeInTheDocument();

        fireEvent.click(
            screen.getByRole('button', { name: 'Hold Aline Uwase’s pay' }),
        );
        stage = screen.getByRole('form', { name: 'Hold Aline Uwase’s pay' });
        fireEvent.change(within(stage).getByRole('textbox'), {
            target: { value: 'Licence renewal under review.' },
        });
        fireEvent.click(
            within(stage).getByRole('button', { name: 'Hold pay' }),
        );

        expect(inertia.posts).toEqual([
            {
                url: '/admin/finance/partner-pay/01partner/hold',
                data: expect.objectContaining({
                    reason: 'Licence renewal under review.',
                    request_id: expect.any(String),
                }),
            },
        ]);
    });

    it('shows who held a partner’s pay and why, and releases it', () => {
        render(
            <AdminPendingSection
                {...finance({
                    partner_pay: [
                        {
                            party_id: '01partner',
                            name: 'Aline Uwase',
                            credits: 1,
                            owed: money('129600'),
                            paid: money('0'),
                            hold: {
                                actor: 'T. Mugisha',
                                at: '2026-12-04T08:00:00+00:00',
                                reason: 'Licence renewal under review.',
                            },
                            actions: {
                                release: {
                                    url: '/admin/finance/partner-pay/01partner/release',
                                    method: 'post',
                                },
                            },
                        },
                        {
                            party_id: '01other',
                            name: 'Eric Kamanzi',
                            credits: 1,
                            owed: money('50000'),
                            paid: money('0'),
                            hold: null,
                            actions: {},
                        },
                    ],
                })}
            />,
        );
        openTab('Audit Partner pay');

        const rows = within(
            screen.getByRole('table', { name: 'Audit Partner pay' }),
        ).getAllByRole('row');
        expect(rows[1]).toHaveTextContent('On hold');
        expect(rows[1]).toHaveTextContent(/Held by T\. Mugisha on/u);
        expect(rows[1]).toHaveTextContent('Licence renewal under review.');
        expect(within(rows[2]).queryByRole('button')).not.toBeInTheDocument();

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Release the hold on Aline Uwase’s pay',
            }),
        );
        const stage = screen.getByRole('form', {
            name: 'Release the hold on Aline Uwase’s pay',
        });
        fireEvent.change(within(stage).getByRole('textbox'), {
            target: { value: 'Licence renewed.' },
        });
        fireEvent.click(
            within(stage).getByRole('button', { name: 'Release hold' }),
        );

        expect(inertia.posts[0]?.url).toBe(
            '/admin/finance/partner-pay/01partner/release',
        );
    });

    it('says no fee is earned and no partner credited when the viewer may not read the ledger', () => {
        render(<AdminPendingSection {...finance()} />);
        openTab('Fee sweep');
        expect(screen.getByText('No fees earned yet.')).toBeVisible();

        openTab('Audit Partner pay');
        expect(
            screen.getByText('No Audit Partner has been credited yet.'),
        ).toBeVisible();
    });
});
