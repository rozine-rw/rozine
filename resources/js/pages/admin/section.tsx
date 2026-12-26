import { Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { AdminAcademies } from '@/components/admin/academies';
import { AdminFrame } from '@/components/admin/admin-frame';
import { formatTimestamp } from '@/components/admin/format';
import {
    MarketOversight,
    TradeActivity,
} from '@/components/admin/market-oversight';
import { PartnerPay } from '@/components/admin/partner-pay';
import {
    LegalTextsBoard,
    PlatformFeatures,
    PlatformPauses,
} from '@/components/admin/platform-pauses';
import { PolicyChanges } from '@/components/admin/policy-changes';
import {
    POLICY_TABS,
    SECTION_DESIGNS,
} from '@/components/admin/section-designs';
import type {
    DesignBlock,
    FINANCE_GROUPS,
} from '@/components/admin/section-designs';
import {
    CAPTION,
    CARD,
    CARD_SHADOW,
    CardTitle,
    EmptyState,
    HeadCell,
    KpiTile,
    ROW_RULE,
    TABLE_HEAD,
    TableCard,
    policyValue,
} from '@/components/admin/ui';
import { useTranslation } from '@/hooks/use-translation';
import type { MessageCode } from '@/lib/i18n/types';
import {
    formatCount,
    formatDate,
    formatMonthYear,
    formatRwf,
    formatRwfShort,
} from '@/lib/rozine/format';
import { cn } from '@/lib/utils';
import type { Money } from '@/types';
import type {
    AdminPendingSectionProps,
    AppContentRow,
    AppStatus,
    EarnedSplit,
    EngineRow,
    FeeCharge,
    FeeRate,
    FeeSweepRow,
    FinanceStream,
    PolicyRule,
    RaisedAt,
    RatingBookRow,
    SandboxUsage,
} from '@/types/admin';

/** A figure the server has not stated: the tile keeps its place and says nothing. */
const NO_FIGURE = '—';

/**
 * A design section whose live reads are not wired yet: the console frame with the design's KPI
 * tiles, tabs and tables, every figure blank and every table at its empty state unless the server
 * sends it (Policies' rules, Finance's fee revenue). Nothing is invented and no action is offered,
 * because no server read or command backs them yet. A section
 * the design layout does not cover keeps the plain empty state. Academies has its own screen over
 * the lesson catalogue the apps ship.
 */
export default function AdminPendingSection(props: AdminPendingSectionProps) {
    return props.section === 'academies' ? (
        <AdminAcademies {...props} />
    ) : (
        <DesignedSection {...props} />
    );
}

function DesignedSection(props: AdminPendingSectionProps) {
    const { t, locale } = useTranslation();
    const design = SECTION_DESIGNS[props.section];
    const tabs = design?.tabs?.filter((item) => tabShows(item.key, props));
    const [tab, setTab] = useState(() => openingTab(tabs));
    const chooseTab = (key: string) => {
        setTab(key);
        rememberTab(key);
    };
    const title = t(`admin.section.${props.section}.title`);

    if (design === undefined) {
        return (
            <AdminFrame {...props} searchable={false}>
                <section
                    aria-label={title}
                    className={cn(CARD, CARD_SHADOW, 'rounded-2xl')}
                >
                    <EmptyState
                        title={t('admin.pending.title')}
                        body={t('admin.pending.body')}
                    />
                </section>
            </AdminFrame>
        );
    }

    return (
        <AdminFrame {...props} searchable={false}>
            <section aria-label={title}>
                {props.period !== undefined && (
                    <FinancePeriod
                        period={props.period}
                        serverTime={props.server_time}
                    />
                )}
                {design.kpis !== undefined && (
                    <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
                        {design.kpis.map((kpi, index) => (
                            <KpiTile
                                key={kpi.label}
                                index={index}
                                label={t(kpi.label)}
                                value={figureOf(props, kpi.label)}
                                sub={
                                    kpi.sub === undefined
                                        ? undefined
                                        : t(
                                              props.period !== undefined &&
                                                  (props.period.from !== null ||
                                                      props.period.to !==
                                                          null) &&
                                                  kpi.label ===
                                                      'admin.design.finance.kpi.revenue'
                                                  ? 'admin.design.finance.kpi.revenue.sub_period'
                                                  : kpi.sub,
                                          )
                                }
                            />
                        ))}
                    </div>
                )}
                {props.market_oversight !== undefined && (
                    <MarketOversight
                        oversight={props.market_oversight}
                        viewer={props.viewer}
                    />
                )}
                {props.policy_changes !== undefined && (
                    <PolicyChanges
                        board={props.policy_changes}
                        viewer={props.viewer}
                        groups={POLICY_TABS}
                    />
                )}
                {tabs !== undefined && (
                    <div
                        role="tablist"
                        aria-label={t('admin.design.tabs', { section: title })}
                        className="rz-hscroll mb-[18px] flex gap-2 overflow-x-auto"
                    >
                        {tabs.map((item) => (
                            <button
                                key={item.key}
                                type="button"
                                role="tab"
                                aria-selected={item.key === tab}
                                onClick={() => chooseTab(item.key)}
                                className={cn(
                                    'shrink-0 rounded-[10px] border px-[15px] py-2 text-[13px] font-semibold whitespace-nowrap',
                                    item.key === tab
                                        ? 'border-rz-accent-fill bg-rz-accent-fill text-white'
                                        : 'border-rz-hairline bg-rz-surface text-rz-slate',
                                )}
                            >
                                {t(item.label)}
                            </button>
                        ))}
                    </div>
                )}
                <div className="flex flex-col gap-[18px]">
                    {props.platform_pauses !== undefined &&
                        tab === 'pauses' && (
                            <PlatformPauses
                                board={props.platform_pauses}
                                viewer={props.viewer}
                            />
                        )}
                    {props.platform_features !== undefined &&
                        tab === 'sandbox' && (
                            <PlatformFeatures
                                board={props.platform_features}
                                viewer={props.viewer}
                            />
                        )}
                    {props.legal_texts !== undefined && tab === 'legal' && (
                        <LegalTextsBoard
                            board={props.legal_texts}
                            viewer={props.viewer}
                        />
                    )}
                    {design.blocks
                        .filter(
                            (block) =>
                                design.tabs === undefined ||
                                block.tab === undefined ||
                                block.tab === tab,
                        )
                        .map((block) =>
                            block.key === 'partner_pay' ? (
                                <PartnerPay
                                    key={block.key}
                                    block={block}
                                    rows={props.partner_pay ?? []}
                                    viewer={props.viewer}
                                />
                            ) : (
                                <Block
                                    key={block.key}
                                    block={block}
                                    rows={rowsOf(block, tab, props, t, locale)}
                                    chart={
                                        block.key === 'activity' &&
                                        (props.market_oversight?.activity
                                            .length ?? 0) > 0 ? (
                                            <TradeActivity
                                                days={
                                                    props.market_oversight
                                                        ?.activity ?? []
                                                }
                                            />
                                        ) : block.key === 'trend' &&
                                          (props.months?.length ?? 0) > 0 ? (
                                            <EarningsTrend
                                                months={props.months ?? []}
                                            />
                                        ) : undefined
                                    }
                                    footer={
                                        block.key === 'charges' &&
                                        props.charges !== undefined ? (
                                            <ChargePages
                                                charges={props.charges}
                                            />
                                        ) : undefined
                                    }
                                />
                            ),
                        )}
                </div>
            </section>
        </AdminFrame>
    );
}

/**
 * App Control's tabs that hold a whole board: each shows only when the server sent that board,
 * because staff without the permission get neither the board nor its tab.
 */
const APP_CONTROL_BOARD_TABS: Record<
    string,
    (props: AdminPendingSectionProps) => boolean
> = {
    pauses: (props) => props.platform_pauses !== undefined,
    legal: (props) => props.legal_texts !== undefined,
};

function tabShows(key: string, props: AdminPendingSectionProps): boolean {
    return (
        props.section !== 'app_control' ||
        (APP_CONTROL_BOARD_TABS[key]?.(props) ?? true)
    );
}

/** The tab named in the address (`?tab=`), so a reload or a command's redirect lands back on it; else the first. */
function openingTab(tabs: { key: string }[] | undefined): string | undefined {
    const asked = new URLSearchParams(window.location.search).get('tab');

    return (tabs?.find((item) => item.key === asked) ?? tabs?.[0])?.key;
}

/** Keeps the chosen tab in the address without a visit, so a reload or a shared link opens it. */
function rememberTab(key: string): void {
    const url = new URL(window.location.href);
    url.searchParams.set('tab', key);
    window.history.replaceState(window.history.state, '', url);
}

/** Finance's quick windows, in days ending today; null reads every posting. */
const PERIOD_PRESETS = [null, 7, 30, 90, 365] as const;

const PERIOD_DATE =
    'rounded-lg border border-rz-hairline bg-rz-surface px-[7px] py-[5px] text-[11px] text-rz-ink uppercase outline-none';

/** A Kigali date `Y-m-d`, `days` before the server's now. */
function kigaliDay(serverTime: string, days = 0): string {
    const at = new Date(Date.parse(serverTime) - days * 86_400_000);

    return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Africa/Kigali',
    }).format(at);
}

