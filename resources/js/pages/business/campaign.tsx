import { Link } from '@inertiajs/react';
import { useState } from 'react';
import { ApplicationTracker } from '@/components/business/application-tracker';
import { BusinessShell } from '@/components/business/business-shell';
import { CampaignInvestors } from '@/components/business/campaign/campaign-investors';
import { CampaignProgress } from '@/components/business/campaign/campaign-progress';
import { CancelSheet } from '@/components/business/campaign/cancel-sheet';
import { DetailSheet } from '@/components/business/detail-sheet';
import { BlankBody, HomeBody } from '@/components/business/home/home-body';
import { PerformanceTrend } from '@/components/business/note/performance-trend';
import { PhotoStrip } from '@/components/business/note/photo-strip';
import { C3Notice } from '@/components/rozine/c3-notice';
import { useBoundedPoll } from '@/hooks/use-bounded-poll';
import { useC3Command } from '@/hooks/use-c3-command';
import { useTranslation } from '@/hooks/use-translation';
import { isReadableProgress } from '@/lib/rozine/raising';
import { cn } from '@/lib/utils';
import type {
    BusinessCampaignProps,
    BusinessCampaignV2Props,
} from '@/types/business';
import type { BusinessCampaignLifecycle } from '@/types/settlement';

/** Lifecycles where the raise ended without the business receiving the money. */
const CLOSED: BusinessCampaignLifecycle[] = [
    'expired',
    'cancelled',
    'failed_closing',
];

/** The props a poll of an in-flight closing reloads: fresh facts, authority and actions. */
const POLLED = [
    'server_time',
    'allowed_actions',
    'actions',
    'campaign',
    'note',
];

/**
 * A published campaign's progress (C3 v2 §2f, `business.campaigns.show`), opened from the live
 * raise or Your notes. Once funded, the business sees who holds its notes by kind and amount, but
 * never an Investor's name (Privacy Note §5). While raising, and only while the server lists
 * `campaign.cancel`, the business may cancel; an in-flight closing is polled within bounds. A
 * `business-campaign-v2` page adds the repaying and repaid phases once the notes are issued (C4 v1).
 */
export default function BusinessCampaign({
    home,
    shell_links,
    note,
    links,
    actions,
    allowed_actions,
    campaign,
    investors,
    identity_context_revision,
    server_time,
    preview_outcome,
}: BusinessCampaignProps | BusinessCampaignV2Props) {
    const { t } = useTranslation();
    const [cancelling, setCancelling] = useState(false);
    const { progress } = note;
    const command = useC3Command<'campaign.cancel'>({
        actions: { 'campaign.cancel': actions.cancel },
        lookup: links.operation,
        lookupQuery: { identity_context_revision },
        allowed: allowed_actions,
        preview: preview_outcome,
    });
    /* Unreadable progress also withholds its lifecycle, its poll and the cancel it would offer. */
    const readable = isReadableProgress(progress, campaign.lifecycle);
    const poll = useBoundedPoll(
        readable &&
            progress.phase === 'funded' &&
            progress.closing.stage === 'in_flight',
        POLLED,
    );
    const canCancel =
        readable &&
        progress.phase === 'raising' &&
        actions.cancel !== null &&
        allowed_actions.includes('campaign.cancel');

    /* The sheet closes as the command goes; its outcome shows on the page, never ahead of it. */
    const cancel = (reason: string | null) => {
        command.send('campaign.cancel', {
            identity_context_revision,
            campaign_id: campaign.id,
            expected_campaign_revision: campaign.revision,
            reason,
        });
        setCancelling(false);
    };

    const sheet = (
        <DetailSheet
            label={note.title}
            close={links.close}
            closeLabel={t('business.note.close')}
            footer={
                canCancel &&
                cancelling && (
                    <CancelSheet
                        busy={command.busy}
                        onClose={() => setCancelling(false)}
                        onConfirm={cancel}
                    />
                )
            }
        >
            <div className="px-5 pt-[calc(env(safe-area-inset-top)+2px)] pb-6 lg:pt-[18px]">
                <div className="flex items-center gap-3">
                    <Link
                        href={links.close}
                        aria-label={t('business.note.back')}
                        className="flex size-[38px] shrink-0 items-center justify-center rounded-[10px] border border-rz-border bg-rz-surface text-lg text-rz-ink"
                    >
                        <span aria-hidden>←</span>
                    </Link>
                    <div>
                        <h1 className="text-lg font-semibold text-rz-ink">
                            {note.title}
                        </h1>
                        <p className="text-xs text-rz-secondary">
                            <span
                                className={cn(
                                    CLOSED.includes(campaign.lifecycle)
                                        ? 'text-rz-danger-text'
                                        : 'text-rz-accent-app-text',
                                )}
                            >
                                {t(
                                    readable
                                        ? `business.campaign.state.${campaign.lifecycle}`
                                        : 'business.campaign.state.unavailable',
                                )}
                            </span>
                        </p>
                    </div>
                </div>
                {readable && (
                    <ApplicationTracker
                        stage={
                            progress.phase === 'raising' && progress.restriction
                                ? 'paused'
                                : campaign.lifecycle
                        }
                    />
                )}
                <C3Notice command={command} className="mt-4" />
                <CampaignProgress
                    progress={progress}
                    lifecycle={campaign.lifecycle}
                    serverTime={server_time}
                    poll={poll}
                />
                {canCancel && (
                    <button
                        type="button"
                        onClick={() => setCancelling(true)}
                        disabled={command.busy || command.unresolved}
                        aria-busy={command.busy || undefined}
                        className="mt-4 flex h-[46px] w-full items-center justify-center rounded-xl border border-[rgba(229,72,77,.35)] text-sm font-semibold text-rz-danger-text disabled:opacity-60"
                    >
                        {command.busy
                            ? t('business.campaign.cancel.cancelling')
                            : t('business.campaign.cancel.open')}
                    </button>
                )}
                {investors && <CampaignInvestors investors={investors} />}
                <PhotoStrip photos={note.photos} />
                {note.performance !== null && (
                    <PerformanceTrend
                        ranges={{
                            six_months: note.performance.six_months,
                            twelve_months: note.performance.twelve_months,
                        }}
                    />
                )}
            </div>
        </DetailSheet>
    );

    return (
        <BusinessShell
            title={note.title}
            tab="home"
            links={shell_links}
            showTabBar={false}
            beacon={{
                link: links.changes,
                reloads: { campaign: { only: POLLED, subject: campaign.id } },
                settled: !command.busy && !command.unresolved,
            }}
        >
            {home === null ? (
                <BlankBody overlay={{ column: 'right', content: sheet }} />
            ) : (
                <HomeBody
                    {...home}
                    backdrop
                    overlay={{ column: 'right', content: sheet }}
                />
            )}
        </BusinessShell>
    );
}
