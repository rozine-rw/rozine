import { Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { AdminFrame } from '@/components/admin/admin-frame';
import { Drawer, DrawerClose } from '@/components/admin/drawer';
import { ReasonStage } from '@/components/admin/reason-stage';
import { SearchEmpty } from '@/components/admin/search-empty';
import {
    CardTitle,
    Chip,
    EmptyState,
    EXPLAIN,
    HeadCell,
    KpiTile,
    Panel,
    ROW_RULE,
    TABLE_HEAD,
    TableCard,
    useStatFormatter,
} from '@/components/admin/ui';
import { FieldError } from '@/components/rozine/form';
import { useTranslation } from '@/hooks/use-translation';
import type { MessageCode } from '@/lib/i18n/types';
import { formatDate, formatDateTime } from '@/lib/rozine/format';
import { cn } from '@/lib/utils';
import type { RouteAction } from '@/types';
import type {
    AdminPersonalDataProps,
    PersonalDataDetail,
    PersonalDataKind,
    PersonalDataRow,
    PersonalDataStatus,
    StaffViewer,
    Tone,
} from '@/types/admin';

const GRID =
    'grid grid-cols-[minmax(0,1.4fr)_minmax(0,.9fr)_minmax(0,.8fr)_minmax(0,1.1fr)_minmax(90px,.6fr)] gap-3 px-5';

const INVENTORY_GRID =
    'grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1.2fr)] gap-3 px-5';

const STATUS_TONE: Record<PersonalDataStatus, Tone> = {
    received: 'amber',
    ready: 'blue',
    erased: 'green',
    refused: 'red',
};

const LATE = 'text-[#b3352a] dark:text-[#ff6b6f]';

const FIELD =
    'mt-1 w-full rounded-[11px] border border-rz-hairline bg-[#f7f9fd] px-[13px] py-[9px] text-[13px] text-rz-ink outline-none focus:border-rz-focus-border dark:bg-rz-field';

function Row({ row }: { row: PersonalDataRow }) {
    const { t, locale } = useTranslation();

    return (
        <div role="row" className={cn(GRID, ROW_RULE, 'items-center py-3')}>
            <span
                role="cell"
                className="text-[12.5px] font-semibold text-rz-ink"
            >
                {row.reference}
                <span className="mt-0.5 block text-[11px] font-medium text-rz-muted">
                    {row.person}
                </span>
            </span>
            <span role="cell" className="text-[12.5px] text-rz-body">
                {t(`admin.personal_data.kind.${row.kind}`)}
            </span>
            <span role="cell">
                <Chip tone={STATUS_TONE[row.status]}>
                    {t(`admin.personal_data.status.${row.status}`)}
                </Chip>
            </span>
            <span
                role="cell"
                className={cn(
                    'text-[12px] font-semibold',
                    row.overdue ? LATE : 'text-rz-slate',
                )}
            >
                {row.status === 'received'
                    ? t(
                          row.overdue
                              ? 'admin.personal_data.overdue'
                              : 'admin.personal_data.due',
                          { time: formatDate(row.due_at, locale) },
                      )
                    : t('admin.personal_data.answered')}
            </span>
            <div role="cell" className="flex justify-end">
                <Link
                    href={row.link}
                    preserveScroll
                    aria-label={t('admin.personal_data.open_named', {
                        reference: row.reference,
                    })}
                    className="shrink-0 rounded-lg border border-rz-hairline bg-rz-surface px-3 py-1.5 text-[11.5px] font-semibold text-rz-slate"
                >
                    {t('admin.personal_data.open')}
                </Link>
            </div>
        </div>
    );
}

/** Compliance logs a request the person made by e-mail, phone or letter. */
function LogForm({ action }: { action: RouteAction }) {
    const { t } = useTranslation();
    const form = useForm<{
        email: string;
        kind: PersonalDataKind;
        note: string;
    }>({ email: '', kind: 'export', note: '' });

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
        <details className="mb-4 rounded-[18px] border border-[#eaeef6] bg-rz-surface px-5 py-4 dark:border-rz-border">
            <summary className="cursor-pointer text-[13px] font-semibold text-rz-ink">
                {t('admin.personal_data.log.title')}
            </summary>
            <form
                onSubmit={submit}
                aria-label={t('admin.personal_data.log.title')}
                className="mt-3 grid gap-3 lg:grid-cols-2"
            >
                <p
                    className={cn(
                        'text-[12px] leading-normal lg:col-span-2',
                        EXPLAIN,
                    )}
                >
                    {t('admin.personal_data.log.hint')}
                </p>
                <label className="text-[12px] font-semibold text-rz-slate">
                    {t('admin.personal_data.log.email')}
                    <input
                        type="email"
                        required
                        value={form.data.email}
                        onChange={(event) =>
                            form.setData('email', event.target.value)
                        }
                        aria-invalid={
                            form.errors.email !== undefined || undefined
                        }
                        aria-describedby="personal-data-log-email-error"
                        className={FIELD}
                    />
                    <FieldError id="personal-data-log-email-error">
                        {form.errors.email}
                    </FieldError>
                </label>
                <label className="text-[12px] font-semibold text-rz-slate">
                    {t('admin.personal_data.log.kind')}
                    <select
                        value={form.data.kind}
                        onChange={(event) =>
                            form.setData(
                                'kind',
                                event.target.value as PersonalDataKind,
                            )
                        }
                        className={FIELD}
                    >
                        <option value="export">
                            {t('admin.personal_data.kind.export')}
                        </option>
                        <option value="erasure">
                            {t('admin.personal_data.kind.erasure')}
                        </option>
                    </select>
                </label>
                <label className="text-[12px] font-semibold text-rz-slate lg:col-span-2">
                    {t('admin.personal_data.log.note')}
                    <textarea
                        value={form.data.note}
                        onChange={(event) =>
                            form.setData('note', event.target.value)
                        }
                        placeholder={t(
                            'admin.personal_data.log.note_placeholder',
                        )}
                        aria-describedby="personal-data-log-note-error"
                        className={cn(FIELD, 'min-h-[70px] resize-y')}
                    />
                    <FieldError id="personal-data-log-note-error">
                        {form.errors.note}
                    </FieldError>
                </label>
                <div className="lg:col-span-2">
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="h-[40px] rounded-[11px] bg-rz-accent-fill px-[18px] text-[13px] font-bold text-white disabled:opacity-50"
                    >
                        {t('admin.personal_data.log.send')}
                    </button>
                </div>
            </form>
        </details>
    );
}

