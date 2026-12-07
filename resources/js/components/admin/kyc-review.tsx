import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { formatTimestamp } from '@/components/admin/format';
import { KycDocuments } from '@/components/admin/kyc-documents';
import { ReasonStage } from '@/components/admin/reason-stage';
import { LABEL } from '@/components/admin/ui';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type { RouteAction } from '@/types';
import type {
    InvestorVerificationReview,
    KycCaseStatus,
    StaffViewer,
    Tone,
} from '@/types/admin';

export const KYC_STATUS_TONE: Record<KycCaseStatus, Tone> = {
    draft: 'amber',
    submitted: 'blue',
    approved: 'green',
    rejected: 'red',
};

function Fact({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <dt className={cn('text-[11px] font-semibold uppercase', LABEL)}>
                {label}
            </dt>
            <dd className="mt-0.5 text-[13px] font-semibold text-rz-ink">
                {value}
            </dd>
        </div>
    );
}

/**
 * One Investor identity submission as Compliance reviews it: the submitted answers, the documents
 * themselves, any decision, the case history and, while it waits, approve and reject through the
 * reason stage. The server rechecks the revision and the permission. `returnTo` asks the server to
 * come back to the Investor directory after a decision instead of the review queue.
 */
export function KycReview({
    review,
    viewer,
    returnTo,
    returnUser,
}: {
    review: InvestorVerificationReview;
    viewer: StaffViewer;
    returnTo?: 'directory' | 'users';
    returnUser?: string;
}) {
    const { t } = useTranslation();
    const { errors } = usePage<{ errors: Record<string, string> }>().props;
    const [stage, setStage] = useState<{
        kind: 'approve' | 'reject';
        action: RouteAction;
    } | null>(null);
    const [requestId] = useState(() => crypto.randomUUID());
    const { approve, reject } = review.actions;
    const screening = review.screening ?? [];

    return (
        <>
            <section aria-label={t('admin.kyc.facts')}>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
                    <Fact
                        label={t('admin.kyc.fact.date_of_birth')}
                        value={review.date_of_birth}
                    />
                    {review.age !== undefined && review.age !== null && (
                        <Fact
                            label={t('admin.kyc.fact.age')}
                            value={t('admin.kyc.fact.age_value', {
                                age: String(review.age),
                            })}
                        />
                    )}
                    <Fact
                        label={t('admin.kyc.fact.id_type')}
                        value={t(`admin.kyc.id_type.${review.id_type}`)}
                    />
                    <Fact
                        label={t('admin.kyc.fact.id_number')}
                        value={review.id_number}
                    />
                    {review.licence && (
                        <Fact
                            label={t('admin.kyc.licence.title')}
                            value={`${t('admin.kyc.licence.number', { number: review.licence.number })} · ${t('admin.kyc.licence.expires', { date: review.licence.expires_on })}`}
                        />
                    )}
                    {review.submitted_at && (
                        <Fact
                            label={t('admin.kyc.fact.submitted_at')}
                            value={formatTimestamp(review.submitted_at)}
                        />
                    )}
                </dl>
            </section>
            {review.checks && review.checks.length > 0 && (
                <section
                    aria-label={t('admin.kyc.checks.title')}
                    className="mt-5"
                >
                    <h3
                        className={cn(
                            'text-[12px] font-bold tracking-[.05em] uppercase',
                            LABEL,
                        )}
                    >
                        {t('admin.kyc.checks.title')}
                    </h3>
                    <ul className="mt-2.5 overflow-hidden rounded-[13px] border border-rz-hairline bg-rz-surface">
                        {review.checks.map((check) => (
                            <li
                                key={check.key}
                                className="flex items-center gap-2 border-b border-[#eef2f8] px-[15px] py-2.5 text-[12.5px] last:border-b-0 dark:border-rz-divider"
                            >
                                <span className="flex-1 text-rz-ink">
                                    {t(`admin.kyc.check.${check.key}`)}
                                </span>
                                <span
                                    className={cn(
                                        'rounded-md px-2 py-0.5 text-[10.5px] font-bold whitespace-nowrap',
                                        check.outcome === 'passed'
                                            ? 'bg-[rgba(29,158,117,.12)] text-[#17795a] dark:text-[#5fd3a5]'
                                            : 'bg-[rgba(194,102,31,.12)] text-[#a3480a] dark:text-[#f0a060]',
                                    )}
                                >
                                    {t(`admin.kyc.check.${check.outcome}`)}
                                </span>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
            <section aria-label={t('admin.kyc.documents')} className="mt-5">
                <h3
                    className={cn(
                        'text-[12px] font-bold tracking-[.05em] uppercase',
                        LABEL,
                    )}
                >
                    {t('admin.kyc.documents')}
                </h3>
                <KycDocuments
                    documents={review.documents}
                    idType={review.id_type}
                />
            </section>
            {review.decision && (
                <section
                    aria-label={t('admin.kyc.decision')}
                    className="mt-5 rounded-[13px] border border-rz-hairline bg-rz-surface px-[15px] py-3"
                >
                    <div className="text-[13px] font-semibold text-rz-ink">
                        {t(`admin.kyc.status.${review.decision.outcome}`)}
                        {' · '}
                        <time
                            dateTime={review.decision.decided_at}
                            className="font-normal text-rz-muted tabular-nums"
                        >
                            {formatTimestamp(review.decision.decided_at)}
                        </time>
                    </div>
                    <p className="mt-1 text-[12.5px] text-rz-body">
                        {review.decision.reason}
                    </p>
                </section>
            )}
            <section aria-label={t('admin.kyc.history')} className="mt-5">
                <h3
                    className={cn(
                        'text-[12px] font-bold tracking-[.05em] uppercase',
                        LABEL,
                    )}
                >
                    {t('admin.kyc.history')}
                </h3>
                <ol className="mt-2.5 overflow-hidden rounded-[13px] border border-rz-hairline bg-rz-surface">
                    {review.history.map((entry) => (
                        <li
                            key={entry.revision}
                            className="border-b border-[#eef2f8] px-[15px] py-2.5 last:border-b-0 dark:border-rz-divider"
                        >
                            <div className="flex items-center gap-2 text-[12.5px]">
                                <span className="flex-1 font-semibold text-rz-ink">
                                    {t(`admin.kyc.command.${entry.command}`)}
                                </span>
                                <time
                                    dateTime={entry.at}
                                    className="text-[11px] text-rz-muted tabular-nums"
                                >
                                    {formatTimestamp(entry.at)}
                                </time>
                            </div>
                            {entry.reason && (
                                <p className="mt-0.5 text-[12px] text-rz-body">
                                    {entry.reason}
                                </p>
                            )}
                        </li>
                    ))}
                </ol>
            </section>
            {screening.length > 0 && (
                <section
                    aria-label={t('admin.kyc.screening.title')}
                    className="mt-4 rounded-[11px] border border-[#e5484d] bg-[rgba(229,72,77,.06)] px-3.5 py-2.5"
                >
                    <h3 className="text-[12.5px] font-semibold text-[#c2292e] dark:text-rz-danger-text">
                        {t('admin.kyc.screening.title')}
                    </h3>
                    <ul className="mt-1.5 space-y-1">
                        {screening.map((match) => (
                            <li
                                key={match.reference}
                                className="flex flex-wrap items-center gap-2 text-[12px] text-rz-body"
                            >
                                <span className="font-semibold text-rz-ink tabular-nums">
                                    {match.reference}
                                </span>
                                <span className="flex-1">
                                    {t('admin.kyc.screening.match', {
                                        list: t(
                                            `admin.kyc.screening.list.${match.list}`,
                                        ),
                                        entry: match.entry,
                                    })}
                                </span>
                                <span className="rounded-full bg-[rgba(229,72,77,.12)] px-2 py-0.5 text-[11px] font-semibold text-[#c2292e] dark:text-rz-danger-text">
                                    {t(
                                        `admin.kyc.screening.status.${match.status}`,
                                    )}
                                </span>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
            {review.blocked && review.status === 'submitted' && (
                <p
                    role="alert"
                    className="mt-4 rounded-[11px] bg-[rgba(229,72,77,.1)] px-3.5 py-2.5 text-[12.5px] font-semibold text-[#c2292e] dark:text-rz-danger-text"
                >
                    {t(`admin.kyc.blocked.${review.blocked}`)}
                </p>
            )}
            {errors.form &&
                !(review.blocked && review.status === 'submitted') && (
                    <p
                        role="alert"
                        className="mt-4 rounded-[11px] bg-[rgba(229,72,77,.1)] px-3.5 py-2.5 text-[12.5px] font-semibold text-[#c2292e] dark:text-rz-danger-text"
                    >
                        {errors.form}
                    </p>
                )}
            {review.decide && review.status === 'submitted' && (
                <div className="mt-5 flex flex-wrap items-center gap-3 rounded-[13px] border border-rz-hairline bg-rz-surface px-[15px] py-3 text-[12.5px] text-rz-body">
                    <span className="flex-1">
                        {t('admin.kyc.decide_in_users')}
                    </span>
                    <Link
                        href={review.decide}
                        className="font-bold text-rz-ink underline"
                    >
                        {t('admin.kyc.open_in_users')}
                    </Link>
                </div>
            )}
            {stage ? (
                <ReasonStage
                    title={t(`admin.kyc.stage.${stage.kind}.title`)}
                    body={t(`admin.kyc.stage.${stage.kind}.body`)}
                    cta={t(`admin.kyc.stage.${stage.kind}.cta`)}
                    placeholder={t(`admin.kyc.stage.${stage.kind}.placeholder`)}
                    tone={stage.kind === 'approve' ? 'green' : 'red'}
                    action={stage.action}
                    viewer={viewer}
                    onCancel={() => setStage(null)}
                    revisable={
                        stage.kind === 'reject' ? review.revisable : undefined
                    }
                    {...(stage.kind === 'reject' &&
                        review.blocked ===
                            'IDENTITY_VERIFIED_FOR_ANOTHER_PERSON' && {
                            initialReason: t(
                                `admin.kyc.blocked.${review.blocked}_reason`,
                            ),
                            initialItems: review.revisable?.id_number
                                ? [{ key: 'id_number', note: '' }]
                                : [],
                        })}
                    payload={{
                        request_id: requestId,
                        expected_revision: review.revision,
                        ...(returnTo && { return_to: returnTo }),
                        ...(returnUser !== undefined && {
                            return_user: returnUser,
                        }),
                    }}
                />
            ) : (
                review.status === 'submitted' && (
                    <div className="mt-5 flex gap-2.5">
                        {reject && (
                            <button
                                type="button"
                                onClick={() =>
                                    setStage({
                                        kind: 'reject',
                                        action: reject,
                                    })
                                }
                                className="h-[42px] flex-1 rounded-[11px] border border-[#e5484d] text-[13.5px] font-bold text-[#c2292e] dark:text-rz-danger-text"
                            >
                                {t('admin.kyc.reject')}
                            </button>
                        )}
                        {approve && (
                            <button
                                type="button"
                                onClick={() =>
                                    setStage({
                                        kind: 'approve',
                                        action: approve,
                                    })
                                }
                                className="h-[42px] flex-1 rounded-[11px] bg-[#157357] text-[13.5px] font-bold text-white"
                            >
                                {t('admin.kyc.approve')}
                            </button>
                        )}
                    </div>
                )
            )}
        </>
    );
}
