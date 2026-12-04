import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { formatTimestamp } from '@/components/admin/format';
import { Chip, EXPLAIN } from '@/components/admin/ui';
import { FieldError } from '@/components/rozine/form';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type {
    IndependenceAnswers,
    IndependenceDeclaration,
    StaffViewer,
} from '@/types/admin';

/** The four questions, in the order the partner answers them. */
export const QUESTIONS = [
    'financial_interest',
    'role_tie',
    'family_or_business',
    'other',
] as const satisfies readonly (keyof IndependenceAnswers)[];

type Rule = 'block' | 'unblock' | 'false_declaration';

/** The partner's answers: each question with their yes or no. */
export function DeclarationAnswers({
    answers,
}: {
    answers: IndependenceAnswers;
}) {
    const { t } = useTranslation();

    return (
        <ul className="mt-2 space-y-1">
            {QUESTIONS.map((question) => (
                <li
                    key={question}
                    className="flex items-start justify-between gap-3 text-[12.5px]"
                >
                    <span className={cn('leading-[1.5]', EXPLAIN)}>
                        {t(`admin.independence.question.${question}`)}
                    </span>
                    <span
                        className={cn(
                            'shrink-0 font-bold',
                            answers[question]
                                ? 'text-[#b3352a] dark:text-[#ff6b6f]'
                                : 'text-rz-ink',
                        )}
                    >
                        {answers[question]
                            ? t('admin.independence.yes')
                            : t('admin.independence.no')}
                    </span>
                </li>
            ))}
        </ul>
    );
}

/** Where the declaration stands: clear, a conflict, blocked or flagged, and whether it is current. */
function DeclarationChips({
    declaration,
}: {
    declaration: IndependenceDeclaration;
}) {
    const { t } = useTranslation();

    return (
        <div className="flex flex-wrap gap-1.5">
            <Chip tone={declaration.conflict ? 'red' : 'green'}>
                {declaration.conflict
                    ? t('admin.independence.conflict')
                    : t('admin.independence.clear')}
            </Chip>
            {!declaration.current && (
                <Chip tone="amber">{t('admin.independence.stale')}</Chip>
            )}
            {declaration.blocked && (
                <Chip tone="red">{t('admin.independence.blocked')}</Chip>
            )}
            {declaration.flagged && (
                <Chip tone="red">{t('admin.independence.flagged')}</Chip>
            )}
        </div>
    );
}

/** Every version the partner saved and every ruling compliance made, newest first. */
function DeclarationHistory({
    declaration,
}: {
    declaration: IndependenceDeclaration;
}) {
    const { t } = useTranslation();

    if (declaration.versions.length === 0 && declaration.rulings.length === 0) {
        return null;
    }

    return (
        <details className="mt-2.5">
            <summary className="cursor-pointer text-[12px] font-semibold text-[#157357] dark:text-rz-positive">
                {t('admin.independence.history', {
                    count: declaration.versions.length,
                })}
            </summary>
            <ol className="mt-2 space-y-2">
                {declaration.rulings.map((ruling) => (
                    <li
                        key={`ruling-${ruling.at}-${ruling.kind}`}
                        className="rounded-[10px] bg-[rgba(179,53,42,.06)] px-3 py-2 text-[12px] leading-[1.5]"
                    >
                        <p className="font-bold text-rz-ink">
                            {t(`admin.independence.ruling.${ruling.kind}`)}
                            {' · '}
                            {formatTimestamp(ruling.at)}
                            {ruling.by !== '' && ` · ${ruling.by}`}
                        </p>
                        <p className={EXPLAIN}>{ruling.reason}</p>
                    </li>
                ))}
                {declaration.versions.map((version) => (
                    <li
                        key={version.revision}
                        className="rounded-[10px] bg-[#f7f9fd] px-3 py-2 text-[12px] leading-[1.5] dark:bg-rz-surface-muted"
                    >
                        <p className="font-bold text-rz-ink">
                            {t('admin.independence.version', {
                                revision: version.revision,
                            })}
                            {' · '}
                            {t(`admin.independence.kind.${version.kind}`)}
                            {' · '}
                            {formatTimestamp(version.at)}
                            {version.by !== '' && ` · ${version.by}`}
                        </p>
                        <p className={EXPLAIN}>
                            {QUESTIONS.filter(
                                (question) => version.answers[question],
                            )
                                .map((question) =>
                                    t(`admin.independence.short.${question}`),
                                )
                                .join(', ') || t('admin.independence.none')}
                        </p>
                        {version.note !== '' && (
                            <p className="text-rz-ink">“{version.note}”</p>
                        )}
                    </li>
                ))}
            </ol>
        </details>
    );
}

