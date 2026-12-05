import { useState } from 'react';
import { CARD, Eyebrow, PRIMARY } from '@/components/auditor/ui';
import { fieldErrors, post } from '@/components/auditor/visit/use-flash-visit';
import type { VisitErrors } from '@/components/auditor/visit/use-flash-visit';
import { usePerkOffer } from '@/components/business/perk-step';
import { useTranslation } from '@/hooks/use-translation';
import { formatRwf } from '@/lib/rozine/format';
import { cn } from '@/lib/utils';
import type { AuditorPerk } from '@/types/perks';

const rwf = (amount: string) => ({ currency: 'RWF' as const, amount });

/** Codes the server answers without a field, in the partner's words. */
const REFUSALS: Record<string, string> = {
    PERK_NOT_ELIGIBLE: 'auditor.perks.not_eligible',
    PERK_NOT_FOUND: 'auditor.perks.not_found',
};

function PerkRow({
    perk,
    onAnswer,
}: {
    perk: AuditorPerk;
    onAnswer: (perks: AuditorPerk[]) => void;
}) {
    const { t } = useTranslation();
    const offer = usePerkOffer();
    const [code, setCode] = useState('');
    const [busy, setBusy] = useState(false);
    const [errors, setErrors] = useState<VisitErrors>({});
    const confirm = perk.confirm;

    return (
        <li className="rounded-xl border border-rz-hairline p-3">
            <div className="flex items-start justify-between gap-3">
                <p className="text-[14px] font-semibold text-rz-ink">
                    {offer(perk)}
                </p>
                <span
                    className={cn(
                        'shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold',
                        perk.status === 'draft'
                            ? 'bg-rz-warning-tint text-rz-warning-text'
                            : 'bg-rz-positive-tint text-rz-positive',
                    )}
                >
                    {t(`auditor.perks.status.${perk.status}`)}
                </span>
            </div>
            <ul className="mt-1.5 text-[12.5px] text-rz-secondary">
                {perk.items.map((item) => (
                    <li key={item.name}>
                        {t('auditor.perks.item', {
                            name: item.name,
                            price: formatRwf(rwf(item.price)),
                        })}
                    </li>
                ))}
            </ul>
            <p className="mt-1 text-[12.5px] text-rz-secondary">
                {t('perk.uses', { count: perk.uses_per_month })} ·{' '}
                {t('perk.step.worst_case', {
                    worst: formatRwf(rwf(perk.affordability.worst_case)),
                    limit: formatRwf(rwf(perk.affordability.limit)),
                    holders: perk.affordability.expected_holders,
                })}
            </p>
            {confirm !== null && (
                <form
                    className="mt-3"
                    onSubmit={(event) => {
                        event.preventDefault();
                        setBusy(true);
                        setErrors({});
                        void post(confirm.url, { code })
                            .then(({ status, data }) => {
                                if (status >= 200 && status < 300) {
                                    onAnswer(data.perks as AuditorPerk[]);

                                    return;
                                }

                                setErrors(fieldErrors(data));
                            })
                            .finally(() => setBusy(false));
                    }}
                >
                    <p className="text-[12.5px] text-rz-ink">
                        {t('auditor.perks.confirm_intro')}
                    </p>
                    <div className="mt-2 flex gap-2">
                        <label className="sr-only" htmlFor={`perk-${perk.id}`}>
                            {t('auditor.perks.code')}
                        </label>
                        <input
                            id={`perk-${perk.id}`}
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            maxLength={6}
                            placeholder="123456"
                            value={code}
                            onChange={(event) => setCode(event.target.value)}
                            className="w-32 rounded-xl border border-rz-border bg-rz-surface px-3 py-2 text-sm text-rz-ink"
                        />
                        <button
                            type="submit"
                            disabled={busy || code.length !== 6}
                            className={cn(
                                'rounded-xl px-4 py-2 text-[13px]',
                                PRIMARY,
                            )}
                        >
                            {busy
                                ? t('auditor.perks.confirming')
                                : t('auditor.perks.confirm')}
                        </button>
                    </div>
                    {Object.entries(errors).map(([field, message]) => (
                        <p
                            key={field}
                            role="alert"
                            className="mt-1.5 text-[12px] text-rz-danger-text"
                        >
                            {field === '_'
                                ? t(
                                      (REFUSALS[message] ??
                                          'auditor.perks.failed') as 'auditor.perks.failed',
                                  )
                                : message}
                        </p>
                    ))}
                </form>
            )}
        </li>
    );
}

/**
 * The business's investor perk, for the partner on site (BRS v4.1 PRK-R02): the terms the business
 * drafted in its Listing Builder with the affordability check, and "Confirm perk" with the partner's
 * authenticator code. Once confirmed it is fixed for the life of the note.
 */
export function PerkConfirmCard({ perks }: { perks: AuditorPerk[] }) {
    const { t } = useTranslation();
    const [shown, setShown] = useState(perks);

    if (shown.length === 0) {
        return null;
    }

    return (
        <section
            aria-labelledby="auditor-perks-title"
            className={cn(CARD, 'mb-5 p-4')}
        >
            <Eyebrow as="h2" className="mb-1">
                <span id="auditor-perks-title">{t('auditor.perks.title')}</span>
            </Eyebrow>
            <p className="text-[12.5px] text-rz-secondary">
                {t('auditor.perks.intro')}
            </p>
            <ul className="mt-3 flex flex-col gap-2.5">
                {shown.map((perk) => (
                    <PerkRow key={perk.id} perk={perk} onAnswer={setShown} />
                ))}
            </ul>
        </section>
    );
}
