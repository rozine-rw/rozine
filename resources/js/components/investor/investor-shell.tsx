import { Head, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { FloatingHold } from '@/components/investor/floating-hold';
import { NearbyAlertWatch } from '@/components/investor/nearby-alerts';
import { RiskGate } from '@/components/investor/risk-gate';
import { AppFrame } from '@/components/rozine/app-frame';
import { useChangeBeacon } from '@/hooks/use-change-beacon';
import type { ChangeBeacon } from '@/hooks/use-change-beacon';
import { useTranslation } from '@/hooks/use-translation';
import type { C3InvestorShellLinks } from '@/types/investor';

export type InvestorTab = 'deals' | 'portfolio' | 'market' | 'profile';

const stroke = {
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
} as const;

/** The Investor tab glyphs, drawn exactly as the design's tab bar and sidebar draw them. */
const GLYPHS: Record<InvestorTab, ReactNode> = {
    deals: (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden>
            <rect x="3" y="5" width="12" height="15" rx="2.4" {...stroke} />
            <path d="M17 7.5l3.2 1.1a1.6 1.6 0 0 1 1 2l-3 9" {...stroke} />
        </svg>
    ),
    portfolio: (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M4 18V9m5 9V5m5 13v-6m5 6V8" {...stroke} />
        </svg>
    ),
    market: (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M3 17 9 11l4 4 8-8" {...stroke} />
            <path d="M16 7h5v5" {...stroke} />
        </svg>
    ),
    profile: (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden>
            <circle cx="12" cy="8" r="4" {...stroke} />
            <path d="M4 20c0-4 4-6 8-6s8 2 8 6" {...stroke} />
        </svg>
    ),
};

type InvestorShellProps = {
    title: string;
    /** The tab to mark current. Wallet has no tab of its own, so it marks Deals, whose top bar opens it (#597). */
    tab: InvestorTab;
    /** Phase 1B links, or a C3 page's narrowed links: a null destination is hidden, never faked. */
    links: C3InvestorShellLinks;
    showTabBar?: boolean;
    /** The live page's change beacon; a preview passes none, so nothing polls. */
    beacon?: ChangeBeacon;
    children: ReactNode;
};

/**
 * The Investor app frame, with four tabs: Deals, Portfolio, Market and Profile. There is no cart:
 * investors invest in one note at a time from its Invest panel (BRS v4.2 INV-R02, APP-I01). A tab whose destination the server does not link (null) is left out. A live checkout hold floats
 * its countdown over every page. While resale is switched off in App Control (`resale_open` false, CMA
 * sandbox) the Market tab is left out too.
 */
export function InvestorShell({
    title,
    tab,
    links,
    showTabBar,
    beacon,
    children,
}: InvestorShellProps) {
    const { t } = useTranslation();
    const { investing_for: investingFor, resale_open: resaleOpen } =
        usePage().props;
    useChangeBeacon(beacon);
    const nav = (['deals', 'portfolio', 'market', 'profile'] as const).flatMap(
        (key) => {
            const href = links[key];

            return href === null || (key === 'market' && resaleOpen === false)
                ? []
                : [
                      {
                          key,
                          label: t(`investor.nav.${key}`),
                          href,
                          glyph: GLYPHS[key],
                      },
                  ];
        },
    );

    return (
        <AppFrame
            audience="investor"
            nav={nav}
            active={tab}
            launcher={links.launcher}
            showTabBar={showTabBar}
        >
            <Head title={title} />
            {typeof investingFor === 'string' && (
                <p className="mx-4 mt-3 rounded-[10px] bg-rz-accent-soft px-3 py-2 text-[12.5px] font-semibold text-rz-accent-app-text lg:mx-6">
                    {t('investor.investing_for', { name: investingFor })}
                </p>
            )}
            {children}
            <FloatingHold wallet={links.wallet} raised={showTabBar ?? true} />
            <RiskGate />
            <NearbyAlertWatch />
        </AppFrame>
    );
}
