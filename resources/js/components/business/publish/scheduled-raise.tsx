import { Link } from '@inertiajs/react';
import { Icon } from '@/components/rozine/icon';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate, formatDateTime } from '@/lib/rozine/format';
import type { RouteLink } from '@/types';
import type { ScheduledRaise } from '@/types/business';

const ROW =
    'flex items-center justify-between gap-3 border-b border-[#eef2f9] py-[11px] last:border-b-0 dark:border-rz-divider';

/**
 * A published raise waiting for automatic-investing money (BRS v4.1 NOTE-R03): it opens on the first
 * check where the money ready covers its opening share, in approval order. The Business sees how
 * much is ready, its place in the queue and the expected date, and what blocks it when its release
 * checks no longer pass.
 */
export function ScheduledRaisePanel({
    title,
    scheduled,
    blocked,
    home,
}: {
    title: string;
    scheduled: ScheduledRaise;
    /** What stops it opening, already explained, or null. */
    blocked: string | null;
    home: RouteLink;
}) {
    const { t, locale } = useTranslation();

    return (
        <div className="rz-scroll min-h-0 flex-1 overflow-y-auto px-5 pt-4 pb-[22px]">
            <div className="flex items-center gap-3">
                <span className="flex size-[46px] shrink-0 items-center justify-center rounded-xl bg-rz-accent-soft text-2xl">
                    <Icon name="hourglass" tone="amber" />
                </span>
                <h1 className="text-[19px] leading-[1.25] font-semibold text-rz-ink">
                    {t('business.publish.scheduled.title')}
                </h1>
            </div>
            <p className="mt-3 text-[12.5px] leading-normal text-rz-secondary">
                {t('business.publish.scheduled.body', {
                    title,
                    pct: scheduled.open_pct,
                })}
            </p>
            {blocked !== null && (
                <p
                    role="status"
                    className="mt-3 rounded-xl bg-[rgba(194,102,31,.10)] px-3 py-2 text-[12.5px] text-[#a55418] dark:text-rz-warning-text"
                >
                    {blocked}
                </p>
            )}
            {scheduled.refresh_requested && (
                <p
                    role="status"
                    className="mt-3 rounded-xl bg-rz-accent-soft px-3 py-2 text-[12.5px] text-rz-ink"
                >
                    {t('business.publish.scheduled.refresh')}
                </p>
            )}
            <div className="mt-4">
                <div className="flex justify-between text-[12px] text-rz-secondary">
                    <span>{t('business.publish.scheduled.ready')}</span>
                    <span className="font-semibold text-rz-ink">
                        {t('business.publish.scheduled.ready_of', {
                            ready: scheduled.matched_pct,
                            needed: scheduled.open_pct,
                        })}
                    </span>
                </div>
                <div
                    role="progressbar"
                    aria-label={t('business.publish.scheduled.ready')}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={scheduled.matched_pct}
                    className="mt-1.5 h-2 overflow-hidden rounded-full bg-rz-divider"
                >
                    <div
                        className="h-full rounded-full bg-rz-accent-fill"
                        style={{ width: `${scheduled.matched_pct}%` }}
                    />
                </div>
            </div>
            <dl className="mt-4 rounded-2xl border border-[#eef2f9] bg-[#f6f9fd] px-[15px] py-1.5 dark:border-rz-divider dark:bg-rz-surface-sunken">
                <div className={ROW}>
                    <dt className="text-[13px] text-rz-secondary">
                        {t('business.publish.scheduled.expected')}
                    </dt>
                    <dd className="text-[13px] font-semibold text-rz-ink">
                        {scheduled.expected_on === null
                            ? t('business.publish.scheduled.expected_unknown')
                            : formatDate(
                                  `${scheduled.expected_on}T00:00:00+02:00`,
                                  locale,
                              )}
                    </dd>
                </div>
                {scheduled.position !== null && (
                    <div className={ROW}>
                        <dt className="text-[13px] text-rz-secondary">
                            {t('business.publish.scheduled.position')}
                        </dt>
                        <dd className="text-[13px] font-semibold text-rz-ink">
                            {scheduled.position}
                        </dd>
                    </div>
                )}
                <div className={ROW}>
                    <dt className="text-[13px] text-rz-secondary">
                        {t('business.publish.scheduled.since')}
                    </dt>
                    <dd className="text-[13px] font-semibold text-rz-ink">
                        {formatDateTime(scheduled.scheduled_at, locale)}
                    </dd>
                </div>
            </dl>
            <p className="mt-3 text-[11.5px] leading-normal text-rz-secondary">
                {t('business.publish.scheduled.note')}
            </p>
            <Link
                href={home}
                className="mt-4 flex h-[46px] w-full items-center justify-center rounded-xl border border-rz-border text-sm font-semibold text-rz-slate"
            >
                {t('business.publish.published.home')}
            </Link>
        </div>
    );
}
