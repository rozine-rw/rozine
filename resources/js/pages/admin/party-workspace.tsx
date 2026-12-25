import { Link } from '@inertiajs/react';
import { AdminFrame } from '@/components/admin/admin-frame';
import { avatarColor, initialOf } from '@/components/admin/format';
import { hasRedFlag } from '@/components/admin/parties/business-audit';
import { HEALTH_TONE } from '@/components/admin/parties/party-drawer';
import {
    PartyControls,
    PartyOverview,
} from '@/components/admin/parties/party-sections';
import { TrailList } from '@/components/admin/trail-list';
import { MicroBadge, TONE_DOT, TONE_TEXT } from '@/components/admin/ui';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type {
    AdminFrameSection,
    AdminPartyWorkspaceProps,
    PartyKind,
} from '@/types/admin';

const CARD =
    'rounded-[16px] border border-rz-hairline bg-rz-surface px-5 py-[18px]';
const HEADING = 'text-[15px] font-extrabold text-rz-ink';

/** The sidebar entry each party's workspace sits under. */
const SECTION: Record<PartyKind, AdminFrameSection> = {
    business: 'businesses',
    investor: 'investors',
    auditor: 'auditors',
    staff: 'staff',
};

/**
 * One party's full-page workspace (Erastus, 3 Dec 2026): its figures, its verification, audit,
 * readiness and account controls side by side, and its history beside them, instead of a narrow
 * drawer over the directory. Every control is the one the 360 used, with the same reasons and
 * permissions; only the room it has changes.
 */
export default function AdminPartyWorkspace(props: AdminPartyWorkspaceProps) {
    const { t } = useTranslation();
    const { party } = props;
    const name =
        party.name.trim() === '' ? t('admin.parties.name_pending') : party.name;
    const tone = HEALTH_TONE[party.health];

    return (
        <AdminFrame section={SECTION[party.kind]} searchable={false} {...props}>
            <nav
                aria-label={t('admin.workspace.breadcrumb')}
                className="text-[12.5px] text-rz-muted"
            >
                <Link
                    href={props.links.directory}
                    className="font-semibold text-rz-accent-text hover:underline"
                >
                    {t(`admin.section.${SECTION[party.kind]}.title`)}
                </Link>{' '}
                / {name}
            </nav>

            <header
                className={cn(CARD, 'mt-3 flex flex-wrap items-center gap-4')}
            >
                <div
                    aria-hidden="true"
                    className="flex size-[52px] shrink-0 items-center justify-center rounded-[14px] text-[20px] font-extrabold text-white"
                    style={{ background: avatarColor(party.id) }}
                >
                    {initialOf(party.name) || '?'}
                </div>
                <div className="min-w-0 flex-1">
                    <h1 className="text-[24px] font-extrabold text-rz-ink">
                        {name}
                    </h1>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <span className="flex items-center gap-[5px]">
                            <span
                                className={cn(
                                    'size-[7px] rounded-full',
                                    TONE_DOT[tone],
                                )}
                            />
                            <span
                                className={cn(
                                    'text-[12.5px] font-bold',
                                    TONE_TEXT[tone],
                                )}
                            >
                                {t(`admin.parties.health.${party.health}`)}
                            </span>
                        </span>
                        {party.freeze !== null && (
                            <MicroBadge>
                                {t('admin.parties.badge.frozen')}
                            </MicroBadge>
                        )}
                        {hasRedFlag(party.audit) && (
                            <MicroBadge>
                                {t('admin.parties.badge.red_flag')}
                            </MicroBadge>
                        )}
                        <span className="text-[12.5px] text-rz-muted">
                            {party.subtitle}
                        </span>
                    </div>
                </div>
            </header>

            <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                <div className="flex min-w-0 flex-col gap-5">
                    <section
                        aria-label={t('admin.parties.tab.overview')}
                        data-find="overview"
                        className={CARD}
                    >
                        <h2 className={cn(HEADING, 'mb-3.5')}>
                            {t('admin.parties.tab.overview')}
                        </h2>
                        <PartyOverview party={party} />
                    </section>
                    <section
                        aria-label={t('admin.parties.tab.controls')}
                        data-find="controls"
                        className={CARD}
                    >
                        <h2 className={cn(HEADING, 'mb-3.5')}>
                            {t('admin.parties.tab.controls')}
                        </h2>
                        <div className="grid items-start gap-x-6 lg:grid-cols-2">
                            <PartyControls
                                party={party}
                                viewer={props.viewer}
                            />
                        </div>
                    </section>
                </div>
                <aside
                    aria-label={t('admin.parties.tab.activity')}
                    data-find="activity"
                    className={CARD}
                >
                    <TrailList
                        title={t('admin.parties.history')}
                        entries={party.history}
                        empty={t('admin.parties.history_empty')}
                    />
                </aside>
            </div>
        </AdminFrame>
    );
}
