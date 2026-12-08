import { Link, router } from '@inertiajs/react';
import { useEffect } from 'react';
import { InvestorShell } from '@/components/investor/investor-shell';
import { useTranslation } from '@/hooks/use-translation';
import type { C3InvestorCartProps } from '@/types/investor';

/**
 * The old Cart address. BRS v4.2 removed the cart (INV-R02, APP-I01): investors invest in one note
 * at a time from its Invest panel, so an old link or bookmark goes straight on to Deals, and says
 * why while it does.
 */
export default function InvestorCart({ links }: C3InvestorCartProps) {
    const { t } = useTranslation();
    const deals = links.deals;

    useEffect(() => {
        if (deals !== null) {
            router.visit(deals, { replace: true });
        }
    }, [deals]);

    return (
        <InvestorShell
            title={t('investor.cart.gone.title')}
            tab="deals"
            links={links}
        >
            <div className="mx-auto max-w-md px-6 py-16 text-center">
                <h1 className="text-xl font-bold text-rz-ink">
                    {t('investor.cart.gone.title')}
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-rz-secondary">
                    {t('investor.cart.gone.body')}
                </p>
                {deals !== null && (
                    <Link
                        href={deals}
                        className="mt-5 inline-flex rounded-xl bg-rz-accent-fill px-5 py-2.5 text-sm font-semibold text-white"
                    >
                        {t('investor.cart.gone.deals')}
                    </Link>
                )}
            </div>
        </InvestorShell>
    );
}
