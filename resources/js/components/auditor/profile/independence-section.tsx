import { router } from '@inertiajs/react';
import { useState } from 'react';
import { formatDueAt } from '@/components/auditor/clock';
import { BottomSheet } from '@/components/auditor/sheets/bottom-sheet';
import { INDEPENDENCE_QUESTIONS } from '@/components/auditor/sheets/independence-sheet';
import {
    FORM_PRIMARY,
    NOTE_FIELD,
    SECONDARY_BUTTON,
    SHEET_LABEL,
} from '@/components/auditor/sheets/reason-sheet';
import { Eyebrow } from '@/components/auditor/ui';
import { FieldError } from '@/components/rozine/form';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type { AuditorDeclaration, IndependenceAnswers } from '@/types/auditor';

/** Change one declaration: the four answers and a note, saved as a new version. */
function UpdateSheet({
    declaration,
    url,
    onClose,
}: {
    declaration: AuditorDeclaration;
    url: string;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const [answers, setAnswers] = useState<IndependenceAnswers>(
        declaration.answers,
    );
    const [note, setNote] = useState('');
    const [requestId] = useState(() => crypto.randomUUID());
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const save = () => {
        setSaving(true);
        router.post(
            url,
            {
                expected_revision: declaration.revision,
                request_id: requestId,
                answers,
                note: note.trim(),
            },
            {
                preserveScroll: true,
                onSuccess: onClose,
                onError: (errors) =>
                    setError(
                        errors.independence ??
                            t('auditor.independence.save_failed'),
                    ),
                onFinish: () => setSaving(false),
            },
        );
    };

    return (
        <BottomSheet
            title={t('auditor.independence.update_title', {
                business: declaration.business,
            })}
            lead={t('auditor.independence.update_lead')}
            onClose={onClose}
        >
            <div>
                {INDEPENDENCE_QUESTIONS.map((question) => (
                    <label
                        key={question}
                        className="flex items-center justify-between gap-3 border-b border-rz-border py-2.5 text-[13px] leading-[1.45] text-rz-ink last:border-b-0"
                    >
                        {t(`auditor.independence.question.${question}`)}
                        <input
                            type="checkbox"
                            role="switch"
                            checked={answers[question]}
                            onChange={(event) =>
                                setAnswers({
                                    ...answers,
                                    [question]: event.target.checked,
                                })
                            }
                            className="size-5 shrink-0"
                        />
                    </label>
                ))}
            </div>
            <div className="mt-3">
                <label
                    htmlFor="independence-update-note"
                    className={SHEET_LABEL}
                >
                    {t('auditor.independence.note')}
                </label>
                <textarea
                    id="independence-update-note"
                    rows={2}
                    maxLength={2000}
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder={t('auditor.independence.note_placeholder')}
                    aria-describedby="independence-update-error"
                    className={NOTE_FIELD}
                />
                <FieldError id="independence-update-error">
                    {error ?? undefined}
                </FieldError>
            </div>
            <div className="mt-4 flex gap-2">
                <button
                    type="button"
                    onClick={onClose}
                    className={SECONDARY_BUTTON}
                >
                    {t('auditor.independence.cancel')}
                </button>
                <button
                    type="button"
                    onClick={save}
                    disabled={saving}
                    aria-busy={saving || undefined}
                    className={cn(FORM_PRIMARY, 'flex-1')}
                >
                    {t('auditor.independence.save')}
                </button>
            </div>
        </BottomSheet>
    );
}

/**
 * Independence (Erastus, 4 Dec 2026): every Business the partner has declared at, their latest
 * answers and when, and an update they may make at any time. Every version is kept, and admins see
 * them on the audit and on the partner's record.
 */
export function IndependenceSection({
    declarations,
}: {
    declarations: AuditorDeclaration[];
}) {
    const { t, locale } = useTranslation();
    const [editing, setEditing] = useState<string | null>(null);
    const open = declarations.find(
        (declaration) => declaration.business_id === editing,
    );
    const url = open?.update?.url;

    return (
        <section>
            <Eyebrow as="h2">{t('auditor.independence.section')}</Eyebrow>
            <p className="mt-1 text-[11.5px] leading-[1.5] text-rz-secondary">
                {t('auditor.independence.section_sub')}
            </p>
            {declarations.length === 0 ? (
                <p className="mt-2.5 rounded-2xl border border-rz-border bg-rz-surface p-[15px] text-[12.5px] text-rz-secondary">
                    {t('auditor.independence.empty')}
                </p>
            ) : (
                <ul className="mt-2.5 rounded-2xl border border-rz-border bg-rz-surface">
                    {declarations.map((declaration) => (
                        <li
                            key={declaration.business_id}
                            className="flex items-center gap-3 border-b border-rz-border px-[15px] py-3 last:border-b-0"
                        >
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-[13.5px] font-bold text-rz-ink">
                                    {declaration.business}
                                </p>
                                <p className="mt-0.5 text-[11.5px] leading-[1.5] text-rz-secondary">
                                    {declaration.blocked
                                        ? t('auditor.independence.blocked')
                                        : declaration.conflict
                                          ? t('auditor.independence.conflict')
                                          : t('auditor.independence.clear')}
                                    {declaration.declared_at !== null &&
                                        ` · ${formatDueAt(declaration.declared_at, locale)}`}
                                    {!declaration.current &&
                                        ` · ${t('auditor.independence.stale')}`}
                                </p>
                            </div>
                            {declaration.update !== null && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        setEditing(declaration.business_id)
                                    }
                                    className="shrink-0 text-[12.5px] font-bold text-rz-accent-app-text"
                                >
                                    {t('auditor.independence.update')}
                                </button>
                            )}
                        </li>
                    ))}
                </ul>
            )}
            {open && url !== undefined && (
                <UpdateSheet
                    key={open.business_id}
                    declaration={open}
                    url={url}
                    onClose={() => setEditing(null)}
                />
            )}
        </section>
    );
}
