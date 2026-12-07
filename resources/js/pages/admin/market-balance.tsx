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
import { formatDate, formatDateTime, formatRwf } from '@/lib/rozine/format';
import { cn } from '@/lib/utils';
import type {
    AdminMarketBalanceProps,
    BalanceFigure,
    BalanceStatus,
    Tone,
} from '@/types/admin';

const TONE: Record<BalanceStatus, Tone> = {
    red: 'red',
    amber: 'amber',
    green: 'green',
    none: 'grey',
};

const GROUP_GRID =
    'grid grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))] gap-3 px-5';

const TREND_GRID =
    'grid grid-cols-[minmax(0,1.2fr)_repeat(4,minmax(0,1fr))] gap-3 px-5';

const CELL = 'text-[12.5px] text-rz-body';

const money = (amount: number) =>
    formatRwf({ currency: 'RWF', amount: String(amount) });

/** One figure beside the balance: its value, status colour and what it means. */
function FigureCard({
    label,
    value,
    status,
    means,
}: {
    label: string;
    value: string;
    status: BalanceStatus;
    means: string;
}) {
    const { t } = useTranslation();

    return (
        <article
            aria-label={label}
            className="rounded-2xl border border-rz-border bg-rz-surface p-4"
        >
            <div className="flex items-center justify-between gap-2">
                <h3 className="text-[12px] font-semibold tracking-[.04em] text-rz-secondary uppercase">
                    {label}
                </h3>
                <Chip tone={TONE[status]}>
                    {t(`admin.market_balance.status.${status}`)}
                </Chip>
            </div>
            <p className="mt-2 text-[17px] font-semibold text-rz-ink">
                {value}
            </p>
            <p className="mt-1 text-[12.5px] leading-snug text-rz-secondary">
                {means}
            </p>
        </article>
    );
}

/**
 * Market balance (BRS v4.1 ADM-R10): usable investor money for the next 30 days against approved
 * raises due in the next 30 days, in one number and one colour with what the team does about it;
 * beside it the queue wait, idle money and Distressed room, each with its colour and meaning; the
 * same balance by label and term; and a 12-week trend. Calculated every day at 06:00 Kigali.
 */
