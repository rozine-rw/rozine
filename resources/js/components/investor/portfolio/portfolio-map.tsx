import { Link, router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { useTimeLeft } from '@/components/investor/deals/time-left';
import { RATING_STYLE } from '@/components/investor/tokens';
import { useTranslation } from '@/hooks/use-translation';
import {
    clusterMarks,
    marksOf,
    visibleBusinesses,
} from '@/lib/investor/map-clusters';
import type {
    MapCluster,
    MapFilter,
    MapHandle,
    MapMark,
    MapPinKind,
} from '@/lib/investor/map-clusters';

import { recordMapUsage } from '@/lib/investor/nearby-alerts';
import { formatDate, formatRwf } from '@/lib/rozine/format';
import { cn } from '@/lib/utils';
import { mapUsage } from '@/routes/investor';
import type {
    MapPoint,
    PortfolioMap,
    PortfolioMapBusiness,
} from '@/types/investor';

/** Zoom the map opens at: a city. Tapping a cluster zooms two steps closer. */
const OPEN_ZOOM = 11.5;
const NEAR_ZOOM = 13;

/** Rwanda's land, so a position outside it never moves the map (MAP-R01 bounds). */
const inRwanda = (point: MapPoint): boolean =>
    point.latitude >= -2.9 &&
    point.latitude <= -1.0 &&
    point.longitude >= 28.8 &&
    point.longitude <= 31.0;

const FILTERS: MapFilter[] = ['all', 'mine', 'raising'];

type Placed = MapCluster & { x: number; y: number };

/** Moves the map to the Investor's position only if they have already allowed location. */
function useInvestorPosition(handle: MapHandle | null): void {
    useEffect(() => {
        if (handle === null || !('geolocation' in navigator)) {
            return;
        }

        let live = true;
        const permissions = navigator.permissions?.query({
            name: 'geolocation',
        });
        void permissions
            ?.then((status) => {
                if (!live || status.state !== 'granted') {
                    return;
                }

                navigator.geolocation.getCurrentPosition(({ coords }) => {
                    const here = {
                        latitude: coords.latitude,
                        longitude: coords.longitude,
                    };

                    if (live && inRwanda(here)) {
                        handle.flyTo(here, OPEN_ZOOM);
                    }
                });
            })
            .catch(() => undefined);

        return () => {
            live = false;
        };
    }, [handle]);
}

/** Held: solid Rozine blue with a white tick. Raising: white with a gold ring showing % filled. Both: blue with the gold ring. */
function Pin({
    kind,
    filled,
    name,
    onOpen,
}: {
    kind: MapPinKind;
    filled: number;
    name: string;
    onOpen: () => void;
}) {
    const ring =
        kind === 'held'
            ? undefined
            : `conic-gradient(#d4a72c ${filled * 3.6}deg, rgba(212,167,44,.28) 0)`;

    return (
        <button
            type="button"
            onClick={onOpen}
            aria-label={name}
            className="pointer-events-auto flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full p-[3px] shadow-[0_6px_14px_-6px_rgba(10,20,60,.6)]"
            style={{ background: ring ?? '#ffffff' }}
        >
            <span
                className={cn(
                    'flex size-full items-center justify-center rounded-full',
                    kind === 'raising'
                        ? 'bg-white'
                        : 'bg-rz-accent-fill text-white',
                )}
            >
                {kind !== 'raising' && (
                    <svg
                        viewBox="0 0 20 20"
                        aria-hidden
                        className="size-3.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.6}
                    >
                        <path d="M5 10.5l3.2 3L15 6.5" />
                    </svg>
                )}
            </span>
        </button>
    );
}

/** District only: a soft circle over the district in the pin's colours, labelled with the name, never a point. */
function Area({
    kind,
    name,
    onOpen,
}: {
    kind: MapPinKind;
    name: string;
    onOpen: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onOpen}
            aria-label={name}
            className={cn(
                'pointer-events-auto flex size-[88px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 px-1.5 text-center text-[11px] leading-tight font-semibold',
                kind === 'raising'
                    ? 'border-[#d4a72c] bg-white/45 text-rz-ink'
                    : 'bg-rz-accent-fill/25 text-rz-ink',
                kind === 'both' && 'border-[#d4a72c]',
                kind === 'held' && 'border-rz-accent-fill',
            )}
        >
            <span className="line-clamp-3">{name}</span>
        </button>
    );
}

