import { AdminFrame } from '@/components/admin/admin-frame';
import {
    CardTitle,
    Chip,
    EmptyState,
    HeadCell,
    KpiTile,
    ROW_RULE,
    TABLE_HEAD,
    TableCard,
} from '@/components/admin/ui';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate, formatRwf } from '@/lib/rozine/format';
import { cn } from '@/lib/utils';
import type { AdminRaiseFlowProps } from '@/types/admin';

const RAISE_GRID =
    'grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1.1fr)_repeat(6,minmax(0,.8fr))_minmax(0,1fr)] gap-3 px-5';

const CELL = 'text-[12.5px] text-rz-body';

/**
 * Raise flow (BRS v4.1 ADM-R11): time from listing to disbursement against the 24-hour target;
 * raises opened at once or scheduled by the opening check; the share filled by automatic investing
 * and by manual investors; standby use; cancellations within the cooling-off; the oldest money
 * waiting in the queue; raises past day 30 without filling; and the business waitlist. Every figure
 * is worked out from the raises listed beneath it.
 */
export default function AdminRaiseFlow(props: AdminRaiseFlowProps) {
    const { t, locale } = useTranslation();
    const {
        weeks,
        disbursement,
        opening,
        fill,
        standby,
        cancellations,
        queue,
        unfilled,
        waitlist,
        rows,
    } = props;
    const none = t('admin.raise_flow.none');
    const pct = (value: number | null) => (value === null ? none : `${value}%`);
    const hours = (value: number | null) =>
        value === null ? none : t('admin.raise_flow.hours', { hours: value });

    return (
        <AdminFrame section="raise_flow" searchable={false} {...props}>
            <p className="mb-4 text-[12.5px] text-rz-secondary">
                {t('admin.raise_flow.window', { weeks })}
            </p>
            <div className="mb-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
                <KpiTile
                    index={0}
                    label={t('admin.raise_flow.to_disbursement')}
                    value={hours(disbursement.median_hours)}
                    sub={t('admin.raise_flow.to_disbursement_sub', {
                        p90: hours(disbursement.p90_hours),
                        target: disbursement.target_hours,
                    })}
                    subClassName={
                        disbursement.on_target === false
                            ? 'text-rz-danger-text'
                            : undefined
                    }
                />
                <KpiTile
                    index={1}
                    label={t('admin.raise_flow.at_once')}
                    value={pct(opening.at_once_pct)}
                    sub={
                        opening.average_delay_hours === null
                            ? t('admin.raise_flow.at_once_sub_none_scheduled', {
                                  scheduled: pct(opening.scheduled_pct),
                              })
                            : t('admin.raise_flow.at_once_sub', {
                                  scheduled: pct(opening.scheduled_pct),
                                  delay: hours(opening.average_delay_hours),
                              })
                    }
                />
                <KpiTile
                    index={2}
                    label={t('admin.raise_flow.automatic')}
                    value={pct(fill.automatic_pct)}
                    sub={
                        fill.automatic_pct === null || fill.automatic_pct === 0
                            ? t('admin.raise_flow.automatic_sub_manual_only', {
                                  manual: pct(fill.manual_pct),
                              })
                            : t('admin.raise_flow.automatic_sub', {
                                  manual: pct(fill.manual_pct),
                                  taken: pct(fill.manual_taken_pct),
                              })
                    }
                />
                <KpiTile
                    index={3}
                    label={t('admin.raise_flow.oldest')}
                    value={
                        queue.oldest_days === null
                            ? none
                            : t('admin.raise_flow.days', {
                                  days: queue.oldest_days,
                              })
                    }
                    sub={t('admin.raise_flow.oldest_sub')}
                />
            </div>
            <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
                <KpiTile
                    index={4}
                    label={t('admin.raise_flow.standby')}
                    value={pct(standby.used_pct)}
                    sub={t('admin.raise_flow.standby_sub', {
                        raises: standby.raises,
                        rounds: standby.refill_rounds ?? none,
                        held: hours(standby.held_hours),
                    })}
                />
                <KpiTile
                    index={5}
                    label={t('admin.raise_flow.cancelled')}
                    value={pct(cancellations.automatic_pct)}
                    sub={t('admin.raise_flow.cancelled_sub', {
                        automatic: cancellations.automatic,
                        manual: pct(cancellations.manual_pct),
                        manual_count: cancellations.manual,
                    })}
                />
                <KpiTile
                    index={6}
                    label={t('admin.raise_flow.unfilled')}
                    value={String(unfilled.count)}
                    sub={t('admin.raise_flow.unfilled_sub')}
                    subClassName={
                        unfilled.count > unfilled.target
                            ? 'text-rz-danger-text'
                            : undefined
                    }
                />
                <KpiTile
                    index={7}
                    label={t('admin.raise_flow.waitlist')}
                    value={String(waitlist.waiting)}
                    sub={
                        waitlist.longest_days === null
                            ? t('admin.raise_flow.waitlist_empty')
                            : t('admin.raise_flow.waitlist_sub', {
                                  days: waitlist.longest_days,
                                  dates: waitlist.releases
                                      .map((day) =>
                                          formatDate(
                                              `${day}T00:00:00+02:00`,
                                              locale,
                                          ),
                                      )
                                      .join(', '),
                              })
                    }
                />
            </div>

            <TableCard
                label={t('admin.raise_flow.raises')}
                minWidth="min-w-[1080px]"
                header={
                    <div className="px-5 pt-4 pb-2">
                        <CardTitle>{t('admin.raise_flow.raises')}</CardTitle>
                    </div>
                }
                empty={
                    rows.length === 0 ? (
                        <EmptyState title={t('admin.raise_flow.empty')} />
                    ) : undefined
                }
            >
                <div role="row" className={cn(RAISE_GRID, TABLE_HEAD)}>
                    <HeadCell>{t('admin.raise_flow.col.business')}</HeadCell>
                    <HeadCell>{t('admin.raise_flow.col.listed')}</HeadCell>
                    <HeadCell>{t('admin.raise_flow.col.opening')}</HeadCell>
                    <HeadCell end>
                        {t('admin.raise_flow.col.to_disbursement')}
                    </HeadCell>
                    <HeadCell end>
                        {t('admin.raise_flow.col.automatic')}
                    </HeadCell>
                    <HeadCell end>{t('admin.raise_flow.col.manual')}</HeadCell>
                    <HeadCell end>{t('admin.raise_flow.col.taken')}</HeadCell>
                    <HeadCell end>{t('admin.raise_flow.col.standby')}</HeadCell>
                    <HeadCell end>
                        {t('admin.raise_flow.col.cancelled')}
                    </HeadCell>
                    <HeadCell end>&nbsp;</HeadCell>
                </div>
                {rows.map((row) => (
                    <div
                        key={row.id}
                        role="row"
                        className={cn(
                            RAISE_GRID,
                            ROW_RULE,
                            'items-center py-3',
                        )}
                    >
                        <span role="cell" className="min-w-0">
                            <span className="block truncate text-[12.5px] font-semibold text-rz-ink">
                                {row.business}
                            </span>
                            <span className="block text-[11.5px] text-rz-secondary">
                                {formatRwf({
                                    currency: 'RWF',
                                    amount: String(row.principal),
                                })}
                            </span>
                        </span>
                        <span role="cell" className={CELL}>
                            {formatDate(row.listed_at, locale)}
                        </span>
                        <span role="cell" className={CELL}>
                            {row.scheduled
                                ? t('admin.raise_flow.scheduled_after', {
                                      delay: hours(row.delay_hours),
                                  })
                                : t('admin.raise_flow.opened_at_once')}
                        </span>
                        <span role="cell" className={cn(CELL, 'text-right')}>
                            {row.hours_to_disbursement === null
                                ? t('admin.raise_flow.not_disbursed')
                                : hours(row.hours_to_disbursement)}
                        </span>
                        <span role="cell" className={cn(CELL, 'text-right')}>
                            {pct(row.automatic_pct)}
                        </span>
                        <span role="cell" className={cn(CELL, 'text-right')}>
                            {pct(row.manual_pct)}
                        </span>
                        <span role="cell" className={cn(CELL, 'text-right')}>
                            {pct(row.manual_taken_pct)}
                        </span>
                        <span role="cell" className={cn(CELL, 'text-right')}>
                            {row.standby_used}
                        </span>
                        <span role="cell" className={cn(CELL, 'text-right')}>
                            {t('admin.raise_flow.cancelled_of', {
                                cancelled: row.cancelled,
                                commitments: row.commitments,
                            })}
                        </span>
                        <span role="cell" className="flex justify-end">
                            {row.past_day_limit ? (
                                <Chip tone="red">
                                    {t('admin.raise_flow.past_day_limit')}
                                </Chip>
                            ) : null}
                        </span>
                    </div>
                ))}
            </TableCard>
        </AdminFrame>
    );
}