export default function AdminMarketBalance(props: AdminMarketBalanceProps) {
    const { t, locale } = useTranslation();
    const { latest, trend } = props;

    if (latest === null) {
        return (
            <AdminFrame section="market_balance" searchable={false} {...props}>
                <EmptyState title={t('admin.market_balance.empty')} />
            </AdminFrame>
        );
    }

    const { balance, queue_wait, idle, distressed } = latest;
    const groups: [string, BalanceFigure][] = [
        ...(['strong', 'stable', 'distressed'] as const).map(
            (label): [string, BalanceFigure] => [
                t(`admin.market_balance.label.${label}`),
                latest.by_label[label],
            ],
        ),
        ...latest.by_term.map(
            ({ months, ...figure }): [string, BalanceFigure] => [
                t('admin.market_balance.term', { months }),
                figure,
            ],
        ),
    ];
    const dash = t('admin.market_balance.not_measured');
    const switchedOn = latest.switched_on;
    const facts = [
        t('admin.market_balance.fact.counted', { count: latest.investors }),
        ...(switchedOn === undefined
            ? []
            : [
                  t('admin.market_balance.fact.switched_on', {
                      count: switchedOn.on,
                  }),
              ]),
        t('admin.market_balance.fact.ready', { ready: money(latest.ready) }),
        t('admin.market_balance.fact.released', {
            count: latest.raises.released,
        }),
        t('admin.market_balance.fact.scheduled', {
            count: latest.raises.scheduled,
        }),
    ];
    const leftOut =
        switchedOn === undefined
            ? []
            : (['unacknowledged', 'wallet_inactive', 'frozen'] as const)
                  .filter((reason) => switchedOn[reason] > 0)
                  .map((reason) =>
                      t(`admin.market_balance.left_out.${reason}`, {
                          count: switchedOn[reason],
                      }),
                  );

    return (
        <AdminFrame section="market_balance" searchable={false} {...props}>
            <section
                aria-label={t('admin.market_balance.balance')}
                className="mb-5 rounded-2xl border border-rz-border bg-rz-surface p-5"
            >
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-[13px] font-semibold tracking-[.04em] text-rz-secondary uppercase">
                        {t('admin.market_balance.balance')}
                    </h2>
                    <span className="text-[12px] text-rz-secondary">
                        {t('admin.market_balance.calculated', {
                            when: formatDateTime(latest.calculated_at, locale),
                        })}
                    </span>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                    <p className="text-[34px] leading-none font-semibold text-rz-ink">
                        {balance.balance ?? t('admin.market_balance.no_raises')}
                    </p>
                    <Chip tone={TONE[balance.status]}>
                        {t(`admin.market_balance.status.${balance.status}`)}
                    </Chip>
                </div>
                <p
                    role="status"
                    className="mt-3 text-[14px] font-semibold text-rz-ink"
                >
                    {t(`admin.market_balance.means.${balance.means}`)}
                </p>
                <p className="mt-1 text-[12.5px] text-rz-secondary">
                    {t('admin.market_balance.usable', {
                        usable: money(balance.usable),
                        approved: money(balance.approved),
                    })}
                </p>
                <p className="mt-1 text-[12px] text-rz-secondary">
                    {facts.join(' · ')}
                </p>
                {leftOut.length > 0 ? (
                    <p className="mt-1 text-[12px] text-rz-secondary">
                        {t('admin.market_balance.left_out', {
                            reasons: leftOut.join(' · '),
                        })}
                    </p>
                ) : null}
            </section>

            <div className="mb-5 grid gap-3 lg:grid-cols-3">
                <FigureCard
                    label={t('admin.market_balance.queue_wait')}
                    value={
                        queue_wait.days === null
                            ? t('admin.market_balance.queue_unknown')
                            : t('admin.market_balance.queue_days', {
                                  count: queue_wait.days,
                              })
                    }
                    status={queue_wait.status}
                    means={t(`admin.market_balance.queue.${queue_wait.status}`)}
                />
                <FigureCard
                    label={t('admin.market_balance.idle')}
                    value={
                        idle.average === null
                            ? t('admin.market_balance.idle_none')
                            : t('admin.market_balance.idle_days', {
                                  average: idle.average,
                                  p90: idle.p90 ?? dash,
                              })
                    }
                    status={idle.status}
                    means={t(`admin.market_balance.idle.${idle.status}`)}
                />
                <FigureCard
                    label={t('admin.market_balance.distressed')}
                    value={t('admin.market_balance.distressed_value', {
                        room: money(distressed.room),
                        scheduled: money(distressed.scheduled),
                    })}
                    status={distressed.status}
                    means={t(
                        `admin.market_balance.distressed.${distressed.status}`,
                    )}
                />
            </div>

            <TableCard
                label={t('admin.market_balance.breakdown')}
                minWidth="min-w-[620px]"
                className="mb-5"
                header={
                    <div className="px-5 pt-4 pb-2">
                        <CardTitle>
                            {t('admin.market_balance.breakdown')}
                        </CardTitle>
                    </div>
                }
            >
                <div role="row" className={cn(GROUP_GRID, TABLE_HEAD)}>
                    <HeadCell>{t('admin.market_balance.col.group')}</HeadCell>
                    <HeadCell end>
                        {t('admin.market_balance.col.usable')}
                    </HeadCell>
                    <HeadCell end>
                        {t('admin.market_balance.col.approved')}
                    </HeadCell>
                    <HeadCell end>
                        {t('admin.market_balance.col.balance')}
                    </HeadCell>
                </div>
                {groups.map(([name, figure]) => (
                    <div
                        key={name}
                        role="row"
                        className={cn(
                            GROUP_GRID,
                            ROW_RULE,
                            'items-center py-3',
                        )}
                    >
                        <span
                            role="cell"
                            className="text-[12.5px] font-semibold text-rz-ink"
                        >
                            {name}
                        </span>
                        <span role="cell" className={cn(CELL, 'text-right')}>
                            {money(figure.usable)}
                        </span>
                        <span role="cell" className={cn(CELL, 'text-right')}>
                            {money(figure.approved)}
                        </span>
                        <span role="cell" className="flex justify-end">
                            <Chip tone={TONE[figure.status]}>
                                {figure.balance ?? dash}
                            </Chip>
                        </span>
                    </div>
                ))}
            </TableCard>

            <TableCard
                label={t('admin.market_balance.trend')}
                minWidth="min-w-[620px]"
                header={
                    <div className="px-5 pt-4 pb-2">
                        <CardTitle>{t('admin.market_balance.trend')}</CardTitle>
                    </div>
                }
            >
                <div role="row" className={cn(TREND_GRID, TABLE_HEAD)}>
                    <HeadCell>{t('admin.market_balance.col.week')}</HeadCell>
                    <HeadCell end>
                        {t('admin.market_balance.col.balance')}
                    </HeadCell>
                    <HeadCell end>
                        {t('admin.market_balance.col.queue_wait')}
                    </HeadCell>
                    <HeadCell end>
                        {t('admin.market_balance.col.idle')}
                    </HeadCell>
                    <HeadCell end>
                        {t('admin.market_balance.col.distressed_room')}
                    </HeadCell>
                </div>
                {trend.map((week) => (
                    <div
                        key={week.week_start}
                        role="row"
                        className={cn(TREND_GRID, ROW_RULE, 'py-3')}
                    >
                        <span role="cell" className={CELL}>
                            {formatDate(week.week_start, locale)}
                        </span>
                        <span role="cell" className={cn(CELL, 'text-right')}>
                            {week.balance ?? dash}
                        </span>
                        <span role="cell" className={cn(CELL, 'text-right')}>
                            {week.queue_wait ?? dash}
                        </span>
                        <span role="cell" className={cn(CELL, 'text-right')}>
                            {week.idle ?? dash}
                        </span>
                        <span role="cell" className={cn(CELL, 'text-right')}>
                            {week.distressed_room === null
                                ? dash
                                : money(week.distressed_room)}
                        </span>
                    </div>
                ))}
            </TableCard>
        </AdminFrame>
    );
}