/**
 * Finance's window: every figure on the page counts only what the ledger posted between the chosen
 * Kigali dates, both included. A quick window ends today; All time reads every posting.
 */
function FinancePeriod({
    period,
    serverTime,
}: {
    period: { from: string | null; to: string | null };
    serverTime: string;
}) {
    const { t, locale } = useTranslation();
    const { from: refusedFrom, to: refusedTo } = usePage().props
        .errors as Partial<Record<'from' | 'to', string>>;
    const refused = refusedTo ?? refusedFrom;
    const today = kigaliDay(serverTime);
    const reload = (next: { from: string | null; to: string | null }) =>
        router.reload({
            // A new window starts its list of charges from the newest again.
            data: {
                from: next.from || null,
                to: next.to || null,
                before: null,
            },
            only: [
                'figures',
                'streams',
                'raises',
                'charges',
                'months',
                'businesses',
                'period',
                'errors',
            ],
        });
    const presetOf = (days: (typeof PERIOD_PRESETS)[number]) =>
        days === null
            ? { from: null, to: null }
            : { from: kigaliDay(serverTime, days - 1), to: today };
    const chosen = PERIOD_PRESETS.find((days) => {
        const window = presetOf(days);

        return window.from === period.from && window.to === period.to;
    });
    const presetLabel = (days: (typeof PERIOD_PRESETS)[number]) =>
        days === null
            ? t('admin.today.capital.all_time')
            : days === 365
              ? t('admin.finance.period.year')
              : t('admin.finance.period.days', { count: days });
    const label =
        chosen !== undefined
            ? presetLabel(chosen)
            : period.from !== null && period.to !== null
              ? t('admin.today.capital.range', {
                    from: formatDate(period.from, locale),
                    to: formatDate(period.to, locale),
                })
              : period.from !== null
                ? t('admin.finance.period.since', {
                      from: formatDate(period.from, locale),
                  })
                : // Not both ends are open here: that window is All time.
                  t('admin.finance.period.until', {
                      to: formatDate(String(period.to), locale),
                  });

    return (
        <div
            className={cn(
                CARD,
                CARD_SHADOW,
                'mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-[18px] py-3.5',
            )}
        >
            <div>
                <p className={CAPTION}>{t('admin.finance.period.showing')}</p>
                <p className="text-[14px] font-bold text-rz-ink">{label}</p>
                <p className="text-[12px] text-rz-muted">
                    {t('admin.finance.period.hint')}
                </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
                {PERIOD_PRESETS.map((days) => (
                    <button
                        key={days ?? 'all'}
                        type="button"
                        aria-pressed={days === chosen}
                        onClick={() => reload(presetOf(days))}
                        className={cn(
                            'rounded-lg border px-2.5 py-[5px] text-[11px] font-semibold',
                            days === chosen
                                ? 'border-rz-accent-fill bg-rz-accent-fill text-white'
                                : 'border-rz-hairline bg-rz-surface text-rz-slate',
                        )}
                    >
                        {presetLabel(days)}
                    </button>
                ))}
                <input
                    type="date"
                    aria-label={t('admin.today.capital.from_date')}
                    aria-invalid={refused !== undefined || undefined}
                    max={period.to ?? undefined}
                    value={period.from ?? ''}
                    onChange={(event) =>
                        reload({ ...period, from: event.target.value })
                    }
                    className={PERIOD_DATE}
                />
                <span className="text-[11px] text-rz-muted">
                    {t('admin.finance.period.to')}
                </span>
                <input
                    type="date"
                    aria-label={t('admin.today.capital.to_date')}
                    aria-invalid={refused !== undefined || undefined}
                    min={period.from ?? undefined}
                    value={period.to ?? ''}
                    onChange={(event) =>
                        reload({ ...period, to: event.target.value })
                    }
                    className={PERIOD_DATE}
                />
                {refused !== undefined && (
                    <p
                        role="alert"
                        className="basis-full text-right text-[11.5px] font-semibold text-rz-danger-text"
                    >
                        {t('admin.trend.refused')}
                    </p>
                )}
            </div>
        </div>
    );
}

