import { Link, router, useForm, usePage } from '@inertiajs/react';
import { FileText } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { InvestorAuthFrame } from '@/components/investor/auth/auth-frame';
import { RailNote, StepRail } from '@/components/investor/auth/step-rail';
import { ErrorBanner } from '@/components/rozine/form';
import { Icon } from '@/components/rozine/icon';
import { UploadStatus } from '@/components/rozine/upload-status';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type { RouteAction } from '@/types';
import type {
    EntityType,
    FundsSource,
    IdDocument,
    InvestorVerificationProps,
    KycSubmission,
    UploadState,
} from '@/types/investor';

const LABEL = 'mb-1.5 block text-xs font-semibold text-rz-label uppercase';
const FIELD =
    'w-full rounded-xl border border-rz-border bg-rz-field px-3.5 py-[13px] text-sm text-rz-ink outline-none placeholder:text-rz-placeholder focus:border-rz-focus-border';

type Step = InvestorVerificationProps['step'];

const PERSONAL_STEPS = ['personal', 'document', 'liveness'] as const;
const ENTITY_STEPS = ['entity', 'representative', 'declarations'] as const;
/** The same identity check, named for the app the person came to verify for. */
const KICKER = {
    investor: 'investor.kyc.kicker_identity',
    business: 'investor.kyc.kicker_business',
    auditor: 'investor.kyc.kicker_auditor',
} as const;

/**
 * A live submission's commands carry a fresh `request_id`, the identity context and the revision
 * they were drawn from; a preview fixture has no submission and sends none.
 */
function envelope(submission: Partial<KycSubmission>) {
    return submission.revision === undefined ||
        submission.identity_context_revision === undefined
        ? {}
        : {
              request_id: crypto.randomUUID(),
              identity_context_revision: submission.identity_context_revision,
              expected_revision: submission.revision,
          };
}

/** The document on its way to the server: its slot and how much of it has gone (null until known). */
type Sending = { slot: string; percent: number | null };

/**
 * A dashed design tile that is a file picker (design L3576, L3590, L3638). The file goes straight to
 * the server, which stores it and re-renders the page with the slot's new state. While it travels the
 * tile shows a spinner and how much has gone, and every tile waits: each upload moves the
 * submission's revision, so a second one sent alongside would only come back as a conflict.
 */
function Upload({
    slot,
    action,
    submission,
    state,
    label,
    capture,
    className,
    sending,
    onSending,
    onError,
    children,
}: {
    slot: string;
    action: RouteAction;
    submission: Partial<KycSubmission>;
    state: UploadState;
    label: string;
    capture?: 'user';
    className: string;
    sending: Sending | null;
    onSending: (sending: Sending | null) => void;
    /** The upload is its own visit, so its validation errors never reach the step form. */
    onError: (message: string | null) => void;
    children: ReactNode;
}) {
    const mine = sending?.slot === slot;

    return (
        <label
            aria-busy={mine || undefined}
            className={cn(
                'relative border-[1.5px] border-dashed',
                sending === null ? 'cursor-pointer' : 'cursor-wait',
                state.status === 'missing' && !mine
                    ? 'border-rz-border bg-[#f3f6fc] dark:bg-rz-surface-muted'
                    : 'border-[#17795a] bg-rz-page dark:border-[#3fcda0]',
                className,
            )}
        >
            <input
                type="file"
                accept="image/*,application/pdf"
                capture={capture}
                aria-label={label}
                disabled={submission.status === 'submitted' || sending !== null}
                className="sr-only"
                onChange={(event) => {
                    const file = event.target.files?.[0];

                    // Picking the same file again after a refusal must still send it.
                    event.target.value = '';

                    if (file) {
                        onError(null);
                        onSending({ slot, percent: null });
                        router.post(
                            action.url,
                            { slot, file, ...envelope(submission) },
                            {
                                forceFormData: true,
                                preserveScroll: true,
                                onProgress: (progress) =>
                                    onSending({
                                        slot,
                                        percent: progress?.percentage ?? null,
                                    }),
                                onError: (errors: Record<string, string>) =>
                                    onError(Object.values(errors).join(' ')),
                                onSuccess: () => onError(null),
                                onFinish: () => onSending(null),
                            },
                        );
                    }
                }}
            />
            {children}
            {mine && <UploadStatus percent={sending.percent} overlay />}
        </label>
    );
}

/**
 * The server reads and keeps a date of birth day first (DD / MM / YYYY); the date control speaks
 * YYYY-MM-DD. These two convert between them.
 */
function isoDate(value: string): string {
    const parts =
        /^\s*(\d{1,2})\s*[/.-]\s*(\d{1,2})\s*[/.-]\s*(\d{4})\s*$/u.exec(value);

    return parts === null
        ? ''
        : `${parts[3]}-${parts[2].padStart(2, '0')}-${parts[1].padStart(2, '0')}`;
}

function dayFirst(iso: string): string {
    const [year, month, day] = iso.split('-');

    return iso === '' ? '' : `${day} / ${month} / ${year}`;
}

/** The latest birthday that is at least 18 years before today, as YYYY-MM-DD. */
function adultBy(today: Date): string {
    const year = String(today.getFullYear() - 18).padStart(4, '0');
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

const EARLIEST_BIRTH = '1900-01-01';

/**
 * The same refusals the server makes, shown as soon as a date is picked: an impossible or
 * pre-1900 date, or one less than 18 years ago. The server stays the authority.
 */
function birthDateProblem(
    iso: string,
    latest: string,
): 'dob_invalid' | 'dob_minor' | null {
    if (iso === '') {
        return null;
    }

    const [year, month, day] = iso.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));

    if (
        date.getUTCFullYear() !== year ||
        date.getUTCMonth() !== month - 1 ||
        date.getUTCDate() !== day ||
        iso < EARLIEST_BIRTH
    ) {
        return 'dob_invalid';
    }

    return iso > latest ? 'dob_minor' : null;
}

