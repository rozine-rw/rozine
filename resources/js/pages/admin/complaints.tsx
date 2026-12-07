import { Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { AdminFrame } from '@/components/admin/admin-frame';
import { Drawer, DrawerClose } from '@/components/admin/drawer';
import { SearchEmpty } from '@/components/admin/search-empty';
import {
    CardTitle,
    Chip,
    EmptyState,
    EXPLAIN,
    HeadCell,
    KpiTile,
    ROW_RULE,
    TABLE_HEAD,
    TableCard,
    useStatFormatter,
} from '@/components/admin/ui';
import { useTranslation } from '@/hooks/use-translation';
import { formatDateTime } from '@/lib/rozine/format';
import { cn } from '@/lib/utils';
import type {
    AdminComplaintsProps,
    ComplaintDetail,
    ComplaintEscalationLevel,
    ComplaintRow,
    ComplaintStatKey,
    ComplaintStatusKey,
    Tone,
} from '@/types/admin';

const GRID =
    'grid grid-cols-[minmax(0,1.5fr)_minmax(0,.9fr)_minmax(0,1.5fr)_minmax(100px,.7fr)] gap-3 px-5';

const STATUS_TONE: Record<ComplaintStatusKey, Tone> = {
    awaiting: 'amber',
    answered: 'blue',
    resolved: 'green',
};

/**
 * The chip's words: a complaint still waiting for an answer reads Acknowledged once staff have
 * acknowledged it, so the chip agrees with the drawer (QA #897).
 */
function statusCode(
    complaint: Pick<ComplaintRow, 'status' | 'acknowledged_at'>,
) {
    return complaint.status === 'awaiting' && complaint.acknowledged_at !== null
        ? ('admin.complaints.status.acknowledged' as const)
        : (`admin.complaints.status.${complaint.status}` as const);
}

/** Each tile keeps its accent whatever the order: past a clock reads in the red accent. */
const STAT_ACCENT: Record<ComplaintStatKey, number> = {
    unresolved: 0,
    awaiting: 2,
    late: 7,
};

/** The clock that matters next, or which clock it is past, in the server's words. */
function useClock(): (row: ComplaintRow | ComplaintDetail) => {
    text: string;
    late: boolean;
} {
    const { t, locale } = useTranslation();

    return (row) => {
        if (row.late !== null) {
            return { text: t(`admin.complaints.late.${row.late}`), late: true };
        }

        if (row.status === 'resolved') {
            return { text: t('admin.complaints.done'), late: false };
        }

        return row.acknowledged_at === null
            ? {
                  text: t('admin.complaints.acknowledge_by', {
                      time: formatDateTime(row.acknowledge_by, locale),
                  }),
                  late: false,
              }
            : {
                  text: t('admin.complaints.resolve_by', {
                      time: formatDateTime(row.resolve_by, locale),
                  }),
                  late: false,
              };
    };
}

function Row({ row }: { row: ComplaintRow }) {
    const { t } = useTranslation();
    const clock = useClock()(row);

    return (
        <div role="row" className={cn(GRID, ROW_RULE, 'items-center py-3')}>
            <span
                role="cell"
                className="text-[12.5px] font-semibold text-rz-ink"
            >
                {row.reference}
                <span className="mt-0.5 block text-[11px] font-medium text-rz-muted">
                    {row.customer} · {t(`admin.complaints.role.${row.role}`)}
                </span>
            </span>
            <span role="cell" className="flex flex-col items-start gap-1">
                <Chip tone={STATUS_TONE[row.status]}>{t(statusCode(row))}</Chip>
                {row.escalated_to !== null && (
                    <span className="text-[11px] font-semibold text-[#b3352a] dark:text-[#ff6b6f]">
                        {t('admin.complaints.escalated_to', {
                            level: t(
                                `admin.complaints.level.${row.escalated_to}`,
                            ),
                        })}
                    </span>
                )}
            </span>
            <span
                role="cell"
                className={cn(
                    'text-[12px] font-semibold',
                    clock.late
                        ? 'text-[#b3352a] dark:text-[#ff6b6f]'
                        : 'text-rz-slate',
                )}
            >
                {clock.text}
            </span>
            <div role="cell" className="flex justify-end">
                <Link
                    href={row.link}
                    preserveScroll
                    aria-label={t('admin.complaints.open_named', {
                        reference: row.reference,
                    })}
                    className="shrink-0 rounded-lg border border-rz-hairline bg-rz-surface px-3 py-1.5 text-[11.5px] font-semibold text-rz-slate"
                >
                    {t('admin.complaints.open')}
                </Link>
            </div>
        </div>
    );
}

/** The answer form: the text, whether it resolves the complaint, and a fresh `request_id`. */
function AnswerForm({ action }: { action: { url: string } }) {
    const { t } = useTranslation();
    const form = useForm<{ body: string; resolves: boolean }>({
        body: '',
        resolves: false,
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.transform((data) => ({
            ...data,
            request_id: crypto.randomUUID(),
        }));
        form.post(action.url, {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    };

    return (
        <form
            onSubmit={submit}
            className="shrink-0 border-t border-[#e2e8f4] bg-rz-surface px-5 py-4 dark:border-rz-border"
        >
            <label
                htmlFor="complaint-answer"
                className="text-[11px] font-bold tracking-[.04em] text-rz-slate uppercase"
            >
                {t('admin.complaints.answer.label')}
            </label>
            <textarea
                id="complaint-answer"
                rows={3}
                value={form.data.body}
                onChange={(event) => form.setData('body', event.target.value)}
                placeholder={t('admin.complaints.answer.placeholder')}
                aria-invalid={form.errors.body !== undefined || undefined}
                className="mt-1.5 box-border w-full resize-none rounded-xl border border-rz-hairline bg-[#f8fafc] px-3 py-2.5 text-[13px] text-rz-ink outline-none dark:bg-rz-surface-sunken"
            />
            {form.errors.body !== undefined && (
                <p
                    role="alert"
                    className="mt-1 text-[12px] font-semibold text-[#b3352a] dark:text-rz-danger-text"
                >
                    {form.errors.body}
                </p>
            )}
            <label className="mt-2.5 flex items-center gap-2 text-[12.5px] font-semibold text-rz-ink">
                <input
                    type="checkbox"
                    checked={form.data.resolves}
                    onChange={(event) =>
                        form.setData('resolves', event.target.checked)
                    }
                    className="size-4"
                />
                {t('admin.complaints.answer.resolves')}
            </label>
            <div className="mt-3 flex items-center justify-between gap-3">
                <p className={cn('text-[11.5px]', EXPLAIN)}>
                    {t('admin.complaints.answer.hint')}
                </p>
                <button
                    type="submit"
                    disabled={form.processing}
                    className="shrink-0 rounded-[10px] bg-[#1e3aff] px-4 py-2 text-[12.5px] font-bold text-white disabled:opacity-60"
                >
                    {t('admin.complaints.answer.send')}
                </button>
            </div>
        </form>
    );
}

/** Acknowledge as its own step: the customer is told it was received, and the 4-hour clock stops. */
function AcknowledgeButton({ action }: { action: { url: string } }) {
    const { t } = useTranslation();
    const form = useForm<Record<string, never>>({});
    const errors = form.errors as Record<string, string | undefined>;

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.transform(() => ({ request_id: crypto.randomUUID() }));
        form.post(action.url, { preserveScroll: true });
    };

    return (
        <form onSubmit={submit} className="flex flex-col gap-1">
            <div className="flex items-center gap-3">
                <button
                    type="submit"
                    disabled={form.processing}
                    className="shrink-0 rounded-[10px] bg-[#1e3aff] px-3.5 py-1.5 text-[12px] font-bold text-white disabled:opacity-60"
                >
                    {t('admin.complaints.acknowledge.send')}
                </button>
                <p className={cn('text-[11.5px]', EXPLAIN)}>
                    {t('admin.complaints.acknowledge.hint')}
                </p>
            </div>
            {errors.acknowledge !== undefined && (
                <p
                    role="alert"
                    className="text-[12px] font-semibold text-[#b3352a] dark:text-rz-danger-text"
                >
                    {errors.acknowledge}
                </p>
            )}
        </form>
    );
}

/** Escalate to the next level it has not reached, with the reason recorded under the staff member's name. */
function EscalateForm({
    action,
}: {
    action: { url: string; levels: ComplaintEscalationLevel[] };
}) {
    const { t } = useTranslation();
    const form = useForm<{ level: ComplaintEscalationLevel; reason: string }>({
        level: action.levels[0],
        reason: '',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.transform((data) => ({
            ...data,
            request_id: crypto.randomUUID(),
        }));
        form.post(action.url, {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    };

    return (
        <details className="group rounded-xl border border-rz-hairline px-3 py-2">
            <summary className="cursor-pointer text-[12px] font-bold text-rz-ink">
                {t('admin.complaints.escalate.title')}
            </summary>
            <form onSubmit={submit} className="mt-2 flex flex-col gap-2">
                <label className="flex flex-col gap-1 text-[11px] font-bold tracking-[.04em] text-rz-slate uppercase">
                    {t('admin.complaints.escalate.level')}
                    <select
                        value={form.data.level}
                        onChange={(event) =>
                            form.setData(
                                'level',
                                event.target.value as ComplaintEscalationLevel,
                            )
                        }
                        className="rounded-lg border border-rz-hairline bg-rz-surface px-2.5 py-1.5 text-[12.5px] font-semibold tracking-normal text-rz-ink normal-case"
                    >
                        {action.levels.map((level) => (
                            <option key={level} value={level}>
                                {t(`admin.complaints.level.${level}`)}
                            </option>
                        ))}
                    </select>
                </label>
                <label
                    htmlFor="complaint-escalation-reason"
                    className="text-[11px] font-bold tracking-[.04em] text-rz-slate uppercase"
                >
                    {t('admin.complaints.escalate.reason')}
                </label>
                <textarea
                    id="complaint-escalation-reason"
                    rows={2}
                    value={form.data.reason}
                    onChange={(event) =>
                        form.setData('reason', event.target.value)
                    }
                    placeholder={t('admin.complaints.escalate.placeholder')}
                    aria-invalid={form.errors.reason !== undefined || undefined}
                    className="box-border w-full resize-none rounded-xl border border-rz-hairline bg-[#f8fafc] px-3 py-2 text-[13px] text-rz-ink outline-none dark:bg-rz-surface-sunken"
                />
                {(form.errors.reason ?? form.errors.level) !== undefined && (
                    <p
                        role="alert"
                        className="text-[12px] font-semibold text-[#b3352a] dark:text-rz-danger-text"
                    >
                        {form.errors.reason ?? form.errors.level}
                    </p>
                )}
                <div className="flex items-center justify-between gap-3">
                    <p className={cn('text-[11.5px]', EXPLAIN)}>
                        {t('admin.complaints.escalate.hint')}
                    </p>
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="shrink-0 rounded-[10px] bg-[#b3352a] px-3.5 py-1.5 text-[12px] font-bold text-white disabled:opacity-60"
                    >
                        {t('admin.complaints.escalate.send')}
                    </button>
                </div>
            </form>
        </details>
    );
}

function ComplaintDrawer({ complaint }: { complaint: ComplaintDetail }) {
    const { t, locale } = useTranslation();
    const clock = useClock()(complaint);

    return (
        <Drawer
            label={t('admin.complaints.drawer', {
                reference: complaint.reference,
            })}
            close={complaint.close}
        >
            <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#e2e8f4] bg-rz-surface px-5 py-4 dark:border-rz-border">
                <div className="min-w-0">
                    <h2 className="truncate text-[17px] font-bold text-rz-ink">
                        {complaint.reference}
                    </h2>
                    <p className="mt-0.5 text-[12px] text-rz-muted">
                        {complaint.customer} ·{' '}
                        {t(`admin.complaints.role.${complaint.role}`)}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                        <Chip tone={STATUS_TONE[complaint.status]}>
                            {t(statusCode(complaint))}
                        </Chip>
                        <span
                            className={cn(
                                'text-[11.5px] font-semibold',
                                clock.late
                                    ? 'text-[#b3352a] dark:text-[#ff6b6f]'
                                    : 'text-rz-slate',
                            )}
                        >
                            {clock.text}
                        </span>
                    </div>
                    {complaint.acknowledged_at !== null && (
                        <p className="mt-1.5 text-[11.5px] text-rz-muted">
                            {t('admin.complaints.acknowledged_at', {
                                time: formatDateTime(
                                    complaint.acknowledged_at,
                                    locale,
                                ),
                            })}
                        </p>
                    )}
                </div>
                <DrawerClose close={complaint.close} />
            </div>
            {(complaint.escalations.length > 0 ||
                complaint.acknowledge !== null ||
                complaint.escalate !== null) && (
                <div className="flex shrink-0 flex-col gap-2.5 border-b border-[#e2e8f4] px-5 py-3 dark:border-rz-border">
                    {complaint.escalations.length > 0 && (
                        <section aria-label={t('admin.complaints.escalations')}>
                            <ul className="flex flex-col gap-1.5">
                                {complaint.escalations.map((escalation) => (
                                    <li
                                        key={escalation.level}
                                        className="text-[12px] text-rz-ink"
                                    >
                                        <span className="font-semibold text-[#b3352a] dark:text-[#ff6b6f]">
                                            {t('admin.complaints.escalation', {
                                                actor: escalation.actor,
                                                level: t(
                                                    `admin.complaints.level.${escalation.level}`,
                                                ),
                                                time: formatDateTime(
                                                    escalation.at,
                                                    locale,
                                                ),
                                            })}
                                        </span>
                                        <span className="mt-0.5 block whitespace-pre-line text-rz-slate">
                                            {escalation.reason}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                    {complaint.acknowledge !== null && (
                        <AcknowledgeButton action={complaint.acknowledge} />
                    )}
                    {complaint.escalate !== null && (
                        <EscalateForm
                            key={complaint.escalations.length}
                            action={complaint.escalate}
                        />
                    )}
                </div>
            )}
            <ol className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-5 py-4">
                {complaint.messages.map((message) => (
                    <li
                        key={message.id}
                        className={cn(
                            'flex flex-col',
                            message.author === 'staff'
                                ? 'items-end'
                                : 'items-start',
                        )}
                    >
                        <span className="mb-1 text-[10.5px] font-semibold text-rz-muted">
                            {t(
                                `admin.complaints.from.${message.resolves ? 'resolution' : message.author}`,
                                { time: formatDateTime(message.at, locale) },
                            )}
                        </span>
                        <p
                            className={cn(
                                'max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-normal whitespace-pre-line',
                                message.author === 'staff'
                                    ? 'bg-[#1e3aff] text-white'
                                    : 'border border-rz-hairline bg-rz-surface text-rz-ink',
                            )}
                        >
                            {message.body}
                        </p>
                    </li>
                ))}
            </ol>
            {complaint.answer === null ? (
                <p className="shrink-0 border-t border-[#e2e8f4] px-5 py-4 text-[12.5px] text-rz-muted dark:border-rz-border">
                    {t('admin.complaints.closed')}
                </p>
            ) : (
                <AnswerForm
                    key={complaint.messages.length}
                    action={complaint.answer}
                />
            )}
        </Drawer>
    );
}

/**
 * Complaints (BRS v4.1 CMP-R03, `staff-complaints-v1`): every complaint with its reference, the
 * customer, its status and the clock that matters next, or the one it is past; the figures are the
 * server's. A complaint opens in the drawer with its conversation, where staff holding
 * `complaints.answer` acknowledge, answer and escalate it, and an answer marked as the resolution
 * closes it.
 */
export default function AdminComplaints(props: AdminComplaintsProps) {
    const { t } = useTranslation();
    const format = useStatFormatter();

    return (
        <AdminFrame
            section="complaints"
            {...props}
            searchQuery={{ param: 'q', clears: ['complaint'] }}
            overlay={
                props.complaint && (
                    <ComplaintDrawer
                        key={props.complaint.id}
                        complaint={props.complaint}
                    />
                )
            }
        >
            <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-4">
                {props.stats.map((stat) => (
                    <KpiTile
                        key={stat.key}
                        index={STAT_ACCENT[stat.key]}
                        label={t(`admin.complaints.stats.${stat.key}`)}
                        value={format(stat.value)}
                    />
                ))}
            </div>
            <div className="mb-3.5">
                <CardTitle>{t('admin.complaints.title')}</CardTitle>
                <p className="mt-[3px] text-[12px] text-rz-muted">
                    {t('admin.complaints.caption')}
                </p>
            </div>
            {props.complaints.length === 0 && props.search !== '' && (
                <SearchEmpty section="complaints" term={props.search} />
            )}
            <TableCard
                label={t('admin.complaints.table')}
                minWidth="min-w-[640px]"
                empty={
                    props.complaints.length === 0 &&
                    props.search === '' && (
                        <EmptyState
                            title={t('admin.complaints.empty_title')}
                            body={t('admin.complaints.empty_body')}
                        />
                    )
                }
            >
                <div role="row" className={cn(GRID, TABLE_HEAD, 'py-[13px]')}>
                    <HeadCell>{t('admin.complaints.col.reference')}</HeadCell>
                    <HeadCell>{t('admin.complaints.col.status')}</HeadCell>
                    <HeadCell>{t('admin.complaints.col.clock')}</HeadCell>
                    <HeadCell end>{t('admin.complaints.col.open')}</HeadCell>
                </div>
                {props.complaints.map((row) => (
                    <Row key={row.id} row={row} />
                ))}
            </TableCard>
        </AdminFrame>
    );
}
