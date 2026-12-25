import { useState } from 'react';
import { formatTimestamp } from '@/components/admin/format';
import { ReasonStage } from '@/components/admin/reason-stage';
import {
    CARD,
    CARD_SHADOW,
    CardTitle,
    EmptyState,
    EXPLAIN,
    HeadCell,
    ROW_RULE,
    TABLE_HEAD,
    TableCard,
} from '@/components/admin/ui';
import { PROSE } from '@/components/legal/legal-document-body';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type { RouteAction } from '@/types';
import type {
    LegalTextDocument,
    LegalTextKey,
    LegalTexts,
    LegalTextVersion,
    PlatformFeatureKey,
    PlatformFeatures as FeatureBoard,
    PlatformPause,
    PlatformPauses as Board,
    PlatformSwitchKey,
    StaffViewer,
} from '@/types/admin';

const DANGER_BUTTON =
    'h-[32px] rounded-[9px] border border-[#e5484d] px-3 text-[12.5px] font-bold whitespace-nowrap text-[#c2292e] disabled:opacity-50 dark:text-rz-danger-text';

const QUIET_BUTTON =
    'h-[32px] rounded-[9px] border border-rz-hairline px-3 text-[12.5px] font-semibold whitespace-nowrap text-rz-slate';

const FIELD =
    'w-full rounded-[11px] border border-rz-hairline bg-[#f7f9fd] px-[13px] py-[8px] text-[13px] text-rz-ink outline-none focus:border-rz-focus-border focus:shadow-[0_0_0_3.5px_var(--rz-focus-ring)] dark:bg-rz-field';

const HISTORY_GRID =
    'grid grid-cols-[minmax(0,1.2fr)_minmax(0,1.6fr)_minmax(0,1.6fr)_minmax(0,1fr)] gap-3 px-5';

/** The command waiting for its written reason. */
type Stage =
    | {
          kind: 'pause';
          key: PlatformSwitchKey;
          action: RouteAction;
          business: { business_id: string; name: string } | null;
      }
    | { kind: 'resume'; pause: PlatformPause & { resume: RouteAction } };

/**
 * App Control's finer halts (BRS v4.2 OD-30 under ADM-R02), beside the Secondary Market's halts:
 * pause new raises, new sign-ups or withdrawals across Rozine, or one business, and resume it.
 * Every command goes through the reason stage; the server records the reason with the staff
 * member's name and refuses what no longer applies. A pause only stops new work: a paused raise
 * keeps its commitments and its 30-day clock, and requested withdrawals are still paid.
 */