/** A tile's count or money figure by its design key (the label code's last part), or the blank mark. */
function figureOf(props: AdminPendingSectionProps, label: string): string {
    const key = label.slice(label.lastIndexOf('.') + 1);
    const count = props.counts?.[key];
    const figure = props.figures?.[key];

    if (count !== undefined) {
        return formatCount(count);
    }

    return figure === undefined ? NO_FIGURE : formatRwfShort(figure);
}

/** What Rozine earned each month as bars, one series, each with its amount and its month. */
function EarningsTrend({
    months,
}: {
    months: NonNullable<AdminPendingSectionProps['months']>;
}) {
    const { t, locale } = useTranslation();
    const highest = Math.max(
        ...months.map((month) => Number(month.total.amount)),
        1,
    );

    return (
        <ul
            aria-label={t('admin.design.finance.trend.title')}
            className="flex h-[200px] items-end gap-2 overflow-x-auto px-5 pt-5 pb-4"
        >
            {months.map((month) => {
                const label = formatMonthYear(monthDay(month.month), locale);

                return (
                    <li
                        key={month.month}
                        aria-label={t('admin.finance.trend.month', {
                            month: label,
                            value: formatRwf(month.total),
                        })}
                        className="flex h-full min-w-[72px] flex-1 flex-col items-center justify-end gap-1.5"
                    >
                        <span className="text-[11px] font-semibold whitespace-nowrap text-rz-ink tabular-nums">
                            {formatRwfShort(month.total)}
                        </span>
                        <span
                            aria-hidden
                            className="w-full max-w-[44px] rounded-t-md bg-rz-accent-fill"
                            style={{
                                height: `${Math.max(2, (Number(month.total.amount) / highest) * 124)}px`,
                            }}
                        />
                        <span className="text-[11px] whitespace-nowrap text-rz-muted">
                            {label}
                        </span>
                    </li>
                );
            })}
        </ul>
    );
}

