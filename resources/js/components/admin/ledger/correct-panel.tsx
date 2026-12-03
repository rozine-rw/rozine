import { useState } from 'react';
import { ReasonStage } from '@/components/admin/reason-stage';
import { EXPLAIN } from '@/components/admin/ui';
import { useTranslation } from '@/hooks/use-translation';
import { formatRwf } from '@/lib/rozine/format';
import { cn } from '@/lib/utils';
import type { RouteAction } from '@/types';
import type { StaffViewer } from '@/types/admin';

type Direction = 'credit' | 'debit';

const WHOLE_RWF = /^[1-9][0-9]{0,11}$/;

/**
 * Correct a ledger entry (#814; BRS ADM-R02, GEN-R05, FEE-R03): staff choose which way the money
 * moves and how much, then confirm through the reason stage, whose button stays disabled until a
 * reason is written. The server posts a new entry linked to this one; this entry never changes.
 */
export function CorrectPanel({
    entryId,
    action,
    viewer,
}: {
    entryId: string;
    action: RouteAction;
    viewer: StaffViewer;
}) {
    const { t } = useTranslation();
    const [step, setStep] = useState<'closed' | 'amount' | 'reason'>(
        'closed',
    );
    const [direction, setDirection] = useState<Direction>('credit');
    const [amount, setAmount] = useState('');
    const [requestId, setRequestId] = useState(() => crypto.randomUUID());
    const valid = WHOLE_RWF.test(amount);

    if (step === 'closed') {
        return (
            <button
                type="button"
                onClick={() => setStep('amount')}
                className="mt-3.5 block w-full rounded-[11px] border border-[#e5484d] bg-rz-surface p-[11px] text-center text-[13px] font-bold text-[#b3352a] dark:text-[#ff6b6f]"
            >
                {t('admin.ledger.correct.open')}
            </button>
        );
    }

    if (step === 'reason') {
        return (
            <ReasonStage
                key={requestId}
                title={t('admin.ledger.correct.stage_title')}
                body={t(`admin.ledger.correct.stage_body_${direction}`, {
                    amount: formatRwf({ currency: 'RWF', amount }),
                    id: entryId,
                })}
                cta={t('admin.ledger.correct.cta')}
                placeholder={t('admin.ledger.correct.placeholder')}
                tone="red"
                action={action}
                viewer={viewer}
                payload={{ direction, amount, request_id: requestId }}
                onCancel={() => {
                    setStep('closed');
                    setAmount('');
                    setRequestId(crypto.randomUUID());
                }}
            />
        );
    }

    return (
        <form
            aria-label={t('admin.ledger.correct.title', { id: entryId })}
            onSubmit={(event) => {
                event.preventDefault();
                if (valid) {
                    setStep('reason');
                }
            }}
            className="mt-[18px] rounded-[15px] border-[1.5px] border-[#e5484d] bg-rz-surface p-[18px]"
        >
            <div className="text-[15px] font-bold text-rz-ink">
                {t('admin.ledger.correct.title', { id: entryId })}
            </div>
            <p className={cn('mt-[5px] text-[12.5px] leading-[1.55]', EXPLAIN)}>
                {t('admin.ledger.correct.explain')}
            </p>
            <fieldset className="mt-3">
                <legend className="text-[12px] font-semibold text-rz-ink">
                    {t('admin.ledger.correct.direction')}
                </legend>
                {(['credit', 'debit'] as const).map((choice) => (
                    <label
                        key={choice}
                        className="mt-2 flex items-center gap-2 text-[12.5px] text-rz-ink"
                    >
                        <input
                            type="radio"
                            name="direction"
                            value={choice}
                            checked={direction === choice}
                            onChange={() => setDirection(choice)}
                        />
                        {t(`admin.ledger.correct.${choice}`)}
                    </label>
                ))}
            </fieldset>
            <label
                htmlFor={`correct-amount-${entryId}`}
                className="mt-3 block text-[12px] font-semibold text-rz-ink"
            >
                {t('admin.ledger.correct.amount')}
            </label>
            <input
                id={`correct-amount-${entryId}`}
                inputMode="numeric"
                autoComplete="off"
                value={amount}
                onChange={(event) =>
                    setAmount(event.target.value.replace(/[\s,]/g, ''))
                }
                aria-describedby={`correct-amount-${entryId}-hint`}
                className="mt-1.5 h-[40px] w-full rounded-[11px] border border-rz-hairline bg-[#f7f9fd] px-[13px] text-[13px] text-rz-ink tabular-nums outline-none focus:border-rz-focus-border focus:shadow-[0_0_0_3.5px_var(--rz-focus-ring)] dark:bg-rz-field"
            />
            <p
                id={`correct-amount-${entryId}-hint`}
                className="mt-1 text-[11.5px] text-rz-muted"
            >
                {t('admin.ledger.correct.amount_hint')}
            </p>
            <div className="mt-3.5 flex gap-2.5">
                <button
                    type="button"
                    onClick={() => setStep('closed')}
                    className="h-[42px] rounded-[11px] border border-rz-hairline bg-rz-surface px-[18px] text-[13px] font-semibold text-rz-slate"
                >
                    {t('admin.ledger.correct.cancel')}
                </button>
                <button
                    type="submit"
                    disabled={!valid}
                    className="h-[42px] flex-1 rounded-[11px] bg-[#e5484d] text-[13.5px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {t('admin.ledger.correct.continue')}
                </button>
            </div>
        </form>
    );
}