/** Complete: release the copy, or delete the data, after a second look. */
function CompleteStage({
    request,
    action,
}: {
    request: PersonalDataDetail;
    action: RouteAction;
}) {
    const { t } = useTranslation();
    const [confirming, setConfirming] = useState(false);
    const form = useForm<Record<string, never>>({});
    const key = request.kind === 'export' ? 'release' : 'erase';

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.transform(() => ({ request_id: crypto.randomUUID() }));
        form.post(action.url, { preserveScroll: true });
    };

    if (!confirming) {
        return (
            <button
                type="button"
                onClick={() => setConfirming(true)}
                className={cn(
                    'h-[42px] w-full rounded-[11px] text-[13.5px] font-bold text-white',
                    request.kind === 'export'
                        ? 'bg-rz-accent-fill'
                        : 'bg-[#e5484d]',
                )}
            >
                {t(`admin.personal_data.${key}.start`)}
            </button>
        );
    }

    return (
        <form
            onSubmit={submit}
            aria-label={t(`admin.personal_data.${key}.title`)}
            className="rounded-[15px] border-[1.5px] border-rz-hairline bg-rz-surface p-[18px]"
        >
            <div className="text-[15px] font-bold text-rz-ink">
                {t(`admin.personal_data.${key}.title`)}
            </div>
            <p className={cn('mt-[5px] text-[12.5px] leading-[1.55]', EXPLAIN)}>
                {t(`admin.personal_data.${key}.body`)}
            </p>
            <FieldError id="personal-data-complete-error">
                {(form.errors as Record<string, string | undefined>).reason}
            </FieldError>
            <div className="mt-3.5 flex gap-2.5">
                <button
                    type="button"
                    onClick={() => setConfirming(false)}
                    className="h-[42px] rounded-[11px] border border-rz-hairline bg-rz-surface px-[18px] text-[13px] font-semibold text-rz-slate"
                >
                    {t('admin.stage.cancel')}
                </button>
                <button
                    type="submit"
                    disabled={form.processing}
                    aria-describedby="personal-data-complete-error"
                    className={cn(
                        'h-[42px] flex-1 rounded-[11px] text-[13.5px] font-bold text-white disabled:opacity-50',
                        request.kind === 'export'
                            ? 'bg-rz-accent-fill'
                            : 'bg-[#e5484d]',
                    )}
                >
                    {t(`admin.personal_data.${key}.confirm`)}
                </button>
            </div>
        </form>
    );
}

