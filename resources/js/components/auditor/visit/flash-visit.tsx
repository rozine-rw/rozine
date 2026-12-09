import { useState } from 'react';
import type { ReactNode } from 'react';
import { formatKigaliTime } from '@/components/auditor/clock';
import {
    AMBER_TEXT,
    CARD,
    Eyebrow,
    INSET,
    PRIMARY,
    Tick,
} from '@/components/auditor/ui';
import {
    livePosition,
    useFlashVisit,
} from '@/components/auditor/visit/use-flash-visit';
import type {
    FlashVisitController,
    LivePosition,
    VisitAction,
} from '@/components/auditor/visit/use-flash-visit';
import { VisitCamera } from '@/components/auditor/visit/visit-camera';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type {
    FlashVisit,
    FlashVisitFieldwork,
    FlashVisitPhotoLabel,
    FlashVisitStep,
    PinnedSite,
    SiteContact,
} from '@/types/auditor';

const STEPS: FlashVisitStep[] = [
    'accepted',
    'checked_in',
    'fieldwork',
    'findings',
    'sealed',
];

const PHOTO_LABELS: FlashVisitPhotoLabel[] = [
    'premises',
    'stock',
    'records',
    'other',
];

const REQUIRED_PHOTOS: FlashVisitPhotoLabel[] = ['premises', 'stock'];

const NO_ACCESS_REASONS = ['closed', 'refused', 'not_found'] as const;

/** The sheet's primary action: 50px, 16px radius (design L1225). */
const SHEET_PRIMARY =
    'flex h-[50px] w-full items-center justify-center rounded-2xl text-[15px]';

const INPUT =
    'mt-1 w-full rounded-xl border border-rz-border bg-rz-surface px-3 py-2.5 text-[14px] text-rz-ink outline-none focus:border-rz-accent-fill';

const digits = (value: string): string => value.replace(/[^0-9]/gu, '');

const grouped = (amount: string): string => {
    const negative = amount.startsWith('-');
    const plain = amount.replace(/^-/u, '');

    return `${negative ? '−' : ''}${plain.replace(/\B(?=(\d{3})+(?!\d))/gu, ',')}`;
};

const difference = (fieldwork: FlashVisitFieldwork): string | null => {
    if (fieldwork.stock_counted === null || fieldwork.stock_declared === null) {
        return null;
    }

    return (
        BigInt(fieldwork.stock_counted) - BigInt(fieldwork.stock_declared)
    ).toString();
};

/** The step the bar shows as current: a sealed visit shows every step done. */
const stepState = (step: FlashVisitStep, current: FlashVisitStep) => {
    const at = STEPS.indexOf(current);
    const index = STEPS.indexOf(step);

    if (current === 'sealed' || index < at) {
        return 'done';
    }

    return index === at ? 'current' : 'todo';
};

/**
 * The page state of a Flash audit worked on site: the visit, the forms the partner fills in, the
 * no-access form, the camera, and the one primary action for the step the visit is on.
 */