export function PlatformPauses({
    board,
    viewer,
}: {
    board: Board;
    viewer: StaffViewer;
}) {
    const { t } = useTranslation();
    const [stage, setStage] = useState<Stage | null>(null);
    const [requestId, setRequestId] = useState(() => crypto.randomUUID());
    const [business, setBusiness] = useState('');

    const open = (next: Stage) => {
        setRequestId(crypto.randomUUID());
        setStage(next);
    };

    const chosen =
        board.pausable.find((row) => row.business_id === business) ?? null;
    const staged = stage === null ? null : stageOf(stage);

    function stageOf(current: Stage): {
        title: string;
        body: string;
        cta: string;
        action: RouteAction;
        payload: Record<string, string>;
    } {
        if (current.kind === 'resume') {
            const scope =
                current.pause.business_name ??
                t(`admin.pauses.switch.${current.pause.switch}`);

            return {
                title: t('admin.pauses.stage.resume.title', { scope }),
                body: t('admin.pauses.stage.resume.body'),
                cta: t('admin.pauses.stage.resume.cta'),
                action: current.pause.resume,
                payload: {},
            };
        }

        return {
            title:
                current.business === null
                    ? t('admin.pauses.stage.pause.title', {
                          scope: t(`admin.pauses.switch.${current.key}`),
                      })
                    : t('admin.pauses.stage.pause.title', {
                          scope: current.business.name,
                      }),
            body: t(`admin.pauses.effect.${current.key}`),
            cta: t('admin.pauses.stage.pause.cta'),
            action: current.action,
            payload:
                current.business === null
                    ? { switch: current.key }
                    : {
                          switch: 'business',
                          business_id: current.business.business_id,
                      },
        };
    }

    return (
        <section
            aria-label={t('admin.pauses.title')}
            className="mb-[18px] flex flex-col gap-[18px]"
        >
            <div className={cn(CARD, CARD_SHADOW, 'rounded-[20px] p-5')}>
                <CardTitle>{t('admin.pauses.title')}</CardTitle>
                <p className={cn('mt-1 text-[12.5px] leading-[1.55]', EXPLAIN)}>
                    {t('admin.pauses.explain')}
                </p>
                <ul className="mt-3 flex flex-col">
                    {board.switches.map((row) => (
                        <li
                            key={row.key}
                            data-find={`pause-${row.key}`}
                            className={cn(
                                'flex flex-wrap items-start justify-between gap-3 py-3',
                                ROW_RULE,
                            )}
                        >
                            <div className="min-w-0 flex-1">
                                <p className="text-[13px] font-semibold text-rz-ink">
                                    {t(`admin.pauses.switch.${row.key}`)}
                                    <span
                                        className={cn(
                                            'ml-2 rounded-full px-2 py-0.5 text-[11px] font-bold',
                                            row.pause === null
                                                ? 'bg-[rgba(29,158,117,.12)] text-[#137a5a] dark:text-rz-positive'
                                                : 'bg-[rgba(229,72,77,.12)] text-[#c2292e] dark:text-rz-danger-text',
                                        )}
                                    >
                                        {t(
                                            row.pause === null
                                                ? 'admin.pauses.state.running'
                                                : 'admin.pauses.state.paused',
                                        )}
                                    </span>
                                </p>
                                <p
                                    className={cn(
                                        'mt-0.5 text-[12px] leading-[1.5]',
                                        EXPLAIN,
                                    )}
                                >
                                    {row.pause === null
                                        ? t(`admin.pauses.effect.${row.key}`)
                                        : t('admin.pauses.paused_by', {
                                              name: row.pause.paused_by,
                                              date: formatTimestamp(
                                                  row.pause.paused_at,
                                              ),
                                              reason: row.pause.reason,
                                          })}
                                </p>
                            </div>
                            {row.pause_action !== null && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        open({
                                            kind: 'pause',
                                            key: row.key,
                                            action: row.pause_action as RouteAction,
                                            business: null,
                                        })
                                    }
                                    aria-label={t('admin.pauses.pause_label', {
                                        scope: t(
                                            `admin.pauses.switch.${row.key}`,
                                        ),
                                    })}
                                    className={DANGER_BUTTON}
                                >
                                    {t('admin.pauses.pause')}
                                </button>
                            )}
                            {row.pause !== null && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        open({
                                            kind: 'resume',
                                            pause: row.pause as PlatformPause & {
                                                resume: RouteAction;
                                            },
                                        })
                                    }
                                    aria-label={t('admin.pauses.resume_label', {
                                        scope: t(
                                            `admin.pauses.switch.${row.key}`,
                                        ),
                                    })}
                                    className={QUIET_BUTTON}
                                >
                                    {t('admin.pauses.resume')}
                                </button>
                            )}
                        </li>
                    ))}
                </ul>
                <div
                    data-find="pause-business"
                    className="mt-3 flex flex-wrap items-end gap-3"
                >
                    <label className="min-w-[220px] flex-1 text-[12px] font-semibold text-rz-ink">
                        {t('admin.pauses.business.choose')}
                        <select
                            value={business}
                            onChange={(event) =>
                                setBusiness(event.target.value)
                            }
                            className={cn('mt-1.5', FIELD)}
                        >
                            <option value="">
                                {t('admin.pauses.business.placeholder')}
                            </option>
                            {board.pausable.map((row) => (
                                <option
                                    key={row.business_id}
                                    value={row.business_id}
                                >
                                    {row.name}
                                </option>
                            ))}
                        </select>
                    </label>
                    <button
                        type="button"
                        disabled={chosen === null}
                        onClick={() =>
                            chosen !== null &&
                            open({
                                kind: 'pause',
                                key: 'business',
                                action: board.pause_business,
                                business: chosen,
                            })
                        }
                        className={DANGER_BUTTON}
                    >
                        {t('admin.pauses.business.pause')}
                    </button>
                </div>
                {staged !== null && stage !== null && (
                    <ReasonStage
                        key={requestId}
                        title={staged.title}
                        body={staged.body}
                        cta={staged.cta}
                        placeholder={t('admin.pauses.stage.placeholder')}
                        tone={stage.kind === 'resume' ? 'green' : 'red'}
                        action={staged.action}
                        viewer={viewer}
                        onCancel={() => setStage(null)}
                        payload={{ request_id: requestId, ...staged.payload }}
                    />
                )}
            </div>
            <TableCard
                label={t('admin.pauses.businesses.table')}
                minWidth="min-w-[560px]"
                header={
                    <div className="px-5 pt-4 pb-2">
                        <CardTitle>
                            {t('admin.pauses.businesses.title')}
                        </CardTitle>
                    </div>
                }
                empty={
                    board.businesses.length === 0 && (
                        <EmptyState
                            title={t('admin.pauses.businesses.empty')}
                        />
                    )
                }
            >
                {board.businesses.length > 0 && (
                    <div
                        role="row"
                        className={cn(
                            'grid grid-cols-[minmax(0,1.4fr)_minmax(0,2fr)_minmax(0,1fr)_auto] gap-3 px-5',
                            TABLE_HEAD,
                        )}
                    >
                        <HeadCell>{t('admin.pauses.col.business')}</HeadCell>
                        <HeadCell>{t('admin.pauses.col.reason')}</HeadCell>
                        <HeadCell>{t('admin.pauses.col.paused_at')}</HeadCell>
                        <HeadCell>
                            <span className="sr-only">
                                {t('admin.pauses.col.actions')}
                            </span>
                        </HeadCell>
                    </div>
                )}
                {board.businesses.map((pause) => (
                    <div
                        key={pause.pause_id}
                        role="row"
                        className={cn(
                            'grid grid-cols-[minmax(0,1.4fr)_minmax(0,2fr)_minmax(0,1fr)_auto] gap-3 px-5',
                            ROW_RULE,
                            'items-center py-3',
                        )}
                    >
                        <div
                            role="cell"
                            className="truncate text-[13px] font-semibold text-rz-ink"
                        >
                            {pause.business_name}
                        </div>
                        <div
                            role="cell"
                            className="text-[12.5px] break-words text-rz-body"
                        >
                            {pause.reason}
                        </div>
                        <div
                            role="cell"
                            className="text-[12px] text-rz-muted tabular-nums"
                        >
                            <time dateTime={pause.paused_at}>
                                {formatTimestamp(pause.paused_at)}
                            </time>
                        </div>
                        <div role="cell">
                            <button
                                type="button"
                                onClick={() => open({ kind: 'resume', pause })}
                                aria-label={t('admin.pauses.resume_label', {
                                    scope: pause.business_name ?? '',
                                })}
                                className={QUIET_BUTTON}
                            >
                                {t('admin.pauses.resume')}
                            </button>
                        </div>
                    </div>
                ))}
            </TableCard>
            <TableCard
                label={t('admin.pauses.history.table')}
                minWidth="min-w-[640px]"
                header={
                    <div className="px-5 pt-4 pb-2">
                        <CardTitle>{t('admin.pauses.history.title')}</CardTitle>
                    </div>
                }
                empty={
                    board.history.length === 0 && (
                        <EmptyState title={t('admin.pauses.history.empty')} />
                    )
                }
            >
                {board.history.length > 0 && (
                    <div role="row" className={cn(HISTORY_GRID, TABLE_HEAD)}>
                        <HeadCell>{t('admin.pauses.col.scope')}</HeadCell>
                        <HeadCell>{t('admin.pauses.col.reason')}</HeadCell>
                        <HeadCell>
                            {t('admin.pauses.col.resume_reason')}
                        </HeadCell>
                        <HeadCell>{t('admin.pauses.col.resumed_at')}</HeadCell>
                    </div>
                )}
                {board.history.map((pause) => (
                    <div
                        key={pause.pause_id}
                        role="row"
                        className={cn(HISTORY_GRID, ROW_RULE, 'py-3')}
                    >
                        <div
                            role="cell"
                            className="truncate text-[13px] font-semibold text-rz-ink"
                        >
                            {pause.business_name ??
                                t(`admin.pauses.switch.${pause.switch}`)}
                        </div>
                        <div
                            role="cell"
                            className="text-[12.5px] break-words text-rz-body"
                        >
                            {pause.reason}
                            <span className="block text-[11.5px] text-rz-muted">
                                {pause.paused_by}
                            </span>
                        </div>
                        <div
                            role="cell"
                            className="text-[12.5px] break-words text-rz-body"
                        >
                            {pause.resume_reason}
                            <span className="block text-[11.5px] text-rz-muted">
                                {pause.resumed_by}
                            </span>
                        </div>
                        <div
                            role="cell"
                            className="text-[12px] text-rz-muted tabular-nums"
                        >
                            {pause.resumed_at !== null && (
                                <time dateTime={pause.resumed_at}>
                                    {formatTimestamp(pause.resumed_at)}
                                </time>
                            )}
                        </div>
                    </div>
                ))}
            </TableCard>
        </section>
    );
}

