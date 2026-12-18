import { Link } from '@inertiajs/react';
import { AdminFrame } from '@/components/admin/admin-frame';
import {
    Chip,
    EmptyState,
    HeadCell,
    KpiTile,
    ROW_RULE,
    SegmentedChips,
    TABLE_HEAD,
    TONE_DOT,
    TONE_TEXT,
    TableCard,
    useStatFormatter,
} from '@/components/admin/ui';
import { useTranslation } from '@/hooks/use-translation';
import { formatDateTime, formatMonthYearLong } from '@/lib/rozine/format';
import { cn } from '@/lib/utils';
import type { Tone } from '@/types/admin';
import type {
    AdminAuditOperationsProps,
    AuditOperationsRow,
    AuditOperationsStage,
} from '@/types/admin-audit';

const GRID =
    'grid grid-cols-[minmax(0,1.6fr)_minmax(0,1.3fr)_minmax(0,1.2fr)_minmax(0,1.3fr)_minmax(150px,.9fr)] gap-3 px-5';

const STAGE_TONE: Record<AuditOperationsStage, Tone> = {
    waiting: 'grey',
    offered: 'blue',
    needs_partner: 'red',
    not_started: 'grey',
    in_progress: 'blue',
    overdue: 'red',
    returned: 'amber',
    sealed: 'purple',
    awaiting_cosign: 'amber',
    published: 'green',
    disputed: 'red',
    escalated: 'red',
    amended: 'grey',
    withdrawn: 'grey',
};

/** A Flash Audit runs on a 24-hour clock (BRS AUD-R07). */
const FLASH_HOURS = 24;

const HOUR = 3_600_000;

/** Whole hours and minutes, or days and hours past two days, the way the clock column reads them. */
function span(ms: number): string {
    const minutes = Math.floor(Math.abs(ms) / 60_000);
    const hours = Math.floor(minutes / 60);

    if (hours >= 48) {
        return `${Math.floor(hours / 24)}d ${hours % 24}h`;
    }

    return hours > 0 ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
}

function stageLabel(
    stage: AuditOperationsStage,
    t: ReturnType<typeof useTranslation>['t'],
): string {
    return stage === 'waiting' ||
        stage === 'offered' ||
        stage === 'needs_partner'
        ? t(`admin.audits.stage.${stage}`)
        : t(`admin.audit_reports.status.${stage}`);
}

/**
 * The time left on an unsealed audit, counted from the server's clock. A Flash Audit also shows how
 * much of its 24 hours is used, red once it runs out.
 */
function Clock({ row, now }: { row: AuditOperationsRow; now: number }) {
    const { t, locale } = useTranslation();

    if (row.cosign_by !== null) {
        return (
            <span className="text-[11.5px] text-rz-muted">
                {t('admin.audit_reports.cosign_by', {
                    date: formatDateTime(row.cosign_by, locale),
                })}
            </span>
        );
    }

    if (
        row.due_at === null ||
        ![
            'waiting',
            'offered',
            'needs_partner',
            'not_started',
            'in_progress',
            'overdue',
            'returned',
        ].includes(row.stage)
    ) {
        return <span className="text-[11.5px] text-rz-muted">—</span>;
    }

    const left = Date.parse(row.due_at) - now;
    const used =
        row.kind === 'flash'
            ? Math.min(1, Math.max(0, 1 - left / (FLASH_HOURS * HOUR)))
            : null;

    return (
        <span className="block min-w-0">
            <span
                className={cn(
                    'block text-[12px] font-bold',
                    row.late ? TONE_TEXT.red : 'text-rz-ink',
                )}
            >
                {left < 0
                    ? t('admin.audits.overdue_by', { time: span(left) })
                    : t('admin.audits.left', { time: span(left) })}
            </span>
            {used !== null && (
                <span
                    aria-hidden="true"
                    className="mt-1 block h-1.5 overflow-hidden rounded-full bg-rz-hairline"
                >
                    <span
                        className={cn(
                            'block h-full rounded-full',
                            TONE_DOT[
                                row.late
                                    ? 'red'
                                    : used > 0.75
                                      ? 'amber'
                                      : 'blue'
                            ],
                        )}
                        style={{ width: `${Math.round(used * 100)}%` }}
                    />
                </span>
            )}
        </span>
    );
}

