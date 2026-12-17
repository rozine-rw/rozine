import { router, useForm } from '@inertiajs/react';
import { FieldError } from '@/components/rozine/form';
import { useTranslation } from '@/hooks/use-translation';
import { judgePerk } from '@/lib/perks';
import { formatRwf } from '@/lib/rozine/format';
import { cn } from '@/lib/utils';
import type { ListingPerk, PerkItem, PerkTerms } from '@/types/perks';

const rwf = (amount: string) => ({ currency: 'RWF' as const, amount });

const INPUT =
    'mt-1 w-full rounded-xl border border-rz-border bg-rz-surface px-3 py-2 text-sm text-rz-ink';

type PerkForm = {
    kind: PerkTerms['kind'];
    percent: string;
    max_per_use: string;
    fixed_amount: string;
    uses_per_month: PerkTerms['uses_per_month'];
    items: PerkItem[];
};

/** "10% off, up to RWF 500 a use" or "RWF 1,000 off". */
export function usePerkOffer() {
    const { t } = useTranslation();

    return (
        perk: Pick<
            PerkTerms,
            'kind' | 'percent' | 'max_per_use' | 'fixed_amount'
        >,
    ) =>
        perk.kind === 'percent'
            ? t('perk.offer.percent', {
                  percent: perk.percent ?? 0,
                  max: formatRwf(rwf(perk.max_per_use ?? '0')),
              })
            : t('perk.offer.fixed', {
                  amount: formatRwf(rwf(perk.fixed_amount ?? '0')),
              });
}

/**
 * The Listing Builder's perk step (BRS v4.1 PRK-R01, PRK-R02). Only a business its CPA confirmed
 * sells directly to people at a verified location may offer one. The business sets the discount,
 * the 1 to 5 items with their regular prices and the uses a month, sees the affordability check pass
 * or fail as it types, and saves; the CPA then confirms it with their code on the next visit. A
 * confirmed perk, or one under a signed prospectus, is shown and never changes.
 */