/**
 * The offered or accepting partner's declaration at this Business, shown on its audit (Erastus, 4
 * Dec 2026): their answers, where it stands and every version.
 */
export function AuditDeclaration({
    declaration,
    partner,
}: {
    declaration: IndependenceDeclaration;
    partner: string | null;
}) {
    const { t } = useTranslation();

    return (
        <div className="mt-4 border-t border-[#e3e9f3] pt-3 dark:border-rz-border">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-[11.5px] font-bold text-rz-slate">
                    {t('admin.independence.audit_title', {
                        name: partner ?? '',
                    })}
                </h4>
                <DeclarationChips declaration={declaration} />
            </div>
            <DeclarationAnswers answers={declaration.answers} />
            <DeclarationHistory declaration={declaration} />
        </div>
    );
}

/** Block, lift or flag, with the reason the record keeps, under the viewer's name. */
function RuleForm({
    declaration,
    url,
    rule,
    viewer,
    onDone,
}: {
    declaration: IndependenceDeclaration;
    url: string;
    rule: Rule;
    viewer: StaffViewer;
    onDone: () => void;
}) {
    const { t } = useTranslation();
    const [requestId] = useState(() => crypto.randomUUID());
    const form = useForm({ kind: rule, reason: '', request_id: requestId });
    const id = `independence-${declaration.business_id}-${rule}`;
    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post(url, { preserveScroll: true, onSuccess: onDone });
    };
    const errors = form.errors as Record<string, string | undefined>;

    return (
        <form
            onSubmit={submit}
            aria-label={t(`admin.independence.rule.${rule}.form`, {
                business:
                    declaration.business ||
                    t('admin.independence.unnamed_business'),
            })}
            className="mt-2.5 rounded-[11px] border border-rz-hairline p-3"
        >
            <p className={cn('text-[12px] leading-[1.5]', EXPLAIN)}>
                {t(`admin.independence.rule.${rule}.body`)}
            </p>
            <label
                htmlFor={id}
                className="mt-2 block text-[11px] font-bold text-rz-slate"
            >
                {t('admin.independence.reason')}
            </label>
            <textarea
                id={id}
                value={form.data.reason}
                onChange={(event) => form.setData('reason', event.target.value)}
                aria-invalid={
                    errors.reason !== undefined ||
                    errors.independence !== undefined ||
                    undefined
                }
                aria-describedby={`${id}-error`}
                className="mt-1 min-h-[56px] w-full resize-y rounded-[10px] border border-rz-hairline bg-[#f7f9fd] px-3 py-2 text-[13px] text-rz-ink outline-none focus:border-rz-focus-border dark:bg-rz-field"
            />
            <FieldError id={`${id}-error`}>
                {errors.reason ?? errors.independence}
            </FieldError>
            <p className="mt-1.5 text-[11px] text-rz-muted">
                {t('admin.stage.logged_as', {
                    name: viewer.name,
                    role: t(`admin.role.${viewer.role}`),
                })}
            </p>
            <div className="mt-2 flex gap-2">
                <button
                    type="button"
                    onClick={onDone}
                    className="h-[36px] rounded-[10px] border border-rz-hairline px-3 text-[12.5px] font-semibold text-rz-slate"
                >
                    {t('admin.stage.cancel')}
                </button>
                <button
                    type="submit"
                    disabled={form.data.reason.trim() === '' || form.processing}
                    aria-busy={form.processing || undefined}
                    className={cn(
                        'h-[36px] flex-1 rounded-[10px] text-[12.5px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-50',
                        rule === 'unblock' ? 'bg-[#157357]' : 'bg-[#b3352a]',
                    )}
                >
                    {t(`admin.independence.rule.${rule}.cta`)}
                </button>
            </div>
        </form>
    );
}

