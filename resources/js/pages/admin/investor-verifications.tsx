import { Link } from '@inertiajs/react';
import { AdminFrame } from '@/components/admin/admin-frame';
import { Drawer, DrawerClose } from '@/components/admin/drawer';
import { avatarColor, initialOf } from '@/components/admin/format';
import { KYC_STATUS_TONE, KycReview } from '@/components/admin/kyc-review';
import { SearchEmpty } from '@/components/admin/search-empty';
import {
    CardTitle,
    Chip,
    EmptyState,
    EXPLAIN,
    HeadCell,
    KpiTile,
    PillTabs,
    PolicyPeek,
    ROW_RULE,
    ShowMoreLink,
    TABLE_HEAD,
    TableCard,
    useRelativeLabel,
} from '@/components/admin/ui';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type {
    AdminInvestorVerificationsProps,
    InvestorVerificationReview,
    StaffViewer,
} from '@/types/admin';

const GRID =
    'grid grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(84px,0.7fr)] gap-3 px-5';

/** A new search starts from the first page with no case open. */
const SEARCH_QUERY = { param: 'search', clears: ['before', 'verification'] };

/**
 * Compliance's Investor identity queue (`investors.verify`): people's own submissions, oldest
 * first, each opened in a drawer with its answers, private documents and history. Approve and
 * reject both go through the reason stage; the server rechecks the revision and the permission.
 */