/** The middle of a Kigali month `Y-m`, so no time zone moves it into the next. */
const monthDay = (month: string): string => `${month}-15T12:00:00+02:00`;

const PAGE_BUTTON =
    'rounded-lg border border-rz-hairline bg-rz-surface px-3 py-1.5 text-[12px] font-semibold text-rz-slate';

/** How many of the window's charges are listed, and the way to the older ones and back to the newest. */
function ChargePages({
    charges,
}: {
    charges: NonNullable<AdminPendingSectionProps['charges']>;
}) {
    const { t } = useTranslation();
    const open = (before: string | null) =>
        router.reload({ data: { before }, only: ['charges'] });

    return (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className={cn('text-[12.5px]', CAPTION)}>
                {t('admin.finance.charges.shown', {
                    shown: formatCount(charges.rows.length),
                    total: formatCount(charges.total),
                })}
            </p>
            <div className="flex gap-2">
                {charges.before !== null && (
                    <button
                        type="button"
                        onClick={() => open(null)}
                        className={PAGE_BUTTON}
                    >
                        {t('admin.finance.charges.newest')}
                    </button>
                )}
                {charges.next !== null && (
                    <button
                        type="button"
                        onClick={() => open(charges.next)}
                        className={PAGE_BUTTON}
                    >
                        {t('admin.finance.charges.older')}
                    </button>
                )}
            </div>
        </div>
    );
}

/** A recorded rate as staff read it: "2%", "2 points" or "RWF 500 each", with any fee taken beside it. */
function rateText(
    rate: FeeRate,
    t: ReturnType<typeof useTranslation>['t'],
): string {
    const francs = (amount: string): string =>
        formatRwf({ currency: 'RWF', amount });

    return [
        rate.unit === 'points'
            ? t('admin.finance.rate.points', { count: Number(rate.value) })
            : rate.unit === 'flat'
              ? t('admin.finance.rate.flat', { amount: francs(rate.value) })
              : rate.value,
        ...(rate.listing_fee === null
            ? []
            : [t('admin.finance.rate.listing', { rate: rate.listing_fee })]),
        ...(rate.application_fee === null
            ? []
            : [
                  t('admin.finance.rate.application', {
                      amount: francs(rate.application_fee),
                  }),
              ]),
    ].join(' + ');
}

/**
 * Every rate a stream was charged at: alone when it covers all that came in, else each with its own
 * amount. What came in with no recorded rate is named, never left to read as charged at the others.
 */
