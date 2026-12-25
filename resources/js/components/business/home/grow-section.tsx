import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { OutcomeBanner } from '@/components/business/apply/outcome-banner';
import { useCreateApplication } from '@/components/business/use-create-application';
import { Icon } from '@/components/rozine/icon';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate, formatRwf } from '@/lib/rozine/format';
import type { Money, RouteLink } from '@/types';
import type { CreateApplicationEntry, RepeatRaiseWait } from '@/types/business';

type GrowSectionProps = {
    headroom: Money | null;
    links: { rating: RouteLink | null; apply: RouteLink | null };
    createApplication: CreateApplicationEntry | null;
    /** Why the next raise cannot start yet (REP-R03 / REP-R06); null when nothing waits. */
    repeatWait?: RepeatRaiseWait | null;
};

const CTA =
    'mt-2.5 flex h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-rz-accent-fill text-[15px] font-bold text-white lg:h-[46px]';

function ApplyLabel({ children }: { children: ReactNode }) {
    return (
        <>
            <span aria-hidden className="text-[19px] leading-none">
                +
            </span>
            {children}
        </>
    );
}

/** Starts a raise when no draft is open (#96, option (a)), then follows the server's `next`. */
function CreateApplication({ entry }: { entry: CreateApplicationEntry }) {
    const { t } = useTranslation();
    const command = useCreateApplication(entry);

    return (
        <>
            <button
                type="button"
                disabled={command.busy || command.unresolved}
                aria-busy={command.busy || undefined}
                onClick={command.start}
                className={`${CTA} disabled:opacity-60`}
            >
                <ApplyLabel>
                    {command.busy
                        ? t('business.grow.starting')
                        : t('business.grow.apply')}
                </ApplyLabel>
            </button>
            {command.notice && (
                <div className="mt-3">
                    <OutcomeBanner
                        notice={command.notice}
                        busy={command.busy}
                        onCheckAgain={command.checkAgain}
                        onRetry={command.retry}
                    />
                </div>
            )}
        </>
    );
}

/** Why the next raise must wait, and from when it may start (BRS v4.1 REP-R03 / REP-R06). */
function RepeatWaitNote({ wait }: { wait: RepeatRaiseWait }) {
    const { t, locale } = useTranslation();

    return (
        <p
            role="status"
            className="mt-2.5 rounded-2xl border border-rz-border bg-rz-surface p-4 text-[13px] text-rz-secondary"
        >
            <span className="block font-semibold text-rz-ink">
                {t(`business.grow.wait.${wait.reason}`)}
            </span>
            {wait.until !== null && (
                <span className="mt-1 block">
                    {t('business.grow.wait.from', {
                        date: formatDate(wait.until, locale),
                    })}
                </span>
            )}
        </p>
    );
}

/**
 * "Grow" — headroom and the way into a new raise (design L331–341). With no headroom read and no
 * way to apply right now (a raise or application already open), there is nothing to show under
 * the heading, so the section is left out rather than drawn empty.
 */
export function GrowSection({
    headroom,
    links,
    createApplication,
    repeatWait = null,
}: GrowSectionProps) {
    const { t } = useTranslation();
    const showsHeadroom = headroom !== null && links.rating !== null;

    if (
        !showsHeadroom &&
        links.apply === null &&
        createApplication === null &&
        repeatWait === null
    ) {
        return null;
    }

    return (
        <section
            aria-labelledby="business-grow"
            className="px-5 pb-2 lg:px-[18px]"
        >
            <h2
                id="business-grow"
                className="mt-7 text-[17px] font-bold tracking-[-.2px] text-rz-ink lg:mt-[22px]"
            >
                {t('business.grow.title')}
            </h2>
            <p className="mt-0.5 text-xs text-rz-secondary lg:hidden">
                {t('business.grow.subtitle')}
            </p>

            {showsHeadroom && links.rating !== null && (
                <Link
                    href={links.rating}
                    className="mt-[11px] flex w-full items-center gap-3.5 rounded-2xl border border-rz-border bg-rz-surface p-[17px] text-left lg:px-[15px] lg:py-[13px]"
                >
                    <span className="flex size-[46px] shrink-0 items-center justify-center rounded-xl bg-[rgba(58,99,184,.1)] text-[22px]">
                        <Icon name="trend-up" />
                    </span>
                    <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-[7px] text-[10.5px] font-bold tracking-[.07em] text-rz-slate uppercase">
                            <span className="size-[7px] shrink-0 rounded-full bg-[#3a63b8]" />
                            {t('business.grow.headroom')}
                        </span>
                        <span className="mt-[3px] block text-xl font-bold tracking-[-.3px] text-[#1428a4] dark:text-rz-investor-text">
                            {formatRwf(headroom)}
                        </span>
                        <span className="mt-px block text-[11.5px] text-rz-secondary">
                            {t(
                                headroom.amount === '0'
                                    ? 'business.grow.headroom_body_none'
                                    : repeatWait === null
                                      ? 'business.grow.headroom_body'
                                      : 'business.grow.headroom_body_waiting',
                            )}
                        </span>
                    </span>
                    <span
                        aria-hidden
                        className="shrink-0 text-lg text-rz-secondary"
                    >
                        ›
                    </span>
                </Link>
            )}

            {links.apply !== null ? (
                <Link href={links.apply} className={CTA}>
                    <ApplyLabel>
                        {t('business.note.continue_application')}
                    </ApplyLabel>
                </Link>
            ) : (
                <>
                    {createApplication !== null && (
                        <CreateApplication entry={createApplication} />
                    )}
                    {createApplication === null && repeatWait !== null && (
                        <RepeatWaitNote wait={repeatWait} />
                    )}
                </>
            )}
        </section>
    );
}