function Cluster({ count, onOpen }: { count: number; onOpen: () => void }) {
    const { t } = useTranslation();

    return (
        <button
            type="button"
            onClick={onOpen}
            aria-label={t('investor.map.cluster', { count })}
            className="pointer-events-auto flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[3px] border-white bg-rz-ink text-[13px] font-bold text-white shadow-[0_6px_14px_-6px_rgba(10,20,60,.6)]"
        >
            {count}
        </button>
    );
}

/** What the Investor raising card shows: rate, term, % filled and time left, then Invest (MAP-R03). */
function RaisingPanel({
    raising,
    held,
    serverTime,
}: {
    raising: NonNullable<PortfolioMapBusiness['raising']>;
    held: boolean;
    serverTime: string;
}) {
    const { t } = useTranslation();
    const left = useTimeLeft(raising.expires_at, serverTime);

    return (
        <div className="mt-3 border-t border-rz-hairline pt-3">
            <dl className="grid grid-cols-4 gap-2 text-center">
                {[
                    [t('investor.map.rate'), `${raising.rate_pct}%`],
                    [
                        t('investor.map.term'),
                        t('investor.map.months', {
                            count: raising.term_months,
                        }),
                    ],
                    [t('investor.map.filled'), `${raising.funded_pct}%`],
                    [t('investor.map.time_left'), left.label],
                ].map(([label, value]) => (
                    <div key={label}>
                        <dt className="text-[10px] font-bold tracking-[.05em] text-rz-secondary uppercase">
                            {label}
                        </dt>
                        <dd className="mt-0.5 text-[13.5px] font-semibold text-rz-ink">
                            {value}
                        </dd>
                    </div>
                ))}
            </dl>
            <div className="mt-3 flex items-center justify-between gap-3">
                <Link
                    href={raising.prospectus}
                    className="text-[12.5px] font-semibold text-rz-accent-app-text underline-offset-2 hover:underline"
                >
                    {t('investor.map.prospectus')}
                </Link>
                <Link
                    href={raising.link}
                    onClick={() =>
                        recordMapUsage(
                            mapUsage.url(),
                            'deal',
                            raising.campaign_id,
                        )
                    }
                    className="rounded-xl bg-rz-accent-fill px-5 py-2.5 text-[13.5px] font-semibold text-white"
                >
                    {t(
                        held
                            ? 'investor.map.invest_again'
                            : 'investor.map.invest',
                    )}
                </Link>
            </div>
            <p className="mt-2 text-[11px] leading-snug text-rz-secondary">
                {t('legal.risk_warning')}
            </p>
        </div>
    );
}

