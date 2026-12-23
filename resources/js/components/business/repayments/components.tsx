import { useTranslation } from '@/hooks/use-translation';
import { formatRwf } from '@/lib/rozine/format';
import { cn } from '@/lib/utils';
import type { ComponentAmounts } from '@/types/settlement';

const PARTS = ['principal', 'return', 'late_fees', 'rozine_fee'] as const;

/**
 * The server's split of an amount: principal and return always, late fees and Rozine's repayment
 * fee only when the server sends them above zero, then the server's total. Nothing is summed here.
 */
export function ComponentRows({
    amounts,
    className,
}: {
    amounts: ComponentAmounts;
    className?: string;
}) {
    const { t } = useTranslation();
    const shown = PARTS.flatMap((part) => {
        const amount = amounts[part];

        return amount !== undefined &&
            (part === 'principal' || part === 'return' || amount.amount !== '0')
            ? [{ part, amount }]
            : [];
    });

    return (
        <dl className={cn('text-xs', className)}>
            {shown.map(({ part, amount }) => (
                <div key={part} className="flex justify-between gap-3 py-1">
                    <dt className="text-rz-secondary">
                        {t(`business.servicing.repay.part.${part}`)}
                    </dt>
                    <dd
                        className={cn(
                            'font-semibold text-rz-ink',
                            part === 'late_fees' && 'text-rz-danger-text',
                        )}
                    >
                        {formatRwf(amount)}
                    </dd>
                </div>
            ))}
            <div className="mt-1 flex justify-between gap-3 border-t border-[#eef2f9] pt-2 dark:border-rz-divider">
                <dt className="font-semibold text-rz-ink">
                    {t('business.servicing.repay.part.total')}
                </dt>
                <dd className="font-bold text-rz-ink">
                    {formatRwf(amounts.total)}
                </dd>
            </div>
        </dl>
    );
}