function Outcome({ request }: { request: PersonalDataDetail }) {
    const { t, locale } = useTranslation();
    const when = (iso: string | null, format: typeof formatDate) =>
        iso === null ? '—' : format(iso, locale);

    return (
        <section
            aria-label={t('admin.personal_data.outcome')}
            className="flex flex-col gap-2 text-[12.5px] text-rz-body"
        >
            <p className="font-semibold text-rz-ink">
                {t('admin.personal_data.answered_by', {
                    actor: request.answered_by ?? '—',
                    time: when(request.answered_at, formatDateTime),
                })}
            </p>
            {request.reason !== null && (
                <p className="whitespace-pre-line">{request.reason}</p>
            )}
            {request.status === 'erased' && (
                <>
                    <p>
                        {t('admin.personal_data.erased_list', {
                            categories: request.erased
                                .map((key) =>
                                    t(`admin.personal_data.category.${key}`),
                                )
                                .join(', '),
                        })}
                    </p>
                    <p>
                        {t('admin.personal_data.kept_list', {
                            categories: request.kept
                                .map((key) =>
                                    t(`admin.personal_data.category.${key}`),
                                )
                                .join(', '),
                            time: when(request.kept_until, formatDate),
                        })}
                    </p>
                </>
            )}
        </section>
    );
}

