import { Link } from '@inertiajs/react';
import { useState } from 'react';
import { Drawer, DrawerClose } from '@/components/admin/drawer';
import { avatarColor, initialOf } from '@/components/admin/format';
import { isEscalated } from '@/components/admin/parties/business-audit';
import {
    PartyControls,
    PartyOverview,
} from '@/components/admin/parties/party-sections';
import { TrailList } from '@/components/admin/trail-list';
import { MicroBadge, TONE_DOT, TONE_TEXT } from '@/components/admin/ui';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type { PartyDetail, StaffViewer, Tone } from '@/types/admin';

type Tab = 'overview' | 'activity' | 'controls';

export const HEALTH_TONE: Record<PartyDetail['health'], Tone> = {
    active: 'green',
    healthy: 'green',
    watch: 'amber',
    distressed: 'red',
    kyc_pending: 'amber',
    licence_pending: 'amber',
    frozen: 'red',
    not_tracked: 'grey',
    kyb_pending: 'amber',
    not_applied: 'amber',
    applying: 'amber',
    applied: 'blue',
    auditing: 'blue',
    listed: 'green',
};

/**
 * The party 360 (design Entity drawer T3165–3378) for all four party types: figures, history,
 * and the controls a party needs — KYC or licence verification and an attributed, reasoned,
 * reversible freeze (MVP-ADMIN-SCR-08, AC-08). A party with a full-page workspace (a Business,
 * Erastus 3 Dec 2026) is managed there: its drawer is a quick look that opens the workspace.
 */
export function PartyDrawer({
    party,
    viewer,
}: {
    party: PartyDetail;
    viewer: StaffViewer;
}) {
    const { t } = useTranslation();
    // A party still in onboarding may have no name on record yet.
    const name =
        party.name.trim() === '' ? t('admin.parties.name_pending') : party.name;
    const workspace = party.links.workspace ?? null;
    const tabs: Tab[] =
        workspace === null
            ? ['overview', 'activity', 'controls']
            : ['overview', 'activity'];
    // A submission waiting for review, or a licence decision opened from the review queue, opens on
    // Controls, where its documents and decision are.
    const [tab, setTab] = useState<Tab>(
        workspace === null &&
            (party.verification?.status === 'submitted' || party.stage)
            ? 'controls'
            : 'overview',
    );
    const frozen = party.freeze !== null;
    const overdue = party.kyc?.state === 'overdue';

    return (
        <Drawer
            label={t('admin.parties.drawer_label', { name })}
            close={party.links.close}
        >
            <div className="shrink-0 border-b border-rz-hairline bg-rz-surface px-[18px] pt-4">
                <div className="flex items-center gap-3">
                    <div
                        className="flex size-10 shrink-0 items-center justify-center rounded-[11px] text-[16px] font-bold text-white"
                        style={{
                            background:
                                party.kind === 'auditor'
                                    ? '#c2661f'
                                    : avatarColor(party.id),
                        }}
                    >
                        {initialOf(party.name) || '?'}
                    </div>
                    <div className="min-w-0 flex-1">
                        <div className="flex min-w-0 flex-wrap items-center gap-2">
                            <h2 className="truncate text-[17px] font-bold text-rz-ink">
                                {name}
                            </h2>
                            <span className="flex shrink-0 items-center gap-[5px]">
                                <span
                                    className={cn(
                                        'size-[7px] rounded-full',
                                        TONE_DOT[HEALTH_TONE[party.health]],
                                    )}
                                />
                                <span
                                    className={cn(
                                        'text-[12px] font-bold',
                                        TONE_TEXT[HEALTH_TONE[party.health]],
                                    )}
                                >
                                    {t(`admin.parties.health.${party.health}`)}
                                </span>
                            </span>
                            {/* A staff account's state is its health, so it is not badged twice. */}
                            {frozen && party.health !== 'frozen' && (
                                <MicroBadge>
                                    {t('admin.parties.badge.frozen')}
                                </MicroBadge>
                            )}
                            {isEscalated(party.audit?.visit) && (
                                <MicroBadge>
                                    {t('admin.parties.badge.red_flag')}
                                </MicroBadge>
                            )}
                            {overdue && (
                                <MicroBadge>
                                    {t('admin.parties.badge.kyc_overdue')}
                                </MicroBadge>
                            )}
                        </div>
                        <p className="mt-0.5 truncate text-[12px] text-[#636e86] dark:text-rz-muted">
                            <span className="uppercase">
                                {t(`admin.parties.type.${party.kind}`)}
                            </span>{' '}
                            · {party.subtitle}
                        </p>
                    </div>
                    <DrawerClose close={party.links.close} />
                </div>
                <div
                    role="tablist"
                    aria-label={t('admin.parties.tabs')}
                    className="mt-3.5 flex gap-[22px]"
                >
                    {tabs.map((key) => (
                        <button
                            key={key}
                            type="button"
                            role="tab"
                            aria-selected={tab === key}
                            onClick={() => setTab(key)}
                            className={cn(
                                'relative pb-2.5 text-[12.5px] font-bold',
                                tab === key ? 'text-rz-ink' : 'text-rz-muted',
                            )}
                        >
                            {t(`admin.parties.tab.${key}`)}
                            {tab === key && (
                                <span className="absolute inset-x-0 -bottom-px h-0.5 rounded-sm bg-rz-accent-fill" />
                            )}
                        </button>
                    ))}
                </div>
            </div>

            <div
                role="tabpanel"
                tabIndex={0}
                className="rz-scroll min-h-0 flex-1 overflow-y-auto px-[18px] pt-[18px] pb-[26px]"
            >
                {tab === 'overview' && workspace !== null && (
                    <div className="mb-4 rounded-[13px] border border-rz-hairline bg-rz-surface-sunken px-4 py-3.5">
                        <p className="text-[12.5px] leading-[1.5] text-rz-body">
                            {t('admin.workspace.quick_look')}
                        </p>
                        <Link
                            href={workspace}
                            className="mt-3 flex h-[42px] items-center justify-center rounded-xl bg-rz-accent-fill text-[13.5px] font-bold text-white"
                        >
                            {t('admin.workspace.open')}
                        </Link>
                    </div>
                )}
                {tab === 'overview' && <PartyOverview party={party} />}

                {tab === 'activity' && (
                    <TrailList
                        title={t('admin.parties.history')}
                        entries={party.history}
                        empty={t('admin.parties.history_empty')}
                    />
                )}

                {tab === 'controls' && (
                    <PartyControls party={party} viewer={viewer} />
                )}
            </div>
        </Drawer>
    );
}
