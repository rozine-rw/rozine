import { Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { BusinessShell } from '@/components/business/business-shell';
import { usePerkOffer } from '@/components/business/perk-step';
import { useTranslation } from '@/hooks/use-translation';
import { formatDateTime } from '@/lib/rozine/format';
import type { PerkCounterProps, PerkLocation } from '@/types/perks';

const CARD = 'rounded-2xl border border-rz-border bg-rz-surface p-4';

function LocationCard({ location }: { location: PerkLocation }) {
    const { t, locale } = useTranslation();
    const [confirming, setConfirming] = useState(false);
    const replace = () =>
        router.post(
            location.replace.url,
            {},
            {
                preserveScroll: true,
                onFinish: () => setConfirming(false),
            },
        );

    return (
        <section aria-label={location.label} className={CARD}>
            <h2 className="text-[15px] font-semibold text-rz-ink">
                {location.label}
            </h2>
            <p className="text-[12.5px] text-rz-secondary">
                {location.street} · {location.district}
            </p>
            {location.code === null ? (
                <div className="mt-3">
                    <p className="text-[13px] text-rz-secondary">
                        {t('perk.counter.no_code')}
                    </p>
                    <button
                        type="button"
                        onClick={replace}
                        className="mt-2 rounded-xl bg-rz-accent-fill px-4 py-2 text-[13px] font-semibold text-white"
                    >
                        {t('perk.counter.create')}
                    </button>
                </div>
            ) : (
                <div className="mt-3 flex flex-col items-center gap-2">
                    <div
                        role="img"
                        aria-label={t('perk.counter.code_alt', {
                            label: location.label,
                        })}
                        className="w-56 rounded-xl bg-white p-2 [&_svg]:h-auto [&_svg]:w-full"
                        // The QR is an SVG drawn by our own server from the code's link.
                        // eslint-disable-next-line react/no-danger
                        dangerouslySetInnerHTML={{ __html: location.code.svg }}
                    />
                    <p className="text-[12px] text-rz-secondary">
                        {t('perk.counter.issued', {
                            date: formatDateTime(
                                location.code.issued_at,
                                locale,
                            ),
                        })}
                    </p>
                    <div className="flex flex-wrap justify-center gap-2 print:hidden">
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="rounded-xl border border-rz-border px-4 py-2 text-[13px] font-semibold text-rz-ink"
                        >
                            {t('perk.counter.print')}
                        </button>
                        {confirming ? (
                            <button
                                type="button"
                                onClick={replace}
                                className="rounded-xl bg-rz-danger-text px-4 py-2 text-[13px] font-semibold text-white"
                            >
                                {t('perk.counter.replace_confirm')}
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setConfirming(true)}
                                className="rounded-xl border border-rz-border px-4 py-2 text-[13px] font-semibold text-rz-ink"
                            >
                                {t('perk.counter.replace')}
                            </button>
                        )}
                    </div>
                    {confirming && (
                        <p
                            role="status"
                            className="text-center text-[12px] text-rz-warning-text print:hidden"
                        >
                            {t('perk.counter.replace_warning')}
                        </p>
                    )}
                </div>
            )}
        </section>
    );
}

/**
 * The owner's perk counter (BRS v4.1 PRK-R04): the live perk, each perk location's counter code to
 * view, print and replace ("Replace code" stops the old one at once), and the counter guide.
 * Rozine gives no staff logins, point-of-sale tools or customer lists.
 */
export default function BusinessPerks(props: PerkCounterProps) {
    const { t } = useTranslation();
    const offer = usePerkOffer();

    return (
        <BusinessShell
            title={t('perk.counter.title')}
            tab="home"
            links={props.shell_links}
            showTabBar={false}
        >
            <div className="mx-auto flex w-full max-w-[640px] flex-col gap-4 px-4 py-5">
                <header className="print:hidden">
                    <Link
                        href={props.shell_links.home}
                        className="text-[13px] font-semibold text-rz-accent"
                    >
                        {t('perk.counter.back')}
                    </Link>
                    <h1 className="mt-1 text-xl font-semibold text-rz-ink">
                        {t('perk.counter.title')}
                    </h1>
                    <p className="mt-1 text-[13px] text-rz-secondary">
                        {t('perk.counter.intro')}
                    </p>
                </header>

                <section aria-labelledby="live-perk" className={CARD}>
                    <h2
                        id="live-perk"
                        className="text-[15px] font-semibold text-rz-ink"
                    >
                        {t('perk.counter.live')}
                    </h2>
                    {props.perks.length === 0 ? (
                        <p className="mt-1 text-[13px] text-rz-secondary">
                            {t('perk.counter.none')}
                        </p>
                    ) : (
                        props.perks.map((perk) => (
                            <p
                                key={`${perk.kind}-${perk.items.join()}`}
                                className="mt-1 text-[13.5px] text-rz-ink"
                            >
                                <span className="font-semibold">
                                    {offer(perk)}
                                </span>{' '}
                                · {perk.items.join(' · ')} ·{' '}
                                {t('perk.uses', {
                                    count: perk.uses_per_month,
                                })}
                            </p>
                        ))
                    )}
                    <Link
                        href={props.links.guide}
                        className="mt-3 inline-block text-[13px] font-semibold text-rz-accent-app-text print:hidden"
                    >
                        {t('perk.counter.guide')}
                    </Link>
                </section>

                {props.locations.length === 0 ? (
                    <p className="text-[13px] text-rz-secondary">
                        {t('perk.counter.no_locations')}
                    </p>
                ) : (
                    props.locations.map((location) => (
                        <LocationCard
                            key={location.site_id}
                            location={location}
                        />
                    ))
                )}
            </div>
        </BusinessShell>
    );
}
