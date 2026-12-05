import { Link, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { usePerkOffer } from '@/components/business/perk-step';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/rozine/format';
import type { PerkUseProps } from '@/types/perks';

/** Kigali wall-clock time with seconds, ticking, so a screenshot is easy to tell from the live screen. */
function useClock(serverTime: string): Date {
    const [offset] = useState(() => Date.parse(serverTime) - Date.now());
    const [now, setNow] = useState(() => new Date(Date.now() + offset));

    useEffect(() => {
        const timer = window.setInterval(
            () => setNow(new Date(Date.now() + offset)),
            1000,
        );

        return () => window.clearInterval(timer);
    }, [offset]);

    return now;
}

/**
 * The green screen (BRS v4.1 PRK-R05) the Investor shows the cashier: the business, the perk and
 * its items, "Use 1 of 2 this month", today's date, a running clock with seconds and a moving
 * pattern, and a large "Discount applied" button the cashier taps once the discount is given.
 */
export default function InvestorPerkUse({
    server_time,
    use,
    links,
}: PerkUseProps) {
    const { t, locale } = useTranslation();
    const offer = usePerkOffer();
    const now = useClock(server_time);
    const [sending, setSending] = useState(false);
    const applied = use.status === 'applied';
    const clock = new Intl.DateTimeFormat(locale === 'rw' ? 'en-RW' : locale, {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
        timeZone: 'Africa/Kigali',
    }).format(now);

    return (
        <main
            className={
                applied
                    ? 'bg-rz-canvas flex min-h-dvh flex-col items-center px-5 pt-[calc(env(safe-area-inset-top)+24px)] pb-8 text-center'
                    : 'rz-perk-live relative flex min-h-dvh flex-col items-center overflow-hidden bg-[#13844b] px-5 pt-[calc(env(safe-area-inset-top)+24px)] pb-8 text-center text-white'
            }
        >
            {!applied && (
                <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 animate-[rz-perk-drift_6s_linear_infinite] bg-[repeating-linear-gradient(135deg,rgba(255,255,255,.10)_0_18px,transparent_18px_36px)] bg-[length:200%_200%] motion-reduce:animate-none"
                />
            )}
            <div className="relative flex w-full max-w-[420px] flex-1 flex-col items-center">
                <p className="text-[13px] font-semibold tracking-[.06em] uppercase opacity-90">
                    {t('perk.use.title')}
                </p>
                <h1 className="mt-2 text-[26px] leading-tight font-bold">
                    {use.business_name}
                </h1>
                <p className="mt-1 text-[14px] opacity-90">{use.site_label}</p>
                <p className="mt-5 text-[22px] font-bold">{offer(use.perk)}</p>
                <p className="mt-1 text-[16px]">{use.perk.items.join(' · ')}</p>
                <p className="mt-4 text-[15px] font-semibold">
                    {t('perk.use.count', {
                        number: use.use_number,
                        count: use.perk.uses_per_month,
                    })}
                </p>
                <p className="mt-4 text-[15px]">
                    {formatDate(now.toISOString(), locale)}
                </p>
                <p
                    aria-label={t('perk.use.clock')}
                    className="mt-1 font-mono text-[44px] font-bold tabular-nums"
                >
                    {clock}
                </p>

                {applied ? (
                    <>
                        <p
                            role="status"
                            className="mt-8 rounded-2xl bg-rz-positive-tint px-5 py-4 text-[16px] font-semibold text-rz-positive"
                        >
                            {t('perk.use.applied')}
                        </p>
                        <Link
                            href={links.done}
                            className="mt-6 rounded-xl border border-rz-border px-6 py-3 text-[14px] font-semibold text-rz-ink"
                        >
                            {t('perk.use.done')}
                        </Link>
                    </>
                ) : (
                    <>
                        <p className="mt-8 text-[14px] opacity-90">
                            {t('perk.use.cashier')}
                        </p>
                        {links.apply !== null && (
                            <button
                                type="button"
                                disabled={sending}
                                onClick={() => {
                                    if (links.apply === null) {
                                        return;
                                    }

                                    setSending(true);
                                    router.post(
                                        links.apply.url,
                                        {},
                                        { onFinish: () => setSending(false) },
                                    );
                                }}
                                className="mt-3 w-full rounded-3xl bg-white py-6 text-[24px] font-bold text-[#13844b] shadow-[0_12px_30px_-12px_rgba(0,0,0,.5)] disabled:opacity-70"
                            >
                                {t('perk.use.apply')}
                            </button>
                        )}
                    </>
                )}
            </div>
        </main>
    );
}