/** The server's number rules (16 digits on a national ID, 6 to 12 letters or digits on a passport). */
const ID_NUMBER: Record<'national_id' | 'passport', RegExp> = {
    national_id: /^[0-9]{16}$/u,
    passport: /^[A-Z0-9]{6,12}$/u,
};

/**
 * What the person sent for one slot, shown back to them: the image itself, or the file name for
 * a PDF. The file comes from their own no-store route, never a public URL.
 */
function Preview({
    state,
    round = false,
}: {
    state: UploadState;
    round?: boolean;
}) {
    if (state.link === undefined) {
        return null;
    }

    return state.media_type?.startsWith('image/') ? (
        <img
            src={state.link.url}
            alt=""
            className={
                round
                    ? 'absolute inset-0 size-full rounded-full object-cover opacity-90'
                    : 'mx-auto mb-1.5 h-20 w-full rounded-lg object-cover'
            }
        />
    ) : (
        <span className="mx-auto mb-1.5 flex max-w-full items-center justify-center gap-1.5 text-rz-slate">
            <FileText aria-hidden="true" className="size-5 shrink-0" />
            <span className="truncate text-[11.5px]">{state.filename}</span>
        </span>
    );
}

/** Opens what was sent for one slot in a new tab, outside the tile so it never opens the picker. */
function ViewUpload({ state, label }: { state: UploadState; label: string }) {
    const { t } = useTranslation();

    return state.link === undefined ? null : (
        <a
            href={state.link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1.5 block text-center text-[12px] font-semibold text-rz-accent-app-text underline-offset-2 hover:underline"
        >
            {t('investor.kyc.view_upload', { slot: label })}
        </a>
    );
}

function Chips<T extends string>({
    label,
    options,
    value,
    onChange,
    render,
    stretch = false,
}: {
    label: string;
    options: readonly T[];
    value: T | null;
    onChange: (value: T) => void;
    render: (value: T) => string;
    stretch?: boolean;
}) {
    return (
        <div
            role="radiogroup"
            aria-label={label}
            className={cn(
                'flex gap-2',
                stretch ? '' : 'rz-hscroll overflow-x-auto',
            )}
        >
            {options.map((option) => (
                <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={value === option}
                    onClick={() => onChange(option)}
                    className={cn(
                        'rounded-[10px] border font-semibold whitespace-nowrap',
                        stretch
                            ? 'flex-1 py-[9px] text-xs'
                            : 'shrink-0 px-3.5 py-[9px] text-[13px]',
                        value === option
                            ? 'border-[#d6e4ff] bg-rz-accent-fill text-white dark:border-rz-investor'
                            : 'border-rz-border bg-rz-surface text-rz-slate',
                    )}
                >
                    {render(option)}
                </button>
            ))}
        </div>
    );
}

function Check({
    checked,
    onChange,
    children,
}: {
    checked: boolean;
    onChange: (checked: boolean) => void;
    children: ReactNode;
}) {
    return (
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-rz-border bg-rz-surface p-[15px]">
            <input
                type="checkbox"
                checked={checked}
                onChange={(event) => onChange(event.target.checked)}
                className="peer sr-only"
            />
            <span
                aria-hidden
                className="mt-px flex size-[22px] shrink-0 items-center justify-center rounded-[10px] border-2 border-rz-border bg-rz-surface text-[13px] text-white peer-checked:border-[#17795a] peer-checked:bg-[#17795a] peer-focus-visible:ring-2 peer-focus-visible:ring-rz-focus-border"
            >
                {checked ? '✓' : ''}
            </span>
            <span className="text-[12.5px] leading-normal text-rz-slate">
                {children}
            </span>
        </label>
    );
}

/**
 * The document type picked before the document step is saved. It lives on this device only, per
 * signed-in account, so a reload after uploading a passport page keeps Passport instead of falling
 * back to National ID, and another account on the same browser never inherits it.
 */
const idTypeDraftKey = (userId: number) => `rozine.kyc.id_type.${userId}`;

const readIdTypeDraft = (userId: number | null): string | null => {
    if (userId === null) {
        return null;
    }

    try {
        const stored = window.localStorage.getItem(idTypeDraftKey(userId));

        return stored === 'passport' || stored === 'national_id'
            ? stored
            : null;
    } catch {
        return null;
    }
};

const writeIdTypeDraft = (
    userId: number | null,
    value: string | null,
): void => {
    if (userId === null) {
        return;
    }

    try {
        if (value === null) {
            window.localStorage.removeItem(idTypeDraftKey(userId));
        } else {
            window.localStorage.setItem(idTypeDraftKey(userId), value);
        }
    } catch {
        /* Storage can be blocked; the choice then lasts for this visit only. */
    }
};

/**
 * Investor verification (design L3553–3656) — the MVP "investor verification" screens. Individuals
 * give their date of birth, an identity document (front and back) and a liveness selfie; institutions
 * give the entity (RDB company code — the design's TIN field is removed, BRS AC-9), the authorised
 * representative with a board resolution, and the source of funds and declarations. Unverified
 * investors have no transaction capacity (CFG-01), so this gates buying.
 */
/**
 * An Auditor's identity check also takes their ICPAR licence (AUD-R01): its number, its expiry and
 * the certificate, so Compliance verifies the person and the licence in one review.
 */
function LicenceFields({
    number,
    expiresOn,
    onChange,
    certificate,
    locked,
    upload,
}: {
    number: string;
    expiresOn: string;
    onChange: (key: string, value: string) => void;
    certificate: UploadState;
    locked: boolean;
    upload: (
        children: ReactNode,
        state: UploadState,
        label: string,
    ) => ReactNode;
}) {
    const { t } = useTranslation();
    const uploaded = certificate.status !== 'missing';

    return (
        <section
            aria-labelledby="licence_heading"
            className="mt-5 rounded-2xl border border-rz-border bg-rz-surface p-4"
        >
            <h2
                id="licence_heading"
                className="text-[14px] font-semibold text-rz-ink"
            >
                {t('investor.kyc.licence.title')}
            </h2>
            <p className="mt-1 text-[12.5px] text-rz-secondary">
                {t('investor.kyc.licence.subtitle')}
            </p>
            <div className="mt-3.5">
                <label htmlFor="licence_number" className={LABEL}>
                    {t('investor.kyc.licence.number')}
                </label>
                <input
                    id="licence_number"
                    value={number}
                    onChange={(event) =>
                        onChange('licence_number', event.target.value)
                    }
                    autoCapitalize="characters"
                    placeholder={t('investor.kyc.licence.number_placeholder')}
                    className={FIELD}
                />
            </div>
            <div className="mt-3.5">
                <label htmlFor="licence_expires_on" className={LABEL}>
                    {t('investor.kyc.licence.expires_on')}
                </label>
                <input
                    id="licence_expires_on"
                    type="date"
                    value={expiresOn}
                    onChange={(event) =>
                        onChange('licence_expires_on', event.target.value)
                    }
                    className={FIELD}
                />
            </div>
            <div className="mt-3.5">
                {upload(
                    <>
                        <span className="text-[22px]">
                            <Icon
                                name={uploaded ? 'check-badge' : 'document'}
                                tone="green"
                            />
                        </span>
                        <span className="mt-1.5 block text-xs font-semibold text-rz-slate">
                            {t(
                                uploaded
                                    ? 'investor.kyc.licence.uploaded'
                                    : 'investor.kyc.licence.upload',
                            )}
                        </span>
                        {uploaded && !locked && (
                            <span className="mt-0.5 block text-[11px] text-rz-secondary">
                                {t('investor.kyc.replace')}
                            </span>
                        )}
                    </>,
                    certificate,
                    t('investor.kyc.licence.upload'),
                )}
                <ViewUpload
                    state={certificate}
                    label={t('investor.kyc.licence.certificate')}
                />
            </div>
        </section>
    );
}

export default function InvestorVerification(props: InvestorVerificationProps) {
    const { auth } = usePage().props as {
        auth?: { user?: { id: number } | null };
    };
    const userId = auth?.user?.id ?? null;

    // Everything the form holds belongs to one account, so a change of signed-in account starts it afresh.
    return (
        <VerificationForm key={userId ?? 'guest'} userId={userId} {...props} />
    );
}

/** One row of the review: its label, and what the person entered or uploaded. */
type ReviewRow = { label: string; value: ReactNode };

/** One step's answers on the review, with the way back to change them. */
function ReviewSection({
    title,
    rows,
    onEdit,
}: {
    title: string;
    rows: ReviewRow[];
    onEdit: () => void;
}) {
    const { t } = useTranslation();

    return (
        <section
            aria-label={title}
            className="rounded-2xl border border-rz-border bg-rz-surface p-4"
        >
            <div className="flex items-center justify-between gap-3">
                <h2 className="text-[14px] font-semibold text-rz-ink">
                    {title}
                </h2>
                <button
                    type="button"
                    onClick={onEdit}
                    aria-label={t('investor.kyc.check.edit_step', {
                        step: title,
                    })}
                    className="text-[12.5px] font-semibold text-rz-accent-app-text underline-offset-2 hover:underline"
                >
                    {t('investor.kyc.check.edit')}
                </button>
            </div>
            <dl className="mt-2.5 flex flex-col gap-2.5">
                {rows.map((row) => (
                    <div key={row.label}>
                        <dt className={cn(LABEL, 'mb-0.5')}>{row.label}</dt>
                        <dd className="text-[13.5px] break-words text-rz-ink">
                            {row.value}
                        </dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}

/** An upload on the review: on file, or still missing. */
function UploadValue({ state }: { state: UploadState | undefined }) {
    const { t } = useTranslation();

    return (state?.status ?? 'missing') === 'missing' ? (
        <span className="text-rz-danger-text">
            {t('investor.kyc.check.missing')}
        </span>
    ) : (
        <span className="text-rz-positive">
            {t('investor.kyc.check.uploaded')}
        </span>
    );
}

function VerificationForm({
    userId,
    ...props
}: InvestorVerificationProps & { userId: number | null }) {
    const { t } = useTranslation();
    // A participant can step back to correct an earlier answer (for example after a rejection); the
    // server's step returns once that earlier step is saved.
    // A send-back opens on the earliest step holding a flagged item (QA #766), not on the step the
    // form had reached.
    const [viewing, setViewing] = useState<Step | null>(() => {
        const order: readonly Step[] =
            props.investor_type === 'individual'
                ? PERSONAL_STEPS
                : ENTITY_STEPS;
        const requested =
            props.investor_type === 'individual'
                ? props.requested_changes
                : undefined;
        const flagged = (requested?.items ?? []).map((item): Step =>
            item.key === 'date_of_birth'
                ? 'personal'
                : item.key === 'selfie'
                  ? 'liveness'
                  : 'document',
        );
        const earliest = order.find((candidate) => flagged.includes(candidate));

        return earliest !== undefined &&
            order.indexOf(earliest) < order.indexOf(props.step)
            ? earliest
            : null;
    });
    /* After the last step's answers, one full review of everything before it is sent. */
    const [reviewing, setReviewing] = useState(false);
    const [uploadError, setUploadError] = useState<string | null>(null);
    const [sending, setSending] = useState<Sending | null>(null);
    const [idNumberTouched, setIdNumberTouched] = useState(false);
    const [latestBirth] = useState(() => adultBy(new Date()));
    const steps: readonly Step[] =
        props.investor_type === 'individual' ? PERSONAL_STEPS : ENTITY_STEPS;
    const step: Step = viewing ?? props.step;
    const index = steps.indexOf(step);
    const last = index === steps.length - 1;
    const submitted =
        props.investor_type === 'individual' && props.status === 'submitted';
    // Sent for review, every step is done: the bar is full and nothing is left to submit.
    const percent = submitted
        ? 100
        : reviewing
          ? 90
          : Math.round((index / 3) * 100);
    const heading: `investor.kyc.${Step | 'review' | 'check'}` = submitted
        ? 'investor.kyc.review'
        : reviewing
          ? 'investor.kyc.check'
          : `investor.kyc.${step}`;
    /* The step whose fields show: none while the review is up, so each step shows only its own task. */
    const shown: Step | null = reviewing ? null : step;
    const open = (target: Step) => {
        setReviewing(false);
        setViewing(target);
    };
    const form = useForm<Record<string, string | boolean | null>>(
        props.investor_type === 'individual'
            ? {
                  date_of_birth: props.date_of_birth,
                  id_type:
                      props.id_number === ''
                          ? (readIdTypeDraft(userId) ?? props.id_type)
                          : props.id_type,
                  id_number: props.id_number,
                  ...(props.purpose === 'auditor'
                      ? {
                            licence_number: props.licence_number ?? '',
                            licence_expires_on: props.licence_expires_on ?? '',
                        }
                      : {}),
              }
            : {
                  entity_type: props.entity_type,
                  company_code: props.company_code,
                  incorporated: props.incorporated,
                  representative_name: props.representative.name,
                  representative_role: props.representative.role,
                  representative_id: props.representative.id_number,
                  funds_source: props.funds_source,
                  annual_commitment: props.annual_commitment,
                  aml: false,
                  target: false,
              },
    );
    const data = form.data;
    /* An answer on the review, or a dash where nothing has been entered yet. */
    const answer = (key: string): string => {
        const value = data[key];

        return typeof value === 'string' && value !== '' ? value : '—';
    };
    // An answer changed clears the error it drew, and a new document type clears its number's (QA #747).
    const set = (key: string, value: string | boolean) => {
        form.setData(key, value);
        form.clearErrors(...(key === 'id_type' ? [key, 'id_number'] : [key]));
    };
    const submission: Partial<KycSubmission> =
        props.investor_type === 'individual' ? props : {};
    // An upload error from the last Continue stops showing once the files it asked for are in.
    const answered = (field: string) =>
        props.investor_type === 'individual' &&
        ((field === 'id_front' &&
            props.uploads.front.status !== 'missing' &&
            (data.id_type === 'passport' ||
                props.uploads.back.status !== 'missing')) ||
            (field === 'selfie' && props.uploads.selfie.status !== 'missing') ||
            (field === 'icpar_certificate' &&
                (props.uploads.certificate?.status ?? 'missing') !==
                    'missing'));
    const failure =
        uploadError ??
        (Object.entries(form.errors)
            .filter(([field]) => !answered(field))
            .map(([, message]) => message)
            .join(' ') ||
            undefined);
    const locked = submitted;
    const birth = isoDate(String(data.date_of_birth ?? ''));
    const birthProblem =
        props.investor_type === 'individual'
            ? birthDateProblem(birth, latestBirth)
            : null;
    const idType: 'national_id' | 'passport' =
        data.id_type === 'passport' ? 'passport' : 'national_id';
    const idNumber = String(data.id_number ?? '')
        .replace(/\s+/gu, '')
        .toUpperCase();
    const idNumberProblem =
        idNumberTouched && idNumber !== '' && !ID_NUMBER[idType].test(idNumber);
    // A passport has one photo page; a national ID has a front and a back.
    const sides =
        idType === 'passport'
            ? (['front'] as const)
            : (['front', 'back'] as const);
    const sideLabel = (side: 'front' | 'back', uploaded: boolean) =>
        t(
            idType === 'passport'
                ? `investor.kyc.${uploaded ? 'uploaded' : 'upload'}_passport`
                : `investor.kyc.${uploaded ? 'uploaded' : 'upload'}_${side}`,
        );

    const submit = (event: FormEvent) => {
        event.preventDefault();

        // A document still on its way would be cancelled by the step's own visit.
        if (
            sending !== null ||
            (step === 'personal' && birthProblem !== null)
        ) {
            return;
        }

        if (last && !reviewing) {
            setReviewing(true);

            return;
        }

        form.transform((values) => ({
            ...values,
            step,
            ...(props.investor_type === 'individual' &&
            props.purpose !== undefined
                ? { purpose: props.purpose }
                : {}),
            ...envelope(submission),
        }));
        form.post(last ? props.actions.submit.url : props.actions.save.url, {
            preserveScroll: true,
            onSuccess: () => {
                if (step === 'document') {
                    writeIdTypeDraft(userId, null);
                }

                setViewing(null);
            },
        });
    };

    const text = (
        key: string,
        label: string,
        placeholder: string,
        inputMode?: 'numeric',
        format: (value: string) => string = (value) => value,
    ) => (
        <div className="min-w-0 flex-1">
            <label htmlFor={key} className={LABEL}>
                {label}
            </label>
            <input
                id={key}
                value={String(data[key])}
                onChange={(event) => set(key, format(event.target.value))}
                inputMode={inputMode}
                placeholder={placeholder}
                className={FIELD}
            />
        </div>
    );

    return (
        <InvestorAuthFrame
            title={t(`${heading}.title`)}
            layout="workspace"
            aside={
                <StepRail
                    kicker={t(
                        props.investor_type === 'individual'
                            ? KICKER[props.purpose ?? 'investor']
                            : 'investor.kyc.kicker_entity',
                    )}
                    steps={steps.map((key) => ({
                        key,
                        label: t(`investor.kyc.${key}.title`),
                    }))}
                    current={submitted ? steps.length : index}
                    onOpen={locked ? undefined : (key) => open(key as Step)}
                >
                    <RailNote
                        title={t('kyc.rail.next_title')}
                        body={t('kyc.rail.next_body')}
                    />
                    <RailNote
                        title={t('kyc.rail.privacy_title')}
                        body={t('kyc.rail.privacy_body')}
                    />
                </StepRail>
            }
        >
            <form
                onSubmit={submit}
                className="px-5 pt-[calc(env(safe-area-inset-top)+14px)] pb-10 lg:px-0 lg:pt-10"
            >
                <div className="flex items-center gap-3">
                    <Link
                        href={props.links.back}
                        aria-label={t('investor.common.back')}
                        className="flex size-[38px] shrink-0 items-center justify-center rounded-[10px] border border-rz-border bg-rz-surface text-lg text-rz-ink"
                    >
                        <span aria-hidden>←</span>
                    </Link>
                    <div
                        role="progressbar"
                        aria-label={t('investor.kyc.progress')}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={percent}
                        className="h-1.5 flex-1 overflow-hidden rounded-[4px] bg-rz-border lg:invisible"
                    >
                        <div
                            className="h-full bg-[linear-gradient(90deg,#1e3aff,#17795a)] transition-[width] duration-400"
                            style={{ width: `${percent}%` }}
                        />
                    </div>
                    <span
                        aria-hidden
                        className="text-[12.5px] font-semibold text-rz-secondary lg:hidden"
                    >
                        {percent}%
                    </span>
                </div>
                <p className="mt-2 text-[12.5px] font-semibold tracking-[.05em] text-rz-accent-app-text uppercase lg:hidden">
                    {t(
                        props.investor_type === 'individual'
                            ? KICKER[props.purpose ?? 'investor']
                            : 'investor.kyc.kicker_entity',
                    )}
                </p>
                <h1 className="mt-1.5 text-[22px] font-semibold text-rz-ink">
                    {t(`${heading}.title`)}
                </h1>
                <p className="mt-1.5 text-[13.5px] text-rz-secondary">
                    {t(`${heading}.subtitle`)}
                </p>
                {submission.requested_changes &&
                    submission.requested_changes.items.length > 0 &&
                    submission.status !== 'submitted' && (
                        <section
                            aria-label={t('investor.kyc.requested.title')}
                            className="mt-4 rounded-2xl border border-[#f1d9bd] bg-[#fff8ef] px-4 py-3 dark:border-[rgba(255,180,100,.3)] dark:bg-[rgba(194,102,31,.12)]"
                        >
                            <p className="text-[11px] font-bold tracking-[.05em] text-[#8a4b0f] uppercase dark:text-[#f0b37a]">
                                {t('investor.kyc.requested.title')}
                            </p>
                            {submission.requested_changes.reason !== '' && (
                                <p className="mt-1.5 text-[13px] text-rz-body">
                                    “{submission.requested_changes.reason}”
                                </p>
                            )}
                            <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-[13px] text-rz-body">
                                {submission.requested_changes.items.map(
                                    (item) => (
                                        <li key={item.key}>
                                            <span className="font-semibold text-rz-ink">
                                                {item.label}
                                            </span>
                                            {item.note !== '' &&
                                                `: ${item.note}`}
                                        </li>
                                    ),
                                )}
                            </ul>
                            <p className="mt-2 text-[12px] text-rz-secondary">
                                {t('investor.kyc.requested.still_editable')}
                            </p>
                        </section>
                    )}

                {props.investor_type === 'individual' &&
                    shown === 'personal' && (
                        <div className="mt-5 flex flex-col gap-[13px] lg:grid lg:grid-cols-2 lg:gap-x-6">
                            <div>
                                <p className={LABEL}>
                                    {t('investor.kyc.country')}
                                </p>
                                <p className="rounded-xl border border-rz-border bg-rz-field px-3.5 py-[13px] text-sm text-rz-ink">
                                    {props.country}
                                </p>
                            </div>
                            <div>
                                <label
                                    htmlFor="date_of_birth"
                                    className={LABEL}
                                >
                                    {t('investor.kyc.dob')}
                                </label>
                                <input
                                    id="date_of_birth"
                                    type="date"
                                    min={EARLIEST_BIRTH}
                                    max={latestBirth}
                                    value={birth}
                                    onChange={(event) =>
                                        set(
                                            'date_of_birth',
                                            dayFirst(event.target.value),
                                        )
                                    }
                                    aria-invalid={birthProblem !== null}
                                    aria-describedby="date_of_birth_hint"
                                    className={FIELD}
                                />
                                <p
                                    id="date_of_birth_hint"
                                    role={
                                        birthProblem === null
                                            ? undefined
                                            : 'alert'
                                    }
                                    className={cn(
                                        'mt-1.5 text-[11.5px]',
                                        birthProblem === null
                                            ? 'text-rz-secondary'
                                            : 'text-rz-danger-text',
                                    )}
                                >
                                    {t(
                                        `investor.kyc.${birthProblem ?? 'dob_hint'}`,
                                    )}
                                </p>
                            </div>
                        </div>
                    )}

                {props.investor_type === 'individual' &&
                    shown === 'document' && (
                        <>
                            <div className="mt-4">
                                <Chips<IdDocument>
                                    label={t(
                                        'investor.signup.identity.id_type',
                                    )}
                                    options={['national_id', 'passport']}
                                    value={data.id_type as IdDocument}
                                    onChange={(value) => {
                                        set('id_type', value);
                                        writeIdTypeDraft(userId, value);
                                    }}
                                    render={(value) =>
                                        t(`investor.signup.id.${value}`)
                                    }
                                    stretch
                                />
                            </div>
                            <div className="mt-3.5">
                                <label htmlFor="id_number" className={LABEL}>
                                    {t('investor.kyc.id_number')}
                                </label>
                                <input
                                    id="id_number"
                                    value={String(data.id_number)}
                                    onChange={(event) =>
                                        set('id_number', event.target.value)
                                    }
                                    onBlur={() => setIdNumberTouched(true)}
                                    inputMode={
                                        idType === 'national_id'
                                            ? 'numeric'
                                            : 'text'
                                    }
                                    autoCapitalize="characters"
                                    placeholder={
                                        idType === 'national_id'
                                            ? '1 1990 8 0012345 6 78'
                                            : 'PC1234567'
                                    }
                                    aria-invalid={idNumberProblem}
                                    aria-describedby="id_number_hint"
                                    className={FIELD}
                                />
                                <p
                                    id="id_number_hint"
                                    role={idNumberProblem ? 'alert' : undefined}
                                    className={cn(
                                        'mt-1.5 text-[11.5px]',
                                        idNumberProblem
                                            ? 'text-rz-danger-text'
                                            : 'text-rz-secondary',
                                    )}
                                >
                                    {t(
                                        idNumberProblem
                                            ? `investor.kyc.id_invalid.${idType}`
                                            : `investor.kyc.id_hint.${idType}`,
                                    )}
                                </p>
                            </div>
                            <div className="mt-3.5 flex gap-3">
                                {sides.map((side) => {
                                    const state = props.uploads[side];
                                    const uploaded = state.status !== 'missing';

                                    return (
                                        <div
                                            key={side}
                                            className="min-w-0 flex-1"
                                        >
                                            <Upload
                                                onError={setUploadError}
                                                sending={sending}
                                                onSending={setSending}
                                                slot={`id_${side}`}
                                                action={props.actions.upload}
                                                submission={submission}
                                                state={state}
                                                label={sideLabel(side, false)}
                                                className="block rounded-2xl px-2.5 py-[22px] text-center"
                                            >
                                                {state.link === undefined ? (
                                                    <span className="text-[22px]">
                                                        <Icon
                                                            name={
                                                                uploaded
                                                                    ? 'check-badge'
                                                                    : 'camera'
                                                            }
                                                            tone="green"
                                                        />
                                                    </span>
                                                ) : (
                                                    <Preview state={state} />
                                                )}
                                                <span className="mt-1.5 block text-xs font-semibold text-rz-slate">
                                                    {sideLabel(side, uploaded)}
                                                </span>
                                                {uploaded && !locked && (
                                                    <span className="mt-0.5 block text-[11px] text-rz-secondary">
                                                        {t(
                                                            'investor.kyc.replace',
                                                        )}
                                                    </span>
                                                )}
                                            </Upload>
                                            <ViewUpload
                                                state={state}
                                                label={t(
                                                    `investor.kyc.slot.${idType === 'passport' ? 'passport' : side}`,
                                                )}
                                            />
                                        </div>
                                    );
                                })}
                            </div>
                            {props.purpose === 'auditor' && (
                                <LicenceFields
                                    number={String(data.licence_number ?? '')}
                                    expiresOn={String(
                                        data.licence_expires_on ?? '',
                                    )}
                                    onChange={set}
                                    certificate={
                                        props.uploads.certificate ?? {
                                            status: 'missing',
                                        }
                                    }
                                    locked={locked}
                                    upload={(children, state, label) => (
                                        <Upload
                                            onError={setUploadError}
                                            sending={sending}
                                            onSending={setSending}
                                            slot="icpar_certificate"
                                            action={props.actions.upload}
                                            submission={submission}
                                            state={state}
                                            label={label}
                                            className="block rounded-2xl px-2.5 py-[18px] text-center"
                                        >
                                            {children}
                                        </Upload>
                                    )}
                                />
                            )}
                        </>
                    )}

                {props.investor_type === 'individual' &&
                    shown === 'liveness' && (
                        <Upload
                            onError={setUploadError}
                            sending={sending}
                            onSending={setSending}
                            slot="selfie"
                            action={props.actions.upload}
                            submission={submission}
                            state={props.uploads.selfie}
                            label={t('investor.kyc.selfie')}
                            capture="user"
                            className="relative mx-auto mt-[22px] flex size-[200px] flex-col items-center justify-center overflow-hidden rounded-full border-2"
                        >
                            <Preview state={props.uploads.selfie} round />
                            <span className="relative text-[33px]">
                                <Icon
                                    name={
                                        props.uploads.selfie.status ===
                                        'missing'
                                            ? 'camera'
                                            : 'check-badge'
                                    }
                                />
                            </span>
                            <span className="relative mt-2.5 max-w-[140px] rounded-md bg-rz-page/80 px-1.5 text-center text-[13px] font-semibold text-rz-slate">
                                {t(
                                    props.uploads.selfie.status === 'missing'
                                        ? 'investor.kyc.selfie'
                                        : 'investor.kyc.selfie_done',
                                )}
                            </span>
                        </Upload>
                    )}
                {props.investor_type === 'individual' &&
                    shown === 'liveness' && (
                        <ViewUpload
                            state={props.uploads.selfie}
                            label={t('investor.kyc.selfie_slot')}
                        />
                    )}

                {props.investor_type === 'institution' &&
                    shown === 'entity' && (
                        <div className="mt-5 flex flex-col gap-[13px]">
                            <div>
                                <p className={LABEL}>
                                    {t('investor.kyc.entity_type')}
                                </p>
                                <Chips<EntityType>
                                    label={t('investor.kyc.entity_type')}
                                    options={[
                                        'fund',
                                        'sacco',
                                        'treasury',
                                        'insurer',
                                        'pension',
                                        'other',
                                    ]}
                                    value={
                                        data.entity_type as EntityType | null
                                    }
                                    onChange={(value) =>
                                        set('entity_type', value)
                                    }
                                    render={(value) =>
                                        t(`investor.kyc.entity.${value}`)
                                    }
                                />
                            </div>
                            {text(
                                'company_code',
                                t('investor.kyc.company_code'),
                                '103847291',
                                'numeric',
                            )}
                            {text(
                                'incorporated',
                                t('investor.kyc.incorporated'),
                                t('investor.kyc.incorporated_placeholder'),
                            )}
                            <Upload
                                onError={setUploadError}
                                sending={sending}
                                onSending={setSending}
                                slot="certificate"
                                action={props.actions.upload}
                                submission={submission}
                                state={props.uploads.certificate}
                                label={t('investor.kyc.certificate')}
                                className="rounded-2xl px-3.5 py-5 text-center"
                            >
                                <span className="text-[22px]">
                                    <Icon
                                        name={
                                            props.uploads.certificate.status ===
                                            'missing'
                                                ? 'document'
                                                : 'check-badge'
                                        }
                                    />
                                </span>
                                <span className="mt-1.5 block text-[12.5px] font-semibold text-rz-slate">
                                    {t(
                                        props.uploads.certificate.status ===
                                            'missing'
                                            ? 'investor.kyc.certificate'
                                            : 'investor.kyc.certificate_done',
                                    )}
                                </span>
                                <span className="mt-0.5 block text-[11px] text-rz-secondary">
                                    {t('investor.kyc.certificate_hint')}
                                </span>
                            </Upload>
                        </div>
                    )}

                {props.investor_type === 'institution' &&
                    shown === 'representative' && (
                        <div className="mt-5 flex flex-col gap-[13px]">
                            <div className="flex gap-3">
                                {text(
                                    'representative_name',
                                    t('investor.kyc.rep_name'),
                                    t(
                                        'investor.auth.representative_placeholder',
                                    ),
                                )}
                                {text(
                                    'representative_role',
                                    t('investor.kyc.rep_role'),
                                    t('investor.kyc.rep_role_placeholder'),
                                )}
                            </div>
                            {text(
                                'representative_id',
                                t('investor.kyc.rep_id'),
                                '1 1990 8 0012345 6 78',
                            )}
                            <Upload
                                onError={setUploadError}
                                sending={sending}
                                onSending={setSending}
                                slot="resolution"
                                action={props.actions.upload}
                                submission={submission}
                                state={props.uploads.resolution}
                                label={t('investor.kyc.resolution')}
                                className="rounded-2xl px-3.5 py-5 text-center"
                            >
                                <span className="text-[22px]">
                                    <Icon
                                        name={
                                            props.uploads.resolution.status ===
                                            'missing'
                                                ? 'document'
                                                : 'check-badge'
                                        }
                                    />
                                </span>
                                <span className="mt-1.5 block text-[12.5px] font-semibold text-rz-slate">
                                    {t(
                                        props.uploads.resolution.status ===
                                            'missing'
                                            ? 'investor.kyc.resolution'
                                            : 'investor.kyc.resolution_done',
                                    )}
                                </span>
                                <span className="mt-0.5 block text-[11px] text-rz-secondary">
                                    {t('investor.kyc.resolution_hint')}
                                </span>
                            </Upload>
                            <Upload
                                onError={setUploadError}
                                sending={sending}
                                onSending={setSending}
                                slot="selfie"
                                action={props.actions.upload}
                                submission={submission}
                                state={props.uploads.selfie}
                                label={t('investor.kyc.selfie')}
                                capture="user"
                                className="flex items-center gap-[13px] rounded-2xl p-[15px]"
                            >
                                <span className="flex size-[42px] shrink-0 items-center justify-center rounded-full bg-rz-surface text-[19px]">
                                    <Icon
                                        name={
                                            props.uploads.selfie.status ===
                                            'missing'
                                                ? 'camera'
                                                : 'check-badge'
                                        }
                                    />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block text-[13px] font-semibold text-rz-slate">
                                        {t(
                                            props.uploads.selfie.status ===
                                                'missing'
                                                ? 'investor.kyc.selfie'
                                                : 'investor.kyc.selfie_done',
                                        )}
                                    </span>
                                    <span className="mt-0.5 block text-[11px] text-rz-secondary">
                                        {t('investor.kyc.rep_liveness')}
                                    </span>
                                </span>
                            </Upload>
                        </div>
                    )}

                {props.investor_type === 'institution' &&
                    shown === 'declarations' && (
                        <div className="mt-5 flex flex-col gap-[13px]">
                            <div>
                                <p className={LABEL}>
                                    {t('investor.kyc.source')}
                                </p>
                                <Chips<FundsSource>
                                    label={t('investor.kyc.source')}
                                    options={[
                                        'operations',
                                        'member_savings',
                                        'investment_returns',
                                        'premiums',
                                        'contributions',
                                        'other',
                                    ]}
                                    value={
                                        data.funds_source as FundsSource | null
                                    }
                                    onChange={(value) =>
                                        set('funds_source', value)
                                    }
                                    render={(value) =>
                                        t(`investor.kyc.funds.${value}`)
                                    }
                                />
                            </div>
                            <div>
                                {text(
                                    'annual_commitment',
                                    t('investor.kyc.commitment'),
                                    '500,000,000',
                                    'numeric',
                                )}
                                <p className="mt-1.5 text-[11.5px] text-rz-secondary">
                                    {t('investor.kyc.commitment_hint')}
                                </p>
                            </div>
                            <Check
                                checked={data.aml === true}
                                onChange={(checked) => set('aml', checked)}
                            >
                                {t('investor.kyc.aml')}
                            </Check>
                            <Check
                                checked={data.target === true}
                                onChange={(checked) => set('target', checked)}
                            >
                                {t('investor.kyc.target')}
                            </Check>
                        </div>
                    )}

                {reviewing && props.investor_type === 'individual' && (
                    <div className="mt-5 flex flex-col gap-3">
                        <ReviewSection
                            title={t('investor.kyc.personal.title')}
                            onEdit={() => open('personal')}
                            rows={[
                                {
                                    label: t('investor.kyc.country'),
                                    value: props.country,
                                },
                                {
                                    label: t('investor.kyc.dob'),
                                    value: answer('date_of_birth'),
                                },
                            ]}
                        />
                        <ReviewSection
                            title={t('investor.kyc.document.title')}
                            onEdit={() => open('document')}
                            rows={[
                                {
                                    label: t(
                                        'investor.signup.identity.id_type',
                                    ),
                                    value: t(`investor.signup.id.${idType}`),
                                },
                                {
                                    label: t('investor.kyc.id_number'),
                                    value: idNumber || '—',
                                },
                                ...sides.map((side) => ({
                                    label: t(
                                        `investor.kyc.check.${idType === 'passport' ? 'passport' : side}`,
                                    ),
                                    value: (
                                        <UploadValue
                                            state={props.uploads[side]}
                                        />
                                    ),
                                })),
                                ...(props.purpose === 'auditor'
                                    ? [
                                          {
                                              label: t(
                                                  'investor.kyc.licence.number',
                                              ),
                                              value: answer('licence_number'),
                                          },
                                          {
                                              label: t(
                                                  'investor.kyc.licence.expires_on',
                                              ),
                                              value: answer(
                                                  'licence_expires_on',
                                              ),
                                          },
                                          {
                                              label: t(
                                                  'investor.kyc.check.licence_certificate',
                                              ),
                                              value: (
                                                  <UploadValue
                                                      state={
                                                          props.uploads
                                                              .certificate
                                                      }
                                                  />
                                              ),
                                          },
                                      ]
                                    : []),
                            ]}
                        />
                        <ReviewSection
                            title={t('investor.kyc.liveness.title')}
                            onEdit={() => open('liveness')}
                            rows={[
                                {
                                    label: t('investor.kyc.check.selfie'),
                                    value: (
                                        <UploadValue
                                            state={props.uploads.selfie}
                                        />
                                    ),
                                },
                            ]}
                        />
                    </div>
                )}
                {reviewing && props.investor_type === 'institution' && (
                    <div className="mt-5 flex flex-col gap-3">
                        <ReviewSection
                            title={t('investor.kyc.entity.title')}
                            onEdit={() => open('entity')}
                            rows={[
                                {
                                    label: t('investor.kyc.entity_type'),
                                    value:
                                        typeof data.entity_type === 'string' &&
                                        data.entity_type !== ''
                                            ? t(
                                                  `investor.kyc.entity.${data.entity_type as EntityType}`,
                                              )
                                            : '—',
                                },
                                {
                                    label: t('investor.kyc.company_code'),
                                    value: answer('company_code'),
                                },
                                {
                                    label: t('investor.kyc.incorporated'),
                                    value: answer('incorporated'),
                                },
                                {
                                    label: t('investor.kyc.check.certificate'),
                                    value: (
                                        <UploadValue
                                            state={props.uploads.certificate}
                                        />
                                    ),
                                },
                            ]}
                        />
                        <ReviewSection
                            title={t('investor.kyc.representative.title')}
                            onEdit={() => open('representative')}
                            rows={[
                                {
                                    label: t('investor.kyc.rep_name'),
                                    value: answer('representative_name'),
                                },
                                {
                                    label: t('investor.kyc.rep_role'),
                                    value: answer('representative_role'),
                                },
                                {
                                    label: t('investor.kyc.rep_id'),
                                    value: answer('representative_id'),
                                },
                                {
                                    label: t('investor.kyc.check.resolution'),
                                    value: (
                                        <UploadValue
                                            state={props.uploads.resolution}
                                        />
                                    ),
                                },
                                {
                                    label: t('investor.kyc.check.selfie'),
                                    value: (
                                        <UploadValue
                                            state={props.uploads.selfie}
                                        />
                                    ),
                                },
                            ]}
                        />
                        <ReviewSection
                            title={t('investor.kyc.declarations.title')}
                            onEdit={() => open('declarations')}
                            rows={[
                                {
                                    label: t('investor.kyc.source'),
                                    value:
                                        typeof data.funds_source === 'string' &&
                                        data.funds_source !== ''
                                            ? t(
                                                  `investor.kyc.funds.${data.funds_source as FundsSource}`,
                                              )
                                            : '—',
                                },
                                {
                                    label: t('investor.kyc.commitment'),
                                    value: answer('annual_commitment'),
                                },
                                {
                                    label: t('investor.kyc.check.declarations'),
                                    value: t(
                                        data.aml === true &&
                                            data.target === true
                                            ? 'investor.kyc.check.confirmed'
                                            : 'investor.kyc.check.not_confirmed',
                                    ),
                                },
                            ]}
                        />
                    </div>
                )}
                {locked && (
                    <p
                        role="note"
                        className="mt-4 rounded-xl border border-rz-border bg-rz-surface p-[15px] text-[13px] text-rz-slate"
                    >
                        {t('investor.kyc.submitted_notice')}
                    </p>
                )}
                {submission.status === 'rejected' &&
                    submission.decision_reason &&
                    !(
                        (submission.requested_changes?.items.length ?? 0) > 0 &&
                        submission.requested_changes?.reason ===
                            submission.decision_reason
                    ) && (
                        <div className="mt-4">
                            <ErrorBanner>
                                {t('investor.kyc.rejected_notice', {
                                    reason: submission.decision_reason,
                                })}
                            </ErrorBanner>
                        </div>
                    )}
                {failure !== undefined && (
                    <div className="mt-4">
                        <ErrorBanner>{failure}</ErrorBanner>
                    </div>
                )}
                {form.processing && last && (
                    <p
                        role="status"
                        className="mt-[22px] flex items-center justify-center gap-2.5 text-[13px] font-semibold text-rz-secondary"
                    >
                        <span className="size-[18px] animate-spin rounded-full border-2 border-rz-accent-fill border-t-transparent" />
                        {t(
                            props.investor_type === 'individual'
                                ? 'investor.kyc.verifying'
                                : 'investor.kyc.verifying_entity',
                        )}
                    </p>
                )}
                {!locked && (
                    <div className="flex flex-col lg:mt-8 lg:flex-row-reverse lg:justify-start lg:gap-3 lg:border-t lg:border-rz-border lg:pt-6">
                        {!locked && (
                            <button
                                type="submit"
                                disabled={form.processing || sending !== null}
                                aria-busy={form.processing || undefined}
                                className="mt-6 h-[52px] w-full rounded-2xl bg-rz-accent-fill text-[15px] font-semibold text-white disabled:opacity-70 lg:mt-0 lg:w-auto lg:min-w-[220px] lg:px-10"
                            >
                                {t(
                                    !last
                                        ? 'investor.auth.continue'
                                        : reviewing
                                          ? 'investor.kyc.submit'
                                          : 'investor.kyc.check.continue',
                                )}
                            </button>
                        )}
                        {(index > 0 || reviewing) && !locked && (
                            <button
                                type="button"
                                onClick={() =>
                                    reviewing
                                        ? setReviewing(false)
                                        : setViewing(steps[index - 1])
                                }
                                disabled={sending !== null}
                                className="mt-3 h-[46px] w-full rounded-2xl border border-rz-border bg-rz-surface text-[14px] font-semibold text-rz-ink disabled:opacity-70 lg:mt-0 lg:h-[52px] lg:w-auto lg:min-w-[160px] lg:px-8"
                            >
                                {t('investor.kyc.previous')}
                            </button>
                        )}
                    </div>
                )}
            </form>
        </InvestorAuthFrame>
    );
}