export function useFlashVisitPage(initial: FlashVisit) {
    const controller = useFlashVisit(initial);
    const { visit } = controller;
    const [fieldwork, setFieldwork] = useState<FlashVisitFieldwork>(
        initial.fieldwork,
    );
    const [outcome, setOutcome] = useState<'pass' | 'concern' | 'fail' | null>(
        initial.findings?.outcome ?? null,
    );
    const [summary, setSummary] = useState(initial.findings?.summary ?? '');
    const [confirm, setConfirm] = useState(false);
    const [noAccess, setNoAccess] = useState<{
        reason: (typeof NO_ACCESS_REASONS)[number] | null;
        note: string;
    } | null>(null);
    const [locating, setLocating] = useState(false);
    const [locationError, setLocationError] = useState<string | null>(null);

    const withPosition = async (
        run: (position: LivePosition) => Promise<boolean>,
    ): Promise<boolean> => {
        setLocating(true);
        setLocationError(null);

        try {
            const position = await livePosition();

            setLocating(false);

            return await run(position);
        } catch (error) {
            setLocating(false);
            setLocationError((error as Error).message);

            return false;
        }
    };

    const editFieldwork = (patch: Partial<FlashVisitFieldwork>) => {
        const next = { ...fieldwork, ...patch };

        setFieldwork(next);
        controller.saveDraft(next);
    };

    const act = (action: VisitAction, fields: Record<string, unknown> = {}) =>
        controller.send(action, fields);

    const primary = (() => {
        if (noAccess !== null) {
            return {
                label: 'auditor.visit.primary.no_access' as const,
                busy: controller.busy === 'no_access' || locating,
                danger: true,
                run: () =>
                    withPosition((position) =>
                        act('no_access', {
                            ...position,
                            reason: noAccess.reason,
                            note: noAccess.note,
                        }),
                    ).then((done) => {
                        if (done) {
                            setNoAccess(null);
                        }
                    }),
            };
        }

        switch (visit.step) {
            case 'accepted':
                return {
                    label: 'auditor.visit.primary.check_in' as const,
                    busy: controller.busy === 'check_in' || locating,
                    danger: false,
                    run: () =>
                        withPosition((position) => act('check_in', position)),
                };
            case 'checked_in':
                return {
                    label: 'auditor.visit.primary.fieldwork' as const,
                    busy: controller.busy === 'complete_fieldwork',
                    danger: false,
                    run: () => act('complete_fieldwork', fieldwork),
                };
            case 'fieldwork':
                return {
                    label: 'auditor.visit.primary.findings' as const,
                    busy: controller.busy === 'findings',
                    danger: false,
                    run: () => act('findings', { outcome, summary }),
                };
            case 'findings':
                return {
                    label: 'auditor.visit.primary.seal' as const,
                    busy: controller.busy === 'seal',
                    danger: visit.outcome === 'fail',
                    run: () => act('seal', { confirm }),
                };
            default:
                return null;
        }
    })();

    return {
        controller,
        fieldwork,
        editFieldwork,
        outcome,
        setOutcome,
        summary,
        setSummary,
        confirm,
        setConfirm,
        noAccess,
        setNoAccess,
        locating,
        locationError,
        withPosition,
        primary,
    };
}

export type FlashVisitPage = ReturnType<typeof useFlashVisitPage>;

/** The visit's step bar for the sheet header: Accepted, Checked in, Fieldwork, Findings, Sealed. */
export function FlashVisitSteps({ visit }: { visit: FlashVisit }) {
    const { t } = useTranslation();
    const bar = {
        done: 'bg-rz-positive',
        current: 'bg-[#0c1830] dark:bg-rz-ink',
        todo: 'bg-rz-secondary/40 dark:bg-rz-surface-muted',
    } as const;

    return (
        <ol
            aria-label={t('auditor.visit.steps')}
            className="mt-3.5 flex gap-1.5"
        >
            {STEPS.map((step) => {
                const state = stepState(step, visit.step);

                return (
                    <li
                        key={step}
                        aria-current={state === 'current' ? 'step' : undefined}
                        className="min-w-0 flex-1"
                    >
                        <span
                            aria-hidden
                            className={cn(
                                'block h-[5px] rounded-[3px]',
                                bar[state],
                            )}
                        />
                        <span
                            className={cn(
                                'mt-[5px] block truncate text-center text-[10.5px] font-bold',
                                state === 'todo'
                                    ? 'text-rz-secondary'
                                    : 'text-rz-ink',
                            )}
                        >
                            {t(`auditor.visit.step.${step}`)}
                        </span>
                    </li>
                );
            })}
        </ol>
    );
}

/** The footer's one primary action for the step the visit is on, and the way out when the business can't be visited. */
export function FlashVisitPrimary({
    page,
    primary,
}: {
    page: FlashVisitPage;
    primary: NonNullable<FlashVisitPage['primary']>;
}) {
    const { t } = useTranslation();
    const { controller, noAccess, setNoAccess } = page;
    const step = controller.visit.step;

    return (
        <>
            <button
                type="button"
                onClick={() => void primary.run()}
                disabled={primary.busy || controller.busy !== null}
                aria-busy={primary.busy || undefined}
                className={cn(
                    SHEET_PRIMARY,
                    primary.danger
                        ? 'bg-rz-danger-text font-bold text-white disabled:opacity-70'
                        : PRIMARY,
                )}
            >
                {primary.busy
                    ? t(
                          page.locating
                              ? 'auditor.visit.locating'
                              : 'auditor.visit.primary.working',
                      )
                    : t(primary.label)}
            </button>
            {(step === 'accepted' || step === 'checked_in') && (
                <button
                    type="button"
                    onClick={() =>
                        setNoAccess(
                            noAccess === null
                                ? { reason: null, note: '' }
                                : null,
                        )
                    }
                    className="text-center text-[12.5px] font-bold text-rz-danger-text underline-offset-2 hover:underline"
                >
                    {noAccess === null
                        ? t('auditor.visit.no_access.open')
                        : t('auditor.visit.no_access.cancel')}
                </button>
            )}
        </>
    );
}