/** The card a pin opens, inside the map column (MAP-R03): the holding, the raise, or both. */
function PinCard({
    business,
    serverTime,
    onClose,
}: {
    business: PortfolioMapBusiness;
    serverTime: string;
    onClose: () => void;
}) {
    const { t, locale } = useTranslation();
    const held = business.held;

    return (
        <section
            aria-label={business.name}
            className="pointer-events-auto absolute inset-x-3 bottom-3 rounded-2xl border border-rz-border bg-rz-surface p-4 shadow-[0_18px_40px_-20px_rgba(10,20,60,.55)]"
        >
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <h2 className="truncate text-[15px] font-semibold text-rz-ink">
                        {business.name}
                    </h2>
                    <p className="mt-0.5 text-[12px] text-rz-secondary">
                        {business.industry} · {business.district}
                    </p>
                </div>
                <span
                    className={cn(
                        'shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold',
                        RATING_STYLE[business.rating].text,
                        RATING_STYLE[business.rating].tint,
                    )}
                >
                    {t(`investor.rating.${business.rating}`)}
                </span>
                <button
                    type="button"
                    onClick={onClose}
                    aria-label={t('investor.map.close')}
                    className="-mt-1 -mr-1 shrink-0 rounded-full p-1 text-rz-secondary"
                >
                    <svg
                        viewBox="0 0 20 20"
                        aria-hidden
                        className="size-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                    >
                        <path d="M5 5l10 10M15 5L5 15" />
                    </svg>
                </button>
            </div>
            {held !== null && (
                <div className="mt-3 grid grid-cols-2 gap-2">
                    <div>
                        <p className="text-[10px] font-bold tracking-[.05em] text-rz-secondary uppercase">
                            {t('investor.map.held')}
                        </p>
                        <p className="mt-0.5 text-[14px] font-bold text-rz-ink">
                            {formatRwf(held.amount)}
                        </p>
                    </div>
                    <div>
                        <p className="text-[10px] font-bold tracking-[.05em] text-rz-secondary uppercase">
                            {t('investor.map.next_payout')}
                        </p>
                        <p className="mt-0.5 text-[13px] font-semibold text-rz-ink">
                            {held.next_payout === null
                                ? '—'
                                : `${formatRwf(held.next_payout.amount)} · ${formatDate(held.next_payout.due_on, locale)}`}
                        </p>
                    </div>
                </div>
            )}
            {(held?.link || business.sites.length > 0) && (
                <div className="mt-3 flex flex-wrap gap-2">
                    {held?.link && (
                        <Link
                            href={held.link}
                            className="rounded-xl border border-rz-border px-3.5 py-2 text-[12.5px] font-semibold text-rz-ink"
                        >
                            {t('investor.map.view_holding')}
                        </Link>
                    )}
                    {business.sites.map((site) => (
                        <a
                            key={site.id}
                            href={site.directions}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-xl border border-rz-border px-3.5 py-2 text-[12.5px] font-semibold text-rz-ink"
                        >
                            {business.sites.length > 1
                                ? t('investor.map.directions_to', {
                                      site: site.label,
                                  })
                                : t('investor.map.directions')}
                        </a>
                    ))}
                </div>
            )}
            {business.visibility === 'district' && (
                <p className="mt-2 text-[11.5px] text-rz-secondary">
                    {t('investor.map.district_only')}
                </p>
            )}
            {business.raising !== null && (
                <RaisingPanel
                    raising={business.raising}
                    held={held !== null}
                    serverTime={serverTime}
                />
            )}
        </section>
    );
}

/**
 * The Portfolio map (BRS v4.1 MAP-R02, MAP-R03): the Investor's businesses and those raising now,
 * drawn on OpenStreetMap with MapLibre. Pins are drawn over the map by React and grouped when they
 * overlap at the current zoom; tapping a group zooms in. The map loads its data on first view.
 */
