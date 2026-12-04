import { useState } from 'react';
import type { ReactNode } from 'react';
import { formatDueAt } from '@/components/auditor/clock';
import { AuditorCommandNotice } from '@/components/auditor/commands';
import { BottomSheet } from '@/components/auditor/sheets/bottom-sheet';
import {
    FORM_PRIMARY,
    NOTE_FIELD,
    SECONDARY_BUTTON,
    SHEET_LABEL,
} from '@/components/auditor/sheets/reason-sheet';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type { IndependenceAnswers, OfferIndependence } from '@/types/auditor';

/** The four questions, in the order the partner answers them (BRS v4.1 AUD-R01). */
export const INDEPENDENCE_QUESTIONS = [
    'financial_interest',
    'role_tie',
    'family_or_business',
    'other',
] as const satisfies readonly (keyof IndependenceAnswers)[];

type Draft = Record<keyof IndependenceAnswers, boolean | null>;

/** What accepting sends with the offer: the partner's answers, or their "nothing has changed". */
export type IndependencePayload =
    | { answers: IndependenceAnswers; note: string }
    | { confirmed: true };

const EMPTY: Draft = {
    financial_interest: null,
    role_tie: null,
    family_or_business: null,
    other: null,
};

/** One question as a yes/no pair. */
function Question({
    question,
    value,
    onChange,
}: {
    question: keyof IndependenceAnswers;
    value: boolean | null;
    onChange: (value: boolean) => void;
}) {
    const { t } = useTranslation();
    const label = t(`auditor.independence.question.${question}`);

    return (
        <div className="flex items-center justify-between gap-3 border-b border-rz-border py-2.5 last:border-b-0">
            <p className="text-[13px] leading-[1.45] text-rz-ink">{label}</p>
            <div
                role="radiogroup"
                aria-label={label}
                className="flex shrink-0 gap-1.5"
            >
                {[false, true].map((answer) => {
                    const on = value === answer;

                    return (
                        <button
                            key={String(answer)}
                            type="button"
                            role="radio"
                            aria-checked={on}
                            onClick={() => onChange(answer)}
                            className={cn(
                                'h-[34px] min-w-[52px] rounded-[10px] border px-3 text-[12.5px] font-bold',
                                on && answer
                                    ? 'border-[#f2c3c0] bg-[#fdeceb] text-[#b3352a] dark:border-[rgba(255,107,111,.4)] dark:bg-[rgba(255,107,111,.14)] dark:text-[#ff8a8c]'
                                    : on
                                      ? 'border-[#bfe5d6] bg-[#e8f6f0] text-[#157357] dark:border-[rgba(63,205,160,.4)] dark:bg-[rgba(63,205,160,.14)] dark:text-[#3fcda0]'
                                      : 'border-rz-border bg-rz-surface text-rz-secondary',
                            )}
                        >
                            {answer
                                ? t('auditor.independence.yes')
                                : t('auditor.independence.no')}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

/**
 * The partner's independence declaration, asked on accepting an offer (Erastus, 4 Dec 2026). At a
 * Business they have not declared at, or whose directors or owners changed since, they answer four
 * questions; where their declaration is current, one tick says nothing has changed. A "yes" is a
 * conflict: the sheet sends them to declare it, so dispatch offers the audit to the next partner.
 */
export function IndependenceSheet({
    business,
    independence,
    busy,
    onAccept,
    onConflict,
    onClose,
}: {
    business: string;
    independence: OfferIndependence;
    busy: boolean;
    onAccept: (payload: IndependencePayload) => void;
    /** Opens the conflict sheet in place of this one; null where declaring is not offered. */
    onConflict: (() => void) | null;
    onClose: () => void;
}) {
    const { t, locale } = useTranslation();
    const [mode, setMode] = useState<'confirm' | 'declare'>(independence.step);
    const [draft, setDraft] = useState<Draft>(EMPTY);
    const [note, setNote] = useState('');
    const [unchanged, setUnchanged] = useState(false);
    const answered = INDEPENDENCE_QUESTIONS.every(
        (question) => draft[question] !== null,
    );
    const conflict = INDEPENDENCE_QUESTIONS.some(
        (question) => draft[question] === true,
    );

    let body: ReactNode;

    if (mode === 'confirm' && independence.step === 'confirm') {
        body = (
            <>
                <p className="text-[12.5px] leading-[1.55] text-rz-secondary">
                    {t('auditor.independence.confirm_lead', {
                        date: formatDueAt(independence.declared_at, locale),
                    })}
                </p>
                <label className="mt-3 flex items-start gap-2.5 rounded-xl border border-rz-border px-3 py-3 text-[13px] font-semibold text-rz-ink">
                    <input
                        type="checkbox"
                        checked={unchanged}
                        onChange={(event) => setUnchanged(event.target.checked)}
                        className="mt-0.5 size-4"
                    />
                    {t('auditor.independence.unchanged')}
                </label>
                <AuditorCommandNotice placement="sheet" className="mt-3" />
                <div className="mt-4 flex gap-2">
                    <button
                        type="button"
                        onClick={() => setMode('declare')}
                        className={SECONDARY_BUTTON}
                    >
                        {t('auditor.independence.something_changed')}
                    </button>
                    <button
                        type="button"
                        disabled={!unchanged || busy}
                        aria-busy={busy || undefined}
                        onClick={() => onAccept({ confirmed: true })}
                        className={cn(FORM_PRIMARY, 'flex-1')}
                    >
                        {t('auditor.independence.accept')}
                    </button>
                </div>
            </>
        );
    } else {
        body = (
            <>
                {independence.step === 'declare' && independence.changed && (
                    <p className="mb-2 rounded-[10px] border border-[#f2d69a] px-3 py-2 text-[11.5px] leading-[1.5] text-[#8a6d2b] dark:border-[rgba(240,160,96,.3)] dark:text-[#e3b56a]">
                        {t('auditor.independence.changed')}
                    </p>
                )}
                <div>
                    {INDEPENDENCE_QUESTIONS.map((question) => (
                        <Question
                            key={question}
                            question={question}
                            value={draft[question]}
                            onChange={(value) =>
                                setDraft({ ...draft, [question]: value })
                            }
                        />
                    ))}
                </div>
                {conflict ? (
                    <div
                        role="status"
                        className="mt-3 rounded-xl bg-[#fdeceb] px-3 py-3 text-[12px] leading-[1.5] text-[#8c2a22] dark:bg-[rgba(255,107,111,.14)] dark:text-[#ff8a8c]"
                    >
                        {t('auditor.independence.conflict_note')}
                    </div>
                ) : (
                    <div className="mt-3">
                        <label
                            htmlFor="independence-note"
                            className={SHEET_LABEL}
                        >
                            {t('auditor.independence.note')}
                        </label>
                        <textarea
                            id="independence-note"
                            rows={2}
                            maxLength={2000}
                            value={note}
                            onChange={(event) => setNote(event.target.value)}
                            placeholder={t(
                                'auditor.independence.note_placeholder',
                            )}
                            className={NOTE_FIELD}
                        />
                    </div>
                )}
                <AuditorCommandNotice placement="sheet" className="mt-3" />
                <div className="mt-4 flex gap-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className={SECONDARY_BUTTON}
                    >
                        {t('auditor.independence.cancel')}
                    </button>
                    {conflict ? (
                        onConflict !== null && (
                            <button
                                type="button"
                                onClick={onConflict}
                                className={cn(
                                    FORM_PRIMARY,
                                    'flex-1 bg-[#b3352a]',
                                )}
                            >
                                {t('auditor.independence.declare_conflict')}
                            </button>
                        )
                    ) : (
                        <button
                            type="button"
                            disabled={!answered || busy}
                            aria-busy={busy || undefined}
                            onClick={() =>
                                onAccept({
                                    answers: {
                                        financial_interest: false,
                                        role_tie: false,
                                        family_or_business: false,
                                        other: false,
                                    },
                                    note: note.trim(),
                                })
                            }
                            className={cn(FORM_PRIMARY, 'flex-1')}
                        >
                            {t('auditor.independence.accept')}
                        </button>
                    )}
                </div>
            </>
        );
    }

    return (
        <BottomSheet
            title={t('auditor.independence.title', { business })}
            lead={t(
                mode === 'confirm'
                    ? 'auditor.independence.confirm_title_lead'
                    : 'auditor.independence.lead',
            )}
            onClose={onClose}
        >
            {body}
        </BottomSheet>
    );
}
