import { Link } from '@inertiajs/react';
import { useState } from 'react';
import { InvestorShell } from '@/components/investor/investor-shell';
import { EarningsCard } from '@/components/investor/portfolio/earnings-card';
import { HoldingCard } from '@/components/investor/portfolio/holding-card';
import {
    Exposure,
    PayoutChart,
    TotalCard,
} from '@/components/investor/portfolio/portfolio-insights';
import { PortfolioMapView } from '@/components/investor/portfolio/portfolio-map';
import { AwaitingIssue } from '@/components/investor/primary/commitment';
import { Icon } from '@/components/rozine/icon';
import { useTranslation } from '@/hooks/use-translation';
import { useWide } from '@/lib/investor/use-wide';
import { formatDate, formatRwf } from '@/lib/rozine/format';
import { cn } from '@/lib/utils';
import type {
    BoughtLot,
    C3InvestorPortfolioProps,
    C4InvestorPortfolioProps,
} from '@/types/investor';

/** What a purchase or wallet change reloads: every server fact on the page, never the tab or links. */
const BEACON_RELOADS = [
    'server_time',
    'totals',
    'earnings',
    'holdings',
    'payouts',
    'industries',
    'risk',
    'concentration',
    'idle',
    'commitments',
    'bought',
];

/** Units bought on the market and still held: the deal, units at the price paid, and when. */
function BoughtCard({ lot }: { lot: BoughtLot }) {
    const { t, locale } = useTranslation();

    return (
        <Link
            href={lot.link}
            className="block rounded-2xl border border-rz-hairline bg-rz-surface p-3.5 shadow-[0_10px_30px_-24px_rgba(20,45,95,.28)]"
        >
            <span className="flex items-start justify-between gap-3">
                <span className="min-w-0">
                    <span className="block truncate text-[14px] font-semibold text-rz-ink">
                        {lot.name}
                    </span>
                    <span className="mt-0.5 block text-[12px] text-rz-secondary">
                        {t('investor.portfolio.bought.line', {
                            count: Number(lot.units),
                            price: formatRwf(lot.price),
                            date: formatDate(lot.bought_at, locale),
                        })}
                    </span>
                </span>
                <span className="shrink-0 text-[14px] font-bold text-rz-ink">
                    {formatRwf(lot.paid)}
                </span>
            </span>
        </Link>
    );
}

/** Where the List | Map choice is remembered on this device (MAP-R02). */
export const VIEW_KEY = 'rozine.portfolio.view';

type PortfolioView = 'list' | 'map';

function rememberedView(): PortfolioView {
    try {
        return window.localStorage.getItem(VIEW_KEY) === 'map' ? 'map' : 'list';
    } catch {
        return 'list';
    }
}

/** The List | Map switch (MAP-R02); the app remembers the last choice. */
function ViewSwitch({
    view,
    onChange,
}: {
    view: PortfolioView;
    onChange: (view: PortfolioView) => void;
}) {
    const { t } = useTranslation();

    return (
        <div
            role="group"
            aria-label={t('investor.portfolio.view.label')}
            className="flex rounded-[10px] border border-rz-border bg-rz-surface p-0.5"
        >
            {(['list', 'map'] as const).map((key) => (
                <button
                    key={key}
                    type="button"
                    aria-pressed={view === key}
                    onClick={() => onChange(key)}
                    className={cn(
                        'rounded-lg px-3 py-1 text-xs font-semibold',
                        view === key
                            ? 'bg-rz-accent-fill text-white'
                            : 'text-rz-slate',
                    )}
                >
                    {t(`investor.portfolio.view.${key}`)}
                </button>
            ))}
        </div>
    );
}

/** The design lists three holdings on a phone and four on a wide screen before "See all". */
const FIRST = { phone: 3, desk: 4 } as const;

