import { Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { BusinessShell } from '@/components/business/business-shell';
import { usePerkOffer } from '@/components/business/perk-step';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate, formatDateTime } from '@/lib/rozine/format';
import type {
    OwnerPerkClaim,
    OwnerPerkLog,
    PerkCounterProps,
    PerkLocation,
} from '@/types/perks';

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

function ClaimAnswer({ claim }: { claim: OwnerPerkClaim }) {
    const { t } = useTranslation();
    const [answer, setAnswer] = useState('');
    const [sending, setSending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const link = claim.answer_link;

    if (link === null) {
        return null;
    }

    return (
        <form
            className="mt-2 flex flex-col gap-1.5 print:hidden"
            onSubmit={(event) => {
                event.preventDefault();
                setSending(true);
                setError(null);
                router.post(
                    link.url,
                    { answer },
                    {
                        preserveScroll: true,
                        onError: (errors) =>
                            setError(errors.answer ?? t('perk.claim.failed')),
                        onFinish: () => setSending(false),
                    },
                );
            }}
        >
            <label
                htmlFor={`answer-${claim.id}`}
                className="text-[12px] font-semibold text-rz-label"
            >
                {t('perk.owner.answer_label')}
            </label>
            <input
                id={`answer-${claim.id}`}
                value={answer}
                maxLength={300}
                onChange={(event) => setAnswer(event.target.value)}
                placeholder={t('perk.owner.answer_hint')}
                className="rounded-xl border border-rz-border bg-rz-surface px-3 py-2 text-[13.5px] text-rz-ink"
            />
            {error !== null && (
                <p role="alert" className="text-[12px] text-rz-danger-text">
                    {error}
                </p>
            )}
            <button
                type="submit"
                disabled={sending || answer.trim() === ''}
                className="self-start rounded-xl bg-rz-accent-fill px-4 py-2 text-[13px] font-semibold text-white disabled:opacity-60"
            >
                {t('perk.owner.answer')}
            </button>
        </form>
    );
}

/**
 * The month's redemption log (BRS v4.1 PRK-R06): uses by day and by hour, and each "Perk not
 * honoured" claim with its time and place, never the investor's name. The owner may answer a
 * claim once within 7 days, for example with a receipt number.
 */
function RedemptionLog({
    log,
    counter,
}: {
    log: OwnerPerkLog;
    counter: string;
}) {
    const { t, locale } = useTranslation();
    const busiest = Math.max(1, ...log.by_hour.map((entry) => entry.uses));

    return (
        <section aria-labelledby="perk-log" className={CARD}>
            <div className="flex items-center justify-between gap-3">
                <h2
                    id="perk-log"
                    className="text-[15px] font-semibold text-rz-ink"
                >
                    {t('perk.owner.title')}
                </h2>
                <label className="sr-only" htmlFor="perk-log-month">
                    {t('perk.owner.month')}
                </label>
                <select
                    id="perk-log-month"
                    value={log.month}
                    onChange={(event) =>
                        router.get(
                            counter,
                            { month: event.target.value },
                            { preserveScroll: true, only: ['log'] },
                        )
                    }
                    className="rounded-lg border border-rz-border bg-rz-surface px-2 py-1 text-[13px] text-rz-ink print:hidden"
                >
                    {log.months.map((month) => (
                        <option key={month} value={month}>
                            {formatMonth(month, locale)}
                        </option>
                    ))}
                </select>
            </div>
            {log.paused && (
                <p
                    role="status"
                    className="mt-2 rounded-xl bg-rz-warning-tint px-3 py-2 text-[13px] text-rz-warning-text"
                >
                    {t('perk.owner.paused')}
                </p>
            )}
            <p className="mt-2 text-[13.5px] text-rz-ink">
                {t('perk.owner.totals', {
                    uses: log.uses,
                    applied: log.applied,
                })}
            </p>
            {log.by_hour.length > 0 && (
                <div className="mt-3">
                    <p className="text-[12px] font-semibold text-rz-label uppercase">
                        {t('perk.owner.by_hour')}
                    </p>
                    <ul className="mt-1 flex flex-col gap-1">
                        {log.by_hour.map((entry) => (
                            <li
                                key={entry.hour}
                                className="flex items-center gap-2 text-[12.5px] text-rz-ink"
                            >
                                <span className="w-12 tabular-nums">
                                    {String(entry.hour).padStart(2, '0')}:00
                                </span>
                                <span
                                    aria-hidden
                                    className="h-2 rounded-full bg-rz-accent-fill"
                                    style={{
                                        width: `${(entry.uses / busiest) * 60}%`,
                                    }}
                                />
                                <span className="tabular-nums">
                                    {entry.uses}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
            {log.by_day.length > 0 && (
                <div className="mt-3">
                    <p className="text-[12px] font-semibold text-rz-label uppercase">
                        {t('perk.owner.by_day')}
                    </p>
                    <ul className="mt-1 grid grid-cols-2 gap-x-4 gap-y-0.5 text-[12.5px] text-rz-ink">
                        {log.by_day.map((entry) => (
                            <li
                                key={entry.day}
                                className="flex justify-between tabular-nums"
                            >
                                <span>{formatDate(entry.day, locale)}</span>
                                <span>{entry.uses}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
            <div className="mt-4">
                <p className="text-[12px] font-semibold text-rz-label uppercase">
                    {t('perk.owner.claims')}
                </p>
                {log.claims.length === 0 ? (
                    <p className="mt-1 text-[13px] text-rz-secondary">
                        {t('perk.owner.no_claims')}
                    </p>
                ) : (
                    <ul className="mt-1 flex flex-col gap-2">
                        {log.claims.map((claim) => (
                            <li
                                key={claim.id}
                                className="rounded-xl border border-rz-hairline p-3"
                            >
                                <p className="text-[13.5px] font-semibold text-rz-ink">
                                    {t('perk.owner.claim', {
                                        place: claim.site_label,
                                        time: formatDateTime(
                                            claim.claimed_at,
                                            locale,
                                        ),
                                    })}
                                </p>
                                {claim.answer !== null && (
                                    <p className="mt-1 text-[12.5px] text-rz-secondary">
                                        {t('perk.owner.answered', {
                                            answer: claim.answer,
                                        })}
                                    </p>
                                )}
                                {claim.decision !== null && (
                                    <p className="mt-1 text-[12.5px] font-semibold text-rz-ink">
                                        {t(`perk.log.status.${claim.decision}`)}
                                    </p>
                                )}
                                {claim.can_answer && (
                                    <p className="mt-1 text-[12px] text-rz-secondary">
                                        {t('perk.owner.answer_until', {
                                            time: formatDateTime(
                                                claim.answer_until,
                                                locale,
                                            ),
                                        })}
                                    </p>
                                )}
                                <ClaimAnswer claim={claim} />
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </section>
    );
}

/** "October 2026" from "2026-10". */
const formatMonth = (month: string, locale: string): string =>
    new Intl.DateTimeFormat(locale === 'rw' ? 'en' : locale, {
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
    }).format(new Date(`${month}-01T12:00:00Z`));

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

                {props.log !== undefined && (
                    <RedemptionLog
                        log={props.log}
                        counter={props.links.counter.url}
                    />
                )}
            </div>
        </BusinessShell>
    );
}