function RequestDrawer({
    request,
    viewer,
}: {
    request: PersonalDataDetail;
    viewer: StaffViewer;
}) {
    const { t, locale } = useTranslation();
    const [refusing, setRefusing] = useState(false);
    const [requestId] = useState(() => crypto.randomUUID());

    return (
        <Drawer
            variant="page"
            label={t('admin.personal_data.drawer', {
                reference: request.reference,
            })}
            close={request.close}
        >
            <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#e2e8f4] bg-rz-surface px-5 py-4 dark:border-rz-border">
                <div className="min-w-0">
                    <h2 className="truncate text-[17px] font-bold text-rz-ink">
                        {request.reference} ·{' '}
                        {t(`admin.personal_data.kind.${request.kind}`)}
                    </h2>
                    <p className="mt-0.5 text-[12px] text-rz-muted">
                        {request.person.name} · {request.person.email}
                        {request.person.closed &&
                            ` · ${t('admin.personal_data.closed')}`}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                        <Chip tone={STATUS_TONE[request.status]}>
                            {t(`admin.personal_data.status.${request.status}`)}
                        </Chip>
                        {request.status === 'received' && (
                            <span
                                className={cn(
                                    'text-[11.5px] font-semibold',
                                    request.overdue ? LATE : 'text-rz-slate',
                                )}
                            >
                                {t(
                                    request.overdue
                                        ? 'admin.personal_data.overdue'
                                        : 'admin.personal_data.due',
                                    {
                                        time: formatDate(
                                            request.due_at,
                                            locale,
                                        ),
                                    },
                                )}
                            </span>
                        )}
                    </div>
                </div>
                <DrawerClose close={request.close} />
            </div>
            <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 py-4">
                <p className="text-[12.5px] text-rz-body">
                    {request.channel === 'staff'
                        ? t('admin.personal_data.logged_by', {
                              actor: request.logged_by ?? '—',
                              time: formatDateTime(request.received_at, locale),
                          })
                        : t('admin.personal_data.received_in_app', {
                              time: formatDateTime(request.received_at, locale),
                          })}
                </p>
                {request.note !== null && (
                    <p className="rounded-[11px] border border-rz-hairline px-3.5 py-2.5 text-[12.5px] whitespace-pre-line text-rz-ink">
                        {request.note}
                    </p>
                )}
                <a
                    href={request.copy.url}
                    download
                    className="self-start rounded-lg border border-rz-hairline bg-rz-surface px-3 py-1.5 text-[12px] font-semibold text-rz-accent-app-text"
                >
                    {t('admin.personal_data.copy')}
                </a>
                {request.blockers.length > 0 && (
                    <section
                        aria-label={t('admin.personal_data.blockers')}
                        className="rounded-[13px] border border-[#f7dcdd] bg-[#fff6f6] p-3.5 dark:border-rz-border dark:bg-rz-surface-muted"
                    >
                        <p className="text-[12.5px] font-semibold text-rz-ink">
                            {t('admin.personal_data.blockers')}
                        </p>
                        <ul className="mt-1.5 list-disc pl-5 text-[12px] text-rz-body">
                            {request.blockers.map((blocker) => (
                                <li key={blocker.code}>
                                    {t(
                                        `settings.close.role.${blocker.role}` as MessageCode,
                                    )}
                                    {': '}
                                    {t(
                                        `settings.close.blocker.${blocker.code}` as MessageCode,
                                    )}
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
                {request.status === 'received' ? (
                    <div className="flex flex-col gap-3">
                        {request.complete !== null && (
                            <CompleteStage
                                request={request}
                                action={request.complete}
                            />
                        )}
                        {request.refuse !== null &&
                            (refusing ? (
                                <ReasonStage
                                    title={t(
                                        'admin.personal_data.refuse.title',
                                    )}
                                    body={t('admin.personal_data.refuse.body')}
                                    cta={t(
                                        'admin.personal_data.refuse.confirm',
                                    )}
                                    placeholder={t(
                                        'admin.personal_data.refuse.placeholder',
                                    )}
                                    tone="red"
                                    action={request.refuse}
                                    viewer={viewer}
                                    payload={{ request_id: requestId }}
                                    onCancel={() => setRefusing(false)}
                                />
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => setRefusing(true)}
                                    className="h-[40px] rounded-[11px] border border-rz-hairline bg-rz-surface text-[13px] font-semibold text-rz-slate"
                                >
                                    {t('admin.personal_data.refuse.start')}
                                </button>
                            ))}
                    </div>
                ) : (
                    <Outcome request={request} />
                )}
            </div>
        </Drawer>
    );
}

/**
 * Personal data (BRS v4.2 OD-33, `staff-personal-data-v1`): every request for a copy of a person's
 * data or for its deletion, open ones first with their 30-day clock, and the inventory of what is
 * held, where, why and for how long. A request opens as a page where Compliance downloads the copy
 * to check it, releases it or deletes the data where retention allows, or refuses with a reason.
 */
export default function AdminPersonalData(props: AdminPersonalDataProps) {
    const { t } = useTranslation();
    const format = useStatFormatter();

    return (
        <AdminFrame
            section="personal_data"
            {...props}
            searchQuery={{ param: 'q', clears: ['request'] }}
            overlay={
                props.request && (
                    <RequestDrawer
                        key={props.request.id}
                        request={props.request}
                        viewer={props.viewer}
                    />
                )
            }
        >
            <div className="mb-4 grid grid-cols-3 gap-3 lg:gap-4">
                {props.stats.map((stat, index) => (
                    <KpiTile
                        key={stat.key}
                        index={index === 1 ? 7 : index}
                        label={t(`admin.personal_data.stats.${stat.key}`)}
                        value={format(stat.value)}
                    />
                ))}
            </div>
            <LogForm action={props.log} />
            <div className="mb-3.5">
                <CardTitle>{t('admin.personal_data.title')}</CardTitle>
                <p className="mt-[3px] text-[12px] text-rz-muted">
                    {t('admin.personal_data.caption', {
                        days: props.answer_days,
                    })}
                </p>
            </div>
            {props.requests.length === 0 && props.search !== '' && (
                <SearchEmpty section="personal_data" term={props.search} />
            )}
            <TableCard
                label={t('admin.personal_data.table')}
                minWidth="min-w-[680px]"
                empty={
                    props.requests.length === 0 &&
                    props.search === '' && (
                        <EmptyState
                            title={t('admin.personal_data.empty_title')}
                            body={t('admin.personal_data.empty_body')}
                        />
                    )
                }
            >
                <div role="row" className={cn(GRID, TABLE_HEAD, 'py-[13px]')}>
                    <HeadCell>
                        {t('admin.personal_data.col.reference')}
                    </HeadCell>
                    <HeadCell>{t('admin.personal_data.col.kind')}</HeadCell>
                    <HeadCell>{t('admin.personal_data.col.status')}</HeadCell>
                    <HeadCell>{t('admin.personal_data.col.clock')}</HeadCell>
                    <HeadCell end>{t('admin.personal_data.col.open')}</HeadCell>
                </div>
                {props.requests.map((row) => (
                    <Row key={row.id} row={row} />
                ))}
            </TableCard>
            <Panel
                label={t('admin.personal_data.inventory.title')}
                className="mt-6 p-0"
            >
                <div className="px-5 pt-4 pb-2">
                    <CardTitle>
                        {t('admin.personal_data.inventory.title')}
                    </CardTitle>
                    <p className="mt-[3px] text-[12px] text-rz-muted">
                        {t('admin.personal_data.inventory.caption', {
                            years: props.retention_years,
                        })}
                    </p>
                </div>
                <div
                    role="table"
                    aria-label={t('admin.personal_data.inventory.title')}
                >
                    <div
                        role="row"
                        className={cn(INVENTORY_GRID, TABLE_HEAD, 'py-[11px]')}
                    >
                        <HeadCell>
                            {t('admin.personal_data.inventory.what')}
                        </HeadCell>
                        <HeadCell>
                            {t('admin.personal_data.inventory.why')}
                        </HeadCell>
                        <HeadCell>
                            {t('admin.personal_data.inventory.how_long')}
                        </HeadCell>
                    </div>
                    {props.inventory.map((category) => (
                        <div
                            key={category.key}
                            role="row"
                            className={cn(INVENTORY_GRID, ROW_RULE, 'py-3')}
                        >
                            <span
                                role="cell"
                                className="text-[12.5px] font-semibold text-rz-ink"
                            >
                                {t(
                                    `admin.personal_data.category.${category.key}`,
                                )}
                                <span className="mt-0.5 block font-mono text-[10.5px] font-normal break-all text-rz-muted">
                                    {category.where.join(', ')}
                                </span>
                            </span>
                            <span
                                role="cell"
                                className="text-[12px] text-rz-body"
                            >
                                {t(
                                    `admin.personal_data.category_why.${category.key}`,
                                )}
                            </span>
                            <span
                                role="cell"
                                className="text-[12px] text-rz-body"
                            >
                                {category.on_erase === 'erase'
                                    ? t('admin.personal_data.retention.erase')
                                    : t('admin.personal_data.retention.keep', {
                                          years: props.retention_years,
                                      })}
                            </span>
                        </div>
                    ))}
                </div>
            </Panel>
        </AdminFrame>
    );
}