function Row({ row, now }: { row: AuditOperationsRow; now: number }) {
    const { t, locale } = useTranslation();

    return (
        <div role="row" className={cn(GRID, ROW_RULE, 'items-center py-3.5')}>
            <span role="cell" className="min-w-0">
                <span className="block truncate text-[13px] font-bold text-rz-ink">
                    {row.business}
                </span>
                <span className="mt-0.5 block text-[11px] text-rz-muted">
                    {row.purpose === 'statement_review'
                        ? t('admin.audits.statement_review')
                        : row.period === null
                          ? t('admin.audit_reports.flash')
                          : formatMonthYearLong(row.period, locale)}
                </span>
            </span>
            <span role="cell" className="flex flex-wrap items-center gap-1.5">
                <Chip tone={STAGE_TONE[row.stage]}>
                    {row.purpose === 'statement_review' &&
                    row.stage === 'published'
                        ? t('admin.audits.stage.verified')
                        : stageLabel(row.stage, t)}
                </Chip>
                {row.late && <Chip tone="red">{t('admin.audits.late')}</Chip>}
            </span>
            <span role="cell" className="min-w-0">
                <span className="block truncate text-[12.5px] text-rz-body">
                    {row.auditor ?? '—'}
                </span>
                {row.accept_by !== null && (
                    <span className="mt-0.5 block text-[11px] text-rz-muted">
                        {t('admin.audits.accept_by', {
                            date: formatDateTime(row.accept_by, locale),
                        })}
                    </span>
                )}
            </span>
            <span role="cell" className="min-w-0">
                <Clock row={row} now={now} />
            </span>
            <div
                role="cell"
                className="flex flex-wrap items-center justify-end gap-1.5"
            >
                {row.links.remind && (
                    <Link
                        href={row.links.remind}
                        as="button"
                        method="post"
                        preserveScroll
                        aria-label={t(
                            row.owes === 'business'
                                ? 'admin.audit_reports.remind_business'
                                : 'admin.audit_reports.remind_auditor',
                            { business: row.business },
                        )}
                        className="rounded-lg border border-rz-hairline bg-rz-surface px-2.5 py-1.5 text-[11px] font-bold text-rz-accent-app-text"
                    >
                        {t('admin.audit_reports.remind')}
                    </Link>
                )}
                {/* Once sent, the reminder says so in place of the button, as Reports oversight does (QA #897). */}
                {row.links.remind === null && row.reminded_at !== null && (
                    <span
                        role="status"
                        className="text-[11px] font-medium text-rz-muted"
                    >
                        {t('admin.audit_reports.reminded', {
                            date: formatDateTime(row.reminded_at, locale),
                        })}
                    </span>
                )}
                {row.links.workspace && (
                    <Link
                        href={row.links.workspace}
                        aria-label={t('admin.audits.open_named', {
                            business: row.business,
                        })}
                        className="rounded-lg bg-rz-accent-fill px-3 py-1.5 text-[11px] font-bold text-white"
                    >
                        {t('admin.audits.open')}
                    </Link>
                )}
            </div>
        </div>
    );
}

/**
 * Audit operations (Erastus, 3 Dec 2026): every audit in play on one board, by stage, from the ones
 * no partner can take to the reports waiting for a co-sign, with the time left on each clock. Each
 * row opens its Business's page, where every audit decision is taken exactly as before; Remind
 * nudges whoever owes the next step, as Reports oversight does.
 */
export default function AdminAuditOperations(props: AdminAuditOperationsProps) {
    const { t } = useTranslation();
    const format = useStatFormatter();
    const now = Date.parse(props.server_time);

    return (
        <AdminFrame section="audits" searchable={false} {...props}>
            <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
                {props.stats.map((stat, index) => (
                    <KpiTile
                        key={stat.key}
                        index={index}
                        label={t(`admin.audits.stats.${stat.key}`)}
                        value={format(stat.value)}
                    />
                ))}
            </div>
            <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
                <p className="max-w-[640px] text-[12px] text-rz-muted">
                    {t('admin.audits.caption')}
                </p>
                <Link
                    href={props.links.reports}
                    className="text-[12px] font-bold text-rz-accent-app-text"
                >
                    {t('admin.audits.reports_link')}
                </Link>
            </div>
            <div className="mb-3">
                <SegmentedChips
                    label={t('admin.audits.filter')}
                    chips={props.tabs.map((tab) => ({
                        ...tab,
                        label: t(`admin.audits.tab.${tab.key}`),
                    }))}
                />
            </div>
            <TableCard
                label={t('admin.audits.table')}
                minWidth="min-w-[900px]"
                empty={
                    props.rows.length === 0 && (
                        <EmptyState
                            title={t('admin.audits.empty_title')}
                            body={t('admin.audits.empty_body')}
                        />
                    )
                }
            >
                <div role="row" className={cn(GRID, TABLE_HEAD, 'py-[13px]')}>
                    <HeadCell>{t('admin.audits.col.business')}</HeadCell>
                    <HeadCell>{t('admin.audits.col.stage')}</HeadCell>
                    <HeadCell>{t('admin.audits.col.partner')}</HeadCell>
                    <HeadCell>{t('admin.audits.col.clock')}</HeadCell>
                    <HeadCell end>{t('admin.audits.col.action')}</HeadCell>
                </div>
                {props.rows.map((row) => (
                    <Row key={row.id} row={row} now={now} />
                ))}
            </TableCard>
        </AdminFrame>
    );
}
