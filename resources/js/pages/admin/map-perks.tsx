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
import type { AdminMapPerksProps } from '@/types/admin';

const WEEK_GRID =
    'grid grid-cols-[minmax(0,1.1fr)_repeat(6,minmax(0,1fr))] gap-3 px-5';

const MONTH_GRID =
    'grid grid-cols-[minmax(0,1fr)_repeat(3,minmax(0,1fr))] gap-3 px-5';

const COST_GRID =
    'grid grid-cols-[minmax(0,2fr)_minmax(0,.8fr)_minmax(0,1.2fr)_minmax(0,1.2fr)_minmax(0,1.2fr)] gap-3 px-5';

const CELL = 'text-[12.5px] text-rz-body';

/**
 * Map, alerts and perks (BRS v4.1 ADM-R13): weekly map users, use of the Raising chip and
 * investments made from the map; the share of investors with nearby alerts on, alerts sent and
 * opened, and perk uses within 2 hours of an alert; businesses offering a perk, monthly uses and
 * claims with the share upheld, paused and ended perks, and each live perk's cost against its
 * affordability limit (PRK-R02). Aggregates only: no investor location exists to show.
 */
export default function AdminMapPerks(props: AdminMapPerksProps) {
    const { t, locale } = useTranslation();
    const { weeks, alerts, perks } = props;
    const share =
        alerts.investors === 0
            ? '0%'
            : `${Math.round((alerts.on / alerts.investors) * 100)}%`;
    const money = (amount: string) => formatRwf({ currency: 'RWF', amount });

    return (
        <AdminFrame section="map_perks" searchable={false} {...props}>
            <p className="mb-4 text-[12.5px] text-rz-secondary">
                {t('admin.map_perks.privacy')}
            </p>
            <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
                <KpiTile
                    index={0}
                    label={t('admin.map_perks.alerts_on')}
                    value={share}
                    sub={t('admin.map_perks.alerts_on_sub', {
                        on: alerts.on,
                        investors: alerts.investors,
                    })}
                />
                <KpiTile
                    index={1}
                    label={t('admin.map_perks.offering')}
                    value={String(perks.offering)}
                />
                <KpiTile
                    index={2}
                    label={t('admin.map_perks.paused')}
                    value={String(perks.paused)}
                />
                <KpiTile
                    index={3}
                    label={t('admin.map_perks.ended')}
                    value={String(perks.ended)}
                />
            </div>

            <TableCard
                label={t('admin.map_perks.weeks')}
                minWidth="min-w-[860px]"
                className="mb-5"
                header={
                    <div className="px-5 pt-4 pb-2">
                        <CardTitle>{t('admin.map_perks.weeks')}</CardTitle>
                    </div>
                }
            >
                <div role="row" className={cn(WEEK_GRID, TABLE_HEAD)}>
                    <HeadCell>{t('admin.map_perks.col.week')}</HeadCell>
                    <HeadCell end>
                        {t('admin.map_perks.col.map_users')}
                    </HeadCell>
                    <HeadCell end>{t('admin.map_perks.col.raising')}</HeadCell>
                    <HeadCell end>
                        {t('admin.map_perks.col.map_investments')}
                    </HeadCell>
                    <HeadCell end>
                        {t('admin.map_perks.col.alerts_sent')}
                    </HeadCell>
                    <HeadCell end>
                        {t('admin.map_perks.col.alerts_opened')}
                    </HeadCell>
                    <HeadCell end>
                        {t('admin.map_perks.col.perk_after_alert')}
                    </HeadCell>
                </div>
                {weeks.map((week) => (
                    <div
                        key={week.week_start}
                        role="row"
                        className={cn(WEEK_GRID, ROW_RULE, 'py-3')}
                    >
                        <span role="cell" className={CELL}>
                            {formatDate(week.week_start, locale)}
                        </span>
                        {(
                            [
                                week.map_users,
                                week.raising_users,
                                week.map_investments,
                                week.alerts_sent,
                                week.alerts_opened,
                                week.perk_uses_after_alert,
                            ] as const
                        ).map((value, column) => (
                            <span
                                key={column}
                                role="cell"
                                className={cn(CELL, 'text-right')}
                            >
                                {value}
                            </span>
                        ))}
                    </div>
                ))}
            </TableCard>

            <TableCard
                label={t('admin.map_perks.months')}
                minWidth="min-w-[520px]"
                className="mb-5"
                header={
                    <div className="px-5 pt-4 pb-2">
                        <CardTitle>{t('admin.map_perks.months')}</CardTitle>
                    </div>
                }
            >
                <div role="row" className={cn(MONTH_GRID, TABLE_HEAD)}>
                    <HeadCell>{t('admin.map_perks.col.month')}</HeadCell>
                    <HeadCell end>{t('admin.map_perks.col.uses')}</HeadCell>
                    <HeadCell end>{t('admin.map_perks.col.claims')}</HeadCell>
                    <HeadCell end>{t('admin.map_perks.col.upheld')}</HeadCell>
                </div>
                {perks.months.map((month) => (
                    <div
                        key={month.month}
                        role="row"
                        className={cn(MONTH_GRID, ROW_RULE, 'py-3')}
                    >
                        <span role="cell" className={CELL}>
                            {month.month}
                        </span>
                        <span role="cell" className={cn(CELL, 'text-right')}>
                            {month.uses}
                        </span>
                        <span role="cell" className={cn(CELL, 'text-right')}>
                            {month.claims}
                        </span>
                        <span role="cell" className={cn(CELL, 'text-right')}>
                            {t('admin.map_perks.upheld_share', {
                                upheld: month.upheld,
                                decided: month.decided,
                            })}
                        </span>
                    </div>
                ))}
            </TableCard>

            <TableCard
                label={t('admin.map_perks.costs')}
                minWidth="min-w-[720px]"
                header={
                    <div className="px-5 pt-4 pb-2">
                        <CardTitle>{t('admin.map_perks.costs')}</CardTitle>
                    </div>
                }
                empty={
                    perks.costs.length === 0 ? (
                        <EmptyState title={t('admin.map_perks.costs_empty')} />
                    ) : undefined
                }
            >
                <div role="row" className={cn(COST_GRID, TABLE_HEAD)}>
                    <HeadCell>{t('admin.map_perks.col.business')}</HeadCell>
                    <HeadCell end>{t('admin.map_perks.col.uses')}</HeadCell>
                    <HeadCell end>{t('admin.map_perks.col.cost')}</HeadCell>
                    <HeadCell end>{t('admin.map_perks.col.limit')}</HeadCell>
                    <HeadCell end>&nbsp;</HeadCell>
                </div>
                {perks.costs.map((cost) => (
                    <div
                        key={cost.business_id}
                        role="row"
                        className={cn(COST_GRID, ROW_RULE, 'items-center py-3')}
                    >
                        <span
                            role="cell"
                            className="text-[12.5px] font-semibold text-rz-ink"
                        >
                            {cost.name}
                        </span>
                        <span role="cell" className={cn(CELL, 'text-right')}>
                            {cost.uses}
                        </span>
                        <span role="cell" className={cn(CELL, 'text-right')}>
                            {money(cost.cost_at_most)}
                        </span>
                        <span role="cell" className={cn(CELL, 'text-right')}>
                            {money(cost.limit)}
                        </span>
                        <span role="cell" className="flex justify-end">
                            <Chip tone={cost.over ? 'red' : 'green'}>
                                {t(
                                    cost.over
                                        ? 'admin.map_perks.over'
                                        : 'admin.map_perks.within',
                                )}
                            </Chip>
                        </span>
                    </div>
                ))}
            </TableCard>
        </AdminFrame>
    );
}
