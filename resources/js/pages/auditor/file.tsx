import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { AuditorShell } from '@/components/auditor/auditor-shell';
import { BusinessSitesCard } from '@/components/auditor/business-sites';
import {
    AuditorCommandNotice,
    AuditorCommandProvider,
    useAuditorCommandCenter,
    useAuditorCommands,
} from '@/components/auditor/commands';
import { ConflictReceiptCard } from '@/components/auditor/conflict-receipt';
import { DetailSheet, JobHeader } from '@/components/auditor/detail-sheet';
import { EngagementBanner } from '@/components/auditor/engagement/engagement-banner';
import { FileReview } from '@/components/auditor/file/file-review';
import { StatementVerification } from '@/components/auditor/file/statement-verification';
import { useJobCommands } from '@/components/auditor/job-commands';
import { JobsBody, openOffers } from '@/components/auditor/jobs/jobs-body';
import { OfferAccept } from '@/components/auditor/jobs/offer-accept';
import { PerkCheckCard } from '@/components/auditor/perk-check';
import { PerkConfirmCard } from '@/components/auditor/perk-confirm';
import type { ReloadScope } from '@/components/auditor/refresh';
import { IndependenceSheet } from '@/components/auditor/sheets/independence-sheet';
import type { IndependencePayload } from '@/components/auditor/sheets/independence-sheet';
import { OutcomeModal } from '@/components/auditor/sheets/outcome-modal';
import { StatusPill } from '@/components/auditor/ui';
import type { PillTone } from '@/components/auditor/ui';
import {
    FlashVisitPanel,
    FlashVisitPrimary,
    FlashVisitSteps,
    SiteCard,
    useFlashVisitPage,
} from '@/components/auditor/visit/flash-visit';
import { useTranslation } from '@/hooks/use-translation';
import { useWide } from '@/lib/investor/use-wide';
import type {
    AuditorAllowedAction,
    AuditorFileProps,
    BusinessFile,
    ConflictReceipt,
    FileReportState,
    FlashVisit,
    PinnedSite,
} from '@/types/auditor';

/**
 * A phone shows the file alone, so its reads leave out the Jobs list drawn beneath the sheet on a
 * wide screen: a partial reload of the file's own props.
 */
const FILE_ONLY: ReloadScope = { except: ['jobs'] };

/** The sheet's primary action: 50px, 16px radius (design L1225). */
const SHEET_PRIMARY =
    'flex h-[50px] w-full items-center justify-center rounded-2xl bg-rz-accent-fill text-[15px] font-bold text-white disabled:cursor-wait disabled:opacity-80';

/** A sealed report's state on the file, worded as Jobs words it (#490). */
const REPORT_STATE = {
    awaiting_cosign: {
        tone: 'blue',
        label: 'auditor.job.status.awaiting_cosign',
    },
    disputed: { tone: 'amber', label: 'auditor.desk_review.status.disputed' },
    escalated: { tone: 'red', label: 'auditor.desk_review.status.escalated' },
    published: { tone: 'green', label: 'auditor.reports.status.published' },
} as const satisfies Record<FileReportState, { tone: PillTone; label: string }>;

type FileSheetProps = AuditorFileProps & {
    /** A blocking conflict this page just recorded, which withdraws the file at once. */
    receipt: ConflictReceipt | null;
};

/** A Flash audit worked on site fills the sheet's step bar, its primary action and its first card. */
type VisitSlots = {
    steps: ReactNode;
    primary: ReactNode;
    panel: ReactNode;
    sealed: boolean;
    /** Whether the business file opens in full; past check-in it folds away so the step's task stays in view. */
    fileOpen: boolean;
    /** Sites are pinned on site during fieldwork; every other step leaves the card out. */
    pinsOpen: boolean;
    onPins: (sites: PinnedSite[]) => void;
};

/** The file of a Flash audit worked on site: the visit's state lives here, above the sheet. */
function VisitFileSheet({
    visit,
    ...props
}: FileSheetProps & { visit: FlashVisit }) {
    const page = useFlashVisitPage(visit);
    const [pinned, setPinned] = useState(props.pins?.sites ?? []);

    return (
        <FileSheet
            {...props}
            slots={{
                steps: <FlashVisitSteps visit={page.controller.visit} />,
                primary:
                    page.primary === null ? null : (
                        <FlashVisitPrimary page={page} primary={page.primary} />
                    ),
                panel: (
                    <FlashVisitPanel
                        page={page}
                        site={props.site ?? null}
                        pinned={pinned}
                    />
                ),
                sealed: page.controller.visit.step === 'sealed',
                fileOpen: page.controller.visit.step === 'accepted',
                pinsOpen: page.controller.visit.step === 'checked_in',
                onPins: setPinned,
            }}
        />
    );
}