function Card({
    title,
    children,
    tone,
}: {
    title: string;
    children: ReactNode;
    tone?: 'danger' | 'success';
}) {
    return (
        <section
            aria-label={title}
            className={cn(
                CARD,
                'mt-3.5 p-[15px]',
                tone === 'danger' && 'border-[rgba(192,57,43,.35)]',
                tone === 'success' && 'border-[rgba(29,158,117,.35)]',
            )}
        >
            <Eyebrow as="h3" className="tracking-[.05em]">
                {title}
            </Eyebrow>
            <div className="mt-2">{children}</div>
        </section>
    );
}

function FieldError({ message }: { message?: string }) {
    return message ? (
        <p role="alert" className="mt-1 text-[11.5px] text-rz-danger-text">
            {message}
        </p>
    ) : null;
}

/** Where the business is and how to reach it. */
export function SiteCard({
    site,
    unannounced = true,
}: {
    site: SiteContact;
    /** Only a Flash audit is unannounced; a statement review or monthly visit is not (QA #1001). */
    unannounced?: boolean;
}) {
    const { t } = useTranslation();

    return (
        <Card title={t('auditor.visit.site.title')}>
            <p className="text-[13px] leading-[1.5] text-rz-ink">
                {site.address}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
                <a
                    href={site.map_url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-[10px] border border-rz-border px-3 py-1.5 text-[12px] font-bold text-rz-ink hover:bg-rz-page"
                >
                    {t('auditor.visit.site.map')}
                </a>
                {site.phone_url !== null && (
                    <a
                        href={site.phone_url}
                        className="rounded-[10px] border border-rz-border px-3 py-1.5 text-[12px] font-bold text-rz-ink hover:bg-rz-page"
                    >
                        {t('auditor.visit.site.call', { phone: site.phone })}
                    </a>
                )}
                {site.email !== '' && (
                    <a
                        href={`mailto:${site.email}`}
                        className="rounded-[10px] border border-rz-border px-3 py-1.5 text-[12px] font-bold text-rz-ink hover:bg-rz-page"
                    >
                        {site.email}
                    </a>
                )}
            </div>
            {!site.complete && (
                <p
                    role="note"
                    className={cn(
                        'mt-2 rounded-xl border border-[#f2d69a] px-3 py-2 text-[12px] leading-[1.5] dark:border-[rgba(240,160,96,.3)]',
                        AMBER_TEXT,
                    )}
                >
                    {t('auditor.visit.site.partial')}{' '}
                    <a
                        href="mailto:info@rozine.rw"
                        className="font-bold underline"
                    >
                        info@rozine.rw
                    </a>
                </p>
            )}
            {unannounced && (
                <p className="mt-2 text-[11px] leading-[1.5] text-rz-secondary">
                    {t('auditor.visit.site.unannounced')}
                </p>
            )}
        </Card>
    );
}

function Photos({ page }: { page: FlashVisitPage }) {
    const { t } = useTranslation();
    const { controller, withPosition } = page;
    const { visit, errors } = controller;
    const [camera, setCamera] = useState<FlashVisitPhotoLabel | null>(null);
    const taken = new Set(visit.photos.map((photo) => photo.label));
    /* A refused photo is worded inside the camera sheet, where the partner is looking. */
    const refused =
        errors.photo ??
        errors.photos ??
        errors.label ??
        errors.location ??
        errors.captured_at;
    const photoError =
        page.locationError !== null
            ? t(locationKey(page.locationError))
            : (refused ??
              (errors._ === undefined
                  ? null
                  : t('auditor.visit.error.generic')));

    return (
        <Card title={t('auditor.visit.photos.title')}>
            <p className="text-[12px] leading-[1.5] text-rz-secondary">
                {t('auditor.visit.photos.lead')}
            </p>
            <ul className="mt-2.5 grid grid-cols-2 gap-2">
                {PHOTO_LABELS.map((label) => (
                    <li key={label}>
                        <button
                            type="button"
                            onClick={() => setCamera(label)}
                            disabled={controller.busy !== null}
                            className={cn(
                                INSET,
                                'flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-[12.5px] font-bold text-rz-ink',
                            )}
                        >
                            <span>
                                {t(`auditor.visit.photo.${label}`)}
                                {REQUIRED_PHOTOS.includes(label) && (
                                    <span className="ml-1 text-rz-secondary">
                                        {t('auditor.visit.photos.required')}
                                    </span>
                                )}
                            </span>
                            {taken.has(label) ? (
                                <Tick
                                    className="size-4 text-rz-positive"
                                    strokeWidth={3}
                                />
                            ) : (
                                <span aria-hidden className="text-rz-secondary">
                                    +
                                </span>
                            )}
                        </button>
                    </li>
                ))}
            </ul>
            {visit.photos.length > 0 && (
                <ul className="mt-2.5 grid grid-cols-3 gap-2">
                    {visit.photos.map((photo) => (
                        <li
                            key={photo.id}
                            className="overflow-hidden rounded-xl border border-rz-border"
                        >
                            <img
                                src={photo.url}
                                alt={t('auditor.visit.photos.alt', {
                                    label: t(
                                        `auditor.visit.photo.${photo.label}`,
                                    ),
                                    time: formatKigaliTime(photo.captured_at),
                                })}
                                className="aspect-square w-full object-cover"
                                loading="lazy"
                            />
                            <span className="block px-1.5 py-1 text-[10px] text-rz-secondary">
                                {t(`auditor.visit.photo.${photo.label}`)} ·{' '}
                                {formatKigaliTime(photo.captured_at)}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
            {/* While the camera is open its sheet carries the error instead. */}
            {camera === null && (
                <FieldError
                    message={errors.photos ?? errors.photo ?? errors.label}
                />
            )}
            {camera !== null && (
                <VisitCamera
                    label={camera}
                    busy={controller.busy === 'photo' || page.locating}
                    locating={page.locating}
                    error={photoError}
                    onClose={() => setCamera(null)}
                    onCapture={(photo, capturedAt) =>
                        withPosition((position) =>
                            controller.uploadPhoto(
                                photo,
                                camera,
                                position,
                                capturedAt,
                            ),
                        )
                    }
                />
            )}
        </Card>
    );
}

function Fieldwork({ page }: { page: FlashVisitPage }) {
    const { t } = useTranslation();
    const { fieldwork, editFieldwork, controller } = page;
    const { errors, saved } = controller;
    const gap = difference(fieldwork);

    return (
        <>
            <Photos page={page} />
            <Card title={t('auditor.visit.stock.title')}>
                <p className="text-[12px] leading-[1.5] text-rz-secondary">
                    {t('auditor.visit.stock.lead')}
                </p>
                <div className="mt-2.5 grid grid-cols-2 gap-2">
                    <label className="text-[11.5px] font-bold text-rz-slate">
                        {t('auditor.visit.stock.counted')}
                        <input
                            inputMode="numeric"
                            value={
                                fieldwork.stock_counted === null
                                    ? ''
                                    : grouped(fieldwork.stock_counted)
                            }
                            onChange={(event) => {
                                const value = digits(event.target.value);

                                editFieldwork({
                                    stock_counted: value === '' ? null : value,
                                });
                            }}
                            className={INPUT}
                        />
                        <FieldError message={errors.stock_counted} />
                    </label>
                    <label className="text-[11.5px] font-bold text-rz-slate">
                        {t('auditor.visit.stock.declared')}
                        <input
                            inputMode="numeric"
                            value={
                                fieldwork.stock_declared === null
                                    ? ''
                                    : grouped(fieldwork.stock_declared)
                            }
                            onChange={(event) => {
                                const value = digits(event.target.value);

                                editFieldwork({
                                    stock_declared: value === '' ? null : value,
                                });
                            }}
                            className={INPUT}
                        />
                        <FieldError message={errors.stock_declared} />
                    </label>
                </div>
                {gap !== null && (
                    <p
                        className={cn(
                            'mt-2 text-[12.5px] font-bold',
                            gap === '0' ? 'text-rz-positive' : AMBER_TEXT,
                        )}
                    >
                        {gap === '0'
                            ? t('auditor.visit.stock.no_difference')
                            : t('auditor.visit.stock.difference', {
                                  amount: grouped(gap),
                              })}
                    </p>
                )}
                {gap !== null && gap !== '0' && (
                    <label className="mt-2 block text-[11.5px] font-bold text-rz-slate">
                        {t('auditor.visit.stock.explain')}
                        <textarea
                            rows={3}
                            value={fieldwork.stock_note}
                            onChange={(event) =>
                                editFieldwork({
                                    stock_note: event.target.value,
                                })
                            }
                            className={INPUT}
                        />
                    </label>
                )}
                <FieldError message={errors.stock_note} />
            </Card>
            <Card title={t('auditor.visit.ledgers.title')}>
                <p className="text-[12px] leading-[1.5] text-rz-secondary">
                    {t('auditor.visit.ledgers.lead')}
                </p>
                <div
                    role="radiogroup"
                    aria-label={t('auditor.visit.ledgers.title')}
                    className="mt-2.5 flex flex-col gap-2"
                >
                    {(['reconciled', 'exceptions'] as const).map((choice) => (
                        <label
                            key={choice}
                            className={cn(
                                INSET,
                                'flex cursor-pointer items-start gap-2.5 rounded-xl px-3 py-2.5 text-[12.5px] text-rz-ink',
                            )}
                        >
                            <input
                                type="radio"
                                name="ledgers"
                                checked={fieldwork.ledgers === choice}
                                onChange={() =>
                                    editFieldwork({ ledgers: choice })
                                }
                                className="mt-0.5"
                            />
                            <span>{t(`auditor.visit.ledgers.${choice}`)}</span>
                        </label>
                    ))}
                </div>
                <FieldError message={errors.ledgers} />
                {fieldwork.ledgers === 'exceptions' && (
                    <label className="mt-2 block text-[11.5px] font-bold text-rz-slate">
                        {t('auditor.visit.ledgers.describe')}
                        <textarea
                            rows={3}
                            value={fieldwork.ledgers_note}
                            onChange={(event) =>
                                editFieldwork({
                                    ledgers_note: event.target.value,
                                })
                            }
                            className={INPUT}
                        />
                    </label>
                )}
                <FieldError message={errors.ledgers_note} />
            </Card>
            <p
                role="status"
                className="mt-2 text-right text-[11px] text-rz-secondary"
            >
                {saved === 'idle' ? '' : t(`auditor.visit.saved.${saved}`)}
            </p>
        </>
    );
}

function Findings({ page }: { page: FlashVisitPage }) {
    const { t } = useTranslation();
    const { outcome, setOutcome, summary, setSummary, controller } = page;
    const { errors } = controller;

    return (
        <Card title={t('auditor.visit.findings.title')}>
            <p className="text-[12px] leading-[1.5] text-rz-secondary">
                {t('auditor.visit.findings.lead')}
            </p>
            <div
                role="radiogroup"
                aria-label={t('auditor.visit.findings.title')}
                className="mt-2.5 flex flex-col gap-2"
            >
                {(['pass', 'concern', 'fail'] as const).map((choice) => (
                    <label
                        key={choice}
                        className={cn(
                            INSET,
                            'flex cursor-pointer items-start gap-2.5 rounded-xl px-3 py-2.5',
                            outcome === choice && 'border-rz-accent-fill',
                        )}
                    >
                        <input
                            type="radio"
                            name="outcome"
                            checked={outcome === choice}
                            onChange={() => setOutcome(choice)}
                            className="mt-0.5"
                        />
                        <span>
                            <span className="block text-[13px] font-bold text-rz-ink">
                                {t(`auditor.visit.outcome.${choice}`)}
                            </span>
                            <span className="block text-[11.5px] leading-[1.45] text-rz-secondary">
                                {t(`auditor.visit.findings.${choice}_hint`)}
                            </span>
                        </span>
                    </label>
                ))}
            </div>
            <FieldError message={errors.outcome} />
            <label className="mt-2.5 block text-[11.5px] font-bold text-rz-slate">
                {t('auditor.visit.findings.summary')}
                <textarea
                    rows={4}
                    value={summary}
                    onChange={(event) => setSummary(event.target.value)}
                    className={INPUT}
                />
            </label>
            <FieldError message={errors.summary} />
        </Card>
    );
}

function Seal({ page }: { page: FlashVisitPage }) {
    const { t } = useTranslation();
    const { controller, confirm, setConfirm } = page;
    const { visit, errors } = controller;
    const serious = visit.outcome === 'fail';

    return (
        <Card
            title={t('auditor.visit.seal.title')}
            tone={serious ? 'danger' : undefined}
        >
            {serious && (
                <p className="text-[12px] leading-[1.5] text-rz-danger-text">
                    {t('auditor.visit.seal.serious')}
                </p>
            )}
            <label className="mt-3 flex items-start gap-2.5 text-[12.5px] leading-[1.5] text-rz-ink">
                <input
                    type="checkbox"
                    checked={confirm}
                    onChange={(event) => setConfirm(event.target.checked)}
                    className="mt-1"
                />
                <span>{t('auditor.visit.seal.confirm')}</span>
            </label>
            <FieldError message={errors.confirm} />
        </Card>
    );
}

function NoAccess({ page }: { page: FlashVisitPage }) {
    const { t } = useTranslation();
    const { noAccess, setNoAccess, controller } = page;
    const { errors } = controller;

    if (noAccess === null) {
        return null;
    }

    return (
        <Card title={t('auditor.visit.no_access.title')} tone="danger">
            <p className="text-[12px] leading-[1.5] text-rz-secondary">
                {t('auditor.visit.no_access.lead')}
            </p>
            <div
                role="radiogroup"
                aria-label={t('auditor.visit.no_access.title')}
                className="mt-2.5 flex flex-col gap-2"
            >
                {NO_ACCESS_REASONS.map((reason) => (
                    <label
                        key={reason}
                        className={cn(
                            INSET,
                            'flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-[12.5px] text-rz-ink',
                        )}
                    >
                        <input
                            type="radio"
                            name="no_access_reason"
                            checked={noAccess.reason === reason}
                            onChange={() =>
                                setNoAccess({ ...noAccess, reason })
                            }
                        />
                        {t(`auditor.visit.no_access.${reason}`)}
                    </label>
                ))}
            </div>
            <FieldError message={errors.reason} />
            <label className="mt-2.5 block text-[11.5px] font-bold text-rz-slate">
                {t('auditor.visit.no_access.note')}
                <textarea
                    rows={3}
                    value={noAccess.note}
                    onChange={(event) =>
                        setNoAccess({ ...noAccess, note: event.target.value })
                    }
                    className={INPUT}
                />
            </label>
            <FieldError message={errors.note} />
        </Card>
    );
}

function Sealed({ visit }: { visit: FlashVisit }) {
    const { t } = useTranslation();
    const red = visit.outcome === 'fail' || visit.outcome === 'no_access';

    return (
        <Card
            title={t('auditor.visit.sealed.title')}
            tone={red ? 'danger' : 'success'}
        >
            <p
                className={cn(
                    'text-[14px] font-bold',
                    red ? 'text-rz-danger-text' : 'text-rz-positive',
                )}
            >
                {visit.outcome !== null &&
                    t(`auditor.visit.outcome.${visit.outcome}`)}
            </p>
            {visit.sealed_at !== null && (
                <p className="mt-1 text-[12px] text-rz-secondary">
                    {t('auditor.visit.sealed.at', {
                        time: formatKigaliTime(visit.sealed_at),
                    })}
                </p>
            )}
            <p className="mt-1 text-[12px] leading-[1.5] text-rz-secondary">
                {t(
                    red
                        ? 'auditor.visit.sealed.red_flag'
                        : 'auditor.visit.sealed.done',
                )}
            </p>
            {visit.seal_sha256 !== null && (
                <p className="mt-2 font-mono text-[10.5px] break-all text-rz-secondary">
                    {t('auditor.visit.sealed.digest', {
                        digest: visit.seal_sha256.slice(0, 16),
                    })}
                </p>
            )}
        </Card>
    );
}

/** What the partner recorded at the premises, read back on the findings, seal and sealed steps. */
function Recap({ visit, pinned }: { visit: FlashVisit; pinned: PinnedSite[] }) {
    const { t } = useTranslation();
    const { fieldwork } = visit;
    const gap = visit.difference;

    if (
        visit.photos.length === 0 &&
        fieldwork.stock_counted === null &&
        fieldwork.ledgers === null &&
        visit.findings === null &&
        pinned.length === 0
    ) {
        return null;
    }

    return (
        <Card
            title={t(
                visit.step === 'sealed'
                    ? 'auditor.visit.recap.title'
                    : 'auditor.visit.recap.review_title',
            )}
        >
            {visit.step !== 'sealed' && (
                <p className="mb-2.5 text-[12px] leading-[1.5] text-rz-secondary">
                    {t('auditor.visit.recap.review_lead')}
                </p>
            )}
            {visit.check_in !== null && (
                <p className="mb-2.5 text-[12.5px] leading-[1.5] text-rz-secondary">
                    {t('auditor.visit.checked_in', {
                        time: formatKigaliTime(visit.check_in.at),
                        accuracy: visit.check_in.accuracy_m,
                    })}
                </p>
            )}
            {visit.photos.length > 0 && (
                <ul className="grid grid-cols-3 gap-2">
                    {visit.photos.map((photo) => (
                        <li
                            key={photo.id}
                            className="overflow-hidden rounded-xl border border-rz-border"
                        >
                            <a
                                href={photo.url}
                                target="_blank"
                                rel="noreferrer"
                            >
                                <img
                                    src={photo.url}
                                    alt={t('auditor.visit.photos.alt', {
                                        label: t(
                                            `auditor.visit.photo.${photo.label}`,
                                        ),
                                        time: formatKigaliTime(
                                            photo.captured_at,
                                        ),
                                    })}
                                    className="aspect-square w-full object-cover"
                                    loading="lazy"
                                />
                            </a>
                            <span className="block px-1.5 py-1 text-[10px] text-rz-secondary">
                                {t(`auditor.visit.photo.${photo.label}`)} ·{' '}
                                {formatKigaliTime(photo.captured_at)}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
            <dl className="mt-2.5 space-y-2 text-[12.5px] leading-[1.5]">
                {fieldwork.stock_counted !== null && (
                    <div>
                        <dt className="font-bold text-rz-ink">
                            {t('auditor.visit.stock.title')}
                        </dt>
                        <dd className="text-rz-secondary">
                            {t('auditor.visit.recap.stock', {
                                counted: grouped(fieldwork.stock_counted),
                                declared:
                                    fieldwork.stock_declared === null
                                        ? '—'
                                        : grouped(fieldwork.stock_declared),
                            })}
                            {' · '}
                            {gap === null || gap === '0'
                                ? t('auditor.visit.stock.no_difference')
                                : t('auditor.visit.stock.difference', {
                                      amount: grouped(gap),
                                  })}
                        </dd>
                        {fieldwork.stock_note !== '' && (
                            <dd className="text-rz-secondary">
                                {fieldwork.stock_note}
                            </dd>
                        )}
                    </div>
                )}
                {fieldwork.ledgers !== null && (
                    <div>
                        <dt className="font-bold text-rz-ink">
                            {t('auditor.visit.ledgers.title')}
                        </dt>
                        <dd className="text-rz-secondary">
                            {t(`auditor.visit.ledgers.${fieldwork.ledgers}`)}
                        </dd>
                        {fieldwork.ledgers_note !== '' && (
                            <dd className="text-rz-secondary">
                                {fieldwork.ledgers_note}
                            </dd>
                        )}
                    </div>
                )}
                {pinned.length > 0 && (
                    <div>
                        <dt className="font-bold text-rz-ink">
                            {t('auditor.sites.title')}
                        </dt>
                        {pinned.map((pin) => (
                            <dd key={pin.id} className="text-rz-secondary">
                                {t('auditor.visit.recap.site', {
                                    label: pin.label,
                                    street: pin.street,
                                    district: pin.district,
                                })}
                            </dd>
                        ))}
                    </div>
                )}
                {visit.findings !== null && (
                    <div>
                        <dt className="font-bold text-rz-ink">
                            {t('auditor.visit.findings.title')}
                        </dt>
                        <dd className="font-semibold text-rz-ink">
                            {t(
                                `auditor.visit.outcome.${visit.findings.outcome}`,
                            )}
                        </dd>
                        {visit.findings.summary !== '' && (
                            <dd className="whitespace-pre-line text-rz-secondary">
                                {visit.findings.summary}
                            </dd>
                        )}
                    </div>
                )}
            </dl>
        </Card>
    );
}

/** The catalogue key that words a location problem for the partner. */
function locationKey(
    error: string,
): `auditor.visit.location.${'denied' | 'unsupported' | 'unavailable'}` {
    return `auditor.visit.location.${error === 'denied' || error === 'unsupported' ? error : 'unavailable'}`;
}

/** The location problem, worded for the partner. */
function LocationNotice({ page }: { page: FlashVisitPage }) {
    const { t } = useTranslation();
    const { locationError, controller } = page;
    const location = controller.errors.location;
    const general = controller.errors._;

    if (locationError === null && !location && !general) {
        return null;
    }

    return (
        <p
            role="alert"
            className="mt-3 rounded-xl border border-[rgba(192,57,43,.35)] bg-rz-surface px-3 py-2.5 text-[12px] leading-[1.5] text-rz-danger-text"
        >
            {locationError !== null
                ? t(locationKey(locationError))
                : (location ??
                  t(
                      general === 'VERSION_CONFLICT'
                          ? 'auditor.visit.error.conflict'
                          : 'auditor.visit.error.generic',
                  ))}
        </p>
    );
}

/** The body of a Flash audit worked on site: where to go, then the step the visit is on. */
export function FlashVisitPanel({
    page,
    site,
    pinned = [],
}: {
    page: FlashVisitPage;
    site: SiteContact | null;
    /** The business's pinned sites, read back in the summary before the seal. */
    pinned?: PinnedSite[];
}) {
    const { t } = useTranslation();
    const { visit } = page.controller;

    return (
        <div className="mb-5">
            {visit.step === 'accepted' && (
                <div className="rounded-2xl border border-[#f2d69a] bg-rz-surface p-3.5 dark:border-[rgba(240,160,96,.3)]">
                    <p className={cn('text-[13px] font-bold', AMBER_TEXT)}>
                        {t('auditor.visit.next.accepted_title')}
                    </p>
                    <p
                        className={cn(
                            'mt-1 text-[12px] leading-[1.5]',
                            AMBER_TEXT,
                        )}
                    >
                        {t('auditor.visit.next.accepted_body')}
                    </p>
                </div>
            )}
            {visit.check_in !== null &&
                (visit.step === 'checked_in' || visit.step === 'fieldwork') && (
                    <p className="flex items-center gap-2 text-[12px] font-bold text-rz-positive">
                        <Tick className="size-3.5" strokeWidth={3} />
                        {t('auditor.visit.checked_in', {
                            time: formatKigaliTime(visit.check_in.at),
                            accuracy: visit.check_in.accuracy_m,
                        })}
                    </p>
                )}
            <LocationNotice page={page} />
            {/* Where to go belongs to the step before check-in; each later step shows only its own task. */}
            {site !== null && visit.step === 'accepted' && (
                <SiteCard site={site} />
            )}
            <NoAccess page={page} />
            {page.noAccess === null && visit.step === 'checked_in' && (
                <Fieldwork page={page} />
            )}
            {visit.step === 'sealed' && <Sealed visit={visit} />}
            {/* The full summary comes once, before sealing, and stays with the sealed record. */}
            {page.noAccess === null &&
                (visit.step === 'findings' || visit.step === 'sealed') && (
                    <Recap visit={visit} pinned={pinned} />
                )}
            {page.noAccess === null && visit.step === 'fieldwork' && (
                <Findings page={page} />
            )}
            {page.noAccess === null && visit.step === 'findings' && (
                <Seal page={page} />
            )}
        </div>
    );
}

export type { FlashVisitController };
