import { Link } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { AdminFrame } from '@/components/admin/admin-frame';
import { ReasonStage } from '@/components/admin/reason-stage';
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
import { formatDateTime } from '@/lib/rozine/format';
import { cn } from '@/lib/utils';
import type {
    AccessRequestRow,
    AdminAccessRequestsProps,
    StaffViewer,
    Tone,
} from '@/types/admin';

const OUTCOME_TONE: Record<NonNullable<AccessRequestRow['outcome']>, Tone> = {
    pending: 'amber',
    active: 'green',
    suspended: 'grey',
    revoked: 'red',
    declined: 'red',
};

const GRID =
    'grid grid-cols-[minmax(0,1.4fr)_minmax(0,.7fr)_minmax(0,1.3fr)_minmax(0,1fr)_minmax(120px,.9fr)] gap-3 px-5';

function Row({ row, viewer }: { row: AccessRequestRow; viewer: StaffViewer }) {
    const { t, locale } = useTranslation();
    const [declining, setDeclining] = useState(false);
    const [requestId] = useState(() => crypto.randomUUID());

    return (
        <>
            <div role="row" className={cn(GRID, ROW_RULE, 'items-start py-3')}>
                <span
                    role="cell"
                    className="text-[12.5px] font-semibold text-rz-ink"
                >
                    {row.name}
                    <a
                        href={`mailto:${row.email}`}
                        className="mt-0.5 block text-[11px] font-medium break-all text-rz-accent-text"
                    >
                        {row.email}
                    </a>
                    {row.phone !== null && (
                        <a
                            href={`tel:${row.phone}`}
                            className="mt-0.5 block text-[11px] font-medium text-rz-muted"
                        >
                            {row.phone}
                        </a>
                    )}
                    <span className="mt-1.5 block">
                        <Chip tone={row.identity_verified ? 'green' : 'amber'}>
                            {t(
                                row.identity_verified
                                    ? 'admin.access_requests.identity.verified'
                                    : 'admin.access_requests.identity.unverified',
                            )}
                        </Chip>
                    </span>
                </span>
                <span role="cell">
                    <Chip tone={row.role === 'business' ? 'blue' : 'purple'}>
                        {t(`suite.app.${row.role}.title`)}
                    </Chip>
                </span>
                <span role="cell" className="text-[12.5px] text-rz-ink">
                    {row.organization === '' ? '—' : row.organization}
                    {row.reference !== null && (
                        <span className="mt-0.5 block text-[11px] font-medium text-rz-muted">
                            {t(`admin.access_requests.reference.${row.role}`, {
                                reference: row.reference,
                            })}
                        </span>
                    )}
                    {row.note !== null && (
                        <span className="mt-1 block text-[11.5px] whitespace-pre-line text-rz-body">
                            {row.note}
                        </span>
                    )}
                </span>
                <span role="cell" className="text-[12px] text-rz-body">
                    {t('admin.access_requests.time', {
                        time: formatDateTime(row.sent_at, locale),
                    })}
                    {row.handled_at !== null && (
                        <span className="mt-0.5 block text-[11px] font-medium text-rz-muted">
                            {t(
                                row.outcome === 'declined'
                                    ? 'admin.access_requests.declined_at'
                                    : 'admin.access_requests.handled_at',
                                {
                                    time: formatDateTime(
                                        row.handled_at,
                                        locale,
                                    ),
                                },
                            )}
                        </span>
                    )}
                    {row.declined !== null && (
                        <span className="mt-1 block text-[11.5px] whitespace-pre-line text-rz-body">
                            {t('admin.access_requests.declined_reason', {
                                reason: row.declined.reason,
                                name: row.declined.by,
                            })}
                        </span>
                    )}
                </span>
                <div
                    role="cell"
                    className="flex flex-wrap items-start justify-end gap-1.5"
                >
                    {row.outcome === null ? (
                        <>
                            <Link
                                href={row.grant}
                                as={row.grant.method === 'get' ? 'a' : 'button'}
                                preserveScroll
                                className="shrink-0 rounded-lg border border-rz-hairline bg-rz-surface px-3 py-1.5 text-[11.5px] font-semibold text-rz-slate"
                            >
                                {t(`admin.access_requests.grant.${row.role}`)}
                            </Link>
                            {!declining && (
                                <button
                                    type="button"
                                    onClick={() => setDeclining(true)}
                                    className="shrink-0 rounded-lg border border-rz-hairline bg-rz-surface px-3 py-1.5 text-[11.5px] font-semibold text-rz-slate"
                                >
                                    {t('admin.access_requests.decline.start')}
                                </button>
                            )}
                        </>
                    ) : (
                        <Chip tone={OUTCOME_TONE[row.outcome]}>
                            {t(`admin.access_requests.outcome.${row.outcome}`)}
                        </Chip>
                    )}
                </div>
            </div>
            {row.outcome === null && declining && (
                <div role="row" className={cn(ROW_RULE, 'px-5 pb-4')}>
                    <div role="cell">
                        <ReasonStage
                            title={t('admin.access_requests.decline.title', {
                                name: row.name,
                            })}
                            body={t('admin.access_requests.decline.body')}
                            cta={t('admin.access_requests.decline.confirm')}
                            placeholder={t(
                                'admin.access_requests.decline.placeholder',
                            )}
                            tone="red"
                            action={row.decline}
                            viewer={viewer}
                            payload={{ request_id: requestId }}
                            onCancel={() => setDeclining(false)}
                        />
                    </div>
                </div>
            )}
        </>
    );
}

