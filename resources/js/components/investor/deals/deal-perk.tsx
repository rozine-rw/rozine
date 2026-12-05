import { Link } from '@inertiajs/react';
import { usePerkOffer } from '@/components/business/perk-step';
import { Section } from '@/components/investor/deals/deal-sections';
import { useTranslation } from '@/hooks/use-translation';
import { scan } from '@/routes/investor/perks';
import type { DealPerk } from '@/types/perks';

/**
 * "Investor perk" (BRS v4.1 PRK-R08): after the financials and the rating, never in the headline or
 * beside the return. It always reads with the line that a perk is a customer discount, not part of
 * the return; with no perk it reads "No investor perk".
 */
export function DealPerkSection({
    perk,
    variant,
}: {
    perk: DealPerk | null;
    variant: 'phone' | 'desk';
}) {
    const { t } = useTranslation();
    const offer = usePerkOffer();

    return (
        <Section title={t('perk.deal.title')} variant={variant}>
            <div className="mt-2.5 rounded-xl border border-rz-border bg-rz-surface p-[13px]">
                {perk === null ? (
                    <p className="text-[13px] text-rz-secondary">
                        {t('perk.deal.none')}
                    </p>
                ) : (
                    <>
                        <p className="text-[13.5px] font-semibold text-rz-ink">
                            {offer(perk)}
                        </p>
                        <p className="mt-0.5 text-[12.5px] text-rz-secondary">
                            {perk.items.join(' · ')} ·{' '}
                            {t('perk.uses', { count: perk.uses_per_month })}
                        </p>
                        {perk.ended && (
                            <p className="mt-1 text-[12px] font-semibold text-rz-warning-text">
                                {t('perk.deal.ended')}
                            </p>
                        )}
                        <p className="mt-2 text-[11.5px] leading-[1.5] text-rz-secondary">
                            {t('perk.notice')}
                        </p>
                        {!perk.ended && (
                            <Link
                                href={scan()}
                                className="mt-2 inline-block text-[13px] font-semibold text-rz-accent-text underline"
                            >
                                {t('perk.scan.open')}
                            </Link>
                        )}
                    </>
                )}
            </div>
        </Section>
    );
}