export function PortfolioMapView({
    map,
    serverTime,
    load = () => import('@/lib/investor/map-engine'),
}: {
    map: PortfolioMap | undefined;
    serverTime: string;
    load?: () => Promise<{
        createMap: (
            container: HTMLElement,
            centre: MapPoint,
            zoom: number,
        ) => MapHandle;
    }>;
}) {
    const { t } = useTranslation();
    const container = useRef<HTMLDivElement>(null);
    const [handle, setHandle] = useState<MapHandle | null>(null);
    const [filter, setFilter] = useState<MapFilter>('mine');
    const [open, setOpen] = useState<string | null>(null);
    const [placed, setPlaced] = useState<Placed[]>([]);

    useEffect(() => {
        if (map === undefined) {
            router.reload({ only: ['map'] });
        }
    }, [map]);

    const centre = map?.centre;

    useEffect(() => {
        if (centre === undefined || container.current === null) {
            return;
        }

        let made: MapHandle | null = null;
        let live = true;
        void load().then(({ createMap }) => {
            if (live && container.current !== null) {
                made = createMap(container.current, centre, OPEN_ZOOM);
                setHandle(made);
            }
        });

        return () => {
            live = false;
            made?.remove();
            setHandle(null);
        };
        // The map is made once per page: a reload of its data never re-creates it.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [centre === undefined]);

    useInvestorPosition(handle);

    const opened = handle !== null;

    useEffect(() => {
        if (opened) {
            recordMapUsage(mapUsage.url(), 'opened');
        }
    }, [opened]);

    const shown = visibleBusinesses(map?.businesses ?? [], filter);
    const marks = marksOf(shown);

    const place = useRef<() => void>(() => undefined);
    const markKeys = marks.map((mark: MapMark) => mark.key).join(',');

    useEffect(() => {
        place.current = () =>
            setPlaced(
                handle === null
                    ? []
                    : clusterMarks(marks, (mark) => handle.project(mark)).map(
                          (cluster) => ({
                              ...cluster,
                              ...handle.project(cluster),
                          }),
                      ),
            );
        place.current();
        // `marks` is rebuilt every render; its keys say when it really changed.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [handle, markKeys]);

    useEffect(() => {
        handle?.onView(() => place.current());
    }, [handle]);

    const selected = shown.find((business) => business.id === open) ?? null;

    return (
        <div className="relative flex min-h-[420px] flex-1 flex-col overflow-hidden">
            <div
                role="group"
                aria-label={t('investor.map.filters')}
                className="absolute inset-x-3 top-3 z-10 flex gap-[7px]"
            >
                {FILTERS.map((key) => (
                    <button
                        key={key}
                        type="button"
                        aria-pressed={filter === key}
                        onClick={() => {
                            setFilter(key);
                            setOpen(null);

                            if (key === 'raising' && filter !== 'raising') {
                                recordMapUsage(mapUsage.url(), 'raising');
                            }
                        }}
                        className={cn(
                            'rounded-full border px-3 py-1.5 text-xs font-semibold shadow-[0_6px_14px_-10px_rgba(10,20,60,.6)]',
                            filter === key
                                ? 'border-rz-accent-fill bg-rz-accent-fill text-white'
                                : 'border-rz-border bg-rz-surface text-rz-slate',
                        )}
                    >
                        {t(`investor.map.filter.${key}`)}
                    </button>
                ))}
            </div>
            <div
                ref={container}
                role="region"
                aria-label={t('investor.map.region')}
                className="absolute inset-0 bg-rz-hairline"
            />
            <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden">
                {placed.map((cluster) => {
                    const first = cluster.marks[0];

                    return (
                        <div
                            key={cluster.key}
                            className="absolute"
                            style={{ left: cluster.x, top: cluster.y }}
                        >
                            {cluster.marks.length > 1 ? (
                                <Cluster
                                    count={cluster.marks.length}
                                    onOpen={() =>
                                        handle?.flyTo(
                                            cluster,
                                            Math.max(
                                                handle.zoom() + 2,
                                                NEAR_ZOOM,
                                            ),
                                        )
                                    }
                                />
                            ) : first.shape === 'area' ? (
                                <Area
                                    kind={first.kind}
                                    name={first.business.name}
                                    onOpen={() => setOpen(first.business.id)}
                                />
                            ) : (
                                <Pin
                                    kind={first.kind}
                                    filled={Number(
                                        first.business.raising?.funded_pct ?? 0,
                                    )}
                                    name={first.business.name}
                                    onOpen={() => setOpen(first.business.id)}
                                />
                            )}
                        </div>
                    );
                })}
            </div>
            {map === undefined && (
                <p
                    role="status"
                    className="absolute inset-x-0 top-1/2 z-10 text-center text-[13px] text-rz-secondary"
                >
                    {t('investor.map.loading')}
                </p>
            )}
            {map !== undefined && shown.length === 0 && (
                <p
                    role="status"
                    className="absolute inset-x-6 bottom-6 z-10 rounded-xl bg-rz-surface/95 px-4 py-3 text-center text-[13px] text-rz-secondary"
                >
                    {t(`investor.map.empty.${filter}`)}
                </p>
            )}
            {selected !== null && (
                <div className="pointer-events-none absolute inset-0 z-20">
                    <PinCard
                        business={selected}
                        serverTime={serverTime}
                        onClose={() => setOpen(null)}
                    />
                </div>
            )}
        </div>
    );
}
