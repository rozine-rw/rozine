import { Link } from '@inertiajs/react';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/rozine/format';
import type { BusinessWaitlistPlace } from '@/types/business';

/**
 * "ON THE WAITLIST" (BRS v4.1 UW-R07): onboarding is paused while approved raises wait for investor
 * money, so the business sees its place and expected start date, pays nothing, and may leave.
 */
export function WaitlistCard({ place }: { place: BusinessWaitlistPlace }) {
    const { t, locale } = useTranslation();

    return (
        <section
            aria-labelledby="business-waitlist"
            className="mt-3.5 rounded-2xl border border-rz-border bg-rz-surface px-[15px] py-3.5 lg:mt-2.5 lg:px-[13px] lg:py-[11px]"
        >
            <h2
                id="business-waitlist"
                className="flex items-center gap-2 text-[10.5px] font-bold tracking-[.07em] text-rz-slate uppercase"
            >
                <span className="size-[7px] shrink-0 rounded-full bg-[#c2661f]" />
                {t('business.waitlist.kicker')}
            </h2>
            <p className="mt-1.5 text-[15px] font-bold text-rz-ink">
                {t('business.waitlist.title', {
                    position: place.position,
                    date: formatDate(
                        `${place.expected_start_on}T00:00:00+02:00`,
                        locale,
                    ),
                })}
            </p>
            <p className="mt-1 text-[13px] text-rz-secondary">
                {t('business.waitlist.body')}
            </p>
            {place.leave !== null && (
                <Link
                    as="button"
                    href={place.leave}
                    preserveScroll
                    className="mt-2.5 text-[13px] font-bold text-rz-accent-app-text underline-offset-2 hover:underline"
                >
                    {t('business.waitlist.leave')}
                </Link>
            )}
        </section>
    );
}