function chargedText(
    stream: FinanceStream,
    t: ReturnType<typeof useTranslation>['t'],
): string {
    const unrecorded = stream.charged.reduce(
        (rest, rate) => rest - BigInt(rate.collected.amount),
        BigInt(stream.collected?.amount ?? '0'),
    );
    const rates = stream.charged.map((rate) => ({
        text: rateText(rate, t),
        collected: rate.collected,
    }));

    if (unrecorded > 0n) {
        rates.push({
            text: t('admin.finance.rate.unrecorded'),
            collected: { currency: 'RWF', amount: unrecorded.toString() },
        });
    }

    return rates.length > 1
        ? rates
              .map((rate) => `${rate.text} (${formatRwf(rate.collected)})`)
              .join(', ')
        : (rates[0]?.text ?? NO_FIGURE);
}

/** The streams that are a share of another fee, and so are charged on that fee. */
const SHARE_OF = {
    audit_partner_share: 'admin.finance.charged_on.platform_fee',
    audit_partner_spread_share: 'admin.finance.charged_on.spread',
} as const satisfies Partial<Record<FinanceStream['key'], MessageCode>>;

/**
 * The amount a stream was charged on, all of it, over what each rate was charged on when there were
 * several. What came in with no recorded amount is named, never left to read as part of the total.
 */
function chargedOn(
    stream: FinanceStream,
    t: ReturnType<typeof useTranslation>['t'],
): { text: string; note: string | undefined } {
    const sum = (amounts: Money[]): Money => ({
        currency: 'RWF',
        amount: amounts
            .reduce((total, money) => total + BigInt(money.amount), 0n)
            .toString(),
    });
    const known = stream.charged.flatMap((rate) =>
        rate.charged_on === null
            ? []
            : [
                  {
                      collected: rate.collected,
                      charged_on: rate.charged_on,
                      text: t('admin.finance.charged_on.at', {
                          amount: formatRwf(rate.charged_on),
                          rate: rateText(rate, t),
                      }),
                  },
              ],
    );

    if (stream.unrated !== null) {
        known.push({
            ...stream.unrated,
            text: t('admin.finance.charged_on.unrated', {
                amount: formatRwf(stream.unrated.charged_on),
            }),
        });
    }

    const unrecorded =
        BigInt(stream.collected?.amount ?? '0') -
        BigInt(sum(known.map((rate) => rate.collected)).amount);

    if (known.length === 0) {
        return {
            text:
                unrecorded > 0n
                    ? t('admin.finance.charged_on.unrecorded')
                    : NO_FIGURE,
            note: undefined,
        };
    }

    const share = SHARE_OF[stream.key as keyof typeof SHARE_OF];
    const parts = [
        ...(share === undefined ? [] : [t(share)]),
        ...(known.length > 1 ? known.map((rate) => rate.text) : []),
        ...(unrecorded > 0n
            ? [
                  t('admin.finance.charged_on.rest', {
                      amount: formatRwf({
                          currency: 'RWF',
                          amount: unrecorded.toString(),
                      }),
                  }),
              ]
            : []),
    ];

    return {
        text: formatRwf(sum(known.map((rate) => rate.charged_on))),
        note: parts.length === 0 ? undefined : parts.join(' · '),
    };
}

/** The raises paid out by the fee they paid, then all of them with how much of it paid none. */
function raisedRows(
    rows: RaisedAt[],
    t: ReturnType<typeof useTranslation>['t'],
): BlockRow[] {
    const sum = (
        from: RaisedAt[],
        key: 'raised' | 'fee' | 'rozine' | 'partner',
    ): string =>
        formatRwf({
            currency: 'RWF',
            amount: from
                .reduce((total, row) => total + BigInt(row[key].amount), 0n)
                .toString(),
        });
    const free = rows.filter((row) => row.no_fee !== null);

    return rows.length === 0
        ? []
        : [
              ...rows.map((row, index) => ({
                  key: `raised-${index}`,
                  hint:
                      row.no_fee === null
                          ? undefined
                          : t(`admin.finance.raised.${row.no_fee}`),
                  notes:
                      row.partner_rate === null
                          ? undefined
                          : {
                                5: t('admin.finance.raised.partner_share', {
                                    rate: row.partner_rate,
                                }),
                            },
                  cells: [
                      row.rate === null
                          ? t('admin.finance.raised.no_fee')
                          : rateText(row.rate, t),
                      formatCount(row.count),
                      formatRwf(row.raised),
                      formatRwf(row.fee),
                      formatRwf(row.rozine),
                      formatRwf(row.partner),
                  ],
              })),
              {
                  key: 'total',
                  notes:
                      free.length === 0
                          ? undefined
                          : {
                                2: t('admin.finance.raised.free', {
                                    amount: sum(free, 'raised'),
                                }),
                            },
                  cells: [
                      t('admin.finance.sweep.total'),
                      formatCount(
                          rows.reduce((total, row) => total + row.count, 0),
                      ),
                      sum(rows, 'raised'),
                      sum(rows, 'fee'),
                      sum(rows, 'rozine'),
                      sum(rows, 'partner'),
                  ],
              },
          ];
}

