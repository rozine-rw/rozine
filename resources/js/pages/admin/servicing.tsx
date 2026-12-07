import { Link } from '@inertiajs/react';
import { AdminFrame } from '@/components/admin/admin-frame';
import { SearchEmpty } from '@/components/admin/search-empty';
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
import { formatCount, formatDate, formatRwfShort } from '@/lib/rozine/format';
import { cn } from '@/lib/utils';
import { index as arrearsIndex } from '@/routes/staff/arrears';
import { index as repaymentsIndex } from '@/routes/staff/repayments';
import type {
    AdminServicingProps,
    ServicingNoteRow,
    ServicingPolicyStage,
    Tone,
} from '@/types/admin';

const GRID =
    'grid grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)_minmax(0,.6fr)_minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,.9fr)_minmax(0,1fr)_minmax(90px,.7fr)] gap-3 px-5';

const STATE_TONE: Record<NonNullable<ServicingNoteRow['state']>, Tone> = {
    current: 'green',
    due_today: 'blue',
    overdue: 'red',
    repaid: 'grey',
};

const STAGE_TONE: Record<ServicingPolicyStage, Tone> = {
    late: 'amber',
    escalation: 'amber',
    legal_demand: 'red',
    default: 'red',
};

const DASH = <span className="text-rz-muted">—</span>;

function Row({ row }: { row: ServicingNoteRow }) {
    const { t, locale } = useTranslation();
    const title = row.title ?? t('admin.servicing.untitled', { id: row.id });

    return (
        <div role="row" className={cn(GRID, ROW_RULE, 'items-center py-3')}>
            <span
                role="cell"
                className="min-w-0 text-[12.5px] font-semibold break-words text-rz-ink"
            >
                {title}
                {row.business !== null && (
                    <span className="mt-0.5 block text-[11.5px] font-medium text-[#636e86] dark:text-rz-muted">
                        {row.business}
                    </span>
                )}
                {row.reason !== null && (
                    <span className="mt-0.5 block text-[11px] font-medium text-rz-muted">
                        {t(`admin.servicing.reason.${row.reason}`)}
                    </span>
                )}
            </span>
            <span role="cell">
                {row.state === null ? (
                    <Chip tone="grey">
                        {t('admin.servicing.state.unavailable')}
                    </Chip>
                ) : (
                    <Chip tone={STATE_TONE[row.state]}>
                        {t(`admin.servicing.state.${row.state}`)}
                    </Chip>
                )}
            </span>
            <span role="cell" className="text-[12.5px] font-bold text-rz-ink">
                {row.dpd === null ? DASH : formatCount(row.dpd)}
            </span>
            <span role="cell" className="text-[12px] text-rz-body">
                {row.next_due_on === null || row.next_amount === null ? (
                    DASH
                ) : (
                    <>
                        <span className="font-semibold text-rz-ink">
                            {formatRwfShort(row.next_amount)}
                        </span>
                        <span className="mt-0.5 block text-[11px] text-rz-muted">
                            {formatDate(row.next_due_on, locale)}
                        </span>
                    </>
                )}
            </span>
            <span role="cell" className="text-[12.5px] font-bold text-rz-ink">
                {row.principal_outstanding === null
                    ? DASH
                    : formatRwfShort(row.principal_outstanding)}
            </span>
            <span role="cell" className="text-[12px] text-rz-body">
                {row.payments_made === null || row.payments_total === null
                    ? DASH
                    : t('admin.servicing.paid_of', {
                          made: row.payments_made,
                          total: row.payments_total,
                      })}
            </span>
            <span role="cell">
                {row.policy_stage_due === null ? (
                    DASH
                ) : (
                    <Chip tone={STAGE_TONE[row.policy_stage_due]}>
                        {t(`admin.servicing.stage.${row.policy_stage_due}`)}
                    </Chip>
                )}
            </span>
            <div role="cell" className="flex justify-end">
                <Link
                    href={row.link}
                    aria-label={t('admin.servicing.open_named', { title })}
                    className="shrink-0 rounded-lg border border-rz-hairline bg-rz-surface px-3 py-1.5 text-[11.5px] font-semibold text-rz-slate"
                >
                    {t('admin.servicing.open')}
                </Link>
            </div>
        </div>
    );
}

/**
 * Repayments (#815, `staff-servicing-read-v1`): every repaying note with its days past due, next
 * instalment, principal still owed and the policy stage now due, under the portfolio's PAR30 and
 * its 3% internal alert and 5% sandbox target (BRS v4.1 ADM-R08). Every figure is the server's: an incomplete read shows PAR30 as unavailable,
 * never zero, and PD stays not calibrated. Read-only: nothing collects, charges or escalates here.
 * The Risk Center's arrears board (`board: 'arrears'`, COL-R01 to R06, FR-409) is the same page
 * holding only late or unreadable notes, led by how many are late and PD as not calibrated.
 */
