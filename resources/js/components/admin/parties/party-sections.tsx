import { useState } from 'react';
import { formatTimestamp } from '@/components/admin/format';
import { KycReview } from '@/components/admin/kyc-review';
import { BusinessAuditSection } from '@/components/admin/parties/business-audit';
import { BusinessMonitors } from '@/components/admin/parties/business-monitors';
import { BusinessReadiness } from '@/components/admin/parties/business-readiness';
import { KYC_TONE } from '@/components/admin/parties/directory-table';
import { PartnerIndependence } from '@/components/admin/parties/independence';
import { ReasonStage } from '@/components/admin/reason-stage';
import type { StageTone } from '@/components/admin/reason-stage';
import { TrailList } from '@/components/admin/trail-list';
import {
    Chip,
    EXPLAIN,
    TONE_DOT,
    useStatFormatter,
} from '@/components/admin/ui';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate, formatRwfShort } from '@/lib/rozine/format';
import { cn } from '@/lib/utils';
import type { RouteAction } from '@/types';
import type { PartyDetail, PartyListRow, StaffViewer } from '@/types/admin';

type Command =
    | 'freeze'
    | 'release'
    | 'verify_kyc'
    | 'reject_kyc'
    | 'verify_licence'
    | 'reject_licence';

const COMMAND_TONE: Record<Command, StageTone> = {
    freeze: 'red',
    release: 'green',
    verify_kyc: 'green',
    reject_kyc: 'red',
    verify_licence: 'green',
    reject_licence: 'red',
};

const SECTION =
    'text-[12px] font-bold tracking-[.05em] text-[#636e86] uppercase dark:text-rz-muted';
const BOX = 'rounded-[13px] border border-rz-hairline bg-rz-surface';
const VERIFY =
    'h-[38px] flex-1 rounded-[10px] bg-[#157357] text-[12.5px] font-bold text-white';
const REJECT =
    'h-[38px] flex-1 rounded-[10px] border border-[#fdeaea] bg-rz-surface text-[12.5px] font-bold text-[#b3352a] dark:border-[rgba(255,107,111,.3)] dark:text-[#ff6b6f]';

/**
 * What dispatch matches an Audit Partner on (Erastus, 24 Nov 2026): whether they accept audits, the
 * districts they accept, their weekly limit and their registered address. Audits are offered when
 * a Business's district is one of theirs; there is no office location to verify.
 */