/**
 * Portfolio (MVP-INVESTOR-SCR-04, design L1062–1303): what the investor holds, its value and gain,
 * scheduled payouts, and concentration by business, industry and rating. Commitments still awaiting
 * issue are listed apart, above the holdings, and never counted among them (C3 v2 §2d); while they
 * are the only thing on the Active tab, a short note replaces the "Nothing held yet" state. All four
 * of the design's tabs are offered; Secondary lists the units bought on the market, and Saved (the
 * watchlist) has no read yet. Each shows the design's empty state when it has nothing. Saved leaves out the design's "tap the heart" hint, since no
 * deal can be saved yet. The Rozine Plus charge card waits on approved Plus terms. An `investor-servicing-v1` page (C4 v1 §4c) shows realised and projected
 * earnings apart in place of the Phase 1B value and gain.
 */
export default function InvestorPortfolio(
    props: C3InvestorPortfolioProps | C4InvestorPortfolioProps,
) {
    const { t } = useTranslation();
    const wide = useWide();
    const [all, setAll] = useState(false);
    const [view, setView] = useState<PortfolioView>(() =>
        typeof window === 'undefined' ? 'list' : rememberedView(),
    );
    const choose = (next: PortfolioView) => {
        setView(next);

        try {
            window.localStorage.setItem(VIEW_KEY, next);
        } catch {
            // A private window may refuse storage; the choice still holds for this visit.
        }
    };
    const first = wide ? FIRST.desk : FIRST.phone;
    const shown = all ? props.holdings : props.holdings.slice(0, first);
    const more = props.holdings.length - first;
    const awaiting = props.tab === 'active' && props.commitments.length > 0;
    const bought = props.bought ?? [];
    const total =
        props.contract_version === 'investor-servicing-v1' ? (
            <EarningsCard earnings={props.earnings} bases={props.bases} />
        ) : (
            <TotalCard totals={props.totals} />
        );

    const list = (
        <>
            <div
                className={cn(
                    wide
                        ? 'px-[18px] pt-4 pb-1.5'
                        : 'px-5 pt-[calc(env(safe-area-inset-top)+14px)]',
                )}
            >
                <div className="flex items-center justify-between gap-3">
                    <h1 className="text-2xl font-semibold text-rz-ink">
                        {t('investor.portfolio.title')}
                    </h1>
                    <ViewSwitch view={view} onChange={choose} />
                </div>
            </div>
            {view === 'map' && (
                <div
                    className={cn(
                        'flex flex-1 flex-col',
                        wide ? 'px-4 pb-4' : 'mt-4 h-[calc(100dvh-210px)] px-5',
                    )}
                >
                    <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-rz-border">
                        <PortfolioMapView
                            map={props.map}
                            serverTime={props.server_time}
                        />
                    </div>
                </div>
            )}
            {view === 'list' && (
                <>
                    {!wide && <div className="mt-4 px-5">{total}</div>}
                    <nav
                        aria-label={t('investor.portfolio.tabs')}
                        className={cn(
                            'flex gap-[7px]',
                            wide ? 'px-4 pb-2.5' : 'mt-4 px-5',
                        )}
                    >
                        {props.tabs.map((tab) => (
                            <Link
                                key={tab.key}
                                href={tab.link}
                                preserveScroll
                                aria-current={tab.active ? 'page' : undefined}
                                className={cn(
                                    'min-w-0 flex-1 rounded-[10px] border px-1 py-2 text-center text-xs font-semibold whitespace-nowrap',
                                    tab.active
                                        ? 'border-rz-accent-fill bg-rz-accent-fill text-white'
                                        : 'border-rz-border bg-rz-surface text-rz-slate',
                                )}
                            >
                                {t(`investor.portfolio.tab.${tab.key}`)}
                            </Link>
                        ))}
                    </nav>
                    <div
                        className={cn(
                            'flex flex-col gap-2.5',
                            wide ? 'px-4 pb-4' : 'px-5 pt-4',
                        )}
                    >
                        {props.tab === 'active' && (
                            <AwaitingIssue commitments={props.commitments} />
                        )}
                        {/* The note belongs to the awaiting group, so it sits right under it (QA #656). */}
                        {props.holdings.length === 0 && awaiting && (
                            <p className="px-1 pt-1 text-center text-[12.5px] leading-normal text-rz-secondary">
                                {t('investor.portfolio.empty.active.awaiting')}
                            </p>
                        )}
                        {shown.map((holding) => (
                            <HoldingCard key={holding.id} holding={holding} />
                        ))}
                        {bought.length > 0 && (
                            <section
                                aria-label={t(
                                    'investor.portfolio.bought.title',
                                )}
                            >
                                <h2 className="px-1 pb-2 text-[10px] font-bold tracking-[.05em] text-rz-body uppercase">
                                    {t('investor.portfolio.bought.title')}
                                </h2>
                                <div className="flex flex-col gap-2.5">
                                    {bought.map((lot) => (
                                        <BoughtCard
                                            key={lot.lot_id}
                                            lot={lot}
                                        />
                                    ))}
                                </div>
                            </section>
                        )}
                        {more > 0 && !all && (
                            <div className="flex justify-end">
                                <button
                                    type="button"
                                    onClick={() => setAll(true)}
                                    className="inline-flex items-center gap-[3px] px-0.5 py-0.5 text-[12.5px] font-bold text-rz-accent-app-text"
                                >
                                    {t('investor.portfolio.see_all', {
                                        count: more,
                                    })}
                                </button>
                            </div>
                        )}
                        {props.holdings.length === 0 &&
                            !awaiting &&
                            bought.length === 0 && (
                                <div className="px-5 py-[46px] text-center">
                                    <span className="text-[31px]">
                                        <Icon name="inbox-empty" />
                                    </span>
                                    <p className="mt-3 text-[15px] font-semibold text-rz-ink">
                                        {t(
                                            `investor.portfolio.empty.${props.tab}.title`,
                                        )}
                                    </p>
                                    {props.tab !== 'saved' && (
                                        <p className="mt-1.5 text-[13px] leading-normal text-rz-secondary">
                                            {t(
                                                `investor.portfolio.empty.${props.tab}.body`,
                                            )}
                                        </p>
                                    )}
                                    {(props.tab === 'active' ||
                                        props.tab === 'saved') && (
                                        <Link
                                            href={props.links.deals}
                                            className="mt-4 inline-block rounded-xl bg-rz-accent-fill px-5 py-[11px] text-[13.5px] font-semibold text-white"
                                        >
                                            {t(
                                                'investor.portfolio.browse_deals',
                                            )}
                                        </Link>
                                    )}
                                </div>
                            )}
                    </div>
                </>
            )}
        </>
    );

    const insights = (
        <div className={wide ? 'px-4 pt-3.5 pb-[18px]' : 'px-5 pt-6'}>
            <PayoutChart payouts={props.payouts} />
            <Exposure
                industries={props.industries}
                risk={props.risk}
                concentration={props.concentration}
                idle={props.idle}
                deals={props.links.deals}
                businesses={'totals' in props ? props.totals.businesses : null}
            />
            <div className="h-5" />
        </div>
    );

    return (
        <InvestorShell
            title={t('investor.portfolio.title')}
            tab="portfolio"
            links={props.links}
            beacon={{
                link: props.links.changes,
                reloads: {
                    purchase: { only: BEACON_RELOADS },
                    wallet: { only: BEACON_RELOADS },
                },
            }}
        >
            {wide ? (
                <div className="h-full px-[30px] pt-3 pb-3.5">
                    <div className="flex h-full min-w-0 flex-row-reverse items-stretch gap-4 px-5 py-4">
                        <div className="rz-scroll flex min-h-0 min-w-[300px] flex-auto flex-col overflow-y-auto rounded-2xl border border-rz-border bg-rz-surface">
                            {list}
                        </div>
                        <div className="rz-scroll flex min-h-0 min-w-[296px] flex-[0_1_384px] flex-col overflow-y-auto rounded-2xl border border-rz-border bg-rz-surface">
                            <div className="px-4 pt-4 pb-1.5">{total}</div>
                            {insights}
                        </div>
                    </div>
                </div>
            ) : (
                <div className="pb-[calc(63px+env(safe-area-inset-bottom)+16px)]">
                    {list}
                    {view === 'list' && insights}
                </div>
            )}
        </InvestorShell>
    );
}
