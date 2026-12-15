import { useState } from 'react';
import { CardTitle, Panel } from '@/components/admin/ui';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type {
    AdoptionPoint,
    AdoptionSegment,
    AdoptionShare,
    AutomaticAdoption,
} from '@/types/admin';

/** One labelled bar per share, as the server measured it. */
function Shares<K extends string>({
    title,
    shares,
    label,
}: {
    title: string;
    shares: AdoptionShare<K>[];
    label: (key: K) => string;
}) {
    const { t } = useTranslation();

    return (
        <div>
            <h3 className="mb-2 text-[12px] font-semibold text-rz-muted">
                {title}
            </h3>
            {shares.length === 0 && (
                <p className="text-[12px] text-rz-faint">
                    {t('admin.adoption.none')}
                </p>
            )}
            <ul className="space-y-1.5">
                {shares.map((share) => (
                    <li
                        key={share.key}
                        className="grid grid-cols-[minmax(0,1fr)_44px] items-center gap-2 text-[12px]"
                    >
                        <div>
                            <span className="text-rz-ink">
                                {label(share.key)}
                            </span>
                            <div className="mt-1 h-1.5 rounded-full bg-rz-divider">
                                <div
                                    className="h-1.5 rounded-full bg-[#1e3aff] dark:bg-[#3d57ff]"
                                    style={{ width: `${share.pct}%` }}
                                />
                            </div>
                        </div>
                        <span className="text-right font-semibold text-rz-ink tabular-nums">
                            {share.pct}%
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

/**
 * The share with it on over time; a point hidden while too few investors existed shows a dash, and
 * the chart says so. A month series names each month once, the current one "to date" (QA #957).
 */
function Trend({
    points,
    title,
    monthly = false,
    minGroup,
}: {
    points: AdoptionPoint[];
    title: string;
    monthly?: boolean;
    minGroup: number;
}) {
    const { t, locale } = useTranslation();
    const date = new Intl.DateTimeFormat(
        locale,
        monthly
            ? { month: 'short', timeZone: 'Africa/Kigali' }
            : { day: 'numeric', month: 'short', timeZone: 'Africa/Kigali' },
    );
    const label = (point: AdoptionPoint, index: number) => {
        const when = date.format(new Date(point.at));

        return monthly && index === points.length - 1
            ? t('admin.adoption.to_date', { month: when })
            : when;
    };
    const hidden = points.some((point) => point.on_pct === null);
    const anyOn = points.some((point) => Number(point.on_pct ?? 0) > 0);

    return (
        <div>
            <h3 className="mb-2 text-[12px] font-semibold text-rz-muted">
                {title}
            </h3>
            {anyOn ? (
                <>
                    <div className="flex h-[120px] items-end gap-2">
                        {points.map((point, index) => (
                            <div
                                key={point.at}
                                data-testid="adoption-bar"
                                className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
                            >
                                <span className="text-[9px] font-bold text-rz-ink">
                                    {point.on_pct === null
                                        ? '—'
                                        : `${point.on_pct}%`}
                                </span>
                                <div
                                    className="w-full rounded-t-md bg-[#1d9e75]"
                                    style={{
                                        height: `${Number(point.on_pct ?? 0)}%`,
                                    }}
                                />
                                <span className="text-[9.5px] whitespace-nowrap text-rz-muted">
                                    {label(point, index)}
                                </span>
                            </div>
                        ))}
                    </div>
                    {hidden && (
                        <p className="mt-2 text-[11px] text-rz-muted">
                            {t('admin.adoption.dash', { count: minGroup })}
                        </p>
                    )}
                </>
            ) : (
                <p className="rounded-xl border border-dashed border-rz-hairline px-3 py-4 text-[12px] text-rz-muted">
                    {points.every((point) => point.on_pct === null)
                        ? t('admin.adoption.trend_hidden', { count: minGroup })
                        : t('admin.adoption.trend_empty')}
                </p>
            )}
        </div>
    );
}

function Segment({
    segment,
    minGroup,
    month,
}: {
    segment: AdoptionSegment;
    minGroup: number;
    month: string;
}) {
    const { t } = useTranslation();
    const group = segment.group;

    if (group === null) {
        return (
            <p className="text-[12.5px] text-rz-muted">
                {t('admin.adoption.hidden', { count: minGroup })}
            </p>
        );
    }

    const settings = group.settings;

    return (
        <div className="grid gap-5 md:grid-cols-2">
            <Shares
                title={t('admin.adoption.status_title', {
                    count: group.investors,
                    enabled: group.enabled,
                })}
                shares={group.status}
                label={(key) => t(`admin.adoption.status.${key}`)}
            />
            {settings === null ? (
                <p className="text-[12.5px] text-rz-muted">
                    {t('admin.adoption.settings_hidden', { count: minGroup })}
                </p>
            ) : (
                <>
                    <Shares
                        title={t('admin.adoption.styles_title')}
                        shares={settings.styles}
                        label={(key) => t(`admin.adoption.style.${key}`)}
                    />
                    <Shares
                        title={t('admin.adoption.budgets_title')}
                        shares={settings.budgets}
                        label={(key) => t(`admin.adoption.budget.${key}`)}
                    />
                    <Shares
                        title={t('admin.adoption.excluded_title')}
                        shares={settings.excluded}
                        label={(key) => key}
                    />
                    <p className="text-[12.5px] text-rz-ink">
                        {t('admin.adoption.reinvest', {
                            pct: settings.reinvest_pct,
                        })}
                    </p>
                </>
            )}
            <p className="text-[12.5px] text-rz-ink">
                {group.budget_reached_pct === null
                    ? t('admin.adoption.reached_hidden', { month })
                    : t('admin.adoption.reached', {
                          pct: group.budget_reached_pct,
                          month,
                      })}
            </p>
        </div>
    );
}

/**
 * "Automatic investing adoption" (BRS v4.1 ADM-R09): who has it on, switched off or never switched
 * it on, and each setting's take-up, for everyone, retail and institutions; trends by week and month.
 * Aggregates only: the server hides any group of fewer than ten investors.
 */
export function AutomaticAdoptionPanel({
    adoption,
}: {
    adoption: AutomaticAdoption;
}) {
    const { t } = useTranslation();
    const [selected, setSelected] = useState(0);
    const segment = adoption.segments[selected];

    return (
        <Panel label={t('admin.adoption.title')} className="mt-6">
            <CardTitle>{t('admin.adoption.title')}</CardTitle>
            <p className="mt-[3px] mb-4 text-[12px] text-rz-muted">
                {t('admin.adoption.caption', { count: adoption.min_group })}
            </p>
            <div
                role="tablist"
                aria-label={t('admin.adoption.groups')}
                className="mb-4 flex gap-2"
            >
                {adoption.segments.map((each, index) => (
                    <button
                        key={each.key}
                        type="button"
                        role="tab"
                        aria-selected={index === selected}
                        onClick={() => setSelected(index)}
                        className={cn(
                            'rounded-full border px-3 py-1 text-[12px] font-semibold',
                            index === selected
                                ? 'border-[#1e3aff] bg-[#1e3aff] text-white'
                                : 'border-rz-border text-rz-ink',
                        )}
                    >
                        {t(`admin.adoption.group.${each.key}`)}
                    </button>
                ))}
            </div>
            <Segment
                segment={segment}
                minGroup={adoption.min_group}
                month={adoption.budget_month}
            />
            <div className="mt-6 grid gap-5 md:grid-cols-2">
                <Trend
                    points={adoption.weekly}
                    title={t('admin.adoption.weekly')}
                    minGroup={adoption.min_group}
                />
                <Trend
                    points={adoption.monthly}
                    title={t('admin.adoption.monthly')}
                    monthly
                    minGroup={adoption.min_group}
                />
            </div>
        </Panel>
    );
}