/**
 * The CMA sandbox's feature switches on App Control (13 Dec 2026): each feature the CMA held back
 * from the first test, with whether it is on, who last changed it and why. Turning one on or off
 * goes through the reason stage; the server records the reason with the staff member's name.
 * Turning a feature off only stops new work.
 */
export function PlatformFeatures({
    board,
    viewer,
}: {
    board: FeatureBoard;
    viewer: StaffViewer;
}) {
    const { t } = useTranslation();
    const [stage, setStage] = useState<{
        feature: PlatformFeatureKey;
        enabled: boolean;
    } | null>(null);
    const [requestId, setRequestId] = useState(() => crypto.randomUUID());

    const open = (feature: PlatformFeatureKey, enabled: boolean) => {
        setRequestId(crypto.randomUUID());
        setStage({ feature, enabled });
    };

    return (
        <section
            aria-label={t('admin.features.title')}
            className="mb-[18px] flex flex-col gap-[18px]"
        >
            <div className={cn(CARD, CARD_SHADOW, 'rounded-[20px] p-5')}>
                <CardTitle>{t('admin.features.title')}</CardTitle>
                <p className={cn('mt-1 text-[12.5px] leading-[1.55]', EXPLAIN)}>
                    {t('admin.features.explain')}
                </p>
                <ul className="mt-3 flex flex-col">
                    {board.features.map((row) => (
                        <li
                            key={row.feature}
                            data-find={`feature-${row.feature}`}
                            className={cn(
                                'flex flex-wrap items-start justify-between gap-3 py-3',
                                ROW_RULE,
                            )}
                        >
                            <div className="min-w-0 flex-1">
                                <p className="text-[13px] font-semibold text-rz-ink">
                                    {t(`admin.features.name.${row.feature}`)}
                                    <span
                                        className={cn(
                                            'ml-2 rounded-full px-2 py-0.5 text-[11px] font-bold',
                                            row.enabled
                                                ? 'bg-[rgba(29,158,117,.12)] text-[#137a5a] dark:text-rz-positive'
                                                : 'bg-[rgba(100,116,139,.14)] text-rz-slate',
                                        )}
                                    >
                                        {t(
                                            row.enabled
                                                ? 'admin.features.state.on'
                                                : 'admin.features.state.off',
                                        )}
                                    </span>
                                </p>
                                <p
                                    className={cn(
                                        'mt-0.5 text-[12px] leading-[1.5]',
                                        EXPLAIN,
                                    )}
                                >
                                    {t(
                                        `admin.features.${row.enabled ? 'on' : 'off'}.${row.feature}`,
                                    )}
                                </p>
                                {row.change !== null && (
                                    <p className="mt-0.5 text-[11.5px] leading-[1.5] text-rz-muted">
                                        {t('admin.features.changed_by', {
                                            name: row.change.changed_by,
                                            date: formatTimestamp(
                                                row.change.changed_at,
                                            ),
                                            reason: row.change.reason,
                                        })}
                                    </p>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={() => open(row.feature, !row.enabled)}
                                aria-label={t(
                                    row.enabled
                                        ? 'admin.features.turn_off_label'
                                        : 'admin.features.turn_on_label',
                                    {
                                        name: t(
                                            `admin.features.name.${row.feature}`,
                                        ),
                                    },
                                )}
                                className={
                                    row.enabled ? DANGER_BUTTON : QUIET_BUTTON
                                }
                            >
                                {t(
                                    row.enabled
                                        ? 'admin.features.turn_off'
                                        : 'admin.features.turn_on',
                                )}
                            </button>
                        </li>
                    ))}
                </ul>
                {stage !== null && (
                    <ReasonStage
                        key={requestId}
                        title={t(
                            stage.enabled
                                ? 'admin.features.stage.on.title'
                                : 'admin.features.stage.off.title',
                            {
                                name: t(`admin.features.name.${stage.feature}`),
                            },
                        )}
                        body={t(
                            `admin.features.${stage.enabled ? 'on' : 'off'}.${stage.feature}`,
                        )}
                        cta={t(
                            stage.enabled
                                ? 'admin.features.turn_on'
                                : 'admin.features.turn_off',
                        )}
                        placeholder={t('admin.pauses.stage.placeholder')}
                        tone={stage.enabled ? 'green' : 'red'}
                        action={board.action}
                        viewer={viewer}
                        onCancel={() => setStage(null)}
                        payload={{
                            request_id: requestId,
                            feature: stage.feature,
                            enabled: stage.enabled ? '1' : '0',
                        }}
                    />
                )}
            </div>
            <TableCard
                label={t('admin.features.history.table')}
                minWidth="min-w-[560px]"
                header={
                    <div className="px-5 pt-4 pb-2">
                        <CardTitle>
                            {t('admin.features.history.title')}
                        </CardTitle>
                    </div>
                }
                empty={
                    board.history.length === 0 && (
                        <EmptyState title={t('admin.features.history.empty')} />
                    )
                }
            >
                {board.history.length > 0 && (
                    <div role="row" className={cn(HISTORY_GRID, TABLE_HEAD)}>
                        <HeadCell>{t('admin.features.col.feature')}</HeadCell>
                        <HeadCell>{t('admin.features.col.change')}</HeadCell>
                        <HeadCell>{t('admin.pauses.col.reason')}</HeadCell>
                        <HeadCell>
                            {t('admin.features.col.changed_at')}
                        </HeadCell>
                    </div>
                )}
                {board.history.map((change) => (
                    <div
                        key={`${change.feature}-${change.changed_at}`}
                        role="row"
                        className={cn(HISTORY_GRID, ROW_RULE, 'py-3')}
                    >
                        <div
                            role="cell"
                            className="truncate text-[13px] font-semibold text-rz-ink"
                        >
                            {t(`admin.features.name.${change.feature}`)}
                        </div>
                        <div role="cell" className="text-[12.5px] text-rz-body">
                            {t(
                                change.enabled
                                    ? 'admin.features.state.on'
                                    : 'admin.features.state.off',
                            )}
                        </div>
                        <div
                            role="cell"
                            className="text-[12.5px] break-words text-rz-body"
                        >
                            {change.reason}
                            <span className="block text-[11.5px] text-rz-muted">
                                {change.changed_by}
                            </span>
                        </div>
                        <div
                            role="cell"
                            className="text-[12px] text-rz-muted tabular-nums"
                        >
                            <time dateTime={change.changed_at}>
                                {formatTimestamp(change.changed_at)}
                            </time>
                        </div>
                    </div>
                ))}
            </TableCard>
        </section>
    );
}

/** "Terms terms-2026-12-16 · Privacy Notice privacy-2026-11-23" for one set's versions. */
function versionList(
    versions: LegalTextVersion[],
    label: (kind: LegalTextVersion['kind']) => string,
): string {
    return versions
        .map((version) => `${label(version.kind)} ${version.version}`)
        .join(' · ');
}

/**
 * App Control's Legal texts card (16 Dec 2026): a deploy ships new legal texts but publishes nothing.
 * Each set shows the versions this release of the code carries beside the versions live now; when
 * they differ, compliance publishes them here with a written reason recorded with their name. The
 * same click works on staging and production, so no environment needs a terminal step.
 */
export function LegalTextsBoard({
    board,
    viewer,
}: {
    board: LegalTexts;
    viewer: StaffViewer;
}) {
    const { t } = useTranslation();
    const [stage, setStage] = useState<LegalTextKey | null>(null);
    const staged = board.texts.find((row) => row.key === stage);
    const [open, setOpen] = useState<{
        key: LegalTextDocument['key'];
        mode: DocumentMode;
    } | null>(null);
    const kind = (key: LegalTextVersion['kind']) =>
        t(`admin.legal.kind.${key}`);

    return (
        <section
            aria-label={t('admin.legal.title')}
            className={cn(CARD, CARD_SHADOW, 'mb-[18px] rounded-[20px] p-5')}
        >
            <CardTitle>{t('admin.legal.title')}</CardTitle>
            <p className={cn('mt-1 text-[12.5px] leading-[1.55]', EXPLAIN)}>
                {t('admin.legal.explain')}
            </p>
            <ul className="mt-3 flex flex-col">
                {board.texts.map((row) => (
                    <li
                        key={row.key}
                        data-find={`legal-${row.key}`}
                        className={cn(
                            'flex flex-wrap items-start justify-between gap-3 py-3',
                            ROW_RULE,
                        )}
                    >
                        <div className="min-w-0 flex-1">
                            <p className="text-[13px] font-semibold text-rz-ink">
                                {t(`admin.legal.name.${row.key}`)}
                                <span
                                    className={cn(
                                        'ml-2 rounded-full px-2 py-0.5 text-[11px] font-bold',
                                        row.pending
                                            ? 'bg-[rgba(194,102,31,.14)] text-[#a4520f] dark:text-rz-warning-text'
                                            : 'bg-[rgba(29,158,117,.12)] text-[#137a5a] dark:text-rz-positive',
                                    )}
                                >
                                    {t(
                                        row.pending
                                            ? 'admin.legal.state.pending'
                                            : 'admin.legal.state.live',
                                    )}
                                </span>
                            </p>
                            <p
                                className={cn(
                                    'mt-0.5 text-[12px] leading-[1.5]',
                                    EXPLAIN,
                                )}
                            >
                                {t('admin.legal.in_release', {
                                    versions: versionList(row.repository, kind),
                                })}
                            </p>
                            <p className="mt-0.5 text-[11.5px] leading-[1.5] text-rz-muted">
                                {row.live.length === 0
                                    ? t('admin.legal.live_none')
                                    : t('admin.legal.live', {
                                          versions: versionList(row.live, kind),
                                      })}
                            </p>
                            <ul className="mt-2 flex flex-col gap-2">
                                {row.documents.map((document) => (
                                    <LegalTextItem
                                        key={document.key}
                                        document={document}
                                        mode={
                                            open?.key === document.key
                                                ? open.mode
                                                : null
                                        }
                                        onMode={(mode) =>
                                            setOpen(
                                                mode === null
                                                    ? null
                                                    : {
                                                          key: document.key,
                                                          mode,
                                                      },
                                            )
                                        }
                                        viewer={viewer}
                                    />
                                ))}
                            </ul>
                        </div>
                        {row.pending && (
                            <button
                                type="button"
                                onClick={() => setStage(row.key)}
                                aria-label={t('admin.legal.publish_label', {
                                    name: t(`admin.legal.name.${row.key}`),
                                })}
                                className={QUIET_BUTTON}
                            >
                                {t('admin.legal.publish')}
                            </button>
                        )}
                    </li>
                ))}
            </ul>
            {staged !== undefined && (
                <ReasonStage
                    key={staged.key}
                    title={t('admin.legal.stage.title', {
                        name: t(`admin.legal.name.${staged.key}`),
                    })}
                    body={t(`admin.legal.stage.body.${staged.key}`, {
                        versions: versionList(staged.repository, kind),
                    })}
                    cta={t('admin.legal.publish')}
                    placeholder={t('admin.legal.stage.placeholder')}
                    tone="green"
                    action={board.action}
                    viewer={viewer}
                    onCancel={() => setStage(null)}
                    payload={{ text: staged.key }}
                />
            )}
        </section>
    );
}

/** What an opened legal text shows: its wording, its editor, or its saved versions. */
type DocumentMode = 'read' | 'edit' | 'history';

/**
 * One legal text on the Legal texts card (Erastus, 16 Dec 2026): its newest version, read in full,
 * edited by a Super-admin, or listed with every saved version. A save goes through the reason stage
 * with a note on what changed and becomes a new version; nothing reaches users until the set is
 * published.
 */
function LegalTextItem({
    document,
    mode,
    onMode,
    viewer,
}: {
    document: LegalTextDocument;
    mode: DocumentMode | null;
    onMode: (mode: DocumentMode | null) => void;
    viewer: StaffViewer;
}) {
    const { t } = useTranslation();
    const [draft, setDraft] = useState(document.body);
    const [saving, setSaving] = useState(false);
    const [requestId, setRequestId] = useState(() => crypto.randomUUID());
    const [shown, setShown] = useState<string | null>(null);
    const toggle = (next: DocumentMode) => {
        setDraft(document.body);
        setSaving(false);
        onMode(mode === next ? null : next);
    };
    const button = (next: DocumentMode, label: string, aria: string) => (
        <button
            type="button"
            aria-expanded={mode === next}
            aria-label={aria}
            onClick={() => toggle(next)}
            className={cn(
                QUIET_BUTTON,
                'h-[28px] px-2.5 text-[12px]',
                mode === next && 'border-rz-accent-fill text-rz-ink',
            )}
        >
            {label}
        </button>
    );

    return (
        <li className="rounded-[12px] border border-rz-hairline px-3 py-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="min-w-0 text-[12.5px] text-rz-ink">
                    <span className="font-semibold">{document.title}</span>
                    <span className={cn('ml-2', EXPLAIN)}>
                        {t('admin.legal.doc.version', {
                            version: document.version,
                        })}
                    </span>
                    {!document.live && (
                        <span className="ml-2 rounded-full bg-[rgba(194,102,31,.14)] px-2 py-0.5 text-[11px] font-bold text-[#a4520f] dark:text-rz-warning-text">
                            {t('admin.legal.doc.unpublished')}
                        </span>
                    )}
                </p>
                <div className="flex flex-wrap gap-1.5">
                    {button(
                        'read',
                        t('admin.legal.read'),
                        t('admin.legal.read_label', { title: document.title }),
                    )}
                    {document.edit !== null &&
                        button(
                            'edit',
                            t('admin.legal.edit'),
                            t('admin.legal.edit_label', {
                                title: document.title,
                            }),
                        )}
                    {button(
                        'history',
                        t('admin.legal.versions', {
                            count: document.history.length,
                        }),
                        t('admin.legal.versions_label', {
                            title: document.title,
                        }),
                    )}
                </div>
            </div>
            {mode === 'read' && (
                <article
                    aria-label={document.title}
                    className={cn(
                        PROSE,
                        'mt-3 max-h-[70vh] overflow-y-auto rounded-[12px] bg-rz-page px-5 py-4 text-[14px]',
                    )}
                    // The server's own Markdown, rendered with raw HTML stripped.
                    dangerouslySetInnerHTML={{ __html: document.html }}
                />
            )}
            {mode === 'edit' && document.edit !== null && (
                <div className="mt-3">
                    <label
                        htmlFor={`legal-editor-${document.key}`}
                        className="text-[12px] font-semibold text-rz-ink"
                    >
                        {t('admin.legal.editor.label', {
                            title: document.title,
                        })}
                    </label>
                    <p className={cn('mt-0.5 text-[11.5px]', EXPLAIN)}>
                        {t('admin.legal.editor.hint')}
                    </p>
                    <textarea
                        id={`legal-editor-${document.key}`}
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        spellCheck
                        className={cn(
                            FIELD,
                            'mt-2 h-[60vh] resize-y font-mono text-[12.5px] leading-[1.55]',
                        )}
                    />
                    <div className="mt-2 flex flex-wrap justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => toggle('edit')}
                            className={QUIET_BUTTON}
                        >
                            {t('admin.legal.editor.cancel')}
                        </button>
                        <button
                            type="button"
                            disabled={
                                draft.trim() === '' || draft === document.body
                            }
                            onClick={() => setSaving(true)}
                            className="h-[32px] rounded-[9px] bg-rz-accent-fill px-3 text-[12.5px] font-bold whitespace-nowrap text-white disabled:opacity-50"
                        >
                            {t('admin.legal.editor.save')}
                        </button>
                    </div>
                    {saving && (
                        <ReasonStage
                            title={t('admin.legal.save.title', {
                                title: document.title,
                            })}
                            body={t('admin.legal.save.body')}
                            cta={t('admin.legal.editor.save')}
                            placeholder={t('admin.legal.save.placeholder')}
                            tone="blue"
                            action={document.edit}
                            viewer={viewer}
                            onCancel={() => {
                                setSaving(false);
                                setRequestId(crypto.randomUUID());
                            }}
                            payload={{ body: draft, request_id: requestId }}
                        />
                    )}
                </div>
            )}
            {mode === 'history' && (
                <div className="mt-3">
                    {document.history.length === 0 ? (
                        <p className={cn('text-[12px]', EXPLAIN)}>
                            {t('admin.legal.history.empty')}
                        </p>
                    ) : (
                        <ol className="flex flex-col">
                            {document.history.map((entry) => (
                                <li
                                    key={entry.id}
                                    className={cn('py-2', ROW_RULE)}
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <p className="text-[12.5px] font-semibold text-rz-ink">
                                                {t(
                                                    'admin.legal.history.entry',
                                                    {
                                                        version: entry.version,
                                                        by: entry.saved_by,
                                                        at: formatTimestamp(
                                                            entry.saved_at,
                                                        ),
                                                    },
                                                )}
                                            </p>
                                            <p
                                                className={cn(
                                                    'text-[12px]',
                                                    EXPLAIN,
                                                )}
                                            >
                                                {entry.note}
                                            </p>
                                            <p className="text-[11.5px] text-rz-muted">
                                                {entry.published_at === null
                                                    ? t(
                                                          'admin.legal.history.draft',
                                                      )
                                                    : t(
                                                          'admin.legal.history.published',
                                                          {
                                                              at: formatTimestamp(
                                                                  entry.published_at,
                                                              ),
                                                          },
                                                      )}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            aria-expanded={shown === entry.id}
                                            onClick={() =>
                                                setShown(
                                                    shown === entry.id
                                                        ? null
                                                        : entry.id,
                                                )
                                            }
                                            className={cn(
                                                QUIET_BUTTON,
                                                'h-[28px] px-2.5 text-[12px]',
                                            )}
                                        >
                                            {t(
                                                shown === entry.id
                                                    ? 'admin.legal.history.hide'
                                                    : 'admin.legal.history.show',
                                            )}
                                        </button>
                                    </div>
                                    {shown === entry.id && (
                                        <pre
                                            aria-label={entry.version}
                                            className="mt-2 max-h-[50vh] overflow-auto rounded-[10px] bg-rz-page p-3 font-mono text-[12px] leading-[1.5] whitespace-pre-wrap text-rz-ink"
                                        >
                                            {entry.body}
                                        </pre>
                                    )}
                                </li>
                            ))}
                        </ol>
                    )}
                </div>
            )}
        </li>
    );
}
