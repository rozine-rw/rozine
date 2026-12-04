import { useState } from 'react';
import { formatTimestamp } from '@/components/admin/format';
import { ReasonStage } from '@/components/admin/reason-stage';
import type { DesignBlock } from '@/components/admin/section-designs';
import {
    CAPTION,
    CardTitle,
    Chip,
    EmptyState,
    EXPLAIN,
    HeadCell,
    ROW_RULE,
    TABLE_HEAD,
    TableCard,
} from '@/components/admin/ui';
import { useTranslation } from '@/hooks/use-translation';
import { formatRwf } from '@/lib/rozine/format';
import { cn } from '@/lib/utils';
import type { RouteAction } from '@/types';
import type { PartnerPayRow, StaffViewer } from '@/types/admin';

const GRID =
    'grid grid-cols-[minmax(0,1.6fr)_minmax(0,0.6fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,2fr)_auto] gap-3 px-5';

const NUMBER_CELL = 'text-[12.5px] text-rz-body tabular-nums';

const BUTTON =
    'h-[32px] rounded-[9px] border px-3 text-[12.5px] font-bold whitespace-nowrap';

/** The hold or release waiting for its written reason. */
type Stage = {
    command: 'hold' | 'release';
    row: PartnerPayRow;
    action: RouteAction;
    requestId: string;
};

/**
 * Finance's Audit Partner pay (#824; BRS FEE-R02): what Rozine owes each partner, what was paid out
 * and Treasury's hold. Nothing pays partners out yet, so a hold records the decision and its
 * reason for the payout run that will honour it. Every hold and release goes through the reason
 * stage, and the server refuses what no longer applies.
 */
export function PartnerPay({
    block,
    rows,
    viewer,
}: {
    block: DesignBlock;
    rows: PartnerPayRow[];
    viewer: StaffViewer;
}) {
    const { t } = useTranslation();
    const [stage, setStage] = useState<Stage | null>(null);
    const title = t(block.title);
    const open = (
        command: Stage['command'],
        row: PartnerPayRow,
        action: RouteAction,
    ) => setStage({ command, row, action, requestId: crypto.randomUUID() });

    return (
        <div>
            <div className="mb-3.5">
                <CardTitle>{title}</CardTitle>
                <p className={cn('mt-1 text-[12.5px]', CAPTION)}>
                    {t('admin.design.finance.partner_pay.sub')}
                </p>
            </div>
            {stage !== null && (
                <div className="mb-3.5">
                    <ReasonStage
                        key={stage.requestId}
                        title={t(
                            `admin.finance.partner_pay.stage.${stage.command}.title`,
                            { name: stage.row.name },
                        )}
                        body={t(
                            `admin.finance.partner_pay.stage.${stage.command}.body`,
                        )}
                        cta={t(
                            `admin.finance.partner_pay.stage.${stage.command}.cta`,
                        )}
                        placeholder={t(
                            'admin.finance.partner_pay.stage.placeholder',
                        )}
                        tone={stage.command === 'hold' ? 'amber' : 'green'}
                        action={stage.action}
                        viewer={viewer}
                        onCancel={() => setStage(null)}
                        payload={{ request_id: stage.requestId }}
                    />
                </div>
            )}
            <TableCard
                label={title}
                minWidth="min-w-[760px]"
                empty={
                    rows.length === 0 && <EmptyState title={t(block.empty)} />
                }
            >
                {rows.length > 0 && (
                    <div role="row" className={cn(GRID, TABLE_HEAD)}>
                        <HeadCell>{t('admin.design.col.partner')}</HeadCell>
                        <HeadCell>{t('admin.design.col.credits')}</HeadCell>
                        <HeadCell>{t('admin.design.col.owed')}</HeadCell>
                        <HeadCell>{t('admin.design.col.paid_out')}</HeadCell>
                        <HeadCell>{t('admin.design.col.status')}</HeadCell>
                        <HeadCell>
                            <span className="sr-only">
                                {t('admin.finance.partner_pay.actions')}
                            </span>
                        </HeadCell>
                    </div>
                )}
                {rows.map((row) => (
                    <div
                        key={row.party_id}
                        role="row"
                        className={cn(GRID, ROW_RULE, 'items-center py-3')}
                    >
                        <div
                            role="cell"
                            className="truncate text-[13px] font-semibold text-rz-ink"
                        >
                            {row.name}
                        </div>
                        <div role="cell" className={NUMBER_CELL}>
                            {row.credits}
                        </div>
                        <div role="cell" className={NUMBER_CELL}>
                            {formatRwf(row.owed)}
                        </div>
                        <div role="cell" className={NUMBER_CELL}>
                            {formatRwf(row.paid)}
                        </div>
                        <div role="cell" className="min-w-0">
                            {row.hold === null ? (
                                <Chip tone="blue">
                                    {t('admin.finance.partner_pay.owed')}
                                </Chip>
                            ) : (
                                <>
                                    <Chip tone="amber">
                                        {t('admin.finance.partner_pay.held')}
                                    </Chip>
                                    <p
                                        className={cn(
                                            'mt-1 text-[12px] leading-[1.5] break-words',
                                            EXPLAIN,
                                        )}
                                    >
                                        {t(
                                            'admin.finance.partner_pay.held_by',
                                            {
                                                actor: row.hold.actor,
                                                at: formatTimestamp(
                                                    row.hold.at,
                                                ),
                                            },
                                        )}
                                        {' · '}
                                        {t('admin.trail.reason', {
                                            reason: row.hold.reason,
                                        })}
                                    </p>
                                </>
                            )}
                        </div>
                        <div role="cell">
                            {row.actions.hold !== undefined && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        open(
                                            'hold',
                                            row,
                                            row.actions.hold as RouteAction,
                                        )
                                    }
                                    aria-label={t(
                                        'admin.finance.partner_pay.hold_label',
                                        { name: row.name },
                                    )}
                                    className={cn(
                                        BUTTON,
                                        'border-[#c2661f] text-[#9e5a1c] dark:text-[#f0a060]',
                                    )}
                                >
                                    {t('admin.finance.partner_pay.hold')}
                                </button>
                            )}
                            {row.actions.release !== undefined && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        open(
                                            'release',
                                            row,
                                            row.actions.release as RouteAction,
                                        )
                                    }
                                    aria-label={t(
                                        'admin.finance.partner_pay.release_label',
                                        { name: row.name },
                                    )}
                                    className={cn(
                                        BUTTON,
                                        'border-[#157357] bg-[#157357] text-white',
                                    )}
                                >
                                    {t('admin.finance.partner_pay.release')}
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </TableCard>
        </div>
    );
}