export default function AdminServicing(props: AdminServicingProps) {
    const { t } = useTranslation();
    const par30 = props.par30;
    const unavailable = t('admin.servicing.unavailable');
    const arrears = props.board === 'arrears';
    const copy = (
        key: 'title' | 'table' | 'caption' | 'empty_title' | 'empty_body',
    ) =>
        arrears
            ? t(`admin.servicing.arrears.${key}`)
            : t(`admin.servicing.${key}`);

    return (
        <AdminFrame section={props.board} {...props}>
            <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
                {arrears ? (
                    <KpiTile
                        index={
                            props.in_arrears > 0 || !props.coverage.complete
                                ? 7
                                : 0
                        }
                        label={t('admin.servicing.arrears.stats.late')}
                        value={
                            props.coverage.complete
                                ? formatCount(props.in_arrears)
                                : t('admin.servicing.arrears.stats.partial', {
                                      count: props.in_arrears,
                                  })
                        }
                        sub={
                            props.coverage.complete
                                ? t('admin.servicing.arrears.stats.pd')
                                : t('admin.servicing.arrears.stats.unread', {
                                      count:
                                          props.coverage.issued_notes -
                                          props.coverage.available_notes,
                                  })
                        }
                    />
                ) : (
                    <KpiTile
                        index={0}
                        label={t('admin.servicing.stats.notes')}
                        value={formatCount(props.coverage.issued_notes)}
                        sub={t('admin.servicing.stats.readable', {
                            count: props.coverage.available_notes,
                        })}
                    />
                )}
                <KpiTile
                    index={par30.threshold_exceeded === true ? 7 : 2}
                    label={t('admin.servicing.stats.par30')}
                    value={
                        par30.percent === null
                            ? par30.state === 'no_outstanding_principal'
                                ? t('admin.servicing.par30.none_owed')
                                : unavailable
                            : `${Number(par30.percent).toFixed(2)}%`
                    }
                    sub={t('admin.servicing.par30.threshold', {
                        threshold: par30.threshold_percent,
                        target: par30.sandbox_target_percent,
                    })}
                />
                <KpiTile
                    index={1}
                    label={t('admin.servicing.stats.outstanding')}
                    value={
                        par30.principal_outstanding === null
                            ? unavailable
                            : formatRwfShort(par30.principal_outstanding)
                    }
                />
                <KpiTile
                    index={7}
                    label={t('admin.servicing.stats.at_risk')}
                    value={
                        par30.principal_at_risk === null
                            ? unavailable
                            : formatRwfShort(par30.principal_at_risk)
                    }
                />
            </div>
            {par30.threshold_exceeded === true && (
                <p
                    role="alert"
                    className="mb-4 rounded-xl border border-[#fdd9da] bg-[rgba(229,72,77,.08)] px-4 py-3 text-[12.5px] font-semibold text-[#c4373c] dark:border-rz-border dark:text-[#ff6b6f]"
                >
                    {t('admin.servicing.par30.exceeded', {
                        threshold: par30.threshold_percent,
                        target: par30.sandbox_target_percent,
                    })}
                </p>
            )}
            <div className="mb-3.5 flex flex-wrap items-center gap-2.5">
                <CardTitle>{copy('title')}</CardTitle>
                <Chip tone={props.mode === 'simulation' ? 'purple' : 'grey'}>
                    {t(`admin.servicing.mode.${props.mode}`)}
                </Chip>
            </div>
            <p className="-mt-2 mb-3.5 text-[12px] text-rz-muted">
                {props.coverage.complete
                    ? copy('caption')
                    : t('admin.servicing.caption_incomplete')}
            </p>
            {props.notes.length === 0 && props.search !== '' && (
                <SearchEmpty
                    section={props.board}
                    term={props.search}
                    clearHref={
                        props.board === 'arrears'
                            ? arrearsIndex()
                            : repaymentsIndex()
                    }
                />
            )}
            <TableCard
                label={copy('table')}
                minWidth="min-w-[980px]"
                empty={
                    props.notes.length === 0 &&
                    props.search === '' && (
                        <EmptyState
                            title={copy('empty_title')}
                            body={copy('empty_body')}
                        />
                    )
                }
            >
                <div role="row" className={cn(GRID, TABLE_HEAD, 'py-[13px]')}>
                    <HeadCell>{t('admin.servicing.col.note')}</HeadCell>
                    <HeadCell>{t('admin.servicing.col.state')}</HeadCell>
                    <HeadCell>{t('admin.servicing.col.dpd')}</HeadCell>
                    <HeadCell>{t('admin.servicing.col.next')}</HeadCell>
                    <HeadCell>{t('admin.servicing.col.outstanding')}</HeadCell>
                    <HeadCell>{t('admin.servicing.col.payments')}</HeadCell>
                    <HeadCell>{t('admin.servicing.col.stage')}</HeadCell>
                    <HeadCell end>{t('admin.servicing.col.open')}</HeadCell>
                </div>
                {props.notes.map((row) => (
                    <Row key={row.id} row={row} />
                ))}
            </TableCard>
            <p className="mt-3 text-[11.5px] text-rz-muted">
                {t('admin.servicing.footnote')}
            </p>
        </AdminFrame>
    );
}