const EARNED = [
    'platform_fee',
    'spread',
    'earnings_fee',
    'resale_fee',
    'other',
    'total',
] as const satisfies (keyof EarnedSplit)[];

/** The rows of a month or Business table, then what they add up to. */
function earnedRows<Row extends EarnedSplit>(
    rows: Row[],
    name: (row: Row) => { key: string; label: string },
    t: ReturnType<typeof useTranslation>['t'],
): BlockRow[] {
    const sum = (key: (typeof EARNED)[number]): Money => ({
        currency: 'RWF',
        amount: rows
            .reduce((total, row) => total + BigInt(row[key].amount), 0n)
            .toString(),
    });

    return rows.length === 0
        ? []
        : [
              ...rows.map((row) => ({
                  key: name(row).key,
                  cells: [
                      name(row).label,
                      ...EARNED.map((key) => formatRwf(row[key])),
                  ],
              })),
              {
                  key: 'total',
                  cells: [
                      t('admin.finance.sweep.total'),
                      ...EARNED.map((key) => formatRwf(sum(key))),
                  ],
              },
          ];
}

/** The design's Finance group each revenue stream sits in. */
const STREAM_GROUP: Record<
    FinanceStream['key'],
    (typeof FINANCE_GROUPS)[number]
> = {
    platform_fee: 'raise',
    audit_partner_share: 'raise',
    spread: 'raise',
    audit_partner_spread_share: 'raise',
    earnings_fee: 'earnings',
    resale_fee: 'trades',
    deposit_fees: 'residual',
    withdrawal_fee: 'residual',
    repayment_fee: 'residual',
};

/** The blocks that list engine settings: Engines' tabs and the Ratings scorecard. */
const ENGINE_BLOCKS = new Set(['sizing', 'cpa', 'weights', 'bands', 'movers']);

/**
 * The rows the server read for a block, as cell text: Policies' rules under the selected tab,
 * Finance's fee streams, charges, months and Businesses, App Control's sandbox limits, and the engine settings Engines and Ratings
 * list for underwriters. Every other block has none and keeps its empty state.
 */