function RequestTable({
    label,
    actionLabel,
    rows,
    empty,
    viewer,
}: {
    label: string;
    actionLabel: string;
    rows: AccessRequestRow[];
    empty: ReactNode;
    viewer: StaffViewer;
}) {
    const { t } = useTranslation();

    return (
        <TableCard
            label={label}
            minWidth="min-w-[760px]"
            empty={rows.length === 0 && empty}
        >
            <div role="row" className={cn(GRID, TABLE_HEAD, 'py-[13px]')}>
                <HeadCell>{t('admin.access_requests.col.person')}</HeadCell>
                <HeadCell>{t('admin.access_requests.col.role')}</HeadCell>
                <HeadCell>{t('admin.access_requests.col.details')}</HeadCell>
                <HeadCell>{t('admin.access_requests.col.sent')}</HeadCell>
                <HeadCell end>{actionLabel}</HeadCell>
            </div>
            {rows.map((row) => (
                <Row key={row.id} row={row} viewer={viewer} />
            ))}
        </TableCard>
    );
}

/**
 * Business and Auditor access requests sent from the launcher (#616), newest first, for staff who
 * may act on them: Business requests for whoever onboards businesses, Auditor requests for whoever
 * verifies Audit Partners. Each open row opens the tool that grants the role, or declines the request
 * with the reason the person is sent (#620). A request leaves the open queue once the person holds a
 * membership of that role or staff decline it, and is kept below as handled, with that membership's
 * status or the decline and its reason.
 */
export default function AdminAccessRequests(props: AdminAccessRequestsProps) {
    const { t } = useTranslation();
    const open = props.requests.filter((row) => row.outcome === null);
    const handled = props.requests.filter((row) => row.outcome !== null);

    return (
        <AdminFrame section="access_requests" searchable={false} {...props}>
            <div className="mb-3.5">
                <CardTitle>{t('admin.access_requests.title')}</CardTitle>
                <p className="mt-[3px] text-[12px] text-rz-muted">
                    {t('admin.access_requests.caption')}
                </p>
            </div>
            <RequestTable
                label={t('admin.access_requests.table')}
                actionLabel={t('admin.access_requests.col.action')}
                rows={open}
                viewer={props.viewer}
                empty={
                    <EmptyState
                        title={t('admin.access_requests.empty_title')}
                        body={t('admin.access_requests.empty_body')}
                    />
                }
            />
            <div className="mt-6">
                <div className="mb-3.5">
                    <CardTitle>
                        {t('admin.access_requests.handled_title')}
                    </CardTitle>
                    <p className="mt-[3px] text-[12px] text-rz-muted">
                        {t('admin.access_requests.handled_caption')}
                    </p>
                </div>
                <RequestTable
                    label={t('admin.access_requests.handled_table')}
                    actionLabel={t('admin.access_requests.col.outcome')}
                    rows={handled}
                    viewer={props.viewer}
                    empty={
                        <EmptyState
                            title={t(
                                'admin.access_requests.handled_empty_title',
                            )}
                            body={t('admin.access_requests.handled_empty_body')}
                        />
                    }
                />
            </div>
        </AdminFrame>
    );
}
