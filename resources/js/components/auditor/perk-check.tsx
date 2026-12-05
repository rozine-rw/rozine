import { useState } from 'react';
import { CARD, Eyebrow, PRIMARY } from '@/components/auditor/ui';
import { fieldErrors, post } from '@/components/auditor/visit/use-flash-visit';
import type { VisitErrors } from '@/components/auditor/visit/use-flash-visit';
import { useTranslation } from '@/hooks/use-translation';
import { formatDateTime } from '@/lib/rozine/format';
import { cn } from '@/lib/utils';
import type { AuditorPerkCheck } from '@/types/perks';

type Claim = AuditorPerkCheck['claims'][number];
type Pause = AuditorPerkCheck['pauses'][number];

function Errors({ errors }: { errors: VisitErrors }) {
    const { t } = useTranslation();

    return Object.entries(errors).map(([field, message]) => (
        <p
            key={field}
            role="alert"
            className="mt-1.5 text-[12px] text-rz-danger-text"
        >
            {field === '_' ? t('auditor.perk_check.failed') : message}
        </p>
    ));
}

function ClaimRow({
    claim,
    onAnswer,
}: {
    claim: Claim;
    onAnswer: (check: AuditorPerkCheck) => void;
}) {
    const { t, locale } = useTranslation();
    const [busy, setBusy] = useState(false);
    const [errors, setErrors] = useState<VisitErrors>({});
    const decide = (decision: 'upheld' | 'not_upheld') => {
        setBusy(true);
        setErrors({});
        void post(claim.decide.url, { decision })
            .then(({ status, data }) => {
                if (status >= 200 && status < 300) {
                    onAnswer(data.perk_check as AuditorPerkCheck);

                    return;
                }

                setErrors(fieldErrors(data));
            })
            .finally(() => setBusy(false));
    };

    return (
        <li className="rounded-xl border border-rz-hairline p-3">
            <p className="text-[13.5px] font-semibold text-rz-ink">
                {t('perk.owner.claim', {
                    place: claim.site_label,
                    time: formatDateTime(claim.claimed_at, locale),
                })}
            </p>
            {claim.note !== null && (
                <p className="mt-1 text-[12.5px] text-rz-ink">
                    {t('auditor.perk_check.note', { note: claim.note })}
                </p>
            )}
            <p className="mt-1 text-[12.5px] text-rz-secondary">
                {claim.owner_answer === null
                    ? t('auditor.perk_check.no_answer')
                    : t('perk.owner.answered', { answer: claim.owner_answer })}
            </p>
            <div className="mt-2 flex gap-2">
                <button
                    type="button"
                    disabled={busy}
                    onClick={() => decide('upheld')}
                    className={cn(
                        'rounded-xl px-3.5 py-2 text-[13px]',
                        PRIMARY,
                    )}
                >
                    {t('auditor.perk_check.upheld')}
                </button>
                <button
                    type="button"
                    disabled={busy}
                    onClick={() => decide('not_upheld')}
                    className="rounded-xl border border-rz-border px-3.5 py-2 text-[13px] font-semibold text-rz-ink disabled:opacity-60"
                >
                    {t('auditor.perk_check.not_upheld')}
                </button>
            </div>
            <Errors errors={errors} />
        </li>
    );
}

function PauseRow({
    pause,
    onAnswer,
}: {
    pause: Pause;
    onAnswer: (check: AuditorPerkCheck) => void;
}) {
    const { t, locale } = useTranslation();
    const [briefed, setBriefed] = useState(false);
    const [displayed, setDisplayed] = useState(false);
    const [busy, setBusy] = useState(false);
    const [errors, setErrors] = useState<VisitErrors>({});
    const resume = pause.resume;

    return (
        <li className="rounded-xl border border-rz-hairline p-3">
            <p className="text-[13.5px] font-semibold text-rz-warning-text">
                {pause.ended
                    ? t('auditor.perk_check.ended')
                    : t('auditor.perk_check.paused', {
                          time: formatDateTime(pause.paused_at, locale),
                      })}
            </p>
            {resume !== null && (
                <form
                    className="mt-2 flex flex-col gap-1.5"
                    onSubmit={(event) => {
                        event.preventDefault();
                        setBusy(true);
                        setErrors({});
                        void post(resume.url, { briefed, displayed })
                            .then(({ status, data }) => {
                                if (status >= 200 && status < 300) {
                                    onAnswer(
                                        data.perk_check as AuditorPerkCheck,
                                    );

                                    return;
                                }

                                setErrors(fieldErrors(data));
                            })
                            .finally(() => setBusy(false));
                    }}
                >
                    <label className="flex gap-2 text-[13px] text-rz-ink">
                        <input
                            type="checkbox"
                            checked={briefed}
                            onChange={(event) =>
                                setBriefed(event.target.checked)
                            }
                        />
                        {t('auditor.perk_check.briefed')}
                    </label>
                    <label className="flex gap-2 text-[13px] text-rz-ink">
                        <input
                            type="checkbox"
                            checked={displayed}
                            onChange={(event) =>
                                setDisplayed(event.target.checked)
                            }
                        />
                        {t('auditor.perk_check.displayed')}
                    </label>
                    <button
                        type="submit"
                        disabled={busy || !briefed || !displayed}
                        className={cn(
                            'self-start rounded-xl px-3.5 py-2 text-[13px]',
                            PRIMARY,
                        )}
                    >
                        {t('auditor.perk_check.resume')}
                    </button>
                    <p className="text-[12px] text-rz-secondary">
                        {t('auditor.perk_check.resume_hint')}
                    </p>
                    <Errors errors={errors} />
                </form>
            )}
        </li>
    );
}

/**
 * The perk check at the visit (BRS v4.1 PRK-R06, VIS-R01 step 15): each "Perk not honoured" claim
 * with the investor's note and the owner's answer, marked Upheld or Not upheld; and a pause, lifted
 * once staff are briefed and the counter code is displayed. Uses resume from the next month.
 */
export function PerkCheckCard({ check }: { check: AuditorPerkCheck }) {
    const { t } = useTranslation();
    const [shown, setShown] = useState(check);

    if (shown.claims.length === 0 && shown.pauses.length === 0) {
        return null;
    }

    return (
        <section
            aria-labelledby="auditor-perk-check-title"
            className={cn(CARD, 'mb-5 p-4')}
        >
            <Eyebrow as="h2" className="mb-1">
                <span id="auditor-perk-check-title">
                    {t('auditor.perk_check.title')}
                </span>
            </Eyebrow>
            <p className="text-[12.5px] text-rz-secondary">
                {t('auditor.perk_check.intro')}
            </p>
            <ul className="mt-3 flex flex-col gap-2.5">
                {shown.pauses.map((pause) => (
                    <PauseRow
                        key={pause.id}
                        pause={pause}
                        onAnswer={setShown}
                    />
                ))}
                {shown.claims.map((claim) => (
                    <ClaimRow
                        key={claim.id}
                        claim={claim}
                        onAnswer={setShown}
                    />
                ))}
            </ul>
        </section>
    );
}