export function PerkStep({ perk }: { perk: ListingPerk }) {
    const { t } = useTranslation();
    const offer = usePerkOffer();
    const current = perk.perk;
    const form = useForm<PerkForm>({
        kind: current?.kind ?? 'percent',
        percent: current?.percent?.toString() ?? '',
        max_per_use: current?.max_per_use ?? '',
        fixed_amount: current?.fixed_amount ?? '',
        uses_per_month: current?.uses_per_month ?? 1,
        items: current?.items ?? [{ name: '', price: '' }],
    });
    const terms: PerkTerms = {
        kind: form.data.kind,
        percent: Number(form.data.percent) || null,
        max_per_use: form.data.max_per_use || null,
        fixed_amount: form.data.fixed_amount || null,
        uses_per_month: form.data.uses_per_month,
        items: form.data.items,
    };
    const judged =
        perk.basis === null
            ? null
            : judgePerk(terms, perk.basis, perk.default_median);
    const errors = form.errors as Record<string, string | undefined>;
    const setItem = (index: number, field: keyof PerkItem, value: string) =>
        form.setData(
            'items',
            form.data.items.map((item, at) =>
                at === index ? { ...item, [field]: value } : item,
            ),
        );

    return (
        <section
            aria-labelledby="perk-title"
            className="rounded-2xl border border-rz-border bg-rz-surface p-4"
        >
            <h2
                id="perk-title"
                className="text-[15px] font-semibold text-rz-ink"
            >
                {t('perk.step.title')}
            </h2>
            <p className="mt-1 text-[12.5px] leading-normal text-rz-secondary">
                {t('perk.step.intro')}
            </p>

            {!perk.eligible && (
                <p
                    role="status"
                    className="mt-3 rounded-xl bg-rz-warning-tint px-3 py-2 text-[13px] text-rz-warning-text"
                >
                    {t(
                        perk.reason === 'barred'
                            ? 'perk.step.barred'
                            : 'perk.step.no_direct_site',
                    )}
                </p>
            )}

            {current !== null && (perk.locked || !perk.can_edit) && (
                <div className="mt-3 rounded-xl border border-rz-hairline px-3 py-2.5">
                    <p className="text-[13.5px] font-semibold text-rz-ink">
                        {offer(current)}
                    </p>
                    <p className="mt-0.5 text-[12.5px] text-rz-secondary">
                        {current.items.map((item) => item.name).join(' · ')} ·{' '}
                        {t('perk.uses', { count: current.uses_per_month })}
                    </p>
                    <p
                        role="status"
                        className="mt-1.5 text-[12.5px] font-semibold text-rz-positive"
                    >
                        {t(
                            current.status === 'confirmed'
                                ? 'perk.step.confirmed'
                                : 'perk.step.awaiting',
                        )}
                    </p>
                </div>
            )}

            {perk.can_edit && (
                <form
                    className="mt-3 flex flex-col gap-3"
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.transform((data) => ({
                            ...data,
                            percent:
                                data.kind === 'percent'
                                    ? Number(data.percent) || null
                                    : null,
                            max_per_use:
                                data.kind === 'percent'
                                    ? data.max_per_use
                                    : null,
                            fixed_amount:
                                data.kind === 'fixed'
                                    ? data.fixed_amount
                                    : null,
                            request_id: crypto.randomUUID(),
                        }));
                        form.put(perk.save.url, { preserveScroll: true });
                    }}
                >
                    {current?.status === 'draft' && (
                        <p
                            role="status"
                            className="rounded-xl bg-rz-warning-tint px-3 py-2 text-[12.5px] text-rz-warning-text"
                        >
                            {t('perk.step.awaiting')}
                        </p>
                    )}
                    <fieldset>
                        <legend className="text-[12.5px] font-semibold text-rz-ink">
                            {t('perk.step.kind')}
                        </legend>
                        <div className="mt-1 flex gap-2">
                            {(['percent', 'fixed'] as const).map((kind) => (
                                <label
                                    key={kind}
                                    className={cn(
                                        'flex-1 cursor-pointer rounded-xl border px-3 py-2 text-[13px] font-semibold',
                                        form.data.kind === kind
                                            ? 'border-rz-accent-fill text-rz-ink'
                                            : 'border-rz-border text-rz-slate',
                                    )}
                                >
                                    <input
                                        type="radio"
                                        name="kind"
                                        value={kind}
                                        checked={form.data.kind === kind}
                                        onChange={() =>
                                            form.setData('kind', kind)
                                        }
                                        className="mr-2"
                                    />
                                    {t(`perk.step.kind.${kind}`)}
                                </label>
                            ))}
                        </div>
                    </fieldset>

                    {form.data.kind === 'percent' ? (
                        <div className="grid grid-cols-2 gap-2">
                            <label className="text-[12.5px] font-semibold text-rz-ink">
                                {t('perk.step.percent')}
                                <input
                                    inputMode="numeric"
                                    value={form.data.percent}
                                    aria-invalid={errors.percent !== undefined}
                                    aria-describedby={
                                        errors.percent
                                            ? 'perk-error-percent'
                                            : undefined
                                    }
                                    onChange={(event) =>
                                        form.setData(
                                            'percent',
                                            event.target.value,
                                        )
                                    }
                                    className={INPUT}
                                />
                                <FieldError id="perk-error-percent">
                                    {errors.percent}
                                </FieldError>
                            </label>
                            <label className="text-[12.5px] font-semibold text-rz-ink">
                                {t('perk.step.max_per_use')}
                                <input
                                    inputMode="numeric"
                                    value={form.data.max_per_use}
                                    aria-invalid={
                                        errors.max_per_use !== undefined
                                    }
                                    aria-describedby={
                                        errors.max_per_use
                                            ? 'perk-error-max-per-use'
                                            : undefined
                                    }
                                    onChange={(event) =>
                                        form.setData(
                                            'max_per_use',
                                            event.target.value,
                                        )
                                    }
                                    className={INPUT}
                                />
                                <FieldError id="perk-error-max-per-use">
                                    {errors.max_per_use}
                                </FieldError>
                            </label>
                        </div>
                    ) : (
                        <label className="text-[12.5px] font-semibold text-rz-ink">
                            {t('perk.step.fixed_amount')}
                            <input
                                inputMode="numeric"
                                value={form.data.fixed_amount}
                                aria-invalid={errors.fixed_amount !== undefined}
                                aria-describedby={
                                    errors.fixed_amount
                                        ? 'perk-error-fixed-amount'
                                        : undefined
                                }
                                onChange={(event) =>
                                    form.setData(
                                        'fixed_amount',
                                        event.target.value,
                                    )
                                }
                                className={INPUT}
                            />
                            <FieldError id="perk-error-fixed-amount">
                                {errors.fixed_amount}
                            </FieldError>
                        </label>
                    )}

                    <fieldset
                        aria-describedby={
                            errors.items ? 'perk-error-items' : undefined
                        }
                    >
                        <legend className="text-[12.5px] font-semibold text-rz-ink">
                            {t('perk.step.items')}
                        </legend>
                        <div className="mt-1 flex flex-col gap-2">
                            {form.data.items.map((item, index) => (
                                <div
                                    // Rows have no identity of their own until saved.
                                    // eslint-disable-next-line react/no-array-index-key
                                    key={index}
                                    className="grid grid-cols-[1fr_8rem_auto] items-start gap-2"
                                >
                                    <label className="text-[12px] text-rz-secondary">
                                        {t('perk.step.item_name', {
                                            number: index + 1,
                                        })}
                                        <input
                                            value={item.name}
                                            aria-invalid={
                                                errors[
                                                    `items.${index}.name`
                                                ] !== undefined
                                            }
                                            aria-describedby={
                                                errors[`items.${index}.name`]
                                                    ? `perk-error-item-${index}-name`
                                                    : undefined
                                            }
                                            onChange={(event) =>
                                                setItem(
                                                    index,
                                                    'name',
                                                    event.target.value,
                                                )
                                            }
                                            className={INPUT}
                                        />
                                        <FieldError
                                            id={`perk-error-item-${index}-name`}
                                        >
                                            {errors[`items.${index}.name`]}
                                        </FieldError>
                                    </label>
                                    <label className="text-[12px] text-rz-secondary">
                                        {t('perk.step.item_price')}
                                        <input
                                            inputMode="numeric"
                                            value={item.price}
                                            aria-invalid={
                                                errors[
                                                    `items.${index}.price`
                                                ] !== undefined
                                            }
                                            aria-describedby={
                                                errors[`items.${index}.price`]
                                                    ? `perk-error-item-${index}-price`
                                                    : undefined
                                            }
                                            onChange={(event) =>
                                                setItem(
                                                    index,
                                                    'price',
                                                    event.target.value,
                                                )
                                            }
                                            className={INPUT}
                                        />
                                        <FieldError
                                            id={`perk-error-item-${index}-price`}
                                        >
                                            {errors[`items.${index}.price`]}
                                        </FieldError>
                                    </label>
                                    {form.data.items.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                form.setData(
                                                    'items',
                                                    form.data.items.filter(
                                                        (_, at) => at !== index,
                                                    ),
                                                )
                                            }
                                            className="mt-6 rounded-lg px-2 py-1.5 text-[12px] font-semibold text-rz-secondary"
                                            aria-label={t(
                                                'perk.step.remove_item',
                                                { number: index + 1 },
                                            )}
                                        >
                                            ✕
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                        <FieldError id="perk-error-items">
                            {errors.items}
                        </FieldError>
                        {form.data.items.length < 5 && (
                            <button
                                type="button"
                                onClick={() =>
                                    form.setData('items', [
                                        ...form.data.items,
                                        { name: '', price: '' },
                                    ])
                                }
                                className="mt-2 text-[12.5px] font-semibold text-rz-accent-app-text"
                            >
                                {t('perk.step.add_item')}
                            </button>
                        )}
                    </fieldset>

                    <label className="text-[12.5px] font-semibold text-rz-ink">
                        {t('perk.step.uses')}
                        <select
                            value={form.data.uses_per_month}
                            aria-invalid={errors.uses_per_month !== undefined}
                            aria-describedby={
                                errors.uses_per_month
                                    ? 'perk-error-uses-per-month'
                                    : undefined
                            }
                            onChange={(event) =>
                                form.setData(
                                    'uses_per_month',
                                    Number(
                                        event.target.value,
                                    ) as PerkTerms['uses_per_month'],
                                )
                            }
                            className={INPUT}
                        >
                            {([1, 2, 4] as const).map((count) => (
                                <option key={count} value={count}>
                                    {t('perk.uses', { count })}
                                </option>
                            ))}
                        </select>
                        <FieldError id="perk-error-uses-per-month">
                            {errors.uses_per_month}
                        </FieldError>
                    </label>

                    {judged !== null && (
                        <div
                            role="status"
                            aria-label={t('perk.step.affordability')}
                            className={cn(
                                'rounded-xl px-3 py-2.5 text-[12.5px]',
                                judged.passes
                                    ? 'bg-rz-positive-tint text-rz-positive'
                                    : 'bg-rz-warning-tint text-rz-warning-text',
                            )}
                        >
                            <p className="font-semibold">
                                {t(
                                    judged.passes
                                        ? 'perk.step.passes'
                                        : 'perk.step.fails',
                                )}
                            </p>
                            <p className="mt-0.5">
                                {t('perk.step.worst_case', {
                                    worst: formatRwf(rwf(judged.worst_case)),
                                    limit: formatRwf(rwf(judged.limit)),
                                    holders: judged.expected_holders,
                                })}
                            </p>
                        </div>
                    )}
                    <FieldError id="perk-error-affordability">
                        {errors.affordability}
                    </FieldError>
                    <FieldError id="perk-error-perk">{errors.perk}</FieldError>

                    <div className="flex items-center justify-between gap-3">
                        {current !== null ? (
                            <button
                                type="button"
                                onClick={() =>
                                    router.delete(perk.remove.url, {
                                        preserveScroll: true,
                                    })
                                }
                                className="text-[12.5px] font-semibold text-rz-secondary"
                            >
                                {t('perk.step.remove')}
                            </button>
                        ) : (
                            <span />
                        )}
                        <button
                            type="submit"
                            aria-describedby={
                                [
                                    errors.affordability
                                        ? 'perk-error-affordability'
                                        : '',
                                    errors.perk ? 'perk-error-perk' : '',
                                ]
                                    .filter(Boolean)
                                    .join(' ') || undefined
                            }
                            disabled={
                                form.processing ||
                                judged === null ||
                                !judged.passes
                            }
                            className="rounded-xl bg-rz-accent-fill px-5 py-2.5 text-[13.5px] font-semibold text-white disabled:opacity-50"
                        >
                            {form.processing
                                ? t('perk.step.saving')
                                : t('perk.step.save')}
                        </button>
                    </div>
                </form>
            )}
        </section>
    );
}
