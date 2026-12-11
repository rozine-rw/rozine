import { Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { AdminFrame } from '@/components/admin/admin-frame';
import { HandlePanel } from '@/components/admin/exception-handling';
import { SearchEmpty } from '@/components/admin/search-empty';
import {
    CardTitle,
    Chip,
    EmptyState,
    HeadCell,
    ROW_RULE,
    SegmentedChips,
    ShowMoreLink,
    TABLE_HEAD,
    TONE_TEXT,
    TableCard,
} from '@/components/admin/ui';
import { FieldError } from '@/components/rozine/form';
import { useTranslation } from '@/hooks/use-translation';
import { formatDateTime, formatRwf } from '@/lib/rozine/format';
import { cn } from '@/lib/utils';
import type {
    AdminExceptionsProps,
    ExceptionItem,
    ExceptionKind,
    StaffViewer,
    Tone,
} from '@/types/admin';

const GRID =
    'grid grid-cols-[minmax(0,1.1fr)_minmax(0,.8fr)_minmax(0,2.4fr)_minmax(0,1fr)_minmax(0,1.3fr)_minmax(90px,.7fr)] gap-3 px-5';

const KIND_TONE: Record<ExceptionKind, Tone> = {
    arrears: 'red',
    halt: 'purple',
    variance: 'amber',
    audit: 'blue',
    complaint: 'green',
    cart_release: 'red',
    disbursement: 'amber',
    screening: 'red',
};

/**
 * Retries a stuck cart release (`cart.releases.resolve`): one request releases every line of the
 * cart together. The server says why it could not, on the row.
 */
function RetryRelease({
    item,
    action,
}: {
    item: ExceptionItem;
    action: NonNullable<ExceptionItem['retry']>;
}) {
    const { t } = useTranslation();
    const form = useForm({ request_id: crypto.randomUUID() });
    const errorId = `retry-error-${item.id}`;

    return (
        <form
            onSubmit={(event) => {
                event.preventDefault();
                form.post(action.url, { preserveScroll: true });
            }}
            className="flex flex-col items-end gap-1"
        >
            <button
                type="submit"
                disabled={form.processing}
                aria-label={t('admin.exceptions.retry_named', {
                    reference: item.reference,
                })}
                aria-describedby={errorId}
                className="shrink-0 rounded-lg bg-[#1e3aff] px-3 py-1.5 text-[11.5px] font-semibold text-white disabled:opacity-50"
            >
                {form.processing
                    ? t('admin.exceptions.retrying')
                    : t('admin.exceptions.retry')}
            </button>
            <FieldError id={errorId}>{form.errors.request_id}</FieldError>
        </form>
    );
}

/** One exception; its deadline is overdue against the server's clock, so a render is stable. */
function Row({
    item,
    viewer,
    now,
}: {
    item: ExceptionItem;
    viewer: StaffViewer;
    now: string;
}) {
    const { t, locale } = useTranslation();
    const [handling, setHandling] = useState(false);
    const overdue =
        item.deadline !== null && Date.parse(item.deadline) < Date.parse(now);

    return (
        <>
            <div
                role="row"
                className={cn(GRID, ROW_RULE, 'items-center py-3.5')}
            >
                <span
                    role="cell"
                    className="font-mono text-[12px] text-rz-body"
                >
                    {item.reference}
                </span>
                <span role="cell">
                    <Chip tone={KIND_TONE[item.kind]}>
                        {t(`admin.exceptions.kind.${item.kind}`)}
                    </Chip>
                </span>
                <span
                    role="cell"
                    className="text-[12.5px] font-semibold text-rz-ink"
                >
                    {item.note_title === null
                        ? item.subject.label
                        : `${item.subject.label} · ${item.note_title}`}
                    <span className="mt-0.5 block text-[11px] font-medium text-rz-muted">
                        {item.description}
                        {item.dpd !== null &&
                            ` · ${t('admin.exceptions.dpd', { count: item.dpd })}`}
                    </span>
                </span>
                <span
                    role="cell"
                    className={cn(
                        'text-[12.5px] font-bold',
                        item.amount === null ? 'text-rz-body' : TONE_TEXT.red,
                    )}
                >
                    {item.amount === null ? '—' : formatRwf(item.amount)}
                </span>
                <span role="cell" className="text-[12px] text-rz-body">
                    {t('admin.exceptions.age', { count: item.age_days })}
                    <span
                        className={cn(
                            'block text-[11px] font-semibold',
                            item.owner === null
                                ? TONE_TEXT.amber
                                : 'text-rz-muted',
                        )}
                    >
                        {item.owner === null
                            ? t('admin.today.breaks.unassigned')
                            : t('admin.today.breaks.owner', {
                                  name: item.owner.actor,
                              })}
                    </span>
                    {item.deadline !== null && (
                        <span
                            className={cn(
                                'block text-[11px] font-semibold',
                                overdue ? TONE_TEXT.red : 'text-rz-muted',
                            )}
                        >
                            {/* A raise waiting for its payout says when it was funded (QA #1033). */}
                            {t(
                                item.kind === 'disbursement'
                                    ? 'admin.exceptions.funded_on'
                                    : overdue
                                      ? 'admin.exceptions.overdue_since'
                                      : 'admin.exceptions.due',
                                { time: formatDateTime(item.deadline, locale) },
                            )}
                        </span>
                    )}
                    {item.escalation !== null && (
                        <span
                            className={cn(
                                'block text-[11px] font-semibold',
                                TONE_TEXT.red,
                            )}
                            title={item.escalation.reason ?? undefined}
                        >
                            {t('admin.exceptions.escalated', {
                                name: item.escalation.actor,
                            })}
                        </span>
                    )}
                </span>
                <div
                    role="cell"
                    className="flex flex-wrap items-start justify-end gap-2"
                >
                    {item.actions !== null && (
                        <button
                            type="button"
                            onClick={() => setHandling((shown) => !shown)}
                            aria-expanded={handling}
                            aria-label={t('admin.exceptions.handle_named', {
                                reference: item.reference,
                            })}
                            className="shrink-0 rounded-lg border border-rz-hairline bg-rz-surface px-3 py-1.5 text-[11.5px] font-semibold text-rz-slate"
                        >
                            {t('admin.exceptions.handle')}
                        </button>
                    )}
                    {item.retry !== null && (
                        <RetryRelease item={item} action={item.retry} />
                    )}
                    {item.link !== null && (
                        <Link
                            href={item.link}
                            aria-label={t('admin.exceptions.open_named', {
                                reference: item.reference,
                            })}
                            className="shrink-0 rounded-lg border border-rz-hairline bg-rz-surface px-3 py-1.5 text-[11.5px] font-semibold text-rz-slate"
                        >
                            {t('admin.disbursements.action.open')}
                        </Link>
                    )}
                </div>
            </div>
            {handling && item.actions !== null && (
                <HandlePanel
                    item={item}
                    actions={item.actions}
                    viewer={viewer}
                />
            )}
        </>
    );
}

/**
 * Exceptions (MVP-ADMIN-SCR-06, `staff-exceptions-v1`): every open exception, aged, with its
 * deadline, owner and latest escalation, each linking to its record where the viewer may open it.
 * The counts and filters are the server's. Handle opens the row's panel (#813; BRS ADM-R04,
 * LED-R05): assign an owner, escalate with a reason and, for a variance, halt or overdue audit,
 * resolve with a written resolution, which closes it.
 */
export default function AdminExceptions(props: AdminExceptionsProps) {
    const { t } = useTranslation();
    const filtered = [...props.chips, ...(props.owners ?? [])].some(
        (chip) => chip.active && chip.key !== 'all',
    );

    return (
        <AdminFrame section="exceptions" {...props}>
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                        <CardTitle>{t('admin.exceptions.title')}</CardTitle>
                        {(['open', 'unassigned'] as const).map(
                            (key) =>
                                props.counts[key] > 0 && (
                                    <span
                                        key={key}
                                        className={cn(
                                            'rounded-lg border px-2.5 py-1 text-[11.5px] font-semibold',
                                            key === 'unassigned'
                                                ? 'border-[#fdd9da] bg-[rgba(229,72,77,.08)] text-[#c4373c] dark:border-rz-border dark:text-[#ff6b6f]'
                                                : 'border-rz-hairline bg-rz-surface text-rz-slate',
                                        )}
                                    >
                                        {t(`admin.exceptions.count.${key}`, {
                                            count: props.counts[key],
                                        })}
                                    </span>
                                ),
                        )}
                    </div>
                    <p className="mt-[3px] text-[12px] text-rz-muted">
                        {t('admin.exceptions.caption')}
                    </p>
                </div>
                {props.owners && (
                    <SegmentedChips
                        label={t('admin.exceptions.owner_filter')}
                        chips={props.owners.map((owner) => ({
                            ...owner,
                            label: t(`admin.exceptions.owner.${owner.key}`),
                        }))}
                    />
                )}
                {props.chips.length > 0 && (
                    <SegmentedChips
                        label={t('admin.exceptions.filter')}
                        chips={props.chips.map((chip) => ({
                            ...chip,
                            label:
                                chip.key === 'all'
                                    ? t('admin.exceptions.chip.all')
                                    : t(`admin.exceptions.kind.${chip.key}`),
                        }))}
                    />
                )}
            </div>
            {props.exceptions.length === 0 && props.search !== '' && (
                <SearchEmpty section="exceptions" term={props.search} />
            )}
            <TableCard
                label={t('admin.exceptions.table')}
                minWidth="min-w-[920px]"
                footer={
                    <>
                        {/* Outside the table's scroller, so it stays centred on a phone. */}
                        {props.exceptions.length === 0 &&
                            (filtered ? (
                                <EmptyState
                                    title={t('admin.exceptions.filtered_title')}
                                    body={t('admin.exceptions.filtered_body')}
                                />
                            ) : (
                                <EmptyState
                                    title={t('admin.exceptions.empty_title')}
                                    body={t('admin.exceptions.empty_body')}
                                />
                            ))}
                        {props.pagination.next !== null && (
                            <ShowMoreLink link={props.pagination.next}>
                                {t('admin.exceptions.more')}
                            </ShowMoreLink>
                        )}
                    </>
                }
            >
                <div role="row" className={cn(GRID, TABLE_HEAD, 'py-[13px]')}>
                    <HeadCell>{t('admin.exceptions.col.reference')}</HeadCell>
                    <HeadCell>{t('admin.exceptions.col.kind')}</HeadCell>
                    <HeadCell>{t('admin.exceptions.col.subject')}</HeadCell>
                    <HeadCell>{t('admin.exceptions.col.amount')}</HeadCell>
                    <HeadCell>{t('admin.exceptions.col.owner')}</HeadCell>
                    <HeadCell end>{t('admin.exceptions.col.open')}</HeadCell>
                </div>
                {props.exceptions.map((item) => (
                    <Row
                        key={`${item.kind}:${item.id}`}
                        item={item}
                        viewer={props.viewer}
                        now={props.server_time}
                    />
                ))}
            </TableCard>
        </AdminFrame>
    );
}
