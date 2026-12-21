import { Link } from '@inertiajs/react';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type { ApplicationStage } from '@/types/business';
import type { RouteLink } from '@/types/routing';

const steps = [
    'review',
    'listing',
    'funding',
    'settlement',
    'disbursement',
    'repayment',
] as const;
type Step = (typeof steps)[number];

/** Commitments may still be cancelled. Only the funding lock advances to disbursement. */
const stages = {
    audit: ['review', 'audit'],
    checks: ['review', 'checks'],
    staff: ['review', 'staff'],
    map: ['listing', 'map'],
    signatory: ['listing', 'signatory'],
    publish: ['listing', 'publish'],
    scheduled: ['listing', 'scheduled'],
    live: ['funding', 'live'],
    paused: ['funding', 'paused'],
    fully_reserved: ['funding', 'reserved'],
    inventory_unavailable: ['funding', 'waiting'],
    closing_pending_settlement: ['settlement', 'closing'],
    sold_out_pending_settlement: ['settlement', 'committed'],
    funded: ['disbursement', 'funded'],
    funded_pending_disbursement: ['disbursement', 'funded'],
    disbursing: ['disbursement', 'sending'],
    issued: ['repayment', 'issued'],
    repaid: ['repayment', 'repaid'],
    expired: ['funding', 'closed'],
    cancelled: ['funding', 'closed'],
    failed_closing: ['settlement', 'closed'],
} as const satisfies Record<ApplicationStage, readonly [Step, string]>;

export function ApplicationTracker({
    stage,
    link,
}: {
    stage: ApplicationStage;
    link?: RouteLink;
}) {
    const { t } = useTranslation();
    const [step, next] = stages[stage];
    const index = steps.indexOf(step);
    const closed = next === 'closed';
    const complete = stage === 'repaid';
    const campaign = index >= steps.indexOf('funding');

    return (
        <section
            aria-label={t('business.apply.submitted.timeline')}
            className="mt-4 rounded-2xl border border-rz-border bg-rz-surface p-4 text-left"
        >
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xs font-semibold text-rz-secondary">
                    {t('business.apply.submitted.timeline')}
                </h2>
                <span
                    className={cn(
                        'rounded-lg px-2 py-1 text-xs font-semibold',
                        closed
                            ? 'text-rz-danger-text'
                            : 'bg-rz-accent-soft text-rz-accent-app-text',
                    )}
                >
                    {stage === 'repaid' ||
                    (link &&
                        (stage === 'expired' ||
                            stage === 'cancelled' ||
                            stage === 'failed_closing'))
                        ? t(`business.campaign.state.${stage}`)
                        : t(`business.tracker.step.${step}`)}
                </span>
            </div>
            <ol className="mt-3 grid grid-cols-6 gap-1">
                {steps.map((item, i) => (
                    <li
                        key={item}
                        aria-label={t(`business.tracker.step.${item}`)}
                        aria-current={
                            i === index && !complete && !closed
                                ? 'step'
                                : undefined
                        }
                        className={cn(
                            'h-1.5 rounded-full',
                            i < index || complete
                                ? 'bg-emerald-600'
                                : i === index && !closed
                                  ? 'bg-rz-accent-fill'
                                  : 'bg-rz-border',
                        )}
                    />
                ))}
            </ol>
            <p className="mt-3 text-[13px] leading-relaxed text-rz-ink">
                {t(`business.tracker.next.${next}`)}
            </p>
            {link && (
                <Link
                    href={link}
                    className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-rz-accent-app-text underline underline-offset-4"
                >
                    {t(
                        campaign
                            ? 'business.publish.published.campaign'
                            : 'business.tracker.details',
                    )}
                </Link>
            )}
        </section>
    );
}