function PartnerCoverage({
    coverage,
}: {
    coverage: NonNullable<PartyDetail['coverage']>;
}) {
    const { t } = useTranslation();
    const rows: [string, string][] = [
        [
            t('admin.parties.coverage.status'),
            coverage.accepting
                ? t('admin.parties.coverage.accepting')
                : t('admin.parties.coverage.paused'),
        ],
        [
            t('admin.parties.coverage.districts'),
            coverage.districts.length === 0
                ? t('admin.parties.coverage.none')
                : coverage.districts.join(', '),
        ],
        [
            t('admin.parties.coverage.weekly'),
            String(coverage.max_jobs_per_week),
        ],
        [
            t('admin.parties.coverage.address'),
            coverage.address_line ?? t('admin.parties.coverage.no_address'),
        ],
    ];

    return (
        <section
            aria-label={t('admin.parties.coverage.title')}
            className="mb-5"
        >
            <h3 className={SECTION}>{t('admin.parties.coverage.title')}</h3>
            <dl className={cn(BOX, 'mt-2.5 px-4 py-1')}>
                {rows.map(([label, value]) => (
                    <div
                        key={label}
                        className="flex items-start justify-between gap-4 border-b border-rz-hairline py-2.5 last:border-b-0"
                    >
                        <dt className="shrink-0 text-[13px] text-rz-slate">
                            {label}
                        </dt>
                        <dd className="text-right text-[13px] font-semibold text-rz-ink">
                            {value}
                        </dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}

function ListDetail({ detail }: { detail: PartyListRow['detail'] }) {
    const { t } = useTranslation();

    switch (detail.kind) {
        case 'note_status':
            return <>{t(`admin.parties.note_status.${detail.value}`)}</>;
        case 'money':
            return <>{formatRwfShort(detail.value)}</>;
        case 'text':
            return <>{detail.value}</>;
        case 'holding':
            return (
                <>
                    {t('admin.parties.holding_detail', {
                        amount: formatRwfShort(detail.value),
                        count: detail.notes,
                    })}
                </>
            );
    }
}

/**
 * A party's figures and list (its notes, holdings or engagements), with the freeze and overdue-KYC
 * notes above them. The drawer's Overview tab and the full-page workspace show the same thing.
 */
export function PartyOverview({ party }: { party: PartyDetail }) {
    const { t, locale } = useTranslation();
    const format = useStatFormatter();
    const overdue = party.kyc?.state === 'overdue';

    return (
        <>
            {party.freeze !== null && (
                <p
                    role="status"
                    className="mb-3.5 rounded-xl border border-[#fdeaea] bg-[rgba(255,77,79,.06)] px-3.5 py-2.5 text-[12.5px] leading-[1.5] text-[#b3261e] dark:border-[rgba(255,107,111,.25)] dark:text-[#ff8285]"
                >
                    {t('admin.parties.frozen_note', {
                        actor: party.freeze.actor,
                        at: formatTimestamp(party.freeze.at),
                    })}
                </p>
            )}
            {overdue && party.kyc !== null && party.kyc.due_on !== null && (
                <p
                    role="status"
                    className="mb-3.5 rounded-xl border border-[#f6e6cc] bg-[rgba(210,120,45,.08)] px-3.5 py-2.5 text-[12.5px] leading-[1.5] text-[#9e5a1c] dark:border-rz-border dark:text-[#f0a060]"
                >
                    {t('admin.parties.kyc_overdue_note', {
                        date: formatDate(party.kyc.due_on, locale),
                    })}
                </p>
            )}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {party.stats.map((stat) => (
                    <div
                        key={stat.key}
                        className={cn(
                            'min-w-0 rounded-[11px] border border-rz-hairline bg-rz-surface px-3 py-2.5',
                            // A text figure (a staff member's roles) takes the row and wraps in full.
                            stat.value.kind === 'text' &&
                                'col-span-2 sm:col-span-3',
                        )}
                    >
                        <div className="truncate text-[10.5px] font-semibold text-rz-muted">
                            {t(`admin.parties.stat.${stat.key}`)}
                        </div>
                        <div
                            className={cn(
                                'mt-[3px] text-[15px] font-bold text-rz-ink',
                                stat.value.kind === 'text'
                                    ? 'break-words'
                                    : 'truncate',
                            )}
                        >
                            {format(stat.value)}
                        </div>
                    </div>
                ))}
            </div>
            {party.list !== null && (
                <>
                    <h3 className={cn(SECTION, 'mt-5 normal-case')}>
                        {t(`admin.parties.list.${party.list.key}`)}
                    </h3>
                    <ul className={cn(BOX, 'mt-2.5 overflow-hidden')}>
                        {party.list.rows.length === 0 && (
                            <li className="px-[15px] py-3 text-[12.5px] text-rz-faint">
                                {t('admin.parties.list_empty')}
                            </li>
                        )}
                        {party.list.rows.map((row) => (
                            <li
                                key={row.id}
                                className="flex items-center gap-[11px] border-b border-[#eef2f8] px-[15px] py-3 last:border-b-0 dark:border-rz-divider"
                            >
                                <span
                                    className={cn(
                                        'size-[7px] shrink-0 rounded-full',
                                        TONE_DOT[row.tone],
                                    )}
                                />
                                <span className="flex-1 text-[13px] font-semibold text-rz-ink">
                                    {row.title}
                                </span>
                                <span className="text-[12px] text-rz-body">
                                    <ListDetail detail={row.detail} />
                                </span>
                            </li>
                        ))}
                    </ul>
                    {party.committed && party.committed.amount !== '0' && (
                        <p className="mt-2 text-[12px] leading-[1.5] text-rz-muted">
                            {t('admin.parties.committed_note', {
                                amount: formatRwfShort(party.committed),
                            })}
                        </p>
                    )}
                </>
            )}
        </>
    );
}

/**
 * What staff can do on a party: KYC or licence decisions, an Investor's identity review, an Audit
 * Partner's coverage, a Business's readiness and audit, and the reasoned freeze and release. Each
 * decision opens its reason form in place and is logged with the viewer's role. The full-page
 * workspace lays the sections out side by side instead of stacking them in a narrow drawer.
 */
export function PartyControls({
    party,
    viewer,
}: {
    party: PartyDetail;
    viewer: StaffViewer;
}) {
    const { t, locale } = useTranslation();
    // A party still in onboarding may have no name on record yet.
    const name =
        party.name.trim() === '' ? t('admin.parties.name_pending') : party.name;
    // Each opened stage is one request: a double submit replays it, a later decision is new.
    const [stage, setStage] = useState<{
        key: Command;
        action: RouteAction;
        requestId: string;
    } | null>(() => {
        const action = party.stage ? party.actions[party.stage] : undefined;

        return party.stage && action
            ? { key: party.stage, action, requestId: crypto.randomUUID() }
            : null;
    });
    const frozen = party.freeze !== null;
    const review = party.licence?.review ?? null;
    const open = (key: Command, action: RouteAction) =>
        setStage({ key, action, requestId: crypto.randomUUID() });
    const {
        freeze,
        release,
        verify_kyc,
        reject_kyc,
        verify_licence,
        reject_licence,
    } = party.actions;

    const reasonStage = (keys: Command[]) =>
        stage !== null && keys.includes(stage.key) ? (
            <ReasonStage
                key={stage.key}
                title={t(`admin.parties.stage.${stage.key}.title`, {
                    name,
                })}
                body={t(`admin.parties.stage.${stage.key}.body`, {
                    app: t(`admin.parties.app.${party.kind}`),
                })}
                cta={t(`admin.parties.stage.${stage.key}.cta`)}
                placeholder={t(`admin.parties.stage.${stage.key}.placeholder`)}
                tone={COMMAND_TONE[stage.key]}
                action={stage.action}
                viewer={viewer}
                onCancel={() => setStage(null)}
                payload={
                    review !== null &&
                    (stage.key === 'verify_licence' ||
                        stage.key === 'reject_licence')
                        ? {
                              request_id: stage.requestId,
                              expected_revision: review.revision,
                              submission_id: review.submission_id,
                          }
                        : stage.key === 'freeze' || stage.key === 'release'
                          ? { request_id: stage.requestId }
                          : undefined
                }
            />
        ) : null;

    return (
        <>
            {party.kyc !== null && (
                <section
                    aria-label={t('admin.parties.kyc_title')}
                    className="mb-5"
                >
                    <h3 className={SECTION}>{t('admin.parties.kyc_title')}</h3>
                    <div className={cn(BOX, 'mt-2.5 px-4 py-[15px]')}>
                        <div className="flex items-center justify-between">
                            <span className="text-[13px] text-rz-slate">
                                {t('admin.parties.kyc_current')}
                            </span>
                            <Chip tone={KYC_TONE[party.kyc.state]}>
                                {t(`admin.parties.kyc.${party.kyc.state}`)}
                            </Chip>
                        </div>
                        {party.kyc.due_on !== null && (
                            <p className={cn('mt-2 text-[12px]', EXPLAIN)}>
                                {t('admin.parties.kyc_due', {
                                    date: formatDate(party.kyc.due_on, locale),
                                })}
                            </p>
                        )}
                        {(verify_kyc || reject_kyc) && (
                            <div className="mt-3 flex gap-2">
                                {verify_kyc && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            open('verify_kyc', verify_kyc)
                                        }
                                        className={VERIFY}
                                    >
                                        {t('admin.parties.verify_kyc')}
                                    </button>
                                )}
                                {reject_kyc && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            open('reject_kyc', reject_kyc)
                                        }
                                        className={REJECT}
                                    >
                                        {t('admin.parties.reject')}
                                    </button>
                                )}
                            </div>
                        )}
                        {reasonStage(['verify_kyc', 'reject_kyc'])}
                    </div>
                </section>
            )}

            {party.verification && (
                <section aria-label={t('admin.kyc.drawer')} className="mb-5">
                    <h3 className={SECTION}>{t('admin.kyc.drawer')}</h3>
                    <div className="mt-2.5">
                        <KycReview
                            review={party.verification}
                            viewer={viewer}
                            returnTo="directory"
                        />
                    </div>
                </section>
            )}
            {party.licence !== null && (
                <section
                    aria-label={t('admin.parties.licence_title')}
                    className="mb-5"
                >
                    <h3 className={SECTION}>
                        {t('admin.parties.licence_title')}
                    </h3>
                    <div className={cn(BOX, 'mt-2.5 px-4 py-[15px]')}>
                        <div className="mb-3 flex items-center justify-between">
                            <span className="text-[13px] text-rz-slate">
                                {t('admin.parties.licence_status')}
                            </span>
                            <Chip
                                tone={
                                    party.licence.state === 'verified'
                                        ? 'green'
                                        : party.licence.state === 'pending'
                                          ? 'amber'
                                          : 'red'
                                }
                            >
                                {t(
                                    `admin.parties.licence.${party.licence.state}`,
                                )}
                            </Chip>
                        </div>
                        <dl className="grid grid-cols-2 gap-[9px]">
                            {(
                                [
                                    [
                                        'member_id',
                                        party.licence.member_id ?? '—',
                                    ],
                                    ['licence', party.licence.licence],
                                    [
                                        'expires_on',
                                        formatDate(
                                            party.licence.expires_on,
                                            locale,
                                        ),
                                    ],
                                    ['district', party.licence.district ?? '—'],
                                ] as const
                            ).map(([key, value]) => (
                                <div
                                    key={key}
                                    className="rounded-[10px] border border-[#f0e6d4] bg-[#faf7f1] px-[11px] py-[9px] dark:border-rz-border dark:bg-rz-surface-sunken"
                                >
                                    <dt className="text-[10px] font-bold text-[#7a5d33] uppercase dark:text-[#f0a060]">
                                        {t(
                                            `admin.parties.licence_field.${key}`,
                                        )}
                                    </dt>
                                    <dd className="mt-[3px] text-[12.5px] font-bold text-rz-ink">
                                        {value}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                        {(verify_licence || reject_licence) && (
                            <div className="mt-3 flex gap-2">
                                {verify_licence && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            open(
                                                'verify_licence',
                                                verify_licence,
                                            )
                                        }
                                        className={VERIFY}
                                    >
                                        {t('admin.parties.verify_licence')}
                                    </button>
                                )}
                                {reject_licence && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            open(
                                                'reject_licence',
                                                reject_licence,
                                            )
                                        }
                                        className={REJECT}
                                    >
                                        {t('admin.parties.reject')}
                                    </button>
                                )}
                            </div>
                        )}
                        {reasonStage(['verify_licence', 'reject_licence'])}
                    </div>
                </section>
            )}
            {party.coverage && <PartnerCoverage coverage={party.coverage} />}
            {party.independence && (
                <PartnerIndependence
                    declarations={party.independence}
                    viewer={viewer}
                    section={SECTION}
                    box={BOX}
                />
            )}
            {party.readiness !== undefined && (
                <BusinessReadiness
                    requirements={party.readiness}
                    section={SECTION}
                />
            )}
            {party.monitors !== undefined && party.monitors !== null && (
                <BusinessMonitors monitors={party.monitors} section={SECTION} />
            )}
            {party.audit && (
                <BusinessAuditSection
                    audit={party.audit}
                    viewer={viewer}
                    section={SECTION}
                    box={BOX}
                />
            )}

            <section
                aria-label={t('admin.parties.account_state')}
                className="border-t border-[#e3e9f3] pt-[18px] dark:border-rz-border"
            >
                <h3 className={cn(SECTION, 'mb-2.5')}>
                    {t('admin.parties.account_state')}
                </h3>
                {party.freeze !== null && (
                    <div className="mb-3 rounded-xl border border-[#fdeaea] bg-rz-surface px-3.5 py-3 dark:border-[rgba(255,107,111,.25)]">
                        <div className="text-[13px] font-bold text-[#b3352a] dark:text-[#ff6b6f]">
                            {t('admin.parties.frozen_by', {
                                actor: party.freeze.actor,
                                at: formatTimestamp(party.freeze.at),
                            })}
                        </div>
                        {party.freeze.reason !== null && (
                            <p
                                className={cn(
                                    'mt-1 text-[12.5px] leading-[1.5]',
                                    EXPLAIN,
                                )}
                            >
                                {t('admin.trail.reason', {
                                    reason: party.freeze.reason,
                                })}
                            </p>
                        )}
                    </div>
                )}
                {party.release_blocked === 'LEGAL_HOLD' && (
                    <p className="mb-3 rounded-xl bg-[rgba(210,120,45,.08)] px-3.5 py-2.5 text-[12.5px] leading-[1.5] text-[#9e5a1c] dark:text-[#f0a060]">
                        {t('admin.parties.legal_hold')}
                    </p>
                )}
                {stage === null && freeze && (
                    <button
                        type="button"
                        onClick={() => open('freeze', freeze)}
                        className="h-[46px] w-full rounded-xl border border-[#fdeaea] bg-[rgba(255,77,79,.08)] text-[13.5px] font-bold text-[#b3352a] dark:border-[rgba(255,107,111,.3)] dark:text-[#ff6b6f]"
                    >
                        {t('admin.parties.freeze')}
                    </button>
                )}
                {stage === null && release && (
                    <button
                        type="button"
                        onClick={() => open('release', release)}
                        className="h-[46px] w-full rounded-xl border border-[#157357] bg-[#157357] text-[13.5px] font-bold text-white"
                    >
                        {t('admin.parties.release')}
                    </button>
                )}
                {reasonStage(['freeze', 'release'])}
                {(freeze || release || !frozen) && (
                    <p className="mt-2 text-[11.5px] leading-[1.5] text-rz-muted">
                        {freeze || release
                            ? t('admin.parties.freeze_caption', {
                                  app: t(`admin.parties.app.${party.kind}`),
                              })
                            : t('admin.parties.freeze_unavailable')}
                    </p>
                )}
                <TrailList
                    title={t('admin.parties.restrictions')}
                    entries={party.restrictions}
                    empty={t('admin.parties.restrictions_empty')}
                />
            </section>
        </>
    );
}