/** One Business on the partner's 360: their declaration, its history and compliance's actions. */
function DeclarationRow({
    declaration,
    viewer,
}: {
    declaration: IndependenceDeclaration;
    viewer: StaffViewer;
}) {
    const { t } = useTranslation();
    const [open, setOpen] = useState<Rule | null>(null);
    const rules: Rule[] = declaration.blocked
        ? ['unblock']
        : declaration.revision > 0 && !declaration.flagged
          ? ['block', 'false_declaration']
          : ['block'];

    return (
        <li className="border-b border-rz-hairline px-4 py-3 last:border-b-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[13px] font-bold text-rz-ink">
                    {declaration.business ||
                        t('admin.independence.unnamed_business')}
                </p>
                <DeclarationChips declaration={declaration} />
            </div>
            {declaration.revision > 0 ? (
                <DeclarationAnswers answers={declaration.answers} />
            ) : (
                <p className={cn('mt-1 text-[12px]', EXPLAIN)}>
                    {t('admin.independence.not_declared')}
                </p>
            )}
            <DeclarationHistory declaration={declaration} />
            {declaration.rule &&
                (open === null ? (
                    <div className="mt-2.5 flex flex-wrap gap-3">
                        {rules.map((rule) => (
                            <button
                                key={rule}
                                type="button"
                                onClick={() => setOpen(rule)}
                                className={cn(
                                    'text-[12px] font-semibold underline',
                                    rule === 'unblock'
                                        ? 'text-[#157357] dark:text-rz-positive'
                                        : 'text-[#b3352a] dark:text-[#ff6b6f]',
                                )}
                            >
                                {t(`admin.independence.rule.${rule}.open`)}
                            </button>
                        ))}
                    </div>
                ) : (
                    <RuleForm
                        declaration={declaration}
                        url={declaration.rule.url}
                        rule={open}
                        viewer={viewer}
                        onDone={() => setOpen(null)}
                    />
                ))}
        </li>
    );
}

/**
 * An Audit Partner's independence on their 360 (Erastus, 4 Dec 2026): each Business they declared
 * at, every version, and compliance's veto: block them there, lift it, or flag a false declaration.
 */
export function PartnerIndependence({
    declarations,
    viewer,
    section,
    box,
}: {
    declarations: IndependenceDeclaration[];
    viewer: StaffViewer;
    section: string;
    box: string;
}) {
    const { t } = useTranslation();

    return (
        <section aria-label={t('admin.independence.title')} className="mb-5">
            <h3 className={section}>{t('admin.independence.title')}</h3>
            <p className={cn('mt-1 text-[12px] leading-[1.5]', EXPLAIN)}>
                {t('admin.independence.hint')}
            </p>
            {declarations.length === 0 ? (
                <p
                    className={cn(
                        box,
                        'mt-2.5 px-4 py-3 text-[12.5px]',
                        EXPLAIN,
                    )}
                >
                    {t('admin.independence.empty')}
                </p>
            ) : (
                <ul className={cn(box, 'mt-2.5')}>
                    {declarations.map((declaration) => (
                        <DeclarationRow
                            key={declaration.business_id}
                            declaration={declaration}
                            viewer={viewer}
                        />
                    ))}
                </ul>
            )}
        </section>
    );
}
