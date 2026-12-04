import { Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { AuditDeclaration } from '@/components/admin/parties/independence';
import { Chip, EXPLAIN } from '@/components/admin/ui';
import { FieldError } from '@/components/rozine/form';
import { useTranslation } from '@/hooks/use-translation';
import { formatDateTime } from '@/lib/rozine/format';
import { cn } from '@/lib/utils';
import type {
    BusinessAudit,
    StaffViewer,
    StatementReview,
} from '@/types/admin';
import type { FlashVisit } from '@/types/auditor';
import type { RouteAction } from '@/types/routing';

type Engagement = NonNullable<BusinessAudit['engagement']>;

const VISIT_TONE = {
    pass: 'green',
    concern: 'amber',
    fail: 'red',
    no_access: 'red',
} as const;

/**
 * The latest on-site Flash audit visit: the step it is on or its sealed outcome, when the partner
 * checked in, what they found, and the photos they took at the premises.
 */
function FlashVisitSummary({
    visit,
    earlier = false,
}: {
    visit: FlashVisit;
    earlier?: boolean;
}) {
    const { t, locale } = useTranslation();
    const at = (value: string) => formatDateTime(value, locale);

    return (
        <div
            className={cn(
                earlier ? 'mt-2' : 'mt-4 border-t border-rz-hairline pt-3',
            )}
        >
            <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] font-semibold text-rz-ink">
                    {t(
                        earlier
                            ? 'admin.parties.audit.visit.earlier_title'
                            : 'admin.parties.audit.visit.title',
                    )}
                </span>
                {visit.outcome !== null && visit.step === 'sealed' ? (
                    <Chip tone={VISIT_TONE[visit.outcome]}>
                        {t(`auditor.visit.outcome.${visit.outcome}`)}
                    </Chip>
                ) : (
                    <Chip tone="blue">
                        {t(`auditor.visit.step.${visit.step}`)}
                    </Chip>
                )}
            </div>
            <ul className={cn('mt-1.5 text-[12px] leading-[1.6]', EXPLAIN)}>
                {visit.timeline.map((entry) => (
                    <li key={entry.step}>
                        {t(`admin.parties.audit.visit.event.${entry.step}`, {
                            date: at(entry.at),
                        })}
                    </li>
                ))}
            </ul>
            <FieldworkLines visit={visit} />
            {visit.findings !== null && visit.findings.summary !== '' && (
                <p className="mt-1.5 text-[12.5px] leading-[1.5] whitespace-pre-line text-rz-ink">
                    {visit.findings.summary}
                </p>
            )}
            {visit.no_access !== null && (
                <p className="mt-1.5 text-[12.5px] leading-[1.5] text-[#b3352a] dark:text-[#ff6b6f]">
                    {t(`auditor.visit.no_access.${visit.no_access.reason}`)}:{' '}
                    {visit.no_access.note}
                </p>
            )}
            {visit.photos.length > 0 && (
                <ul className="mt-2 grid grid-cols-4 gap-1.5">
                    {visit.photos.map((photo) => (
                        <li key={photo.id}>
                            <a
                                href={photo.url}
                                target="_blank"
                                rel="noreferrer"
                                className="block overflow-hidden rounded-lg border border-rz-hairline"
                            >
                                <img
                                    src={photo.url}
                                    alt={t('auditor.visit.photos.alt', {
                                        label: t(
                                            `auditor.visit.photo.${photo.label}`,
                                        ),
                                        time: at(photo.captured_at),
                                    })}
                                    loading="lazy"
                                    className="aspect-square w-full object-cover"
                                />
                            </a>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

/** The partner's stock count and ledger check, each on its own line, as recorded at the premises. */
function FieldworkLines({ visit }: { visit: FlashVisit }) {
    const { t } = useTranslation();
    const { fieldwork, difference } = visit;
    const rwf = (amount: string) =>
        `RWF ${amount.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;

    if (fieldwork.stock_counted === null && fieldwork.ledgers === null) {
        return null;
    }

    return (
        <dl className="mt-1.5 space-y-1 text-[12px] leading-[1.5]">
            {fieldwork.stock_counted !== null && (
                <div>
                    <dt className="inline font-semibold text-rz-ink">
                        {t('auditor.visit.stock.title')}:{' '}
                    </dt>
                    <dd className={cn('inline', EXPLAIN)}>
                        {t('admin.parties.audit.visit.stock', {
                            counted: rwf(fieldwork.stock_counted),
                            declared:
                                fieldwork.stock_declared === null
                                    ? '—'
                                    : rwf(fieldwork.stock_declared),
                            difference:
                                difference === null ? '—' : rwf(difference),
                        })}
                        {fieldwork.stock_note !== '' &&
                            ` · ${fieldwork.stock_note}`}
                    </dd>
                </div>
            )}
            {fieldwork.ledgers !== null && (
                <div>
                    <dt className="inline font-semibold text-rz-ink">
                        {t('auditor.visit.ledgers.title')}:{' '}
                    </dt>
                    <dd className={cn('inline', EXPLAIN)}>
                        {t(`auditor.visit.ledgers.${fieldwork.ledgers}`)}
                        {fieldwork.ledgers_note !== '' &&
                            ` · ${fieldwork.ledgers_note}`}
                    </dd>
                </div>
            )}
        </dl>
    );
}

/** What staff do after a failed visit: decide on the findings, then audit again. */
const FAIL_STEPS = [
    'admin.parties.audit.escalated.step_review',
    'admin.parties.audit.escalated.step_contact',
    'admin.parties.audit.escalated.step_restrict',
    'admin.parties.audit.escalated.step_again',
] as const;

/** What staff do after a visit that could not get in: find out why, then send a partner again. */
const NO_ACCESS_STEPS = [
    'admin.parties.audit.escalated.no_access_review',
    'admin.parties.audit.escalated.no_access_contact',
    'admin.parties.audit.escalated.no_access_again',
    'admin.parties.audit.escalated.no_access_restrict',
] as const;

/**
 * A sealed visit that failed, or that could not get in, leaves the business needing action even
 * though no audit is open: it reads as escalated, with what staff do next (#924).
 */
function EscalatedVisit({ visit }: { visit: FlashVisit }) {
    const { t } = useTranslation();

    return (
        <div
            role="alert"
            className="rounded-[10px] border border-[#f5c2c0] bg-[#fdf3f2] px-3 py-2.5 dark:border-[rgba(255,107,111,.3)] dark:bg-[rgba(255,107,111,.08)]"
        >
            <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] font-bold text-[#b3352a] dark:text-[#ff6b6f]">
                    {t('admin.parties.audit.escalated.title')}
                </span>
                <Chip tone="red">
                    {t('admin.parties.audit.escalated.chip')}
                </Chip>
            </div>
            <p className={cn('mt-1 text-[12px] leading-[1.5]', EXPLAIN)}>
                {t(
                    visit.outcome === 'no_access'
                        ? 'admin.parties.audit.escalated.no_access'
                        : 'admin.parties.audit.escalated.fail',
                )}
            </p>
            <p className="mt-2 text-[11.5px] font-bold text-rz-ink uppercase">
                {t('admin.parties.audit.escalated.next')}
            </p>
            <ol
                className={cn(
                    'mt-1 list-decimal pl-4 text-[12px] leading-[1.6]',
                    EXPLAIN,
                )}
            >
                {(visit.outcome === 'no_access'
                    ? NO_ACCESS_STEPS
                    : FAIL_STEPS
                ).map((step) => (
                    <li key={step}>{t(step)}</li>
                ))}
            </ol>
        </div>
    );
}

/** A sealed visit whose outcome needs staff to act. */
export const isEscalated = (
    visit: FlashVisit | null | undefined,
): visit is FlashVisit =>
    visit !== undefined &&
    visit !== null &&
    visit.step === 'sealed' &&
    (visit.outcome === 'fail' || visit.outcome === 'no_access');

/** Whether any of the Business's on-site visits, the latest or an earlier one, is a red flag. */
export const hasRedFlag = (audit: BusinessAudit | null | undefined): boolean =>
    isEscalated(audit?.visit) || (audit?.past_visits ?? []).some(isEscalated);

/** The Business's earlier on-site visits, each opening to its findings and photos (#924). */
function EarlierVisits({ visits }: { visits: FlashVisit[] }) {
    const { t, locale } = useTranslation();

    if (visits.length === 0) {
        return null;
    }

    return (
        <div className="mt-4 border-t border-rz-hairline pt-3">
            <p className="text-[13px] font-semibold text-rz-ink">
                {t('admin.parties.audit.visit.earlier', {
                    count: visits.length,
                })}
            </p>
            <ul className="mt-1.5 flex flex-col gap-1.5">
                {visits.map((visit, index) => (
                    <li key={visit.id ?? index}>
                        <details className="rounded-lg border border-rz-hairline px-3 py-2">
                            <summary className="cursor-pointer text-[12.5px] text-rz-ink">
                                {visit.outcome === null
                                    ? t(`auditor.visit.step.${visit.step}`)
                                    : t(
                                          `auditor.visit.outcome.${visit.outcome}`,
                                      )}
                                {visit.sealed_at !== null &&
                                    ` · ${formatDateTime(visit.sealed_at, locale)}`}
                            </summary>
                            <FlashVisitSummary visit={visit} earlier />
                        </details>
                    </li>
                ))}
            </ul>
        </div>
    );
}

const STATUS_TONE = {
    operations: 'amber',
    offered: 'blue',
    accepted: 'green',
    overdue: 'red',
} as const;

/** Where an open audit stands; a Flash audit past its 24-hour deadline reads overdue whatever its status. */
const statusOf = (engagement: Engagement) =>
    engagement.overdue ? 'overdue' : engagement.status;

type Command = 'flash' | 'redispatch' | 'withdraw' | 'close' | 'review';

/**
 * Why the command is needed, under the viewer's name. Each opening is one request, so a double or
 * delayed submit replays it; a redispatch also names the audit revision it answers, and a statement
 * review the readiness it answers.
 */
function AuditReasonForm({
    command,
    action,
    revision,
    binding,
    viewer,
    onCancel,
    onDone,
}: {
    command: Command;
    action: RouteAction;
    revision: number | null;
    binding?: Record<string, string | number>;
    viewer: StaffViewer;
    onCancel: () => void;
    /** The server accepted the command: the form closes and says what happened. */
    onDone: () => void;
}) {
    const { t } = useTranslation();
    const [requestId] = useState(() => crypto.randomUUID());
    const form = useForm<{
        reason: string;
        request_id: string;
        expected_revision?: number;
    }>({
        ...binding,
        reason: '',
        request_id: requestId,
        ...(revision === null ? {} : { expected_revision: revision }),
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post(action.url, { preserveScroll: true, onSuccess: onDone });
    };

    return (
        <form
            onSubmit={submit}
            aria-label={t(`admin.parties.audit.${command}.form`)}
            className="mt-3 rounded-[13px] border-[1.5px] border-[#1d9e75] bg-rz-surface p-4"
        >
            <p className={cn('text-[12.5px] leading-[1.55]', EXPLAIN)}>
                {t(`admin.parties.audit.${command}.form_body`)}
            </p>
            <label
                htmlFor={`audit-${command}-reason`}
                className="mt-2.5 block text-[11px] font-bold text-rz-slate"
            >
                {t('admin.parties.audit.field.reason')}
            </label>
            <textarea
                id={`audit-${command}-reason`}
                value={form.data.reason}
                onChange={(event) => form.setData('reason', event.target.value)}
                placeholder={t(`admin.parties.audit.${command}.placeholder`)}
                aria-invalid={form.errors.reason !== undefined || undefined}
                aria-describedby={`audit-${command}-reason-error`}
                className="mt-1 min-h-[70px] w-full resize-y rounded-[11px] border border-rz-hairline bg-[#f7f9fd] px-3 py-2.5 text-[13px] leading-[1.5] text-rz-ink outline-none placeholder:text-rz-placeholder focus:border-rz-focus-border focus:shadow-[0_0_0_3.5px_var(--rz-focus-ring)] dark:bg-rz-field"
            />
            <FieldError id={`audit-${command}-reason-error`}>
                {form.errors.reason}
            </FieldError>
            <p className="mt-2 flex items-center gap-1.5 text-[11.5px] text-rz-muted">
                <span className="size-1.5 shrink-0 rounded-full bg-[#1d9e75]" />
                {t('admin.stage.logged_as', {
                    name: viewer.name,
                    role: t(`admin.role.${viewer.role}`),
                })}
            </p>
            <div className="mt-3 flex gap-2.5">
                <button
                    type="button"
                    onClick={onCancel}
                    className="h-[40px] rounded-[11px] border border-rz-hairline bg-rz-surface px-4 text-[13px] font-semibold text-rz-slate"
                >
                    {t('admin.stage.cancel')}
                </button>
                <button
                    type="submit"
                    disabled={form.data.reason.trim() === '' || form.processing}
                    aria-busy={form.processing || undefined}
                    className="h-[40px] flex-1 rounded-[11px] bg-[#1d9e75] text-[13px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {t(`admin.parties.audit.${command}.cta`)}
                </button>
            </div>
        </form>
    );
}

type Partners = BusinessAudit['partners'];

/**
 * Where the panel's partner search and reason filter live: the page's query string, so the server
 * answers with the matching partners and a reload keeps them.
 */
function visitPartners(search: string, reason: string | null) {
    const query = new URLSearchParams(window.location.search);
    query.delete('partner_q');
    query.delete('partner_reason');

    if (search.trim() !== '') {
        query.set('partner_q', search.trim());
    }

    if (reason !== null) {
        query.set('partner_reason', reason);
    }

    router.get(
        `${window.location.pathname}${query.size > 0 ? `?${query.toString()}` : ''}`,
        {},
        { preserveState: true, preserveScroll: true, replace: true },
    );
}

/**
 * The Audit Partners who accept this Business's district, as counts and grouped reasons (Erastus, 4
 * Dec 2026): how many can take the audit now, how many can't and why, with a search. It lists the
 * partners who can take it, or the ones a search or reason picks, never everyone. Partners declare
 * their own independence before their first job here (BRS v4.1 AUD-R01).
 */
function NearbyPartners({ partners }: { partners: Partners }) {
    const { t } = useTranslation();
    const [search, setSearch] = useState(partners.search);
    const filtered = partners.search !== '' || partners.reason !== null;
    const submit = (event: FormEvent) => {
        event.preventDefault();
        visitPartners(search, partners.reason);
    };

    return (
        <div className="mt-4 border-t border-[#e3e9f3] pt-3 dark:border-rz-border">
            <h4 className="text-[11.5px] font-bold text-rz-slate">
                {t('admin.parties.audit.partners.title')}
            </h4>
            <p className="mt-1 text-[13px] font-semibold text-rz-ink">
                {t('admin.parties.audit.partners.counts', {
                    can: partners.can_take,
                    cannot: partners.cannot_take,
                })}
            </p>
            {partners.reasons.length > 0 && (
                <div
                    role="group"
                    aria-label={t('admin.parties.audit.partners.reasons')}
                    className="mt-2 flex flex-wrap gap-1.5"
                >
                    {partners.reasons.map((reason) => {
                        const active = partners.reason === reason.code;

                        return (
                            <button
                                key={reason.code}
                                type="button"
                                aria-pressed={active}
                                onClick={() =>
                                    visitPartners(
                                        partners.search,
                                        active ? null : reason.code,
                                    )
                                }
                                className={cn(
                                    'rounded-[9px] border px-2.5 py-1 text-left text-[11.5px] leading-[1.4] transition-colors',
                                    active
                                        ? 'border-[#a4521a] bg-[rgba(210,120,45,.14)] font-semibold text-[#a4521a] dark:border-[#f0a060] dark:text-[#f0a060]'
                                        : 'border-rz-hairline text-rz-slate hover:text-rz-ink',
                                )}
                            >
                                {t(
                                    `admin.parties.audit.blocker.${reason.code}`,
                                )}{' '}
                                <span className="font-bold">
                                    {reason.count}
                                </span>
                            </button>
                        );
                    })}
                </div>
            )}
            <form role="search" onSubmit={submit} className="mt-2.5 flex gap-2">
                <label htmlFor="audit-partner-search" className="sr-only">
                    {t('admin.parties.audit.partners.search')}
                </label>
                <input
                    id="audit-partner-search"
                    type="search"
                    value={search}
                    maxLength={120}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder={t('admin.parties.audit.partners.search')}
                    className="h-[36px] min-w-0 flex-1 rounded-[10px] border border-rz-hairline bg-[#f7f9fd] px-3 text-[13px] text-rz-ink outline-none focus:border-rz-focus-border dark:bg-rz-field"
                />
                <button
                    type="submit"
                    className="h-[36px] rounded-[10px] border border-rz-hairline px-3 text-[12.5px] font-semibold text-rz-slate"
                >
                    {t('admin.parties.audit.partners.find')}
                </button>
                {filtered && (
                    <button
                        type="button"
                        onClick={() => {
                            setSearch('');
                            visitPartners('', null);
                        }}
                        className="h-[36px] px-1 text-[12px] font-semibold text-[#157357] underline dark:text-rz-positive"
                    >
                        {t('admin.parties.audit.partners.clear')}
                    </button>
                )}
            </form>
            <p className={cn('mt-2 text-[11.5px] leading-[1.5]', EXPLAIN)}>
                {filtered
                    ? t('admin.parties.audit.partners.matched', {
                          shown: partners.items.length,
                          count: partners.matched,
                      })
                    : partners.can_take > 0
                      ? t('admin.parties.audit.partners.showing_can', {
                            shown: partners.items.length,
                            count: partners.can_take,
                        })
                      : t('admin.parties.audit.partners.pick_reason')}
            </p>
            {partners.items.length > 0 && (
                <ul className="mt-1">
                    {partners.items.map((partner) => (
                        <li key={partner.party_id} className="py-1.5">
                            <div className="flex items-center justify-between gap-3">
                                <span className="min-w-0 truncate text-[13px] text-rz-ink">
                                    {partner.name}
                                </span>
                                <Chip
                                    tone={
                                        partner.blockers.length === 0
                                            ? 'green'
                                            : 'amber'
                                    }
                                >
                                    {t(
                                        partner.blockers.length === 0
                                            ? 'admin.parties.audit.partners.can_take'
                                            : 'admin.parties.audit.partners.cannot_take',
                                    )}
                                </Chip>
                            </div>
                            {partner.blockers.length > 0 && (
                                <p
                                    className={cn(
                                        'mt-0.5 text-[12px] leading-[1.5]',
                                        EXPLAIN,
                                    )}
                                >
                                    {partner.blockers
                                        .map((blocker) =>
                                            t(
                                                `admin.parties.audit.blocker.${blocker}`,
                                            ),
                                        )
                                        .join(' · ')}
                                </p>
                            )}
                            <p className="mt-0.5 text-[11.5px] text-rz-muted">
                                {t(
                                    partner.declared
                                        ? 'admin.parties.audit.partners.declared'
                                        : 'admin.parties.audit.partners.first_time',
                                )}
                            </p>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

/** Hours and minutes left until the deadline, or null once it has passed. */
function timeLeft(deadline: string, now: number) {
    const ms = Date.parse(deadline) - now;

    if (ms <= 0) {
        return null;
    }

    const minutes = Math.floor(ms / 60000);

    return {
        hours: String(Math.floor(minutes / 60)),
        minutes: String(minutes % 60),
    };
}

/** The step where the audit stands with its partner: waiting, offered or accepted. */
function partnerStep(
    engagement: Engagement,
    at: (value: string) => string,
    t: ReturnType<typeof useTranslation>['t'],
) {
    if (
        engagement.status === 'accepted' &&
        engagement.partner !== null &&
        engagement.accepted_at !== null
    ) {
        return {
            done: true,
            text: t('admin.parties.audit.step.accepted', {
                name: engagement.partner,
                date: at(engagement.accepted_at),
            }),
        };
    }

    if (
        engagement.status === 'offered' &&
        engagement.partner !== null &&
        engagement.accept_by !== null
    ) {
        return {
            done: false,
            text: t('admin.parties.audit.step.offered', {
                name: engagement.partner,
                date: at(engagement.accept_by),
            }),
        };
    }

    return {
        done: false,
        text: t(
            engagement.status === 'operations'
                ? 'admin.parties.audit.step.waiting'
                : 'admin.parties.audit.step.accept_pending',
        ),
    };
}

/**
 * What happens next on an open audit (Erastus, 3 Dec 2026: admin must not be blind after requesting
 * one): when it was requested, who it is offered to and until when, who accepted it, and the report
 * deadline with the time left on a Flash audit's 24-hour clock (BRS v4.1 AUD-R07).
 */
function AuditTimeline({ engagement }: { engagement: Engagement }) {
    const { t, locale } = useTranslation();
    const [now] = useState(() => Date.now());
    const at = (value: string) => formatDateTime(value, locale);
    const left =
        engagement.due_at === null ? null : timeLeft(engagement.due_at, now);
    const steps = [
        {
            key: 'requested',
            done: true,
            text: t('admin.parties.audit.step.requested', {
                date: at(engagement.requested_at),
            }),
        },
        { key: 'partner', ...partnerStep(engagement, at, t) },
        {
            key: 'report',
            done: false,
            text:
                engagement.due_at === null
                    ? t('admin.parties.audit.step.report')
                    : t('admin.parties.audit.step.report_due', {
                          date: at(engagement.due_at),
                      }),
        },
    ];

    return (
        <div className="mt-3">
            <h4 className="text-[11.5px] font-bold text-rz-slate">
                {t('admin.parties.audit.next.title')}
            </h4>
            <ol className="mt-1.5 space-y-1.5">
                {steps.map((step) => (
                    <li
                        key={step.key}
                        className="flex items-start gap-2 text-[12.5px] leading-[1.5] text-rz-body"
                    >
                        <span
                            aria-hidden
                            className={cn(
                                'mt-[5px] size-2 shrink-0 rounded-full',
                                step.done
                                    ? 'bg-[#1d9e75]'
                                    : 'border border-rz-muted',
                            )}
                        />
                        {step.text}
                    </li>
                ))}
            </ol>
            {engagement.kind === 'flash' && engagement.due_at !== null && (
                <p
                    className={cn(
                        'mt-2 text-[12.5px] font-semibold',
                        left === null
                            ? 'text-[#b3352a] dark:text-[#ff6b6f]'
                            : 'text-[#8a6d2b] dark:text-[#e3b56a]',
                    )}
                >
                    {left === null
                        ? t('admin.parties.audit.clock.passed')
                        : t('admin.parties.audit.clock.left', left)}
                </p>
            )}
            {engagement.tried > 0 && (
                <p className="mt-1 text-[11.5px] text-rz-muted">
                    {t('admin.parties.audit.offered_count', {
                        count: engagement.tried,
                    })}
                </p>
            )}
        </div>
    );
}

/**
 * Whether the Business's uploaded statements are ready for an Audit Partner to verify (#396): the
 * months transcribed, whether they are verified, and what still stands in the way of a review.
 */
function StatementReviewSummary({ review }: { review: StatementReview }) {
    const { t } = useTranslation();
    const { coverage } = review;

    return (
        <div className="mt-4 border-t border-[#e3e9f3] pt-3 dark:border-rz-border">
            <div className="flex items-center justify-between gap-3">
                <h4 className="text-[11.5px] font-bold text-rz-slate">
                    {t('admin.parties.audit.review.title')}
                </h4>
                <Chip tone={review.verified ? 'green' : 'amber'}>
                    {t(
                        review.verified
                            ? 'admin.parties.audit.review.verified'
                            : 'admin.parties.audit.review.unverified',
                    )}
                </Chip>
            </div>
            <p className={cn('mt-1.5 text-[12.5px] leading-[1.5]', EXPLAIN)}>
                {coverage.declared_month_count === 0
                    ? t('admin.parties.audit.review.no_months')
                    : t('admin.parties.audit.review.months', {
                          count: coverage.declared_month_count,
                          first: coverage.first_month ?? '',
                          last: coverage.last_month ?? '',
                      })}
            </p>
            {review.reasons.length === 0 ? (
                <p className={cn('mt-1 text-[12.5px] leading-[1.5]', EXPLAIN)}>
                    {t('admin.parties.audit.review.ready')}
                </p>
            ) : (
                <ul className="mt-1 list-disc pl-4">
                    {review.reasons.map((reason) => (
                        <li
                            key={reason}
                            className={cn(
                                'text-[12.5px] leading-[1.5]',
                                EXPLAIN,
                            )}
                        >
                            {t(`admin.parties.audit.review.blocked.${reason}`)}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

/**
 * A Business's open audit for staff who manage audit assignments (#446): its kind and where it
 * stands, overdue once a Flash audit passes its 24-hour deadline with the breach stated (#478), a Flash audit request when none is open (BR-48), and, while it waits on Audit Operations,
 * whether a partner can take it now or why not with where to fix that, and the redispatch, withdraw
 * (#489: ends this audit only, also once an accepted Flash audit is overdue) or close the server allows; whether its statements are ready for a factual review, with the request when
 * one can be made (#396); then the partners within 30 km and their independence reviews.
 */
export function BusinessAuditSection({
    audit,
    viewer,
    section,
    box,
}: {
    audit: BusinessAudit;
    viewer: StaffViewer;
    section: string;
    box: string;
}) {
    const { t, locale } = useTranslation();
    const [open, setOpen] = useState<{
        command: Command;
        action: RouteAction;
        revision: number | null;
    } | null>(null);
    /** The last command the server accepted here, confirmed until another form opens (#506). */
    const [done, setDone] = useState<Command | null>(null);
    const engagement = audit.engagement;
    const review = audit.statement_review;
    const closeAction = audit.close;
    const start = (
        command: Command,
        action: RouteAction | null,
        revision: number | null,
    ) =>
        action !== null &&
        open === null && (
            <button
                type="button"
                onClick={() => {
                    setDone(null);
                    setOpen({ command, action, revision });
                }}
                className={cn(
                    'mt-3 h-[38px] w-full rounded-[10px] text-[12.5px] font-bold',
                    command === 'withdraw'
                        ? 'border border-[#fdeaea] bg-rz-surface text-[#b3352a] dark:border-[rgba(255,107,111,.3)] dark:text-[#ff6b6f]'
                        : 'bg-[#157357] text-white',
                )}
            >
                {t(`admin.parties.audit.${command}.open`)}
            </button>
        );

    return (
        <section aria-label={t('admin.parties.audit.title')} className="mb-5">
            <h3 className={section}>{t('admin.parties.audit.title')}</h3>
            <div className={cn(box, 'mt-2.5 px-4 py-[15px]')}>
                {engagement === null ? (
                    <>
                        {isEscalated(audit.visit) ? (
                            <EscalatedVisit visit={audit.visit} />
                        ) : (
                            <p
                                className={cn(
                                    'text-[12.5px] leading-[1.5]',
                                    EXPLAIN,
                                )}
                            >
                                {t(
                                    audit.closed
                                        ? 'admin.parties.audit.closed_last'
                                        : 'admin.parties.audit.none',
                                )}
                            </p>
                        )}
                        {start('flash', audit.request_flash, null)}
                    </>
                ) : (
                    <>
                        <div className="flex items-center justify-between gap-3">
                            <span className="text-[13px] text-rz-slate">
                                {t(
                                    `admin.parties.audit.kind.${engagement.kind}`,
                                )}
                            </span>
                            <Chip tone={STATUS_TONE[statusOf(engagement)]}>
                                {t(
                                    `admin.parties.audit.status.${statusOf(engagement)}`,
                                )}
                            </Chip>
                        </div>
                        <AuditTimeline engagement={engagement} />
                        {engagement.overdue && engagement.due_at !== null && (
                            <p
                                role="alert"
                                className="mt-2 text-[12.5px] leading-[1.5] font-semibold text-[#b3352a] dark:text-[#ff6b6f]"
                            >
                                {t('admin.parties.audit.overdue', {
                                    date: formatDateTime(
                                        engagement.due_at,
                                        locale,
                                    ),
                                })}
                            </p>
                        )}
                        {engagement.operations_reason !== null && (
                            <p
                                className={cn(
                                    'mt-2 text-[12.5px] leading-[1.5]',
                                    EXPLAIN,
                                )}
                            >
                                {t(
                                    `admin.parties.audit.reason.${engagement.operations_reason}`,
                                    { attempts: String(engagement.attempt) },
                                )}
                            </p>
                        )}
                        {audit.remedy !== null && (
                            <Link
                                href={audit.remedy}
                                className="mt-1.5 inline-block text-[12.5px] font-semibold text-[#157357] underline dark:text-rz-positive"
                            >
                                {t('admin.parties.audit.remedy')}
                            </Link>
                        )}
                        {start(
                            'redispatch',
                            audit.redispatch,
                            engagement.revision,
                        )}
                        {start('withdraw', audit.withdraw, engagement.revision)}
                        {closeAction !== null && open === null && (
                            <div className="mt-4 border-t border-rz-hairline pt-3">
                                <p
                                    className={cn(
                                        'text-[11.5px] leading-[1.5]',
                                        EXPLAIN,
                                    )}
                                >
                                    {t('admin.parties.audit.close.hint')}
                                </p>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setDone(null);
                                        setOpen({
                                            command: 'close',
                                            action: closeAction,
                                            revision: engagement.revision,
                                        });
                                    }}
                                    className="mt-1.5 text-[12px] font-semibold text-[#b3352a] underline dark:text-[#ff6b6f]"
                                >
                                    {t('admin.parties.audit.close.open')}
                                </button>
                            </div>
                        )}
                    </>
                )}
                {audit.visit !== undefined && audit.visit !== null && (
                    <FlashVisitSummary visit={audit.visit} />
                )}
                <EarlierVisits visits={audit.past_visits ?? []} />
                <StatementReviewSummary review={review} />
                {start('review', review.request, null)}
                {audit.declaration && (
                    <AuditDeclaration
                        declaration={audit.declaration}
                        partner={engagement?.partner ?? null}
                    />
                )}
                {audit.partners.total > 0 && (
                    <NearbyPartners partners={audit.partners} />
                )}
                {open !== null && (
                    <AuditReasonForm
                        command={open.command}
                        action={open.action}
                        revision={open.revision}
                        binding={
                            open.command === 'review'
                                ? review.request?.binding
                                : undefined
                        }
                        viewer={viewer}
                        onCancel={() => setOpen(null)}
                        onDone={() => {
                            setDone(open.command);
                            setOpen(null);
                        }}
                    />
                )}
                {done !== null && (
                    <p
                        role="status"
                        className="mt-3 rounded-[11px] bg-[rgba(29,158,117,.10)] px-3 py-2 text-[12.5px] leading-[1.5] font-semibold text-[#157357] dark:text-[#5fd3a8]"
                    >
                        {t(`admin.parties.audit.${done}.done`)}
                    </p>
                )}
            </div>
        </section>
    );
}
