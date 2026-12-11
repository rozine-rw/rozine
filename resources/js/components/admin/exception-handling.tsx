import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { ReasonStage } from '@/components/admin/reason-stage';
import { FieldError } from '@/components/rozine/form';
import { useTranslation } from '@/hooks/use-translation';
import type { ExceptionItem, StaffViewer } from '@/types/admin';

/**
 * Working one exception (#813; BRS ADM-R04, LED-R05): the handling panel Exceptions opens under a
 * row, and Reconciliation opens under a break, so a break is assigned, escalated and resolved with
 * a written resolution from either page against the same server record.
 */
type HandledItem = Pick<ExceptionItem, 'id' | 'kind' | 'reference'>;

export type ExceptionHandlingActions = NonNullable<ExceptionItem['actions']>;

/** Gives the exception an owner from everyone who works exceptions. */
function AssignForm({
    item,
    action,
}: {
    item: HandledItem;
    action: ExceptionHandlingActions['assign'];
}) {
    const { t } = useTranslation();
    const form = useForm<{ owner: string }>({
        owner: action.current === null ? '' : String(action.current),
    });
    const fieldId = `owner-${item.kind}-${item.id}`;

    return (
        <form
            onSubmit={(event) => {
                event.preventDefault();
                form.transform((data) => ({
                    ...data,
                    request_id: crypto.randomUUID(),
                }));
                form.post(action.url, { preserveScroll: true });
            }}
            className="flex flex-wrap items-center gap-2"
        >
            <label
                htmlFor={fieldId}
                className="text-[11px] font-bold tracking-[.04em] text-rz-slate uppercase"
            >
                {t('admin.exceptions.assign.label')}
            </label>
            <select
                id={fieldId}
                value={form.data.owner}
                onChange={(event) => form.setData('owner', event.target.value)}
                aria-describedby={`${fieldId}-error`}
                className="rounded-lg border border-rz-hairline bg-rz-surface px-2.5 py-1.5 text-[12.5px] font-semibold text-rz-ink"
            >
                <option value="" disabled>
                    {t('admin.exceptions.assign.choose')}
                </option>
                {action.owners.map((owner) => (
                    <option key={owner.id} value={String(owner.id)}>
                        {owner.name}
                    </option>
                ))}
            </select>
            <button
                type="submit"
                disabled={
                    form.processing ||
                    form.data.owner === '' ||
                    form.data.owner === String(action.current)
                }
                className="rounded-lg bg-[#1e3aff] px-3 py-1.5 text-[11.5px] font-semibold text-white disabled:opacity-50"
            >
                {t('admin.exceptions.assign.send')}
            </button>
            <FieldError id={`${fieldId}-error`}>{form.errors.owner}</FieldError>
        </form>
    );
}

type Stage = 'escalate' | 'resolve' | 'clear' | 'confirm';

const STAGE_TONE: Record<Stage, 'green' | 'amber' | 'red'> = {
    escalate: 'amber',
    resolve: 'green',
    clear: 'green',
    confirm: 'red',
};

/**
 * The row's handling panel: who owns it, Escalate with a reason and, where it is resolved here,
 * Resolve with a written resolution. Both reasons go through the reason stage, logged by name.
 */
export function HandlePanel({
    item,
    actions,
    viewer,
}: {
    item: HandledItem;
    actions: ExceptionHandlingActions;
    viewer: StaffViewer;
}) {
    const { t } = useTranslation();
    const [stage, setStage] = useState<Stage | null>(null);
    const [requestId, setRequestId] = useState(() => crypto.randomUUID());
    const open = (next: Stage) => {
        setRequestId(crypto.randomUUID());
        setStage(next);
    };
    // A sanctions or PEP match is cleared as a false positive by Resolve, or confirmed (#817 QA).
    const screening = actions.confirm !== null;
    const resolveStage: Stage = screening ? 'clear' : 'resolve';
    const action =
        stage === null
            ? null
            : stage === 'clear'
              ? actions.resolve
              : actions[stage];

    return (
        <div className="border-b border-[#e2e8f4] bg-[#f8fafc] px-5 py-3.5 dark:border-rz-border dark:bg-rz-surface-sunken">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <AssignForm item={item} action={actions.assign} />
                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={() => open('escalate')}
                        className="rounded-lg border border-[#c2661f] px-3 py-1.5 text-[11.5px] font-semibold text-[#a55418] dark:text-rz-warning-text"
                    >
                        {t('admin.exceptions.escalate.open')}
                    </button>
                    {actions.resolve !== null && (
                        <button
                            type="button"
                            onClick={() => open(resolveStage)}
                            className="rounded-lg bg-[#1d9e75] px-3 py-1.5 text-[11.5px] font-semibold text-white"
                        >
                            {t(`admin.exceptions.${resolveStage}.open`)}
                        </button>
                    )}
                    {actions.confirm !== null && (
                        <button
                            type="button"
                            onClick={() => open('confirm')}
                            className="rounded-lg bg-[#e5484d] px-3 py-1.5 text-[11.5px] font-semibold text-white"
                        >
                            {t('admin.exceptions.confirm.open')}
                        </button>
                    )}
                </div>
            </div>
            {actions.resolve === null &&
                (item.kind === 'complaint' || item.kind === 'cart_release') && (
                    <p className="mt-2 text-[11.5px] text-rz-muted">
                        {t(`admin.exceptions.resolve.elsewhere.${item.kind}`)}
                    </p>
                )}
            {stage !== null && action !== null && (
                <ReasonStage
                    key={requestId}
                    title={t(`admin.exceptions.${stage}.title`, {
                        reference: item.reference,
                    })}
                    body={t(`admin.exceptions.${stage}.body`)}
                    cta={t(`admin.exceptions.${stage}.cta`)}
                    placeholder={t(`admin.exceptions.${stage}.placeholder`)}
                    tone={STAGE_TONE[stage]}
                    action={action}
                    viewer={viewer}
                    onCancel={() => setStage(null)}
                    payload={{ request_id: requestId }}
                />
            )}
        </div>
    );
}