function FileSheet({
    receipt,
    slots = null,
    ...props
}: FileSheetProps & { slots?: VisitSlots | null }) {
    const { t } = useTranslation();
    const { job, links } = props;
    const allowed = (action: AuditorAllowedAction) =>
        props.allowed_actions.includes(action);
    const preview = props.preview_outcome;
    const center = useAuditorCommands();
    const commands = useJobCommands({
        assignment: { id: job.id, revision: job.revision },
        business: job.business,
        conflict: props.actions.conflict,
        decline:
            job.state === 'offered'
                ? {
                      route: props.actions.decline,
                      options: props.decline_options,
                  }
                : null,
        initialSheet:
            preview?.kind === 'sheet' && preview.sheet === 'decline'
                ? { sheet: 'decline', reason: preview.reason }
                : null,
    });
    const blocked = receipt ?? props.blocked;
    /* A statement review is verified from its own form; it has no report to start. */
    const review = props.review ?? null;

    const [declaring, setDeclaring] = useState(false);
    const send = (independence: IndependencePayload | null) =>
        center.send(
            {
                name: 'assignment.accept',
                business: job.business,
                route: props.actions.accept,
                payload: {
                    assignment_id: job.id,
                    expected_revision: job.revision,
                    ...(independence === null ? {} : { independence }),
                },
            },
            { onCompleted: () => setDeclaring(false) },
        );
    /* Accepting first asks for the partner's independence declaration, or their one tick. */
    const accept = () =>
        job.independence === null ? send(null) : setDeclaring(true);

    /* A start needs its route, the application it binds and the server's permission. */
    const startRoute = props.actions.start;
    const application = props.application;
    const start =
        startRoute !== null && application !== null && allowed('audit.start')
            ? () =>
                  center.send({
                      name: 'audit.start',
                      business: job.business,
                      route: startRoute,
                      lookup: links.start_operation,
                      payload: {
                          assignment_id: job.id,
                          expected_revision: job.revision,
                          application_id: application.id,
                          application_revision: application.revision,
                      },
                  })
            : null;

    let primary = null;

    if (blocked === null) {
        if (slots !== null && job.accept_by === null) {
            primary = slots.primary ?? (
                <Link href={links.close} className={SHEET_PRIMARY}>
                    {t('auditor.audit.back_to_jobs')}
                </Link>
            );
        } else if (job.accept_by !== null) {
            primary = (
                <OfferAccept
                    serverTime={props.server_time}
                    acceptBy={job.accept_by}
                    completeBy={job.complete_by}
                    canAccept={allowed('assignment.accept')}
                    busy={center.busy}
                    disabled={!center.idle}
                    onAccept={accept}
                    buttonClassName={SHEET_PRIMARY}
                />
            );
        } else if (links.procedure !== null) {
            primary = (
                <Link href={links.procedure} className={SHEET_PRIMARY}>
                    {t('auditor.file.continue')}
                </Link>
            );
        } else if (start !== null) {
            primary = (
                <button
                    type="button"
                    onClick={start}
                    disabled={!center.idle}
                    aria-busy={center.busy || undefined}
                    className={SHEET_PRIMARY}
                >
                    {center.busy
                        ? t('auditor.file.starting')
                        : t('auditor.file.start')}
                </button>
            );
        } else if (application === null && review === null) {
            primary = (
                <p
                    role="note"
                    className="rounded-xl border border-dashed border-rz-border px-3.5 py-3 text-center text-[12px] leading-[1.5] text-rz-secondary"
                >
                    {t('auditor.file.application_unavailable')}
                </p>
            );
        }
    } else {
        primary = (
            <Link href={links.close} className={SHEET_PRIMARY}>
                {t('auditor.audit.back_to_jobs')}
            </Link>
        );
    }

    return (
        <DetailSheet
            label={t('auditor.file.label', { business: job.business })}
            close={links.close}
            dismissible
            header={
                <JobHeader
                    eyebrow={
                        job.state === 'offered'
                            ? t('auditor.file.eyebrow_preview')
                            : t('auditor.file.eyebrow_file')
                    }
                    close={links.close}
                    business={job.business}
                    district={job.district}
                    serverTime={props.server_time}
                    dueAt={job.deadline?.due_at ?? job.complete_by}
                    steps={blocked === null ? slots?.steps : undefined}
                    clock={
                        blocked === null &&
                        job.report_state === null &&
                        !(slots?.sealed ?? false)
                    }
                    badge={
                        blocked === null && job.report_state !== null ? (
                            <StatusPill
                                tone={REPORT_STATE[job.report_state].tone}
                            >
                                {t(REPORT_STATE[job.report_state].label)}
                            </StatusPill>
                        ) : undefined
                    }
                />
            }
            footer={
                <>
                    {primary}
                    {/* A sealed visit is finished work: nothing is left to declare a conflict on (QA #929). */}
                    {blocked === null &&
                        !(slots?.sealed ?? false) &&
                        commands.links}
                </>
            }
            nested={
                blocked !== null ? null : declaring &&
                  job.independence !== null ? (
                    <IndependenceSheet
                        business={job.business}
                        independence={job.independence}
                        busy={center.busy}
                        onAccept={send}
                        onConflict={
                            commands.openConflict === null
                                ? null
                                : () => {
                                      setDeclaring(false);
                                      commands.openConflict?.();
                                  }
                        }
                        onClose={() => setDeclaring(false)}
                    />
                ) : (
                    commands.sheet
                )
            }
        >
            {blocked === null && (
                <EngagementBanner
                    engagement={props.engagement}
                    className="mb-4"
                />
            )}
            <AuditorCommandNotice placement="page" />
            {blocked === null ? (
                <>
                    {slots !== null
                        ? slots.panel
                        : props.site !== undefined &&
                          props.site !== null && (
                              <div className="mb-5">
                                  <SiteCard
                                      site={props.site}
                                      unannounced={
                                          props.file?.brief === 'flash'
                                      }
                                  />
                              </div>
                          )}
                    {props.pins !== undefined &&
                        props.pins !== null &&
                        (slots === null || slots.pinsOpen) && (
                            <BusinessSitesCard
                                pins={props.pins}
                                onChange={slots?.onPins}
                                deskReview={
                                    props.file?.brief === 'statement_review'
                                }
                            />
                        )}
                    {props.perks !== undefined && props.perks !== null && (
                        <PerkConfirmCard perks={props.perks} />
                    )}
                    {props.perk_check !== undefined &&
                        props.perk_check !== null && (
                            <PerkCheckCard check={props.perk_check} />
                        )}
                    {slots === null || slots.fileOpen ? (
                        <FileReview
                            business={job.business}
                            file={props.file as BusinessFile}
                            reassignedFrom={job.reassigned_from}
                            onSite={slots !== null}
                        />
                    ) : (
                        <details className="mt-2 rounded-2xl border border-rz-border bg-rz-surface px-3.5 py-2.5">
                            <summary className="cursor-pointer text-[12.5px] font-semibold text-rz-ink">
                                {t('auditor.visit.business_file')}
                            </summary>
                            <FileReview
                                business={job.business}
                                file={props.file as BusinessFile}
                                reassignedFrom={job.reassigned_from}
                                onSite
                                sealed={slots?.sealed ?? false}
                            />
                        </details>
                    )}
                    {review !== null && (
                        <StatementVerification
                            /* A changed binding starts the review afresh, so nothing ticked carries over. */
                            key={[
                                review.assignment_revision,
                                review.evidence_revision,
                                review.verification_revision,
                                review.transcription?.sha256,
                            ].join(':')}
                            review={review}
                            business={job.business}
                        />
                    )}
                </>
            ) : (
                <ConflictReceiptCard receipt={blocked} />
            )}
        </DetailSheet>
    );
}