function rowsOf(
    block: DesignBlock,
    tab: string | undefined,
    props: AdminPendingSectionProps,
    t: ReturnType<typeof useTranslation>['t'],
    locale: string,
): BlockRow[] {
    if (props.section === 'policies') {
        /* A value the founders may change is listed, with its change, in the card above the tables. */
        const changeable = new Set<string>(
            (props.policy_changes?.settings ?? []).map(
                (setting) => setting.key,
            ),
        );

        return (props.rules ?? [])
            .filter(
                (rule: PolicyRule) =>
                    rule.tab === block.tab && !changeable.has(rule.key),
            )
            .map((rule) => ({
                key: rule.key,
                hint: t(`admin.policy.hint.${rule.key}`),
                cells: [
                    t(`admin.policy.${rule.key}`),
                    policyValue(rule, t),
                    rule.version ?? NO_FIGURE,
                ],
            }));
    }

    if (ENGINE_BLOCKS.has(block.key)) {
        return (props.engine ?? [])
            .filter((row: EngineRow) => row.tab === (block.tab ?? block.key))
            .map((row) => ({
                key: row.key,
                cells: [t(`admin.engine.${row.key}`), row.value, row.source],
            }));
    }

    /* No rating history is kept, so only All lists the book; band changes and trends stay empty. */
    if (block.key === 'book') {
        return (tab === 'all' ? (props.book ?? []) : []).map(
            (row: RatingBookRow) => ({
                key: row.key,
                cells: [
                    row.business,
                    row.sector,
                    `${t(`admin.rating.band.${row.rating.band}`)} · ${row.rating.score}`,
                    NO_FIGURE,
                    NO_FIGURE,
                ],
            }),
        );
    }

    if (block.key === 'sandbox') {
        return (props.sandbox ?? []).map((usage: SandboxUsage) => {
            const figure = (amount: string): string =>
                usage.key === 'principal'
                    ? formatRwf({ currency: 'RWF', amount })
                    : formatCount(Number(amount));

            return {
                key: usage.key,
                cells: [
                    t(`admin.design.app_control.sandbox.${usage.key}`),
                    figure(usage.used),
                    figure(usage.cap),
                    `${usage.used_pct}%`,
                ],
            };
        });
    }

    if (block.key === 'content') {
        return (props.content ?? []).map((row: AppContentRow) => ({
            key: row.key,
            cells: [
                t(`admin.design.app_control.type.${row.type}`),
                [
                    row.name,
                    row.sector,
                    row.rating === null
                        ? t('admin.design.app_control.unrated')
                        : `${t(`admin.rating.band.${row.rating.band}`)} ${row.rating.score}`,
                ].join(' · '),
                t(`admin.design.app_control.content_state.${row.state}`),
            ],
        }));
    }

    if (block.key === 'apps') {
        return (props.apps ?? []).map((app: AppStatus) => ({
            key: app.key,
            cells: [
                t(`admin.design.app_control.app.${app.key}`),
                t('admin.design.app_control.online'),
                app.features
                    .map(
                        (feature) =>
                            `${t(`admin.design.app_control.feature.${feature.key}`)} · ${t(`admin.design.app_control.state.${feature.state}`)}`,
                    )
                    .join(', '),
            ],
        }));
    }

    if (block.key === 'sweep') {
        const rows = props.sweep ?? [];
        const total = (pick: 'earned' | 'swept' | 'awaiting'): string =>
            formatRwf({
                currency: 'RWF',
                amount: rows
                    .reduce((sum, row) => sum + BigInt(row[pick].amount), 0n)
                    .toString(),
            });

        return rows.length === 0
            ? []
            : [
                  ...rows.map((row: FeeSweepRow) => ({
                      key: row.key,
                      cells: [
                          t(`admin.finance.stream.${row.key}`),
                          formatRwf(row.earned),
                          formatRwf(row.swept),
                          formatRwf(row.awaiting),
                      ],
                  })),
                  {
                      key: 'total',
                      hint: t('admin.finance.sweep.next'),
                      cells: [
                          t('admin.finance.sweep.total'),
                          total('earned'),
                          total('swept'),
                          total('awaiting'),
                      ],
                  },
              ];
    }

    if (block.key === 'charges') {
        return (props.charges?.rows ?? []).map((charge: FeeCharge) => ({
            key: charge.id,
            href: { url: charge.url, method: 'get' },
            cells: [
                formatTimestamp(charge.at),
                t(`admin.finance.charge.${charge.stream}`),
                charge.payer ?? NO_FIGURE,
                charge.charged_on === null
                    ? NO_FIGURE
                    : formatRwf(charge.charged_on),
                charge.rate === null ? NO_FIGURE : rateText(charge.rate, t),
                formatRwf(charge.fee),
                formatRwf(charge.rozine),
                charge.partner_rate === null
                    ? NO_FIGURE
                    : formatRwf(charge.partner),
            ],
            notes: {
                ...(charge.business !== null &&
                    charge.business !== charge.payer && {
                        2: t('admin.finance.charges.on', {
                            business: charge.business,
                        }),
                    }),
                ...(charge.partner_rate !== null && {
                    7: t('admin.finance.charges.partner_share', {
                        rate: charge.partner_rate,
                    }),
                }),
            },
        }));
    }

    if (block.key === 'months') {
        return earnedRows(
            (props.months ?? []).toReversed(),
            (row) => ({
                key: row.month,
                label: formatMonthYear(monthDay(row.month), locale),
            }),
            t,
        );
    }

    if (block.key === 'businesses') {
        return earnedRows(
            props.businesses ?? [],
            (row) => ({
                key: row.business_id ?? 'investors',
                label:
                    row.business_id === null
                        ? t('admin.finance.businesses.investors')
                        : (row.name ?? NO_FIGURE),
            }),
            t,
        );
    }

    if (block.key === 'money_raised') {
        return raisedRows(props.raises ?? [], t);
    }

    if (props.section === 'finance' && block.tab === 'streams') {
        return (props.streams ?? [])
            .filter(
                (stream: FinanceStream) =>
                    STREAM_GROUP[stream.key] === block.key,
            )
            .map((stream: FinanceStream) => ({
                key: stream.key,
                hint:
                    stream.key === 'spread'
                        ? t('admin.finance.stream.spread.hint')
                        : undefined,
                notes: {
                    1: chargedOn(stream, t).note,
                    ...(stream.off &&
                        stream.rate !== null && {
                            3: t('admin.finance.rate.once_on', {
                                rate: policyValue(stream.rate, t),
                            }),
                        }),
                },
                cells: [
                    t(`admin.finance.stream.${stream.key}`),
                    chargedOn(stream, t).text,
                    chargedText(stream, t),
                    stream.off
                        ? t('admin.finance.rate.off')
                        : stream.rate === null
                          ? NO_FIGURE
                          : policyValue(stream.rate, t),
                    stream.paid_by === null
                        ? NO_FIGURE
                        : t(`admin.finance.paid_by.${stream.paid_by}`),
                    stream.collected !== null
                        ? formatRwf(stream.collected)
                        : stream.paid_by === null
                          ? NO_FIGURE
                          : t('admin.finance.collected_untracked'),
                ],
            }));
    }

    return [];
}

