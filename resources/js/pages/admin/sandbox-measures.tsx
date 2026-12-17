import { AdminFrame } from '@/components/admin/admin-frame';
import {
    CardTitle,
    Chip,
    EmptyState,
    HeadCell,
    ROW_RULE,
    TABLE_HEAD,
    TableCard,
} from '@/components/admin/ui';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate, formatDateTime } from '@/lib/rozine/format';
import { cn } from '@/lib/utils';
import type {
    AdminSandboxMeasuresProps,
    CmaAlert,
    SandboxMeasure,
    Tone,
} from '@/types/admin';

const GRID =
    'grid grid-cols-[minmax(0,2.4fr)_minmax(0,.9fr)_minmax(0,.9fr)_minmax(0,.8fr)_minmax(0,1.1fr)] gap-3 px-5';

const CELL = 'text-[12.5px] text-rz-body';

const ALERT_GRID =
    'grid grid-cols-[minmax(0,1fr)_minmax(0,3fr)_minmax(0,1fr)_minmax(0,1fr)] gap-3 px-5';

const TRIGGER_TONE: Record<CmaAlert['trigger'], Tone> = {
    cpa_deadline_missed: 'amber',
    reconciliation_break: 'red',
    market_halted: 'purple',
};

/**
 * The CMA alert outbox (BRS v4.2 ADM-R07): each alert raised automatically for a missed CPA
 * deadline, a reconciliation break or a market halt, newest first, and whether it has been
 * delivered.
 */
function CmaAlerts({ alerts }: { alerts: CmaAlert[] }) {
    const { t, locale } = useTranslation();

    return (
        <TableCard
            label={t('admin.cma_alerts.title')}
            minWidth="min-w-[860px]"
            className="mt-6"
            header={
                <div className="px-5 pt-4 pb-2">
                    <CardTitle>{t('admin.cma_alerts.title')}</CardTitle>
                    <p className="mt-[3px] text-[12px] text-rz-muted">
                        {t('admin.cma_alerts.caption')}
                    </p>
                </div>
            }
            empty={
                alerts.length === 0 ? (
                    <EmptyState title={t('admin.cma_alerts.empty')} />
                ) : undefined
            }
        >
            <div role="row" className={cn(ALERT_GRID, TABLE_HEAD)}>
                <HeadCell>{t('admin.cma_alerts.col.trigger')}</HeadCell>
                <HeadCell>{t('admin.cma_alerts.col.summary')}</HeadCell>
                <HeadCell>{t('admin.cma_alerts.col.raised')}</HeadCell>
                <HeadCell end>{t('admin.cma_alerts.col.delivery')}</HeadCell>
            </div>
            {alerts.map((alert) => (
                <div
                    key={alert.id}
                    role="row"
                    className={cn(ALERT_GRID, ROW_RULE, 'items-center py-3')}
                >
                    <span role="cell">
                        <Chip tone={TRIGGER_TONE[alert.trigger]}>
                            {t(`admin.cma_alerts.trigger.${alert.trigger}`)}
                        </Chip>
                    </span>
                    <span role="cell" className={CELL}>
                        {alert.summary}
                    </span>
                    <span role="cell" className={CELL}>
                        {formatDateTime(alert.raised_at, locale)}
                    </span>
                    <span role="cell" className={cn(CELL, 'text-right')}>
                        {alert.delivered_at === null
                            ? t('admin.cma_alerts.outbox')
                            : t('admin.cma_alerts.delivered', {
                                  time: formatDateTime(
                                      alert.delivered_at,
                                      locale,
                                  ),
                              })}
                    </span>
                </div>
            ))}
        </TableCard>
    );
}

const COMPARE = {
    '<=': 'at_most',
    '>=': 'at_least',
    '<': 'below',
    '>': 'above',
    '=': 'exactly',
} as const satisfies Record<SandboxMeasure['compare'], string>;

/**
 * A 12-week line of a measure's weekly values; weeks with no value leave a gap. One week alone has
 * no line yet, so it says so rather than leaving the column blank (QA #1011).
 */
function Trend({
    trend,
    label,
}: {
    trend: SandboxMeasure['trend'];
    label: string;
}) {
    const { t } = useTranslation();
    const values = trend
        .map((week) => week.value)
        .filter((value): value is number => value !== null);

    if (values.length < 2) {
        return (
            <span className="text-[11.5px] text-rz-secondary">
                {values.length === 1
                    ? t('admin.sandbox_measures.trend_first')
                    : t('admin.sandbox_measures.none')}
            </span>
        );
    }

    const low = Math.min(...values);
    const high = Math.max(...values);
    const span = high - low || 1;
    const step = 96 / Math.max(trend.length - 1, 1);
    const points = trend
        .map((week, index) =>
            week.value === null
                ? null
                : `${(index * step + 2).toFixed(1)},${(22 - ((week.value - low) / span) * 20).toFixed(1)}`,
        )
        .filter((point): point is string => point !== null)
        .join(' ');

    return (
        <svg
            role="img"
            aria-label={label}
            viewBox="0 0 100 24"
            className="h-6 w-24 text-rz-accent-app-text"
        >
            <polyline
                points={points}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
                strokeLinecap="round"
            />
        </svg>
    );
}