export default function AdminInvestorVerifications(
    props: AdminInvestorVerificationsProps,
) {
    const { t } = useTranslation();
    const ago = useRelativeLabel(props.server_time);

    return (
        <AdminFrame
            section="compliance"
            {...props}
            searchQuery={SEARCH_QUERY}
            overlay={
                props.review && (
                    <ReviewDrawer
                        key={`${props.review.id}@${props.review.revision}`}
                        review={props.review}
                        viewer={props.viewer}
                    />
                )
            }
        >
            <PolicyPeek
                title={t('admin.kyc.policy_title')}
                items={props.policy}
                link={props.nav.policies}
            />
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <p className={cn('max-w-[720px] text-[13px]', EXPLAIN)}>
                    {t('admin.kyc.intro')}
                </p>
                {props.nav.complaints && (
                    <Link
                        href={props.nav.complaints}
                        className="shrink-0 rounded-[10px] border border-rz-hairline bg-rz-surface px-3 py-[9px] text-[12.5px] font-semibold text-rz-slate"
                    >
                        {t('admin.kyc.complaints_link')}
                    </Link>
                )}
            </div>
            <KycStats stats={props.stats} pending={props.tabs[0].count} />
            <div className="mt-5 mb-3.5">
                <CardTitle>{t('admin.kyc.queue')}</CardTitle>
            </div>
            <PillTabs
                label={t('admin.kyc.tabs')}
                tabs={props.tabs.map((tab) => ({
                    ...tab,
                    label: t(`admin.kyc.tab.${tab.key}`),
                    active: tab.key === props.active_tab,
                }))}
            />
            {props.entries.length === 0 && props.search !== '' ? (
                <SearchEmpty section="compliance" term={props.search} />
            ) : (
                <TableCard
                    label={t('admin.kyc.table')}
                    minWidth="min-w-[640px]"
                    empty={
                        props.entries.length === 0 && (
                            <EmptyState
                                title={t(`admin.kyc.empty.${props.active_tab}`)}
                            />
                        )
                    }
                    footer={
                        props.pagination.next && (
                            <ShowMoreLink link={props.pagination.next}>
                                {t('admin.kyc.more')}
                            </ShowMoreLink>
                        )
                    }
                >
                    <div role="row" className={cn(GRID, TABLE_HEAD)}>
                        <HeadCell>{t('admin.kyc.col.applicant')}</HeadCell>
                        <HeadCell>{t('admin.kyc.col.document')}</HeadCell>
                        <HeadCell>{t('admin.kyc.col.checks')}</HeadCell>
                        <HeadCell>{t('admin.kyc.col.status')}</HeadCell>
                        <HeadCell end>{t('admin.kyc.col.decision')}</HeadCell>
                    </div>
                    {props.entries.map((entry) => (
                        <div
                            key={entry.id}
                            role="row"
                            aria-current={entry.selected || undefined}
                            className={cn(
                                GRID,
                                ROW_RULE,
                                'relative items-center py-3.5 hover:bg-[#f5f8fd] dark:hover:bg-rz-surface-sunken',
                                entry.selected &&
                                    'bg-[#f5f8fd] dark:bg-rz-surface-sunken',
                            )}
                        >
                            <div
                                role="cell"
                                className="flex min-w-0 items-center gap-2.5"
                            >
                                <div
                                    className="flex size-[34px] shrink-0 items-center justify-center rounded-[10px] text-[13px] font-bold text-white"
                                    style={{
                                        background: avatarColor(entry.id),
                                    }}
                                >
                                    {initialOf(entry.name)}
                                </div>
                                <div className="min-w-0">
                                    <Link
                                        href={entry.link}
                                        preserveScroll
                                        className="block truncate text-[13px] font-bold text-rz-ink after:absolute after:inset-0"
                                    >
                                        {entry.name}
                                    </Link>
                                    <div className="truncate text-[11px] text-rz-faint">
                                        {entry.email}
                                    </div>
                                    {entry.purpose !== 'investor' && (
                                        <div className="truncate text-[11px] font-semibold text-rz-accent-text">
                                            {t(
                                                `admin.kyc.purpose.${entry.purpose}`,
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div role="cell" className="min-w-0">
                                <div className="truncate text-[12.5px] text-rz-body">
                                    {t(`admin.kyc.id_type.${entry.id_type}`)}
                                </div>
                                <div className="truncate text-[11px] text-rz-faint tabular-nums">
                                    {t('admin.kyc.submitted_ago', {
                                        ago: ago(entry.submitted_at),
                                    })}
                                </div>
                            </div>
                            <div role="cell" className="min-w-0">
                                {entry.blocked ? (
                                    <div className="text-[12px] leading-[1.35] font-semibold break-words text-[#c2292e] dark:text-rz-danger-text">
                                        {t(
                                            `admin.kyc.checks.blocked.${entry.blocked}`,
                                        )}
                                    </div>
                                ) : (
                                    <div className="text-[12px] leading-[1.35] font-semibold break-words text-[#157357] dark:text-[#3fcda0]">
                                        {t('admin.kyc.checks.passed')}
                                    </div>
                                )}
                                <div
                                    className="mt-0.5 text-[11px] leading-[1.35] break-words text-rz-faint"
                                    title={entry.checks
                                        .map((check) =>
                                            t(`admin.kyc.check.${check}`),
                                        )
                                        .join(' · ')}
                                >
                                    {t('admin.kyc.checks.screening')}
                                </div>
                            </div>
                            <div role="cell">
                                <Chip tone={KYC_STATUS_TONE[entry.status]}>
                                    {t(`admin.kyc.status.${entry.status}`)}
                                </Chip>
                            </div>
                            <div
                                role="cell"
                                className="relative z-[1] flex justify-end"
                            >
                                {entry.status === 'submitted' ? (
                                    <Link
                                        href={entry.link}
                                        preserveScroll
                                        aria-label={t(
                                            'admin.kyc.review_named',
                                            {
                                                name: entry.name,
                                            },
                                        )}
                                        className="rounded-lg bg-[#157357] px-[11px] py-1.5 text-[11.5px] font-semibold text-white"
                                    >
                                        {t('admin.kyc.review')}
                                    </Link>
                                ) : (
                                    entry.decided_at !== null && (
                                        <time
                                            dateTime={entry.decided_at}
                                            className="text-[11.5px] text-rz-muted tabular-nums"
                                        >
                                            {ago(entry.decided_at)}
                                        </time>
                                    )
                                )}
                            </div>
                        </div>
                    ))}
                </TableCard>
            )}
        </AdminFrame>
    );
}

/**
 * The design's four compliance figures, from every case the server holds. Sanctions hits count the
 * open sanctions or PEP matches (#817); AML alerts read "Not connected" until transaction monitoring is.
 */
function KycStats({
    stats,
    pending,
}: {
    stats: AdminInvestorVerificationsProps['stats'];
    pending: number;
}) {
    const { t } = useTranslation();
    const tiles = [
        {
            key: 'completion',
            label: t('admin.kyc.stats.completion'),
            value:
                stats.completion_pct === null
                    ? '—'
                    : t('admin.kyc.stats.percent', {
                          value: stats.completion_pct,
                      }),
            sub: t('admin.kyc.stats.completion_sub', {
                verified: stats.verified,
                total: stats.total,
            }),
        },
        {
            key: 'aml',
            label: t('admin.kyc.stats.aml'),
            value:
                stats.aml_alerts === null
                    ? t('admin.kyc.stats.not_connected')
                    : String(stats.aml_alerts),
            sub: t('admin.kyc.stats.aml_sub'),
        },
        {
            key: 'sanctions',
            label: t('admin.kyc.stats.sanctions'),
            value:
                stats.sanctions_hits === null
                    ? t('admin.kyc.stats.not_connected')
                    : String(stats.sanctions_hits),
            sub: t('admin.kyc.stats.sanctions_sub'),
        },
        {
            key: 'pending',
            label: t('admin.kyc.stats.pending'),
            value: String(pending),
            sub:
                stats.turnaround_hours === null
                    ? t('admin.kyc.stats.turnaround_none')
                    : t('admin.kyc.stats.turnaround', {
                          hours: stats.turnaround_hours,
                      }),
        },
    ];

    return (
        <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
            {tiles.map((tile, index) => (
                <KpiTile
                    key={tile.key}
                    index={index}
                    label={tile.label}
                    value={tile.value}
                    sub={tile.sub}
                />
            ))}
        </div>
    );
}

function ReviewDrawer({
    review,
    viewer,
}: {
    review: InvestorVerificationReview;
    viewer: StaffViewer;
}) {
    const { t } = useTranslation();

    return (
        <Drawer
            label={t('admin.kyc.drawer')}
            close={review.links.close}
            variant="page"
        >
            <div className="flex items-start gap-3 border-b border-rz-hairline px-[22px] py-[18px]">
                <div className="min-w-0 flex-1">
                    <h2 className="truncate text-[17px] font-bold text-rz-ink">
                        {review.account.name}
                    </h2>
                    <p className="truncate text-[12.5px] text-rz-muted">
                        {review.account.email}
                    </p>
                    {review.purpose !== 'investor' && (
                        <p className="mt-1 text-[12px] font-semibold text-rz-accent-text">
                            {t(`admin.kyc.purpose.${review.purpose}`)}
                        </p>
                    )}
                </div>
                <Chip tone={KYC_STATUS_TONE[review.status]}>
                    {t(`admin.kyc.status.${review.status}`)}
                </Chip>
                <DrawerClose close={review.links.close} />
            </div>
            <div className="flex-1 overflow-y-auto px-[22px] py-[18px]">
                <KycReview review={review} viewer={viewer} />
            </div>
        </Drawer>
    );
}