/**
 * A table row as cell text, with an optional line under its first cell saying what it means, a line
 * under any other cell by its place, and the page its first cell opens.
 */
type BlockRow = {
    key: string;
    cells: string[];
    hint?: string;
    notes?: Partial<Record<number, string>>;
    href?: { url: string; method: 'get' };
};

const noteOf = (row: BlockRow, index: number): string | undefined =>
    index === 0 ? row.hint : row.notes?.[index];

/** One designed panel: its title and caption over a chart's or a table's rows or empty state. */
function Block({
    block,
    rows,
    chart,
    footer,
}: {
    block: DesignBlock;
    rows: BlockRow[];
    chart?: ReactNode;
    footer?: ReactNode;
}) {
    const { t } = useTranslation();
    const title = t(block.title);
    const columns = block.columns ?? [];
    const grid = {
        gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))`,
    };
    const empty = <EmptyState title={t(block.empty)} />;

    return (
        <div>
            <div data-find={`block-${block.key}`} className="mb-3.5">
                <CardTitle>{title}</CardTitle>
                {block.sub !== undefined && (
                    <p className={cn('mt-1 text-[12.5px]', CAPTION)}>
                        {t(block.sub)}
                    </p>
                )}
            </div>
            {block.chart === true ? (
                <section
                    aria-label={title}
                    className={cn(CARD, CARD_SHADOW, 'rounded-[20px]')}
                >
                    {chart ?? empty}
                </section>
            ) : (
                <TableCard
                    label={title}
                    minWidth={
                        columns.length > 6 ? 'min-w-[1080px]' : 'min-w-[720px]'
                    }
                    empty={rows.length === 0 ? empty : undefined}
                >
                    <div
                        role="row"
                        className={cn('grid gap-3 px-5 py-[13px]', TABLE_HEAD)}
                        style={grid}
                    >
                        {columns.map((column) => (
                            <HeadCell key={column}>
                                {t(`admin.design.col.${column}`)}
                            </HeadCell>
                        ))}
                    </div>
                    {rows.map((row) => (
                        <div
                            key={row.key}
                            data-find={row.key}
                            role="row"
                            className={cn(
                                'grid items-center gap-3 px-5 py-3.5',
                                ROW_RULE,
                            )}
                            style={grid}
                        >
                            {row.cells.map((cell, index) => (
                                <span
                                    key={index}
                                    role="cell"
                                    className={cn(
                                        'min-w-0 text-[13px] text-rz-ink',
                                        index === 0
                                            ? 'font-semibold'
                                            : 'font-medium',
                                    )}
                                >
                                    {index === 0 && row.href !== undefined ? (
                                        <Link
                                            href={row.href}
                                            className="text-rz-accent-app-text underline-offset-2 hover:underline"
                                        >
                                            {cell}
                                        </Link>
                                    ) : (
                                        cell
                                    )}
                                    {noteOf(row, index) !== undefined && (
                                        <span
                                            className={cn(
                                                'mt-0.5 block text-[12px] font-normal',
                                                CAPTION,
                                            )}
                                        >
                                            {noteOf(row, index)}
                                        </span>
                                    )}
                                </span>
                            ))}
                        </div>
                    ))}
                </TableCard>
            )}
            {footer}
        </div>
    );
}