/**
 * Sandbox measures (BRS v4.1 ADM-R12): each measure promised to the CMA with its target, current
 * value, status colour and 12-week trend, worked out every day at 06:00 Kigali. A measure the
 * platform cannot work out yet says why instead of showing a value.
 */
export default function AdminSandboxMeasures(props: AdminSandboxMeasuresProps) {
    const { t, locale } = useTranslation();
    const { measured_at, measures } = props;
    const amount = (unit: SandboxMeasure['unit'], value: number) =>
        t(`admin.sandbox_measures.unit.${unit}`, { value, count: value });

    return (
        <AdminFrame section="sandbox_measures" searchable={false} {...props}>
            <p className="mb-4 text-[12.5px] text-rz-secondary">
                {measured_at === null
                    ? t('admin.sandbox_measures.not_yet')
                    : t('admin.sandbox_measures.week', {
                          week: formatDate(measured_at, locale),
                      })}
            </p>
            <TableCard
                label={t('admin.sandbox_measures.table')}
                minWidth="min-w-[860px]"
                header={
                    <div className="px-5 pt-4 pb-2">
                        <CardTitle>
                            {t('admin.sandbox_measures.table')}
                        </CardTitle>
                    </div>
                }
                empty={
                    measures.length === 0 ? (
                        <EmptyState
                            title={t('admin.sandbox_measures.not_yet')}
                        />
                    ) : undefined
                }
            >
                <div role="row" className={cn(GRID, TABLE_HEAD)}>
                    <HeadCell>
                        {t('admin.sandbox_measures.col.measure')}
                    </HeadCell>
                    <HeadCell end>
                        {t('admin.sandbox_measures.col.target')}
                    </HeadCell>
                    <HeadCell end>
                        {t('admin.sandbox_measures.col.value')}
                    </HeadCell>
                    <HeadCell end>&nbsp;</HeadCell>
                    <HeadCell end>
                        {t('admin.sandbox_measures.col.trend')}
                    </HeadCell>
                </div>
                {measures.map((measure) => {
                    const name = t(
                        `admin.sandbox_measures.measure.${measure.key}`,
                    );

                    return (
                        <div
                            key={measure.key}
                            role="row"
                            className={cn(GRID, ROW_RULE, 'items-center py-3')}
                        >
                            <span role="cell" className="min-w-0">
                                <span className="block text-[12.5px] font-semibold text-rz-ink">
                                    {name}
                                </span>
                                <span className="block text-[11.5px] text-rz-secondary">
                                    {t(
                                        `admin.sandbox_measures.window.${measure.window}`,
                                    )}
                                </span>
                                {measure.not_measured !== null ? (
                                    <span className="block text-[11.5px] text-rz-secondary">
                                        {t(
                                            `admin.sandbox_measures.reason.${measure.not_measured}`,
                                        )}
                                    </span>
                                ) : null}
                            </span>
                            <span
                                role="cell"
                                className={cn(CELL, 'text-right')}
                            >
                                {t(
                                    `admin.sandbox_measures.compare.${COMPARE[measure.compare]}`,
                                    {
                                        target: amount(
                                            measure.unit,
                                            measure.target,
                                        ),
                                    },
                                )}
                            </span>
                            <span
                                role="cell"
                                className={cn(CELL, 'text-right')}
                            >
                                {measure.value === null
                                    ? t('admin.sandbox_measures.none')
                                    : amount(measure.unit, measure.value)}
                            </span>
                            <span role="cell" className="flex justify-end">
                                {measure.status === 'none' ? null : (
                                    <Chip tone={measure.status}>
                                        {t(
                                            `admin.sandbox_measures.status.${measure.status}`,
                                        )}
                                    </Chip>
                                )}
                            </span>
                            <span role="cell" className="flex justify-end">
                                <Trend
                                    trend={measure.trend}
                                    label={t(
                                        'admin.sandbox_measures.trend_label',
                                        {
                                            measure: name,
                                        },
                                    )}
                                />
                            </span>
                        </div>
                    );
                })}
            </TableCard>
            <CmaAlerts alerts={props.cma_alerts} />
        </AdminFrame>
    );
}