/**
 * The business file (MVP-AUDITOR-SCR-02; the design's "Application preview", L1017–1093). An
 * offered file can be accepted or declined; any file can carry a conflict declaration — each only
 * when the server's `allowed_actions` lists it. An assigned file starts its report explicitly
 * (`audit.start`, pinned to the exact application revision, recovered through its own lookup) or,
 * once a report exists, continues it; opening the file creates nothing. A blocking conflict withdraws the file the moment
 * it is recorded, leaving the partner's receipt. A phone gets a full page; a wide screen gets the
 * sheet over the Jobs column it came from.
 *
 * Besides focus and reconnect, the page reads again only once an open offer's `accept_by` passes.
 * No read, background or after a command, asks for the Jobs list unless the screen shows it.
 */
export default function AuditorFile(props: AuditorFileProps) {
    const { t } = useTranslation();
    const scope = useWide() ? undefined : FILE_ONLY;
    const center = useAuditorCommandCenter({
        page: props,
        lookup: props.links.operation,
        preview: props.preview_outcome,
        reload: scope,
        terms: props.engagement?.link ?? null,
    });

    return (
        <AuditorCommandProvider center={center}>
            <AuditorShell
                title={t('auditor.file.head_title', {
                    business: props.job.business,
                })}
                tab="jobs"
                links={props.jobs.links}
                openJobs={openOffers(props.jobs)}
                showTabBar={false}
                refresh={{
                    scope,
                    deadlines: {
                        serverTime: props.server_time,
                        at: props.blocked === null ? [props.job.accept_by] : [],
                    },
                }}
            >
                {/* The sheet carries the engagement summary; the Jobs beneath it repeat none. */}
                <JobsBody
                    {...props.jobs}
                    engagement={null}
                    backdrop
                    overlay={{
                        column: 'left',
                        content:
                            props.visit !== undefined &&
                            props.visit !== null ? (
                                <VisitFileSheet
                                    {...props}
                                    visit={props.visit}
                                    receipt={center.blocked}
                                />
                            ) : (
                                <FileSheet
                                    {...props}
                                    receipt={center.blocked}
                                />
                            ),
                    }}
                />
                <OutcomeModal
                    outcome={center.result?.outcome ?? null}
                    onDone={center.finish}
                />
            </AuditorShell>
        </AuditorCommandProvider>
    );
}
