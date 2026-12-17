import { useState } from 'react';
import { AMBER_TEXT, CARD, Eyebrow, PRIMARY } from '@/components/auditor/ui';
import {
    fieldErrors,
    livePosition,
    post,
} from '@/components/auditor/visit/use-flash-visit';
import type { VisitErrors } from '@/components/auditor/visit/use-flash-visit';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type { BusinessPins, PinnedSite } from '@/types/auditor';

const INPUT =
    'mt-1 w-full rounded-xl border border-rz-border bg-rz-surface px-3 py-2.5 text-[14px] text-rz-ink outline-none focus:border-rz-accent-fill';

type Draft = {
    label: string;
    street: string;
    district: string;
    sells_direct: boolean | null;
};

/** What the partner is doing: pinning a new site, or pinning where an existing one moved to. */
type Mode = { replaces: PinnedSite | null } | null;

const newRequestId = (): string => crypto.randomUUID();

/**
 * The business's verified locations (BRS v4.1 MAP-R01). Standing at the site, the partner pins it
 * with the phone's live GPS: a name, the street, the district and whether it sells directly to
 * people there (PRK-R01). A pin's place never changes; a move is pinned anew at the new site, and
 * a closed site is ended.
 */
export function BusinessSitesCard({
    pins,
    onChange,
    deskReview = false,
}: {
    pins: BusinessPins;
    /** A statement review is checked at a desk: pinning needs the partner at the site (QA #1001). */
    deskReview?: boolean;
    /** Told the sites as they now stand after each pin, move or close. */
    onChange?: (sites: PinnedSite[]) => void;
}) {
    const { t } = useTranslation();
    const [sites, setSites] = useState(pins.sites);
    const [mode, setMode] = useState<Mode>(null);
    const [draft, setDraft] = useState<Draft>({
        label: '',
        street: '',
        district: pins.district,
        sells_direct: null,
    });
    const [errors, setErrors] = useState<VisitErrors>({});
    const [busy, setBusy] = useState(false);
    const [requestId, setRequestId] = useState(newRequestId);

    const open = (replaces: PinnedSite | null) => {
        setErrors({});
        setRequestId(newRequestId());
        setDraft(
            replaces === null
                ? {
                      label: '',
                      street: '',
                      district: pins.district,
                      sells_direct: null,
                  }
                : {
                      label: replaces.label,
                      street: '',
                      district: replaces.district,
                      sells_direct: replaces.sells_direct,
                  },
        );
        setMode({ replaces });
    };

    const answer = (status: number, data: Record<string, unknown>) => {
        if (status >= 200 && status < 300) {
            const next = (data.sites as BusinessPins).sites;
            setSites(next);
            onChange?.(next);
            setMode(null);
            setErrors({});

            return;
        }

        setErrors(fieldErrors(data));
    };

    /** Pins at the live position; only the open form calls it, for the site it replaces (or none). */
    const pin = async (replaces: PinnedSite | null) => {
        setBusy(true);
        setErrors({});

        try {
            const position = await livePosition().catch((error: Error) => {
                setErrors({
                    position: t(
                        error.message === 'denied'
                            ? 'auditor.sites.position.denied'
                            : error.message === 'unsupported'
                              ? 'auditor.sites.position.unsupported'
                              : 'auditor.sites.position.unavailable',
                    ),
                });

                return null;
            });

            if (position === null) {
                return;
            }

            const { status, data } = await post(pins.pin.url, {
                request_id: requestId,
                replaces: replaces?.id ?? null,
                ...draft,
                ...position,
            });
            answer(status, data);
        } finally {
            setBusy(false);
        }
    };

    const close = async (site: PinnedSite) => {
        setBusy(true);

        try {
            const { status, data } = await post(site.close.url, {});
            answer(status, data);
        } finally {
            setBusy(false);
        }
    };

    return (
        <section
            aria-label={t('auditor.sites.title')}
            className={cn(CARD, 'mb-5 p-[15px]')}
        >
            <Eyebrow as="h3" className="tracking-[.05em]">
                {t('auditor.sites.title')}
            </Eyebrow>
            <p className="mt-1.5 text-[12px] leading-[1.5] text-rz-secondary">
                {t('auditor.sites.intro')}
            </p>
            {deskReview && (
                <p
                    role="note"
                    className="mt-1.5 text-[12px] leading-[1.5] font-semibold text-rz-ink"
                >
                    {t('auditor.sites.desk_note')}
                </p>
            )}
            {sites.length === 0 ? (
                <p
                    role="note"
                    className={cn(
                        'mt-2.5 rounded-xl border border-[#f2d69a] px-3 py-2 text-[12px] leading-[1.5] dark:border-[rgba(240,160,96,.3)]',
                        AMBER_TEXT,
                    )}
                >
                    {t('auditor.sites.none')}
                </p>
            ) : (
                <ul className="mt-2.5 flex flex-col gap-2">
                    {sites.map((site) => (
                        <li
                            key={site.id}
                            className="rounded-xl border border-rz-border px-3 py-2.5"
                        >
                            <p className="text-[13px] font-bold text-rz-ink">
                                {site.label}
                            </p>
                            <p className="text-[12px] text-rz-secondary">
                                {site.street}, {site.district} ·{' '}
                                {t('auditor.sites.accuracy', {
                                    metres: String(site.accuracy_m),
                                })}
                            </p>
                            <p className="text-[12px] text-rz-secondary">
                                {site.sells_direct
                                    ? t('auditor.sites.sells_direct.yes')
                                    : t('auditor.sites.sells_direct.no')}
                            </p>
                            <div className="mt-2 flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => open(site)}
                                    className="rounded-[10px] border border-rz-border px-3 py-1.5 text-[12px] font-bold text-rz-ink hover:bg-rz-page disabled:opacity-60"
                                >
                                    {t('auditor.sites.move')}
                                </button>
                                <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => void close(site)}
                                    className="rounded-[10px] border border-rz-border px-3 py-1.5 text-[12px] font-bold text-rz-danger-text hover:bg-rz-page disabled:opacity-60"
                                >
                                    {t('auditor.sites.close')}
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
            {mode === null ? (
                <button
                    type="button"
                    onClick={() => open(null)}
                    className={cn(
                        PRIMARY,
                        'mt-3 w-full rounded-xl px-4 py-3 text-[14px]',
                    )}
                >
                    {sites.length === 0
                        ? t('auditor.sites.pin_first')
                        : t('auditor.sites.pin_another')}
                </button>
            ) : (
                <div className="mt-3 flex flex-col gap-2.5 rounded-xl border border-rz-border p-3">
                    <p className="text-[12.5px] font-bold text-rz-ink">
                        {mode.replaces === null
                            ? t('auditor.sites.form.new')
                            : t('auditor.sites.form.moved', {
                                  site: mode.replaces.label,
                              })}
                    </p>
                    <label className="text-[11.5px] font-bold text-rz-slate">
                        {t('auditor.sites.form.label')}
                        <input
                            value={draft.label}
                            maxLength={80}
                            onChange={(event) =>
                                setDraft({
                                    ...draft,
                                    label: event.target.value,
                                })
                            }
                            className={INPUT}
                        />
                    </label>
                    <FieldError message={errors.label} />
                    <label className="text-[11.5px] font-bold text-rz-slate">
                        {t('auditor.sites.form.street')}
                        <input
                            value={draft.street}
                            maxLength={160}
                            onChange={(event) =>
                                setDraft({
                                    ...draft,
                                    street: event.target.value,
                                })
                            }
                            className={INPUT}
                        />
                    </label>
                    <FieldError message={errors.street} />
                    <label className="text-[11.5px] font-bold text-rz-slate">
                        {t('auditor.sites.form.district')}
                        <select
                            value={draft.district}
                            onChange={(event) =>
                                setDraft({
                                    ...draft,
                                    district: event.target.value,
                                })
                            }
                            className={INPUT}
                        >
                            <option value="">
                                {t('auditor.sites.form.choose')}
                            </option>
                            {pins.districts.map((district) => (
                                <option key={district} value={district}>
                                    {district}
                                </option>
                            ))}
                        </select>
                    </label>
                    <FieldError message={errors.district} />
                    <fieldset>
                        <legend className="text-[11.5px] font-bold text-rz-slate">
                            {t('auditor.sites.form.sells_direct')}
                        </legend>
                        <div className="mt-1 flex gap-4 text-[13px] text-rz-ink">
                            {([true, false] as const).map((choice) => (
                                <label
                                    key={String(choice)}
                                    className="flex items-center gap-1.5"
                                >
                                    <input
                                        type="radio"
                                        name="sells_direct"
                                        checked={draft.sells_direct === choice}
                                        onChange={() =>
                                            setDraft({
                                                ...draft,
                                                sells_direct: choice,
                                            })
                                        }
                                    />
                                    {choice
                                        ? t('auditor.sites.form.yes')
                                        : t('auditor.sites.form.no')}
                                </label>
                            ))}
                        </div>
                        <p className="mt-1 text-[11px] leading-[1.5] text-rz-secondary">
                            {t('auditor.sites.form.sells_direct_hint')}
                        </p>
                    </fieldset>
                    <FieldError message={errors.sells_direct} />
                    <FieldError message={errors.position} />
                    <FieldError
                        message={
                            errors._ === undefined
                                ? undefined
                                : t('auditor.sites.refused')
                        }
                    />
                    <div className="flex gap-2">
                        <button
                            type="button"
                            disabled={busy}
                            onClick={() => void pin(mode.replaces)}
                            className={cn(
                                PRIMARY,
                                'flex-1 rounded-xl px-4 py-3 text-[14px]',
                            )}
                        >
                            {busy
                                ? t('auditor.sites.form.locating')
                                : t('auditor.sites.form.submit')}
                        </button>
                        <button
                            type="button"
                            disabled={busy}
                            onClick={() => setMode(null)}
                            className="rounded-xl border border-rz-border px-4 py-3 text-[13px] font-bold text-rz-ink"
                        >
                            {t('auditor.sites.form.cancel')}
                        </button>
                    </div>
                    <p className="text-[11px] leading-[1.5] text-rz-secondary">
                        {t('auditor.sites.form.privacy')}
                    </p>
                </div>
            )}
        </section>
    );
}

function FieldError({ message }: { message?: string }) {
    return message ? (
        <p role="alert" className="text-[11.5px] text-rz-danger-text">
            {message}
        </p>
    ) : null;
}
