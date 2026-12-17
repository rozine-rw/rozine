import { StatementUpload } from '@/components/business/apply/statement-upload';
import { StepHeading } from '@/components/business/apply/step-heading';
import { bareCompanyCode } from '@/components/business/home/business-hero';
import { Icon } from '@/components/rozine/icon';
import { useTranslation } from '@/hooks/use-translation';
import {
    formatMonthYear,
    formatRwf,
    formatRwfShort,
} from '@/lib/rozine/format';
import type { Money } from '@/types';
import type {
    ApplicationEvidence,
    BusinessStatements,
    EvidencePeriod,
    MandateRole,
} from '@/types/business';

/** A full calendar year of evidence; any fewer months is labelled with its count. */
const FULL_YEAR = 12;

/** Mandate roles, most senior first: an officer is labelled by the first one they hold. */
const ROLE_ORDER: MandateRole[] = [
    'owner',
    'director',
    'controller',
    'beneficial_owner',
    'representative',
    'signatory',
];

/**
 * The server sends a mandate person's roles as a comma list of role keys (no job titles are
 * recorded). Show the most senior one, translated; anything else is printed as sent.
 */
function useOfficerRole() {
    const { t } = useTranslation();

    return (role: string): string => {
        const held = role.split(',').map((part) => part.trim());
        const senior = ROLE_ORDER.find((key) => held.includes(key));

        return senior === undefined
            ? role
            : t(`business.profile.registration.role.${senior}`);
    };
}

/** "Oct 2023" from the server's `YYYY-MM` month. */
const monthLabel = (month: string, locale: string): string =>
    formatMonthYear(`${month}-01T12:00:00Z`, locale);

/** The evidence window exactly as the server states it: "Oct 2023 – Sep 2026 · 36 months". */
function PeriodLabel({ period }: { period: EvidencePeriod }) {
    const { t, locale } = useTranslation();

    return (
        <p className="text-[10.5px] font-bold tracking-[.05em] text-white/90">
            {t('business.apply.business.period', {
                from: monthLabel(period.from_month, locale),
                through: monthLabel(period.through_month, locale),
                count: period.months,
            })}
        </p>
    );
}

function VerifiedChip({ children }: { children: string }) {
    return (
        <span className="inline-flex items-center gap-[5px] rounded-[10px] border border-[#cdeddb] bg-rz-accent-soft px-[11px] py-[5px] text-[11.5px] font-bold text-rz-accent-app-text dark:border-transparent">
            {children}
        </span>
    );
}

/** A verified figure, or "Unavailable" when the evidence does not hold it — never a zero. */
function useFigure() {
    const { t } = useTranslation();

    return (value: Money | null): string =>
        value === null
            ? t('business.apply.business.unavailable')
            : formatRwfShort(value);
}

function Figure({
    label,
    value,
    tone,
}: {
    label: string;
    value: Money | null;
    tone: 'ink' | 'muted' | 'accent';
}) {
    const figure = useFigure();
    const toneClass = {
        ink: 'text-rz-ink',
        muted: 'text-rz-secondary',
        accent: 'text-rz-accent-app-text',
    }[tone];

    return (
        <div className="flex-1">
            <p className="text-[10.5px] font-bold tracking-[.02em] text-rz-slate uppercase">
                {label}
            </p>
            <p
                className={`mt-0.5 text-[12.5px] font-semibold ${value === null ? 'text-rz-secondary' : toneClass}`}
            >
                {figure(value)}
            </p>
        </div>
    );
}

/** The eligibility codes a business clears by having more statement months verified. */
const HISTORY_CODES = new Set([
    'UNDERWRITING_EVIDENCE_REQUIRED',
    'VERIFIED_HISTORY_INSUFFICIENT',
]);

/** The codes said in the reader's language, naming what to supply next (QA #1152). */
const REASON_KEYS = {
    VERIFIED_HISTORY_INSUFFICIENT:
        'business.apply.business.reason.VERIFIED_HISTORY_INSUFFICIENT',
    STATEMENTS_OUT_OF_DATE:
        'business.apply.business.reason.STATEMENTS_OUT_OF_DATE',
    OBLIGATION_EVIDENCE_REQUIRED:
        'business.apply.business.reason.OBLIGATION_EVIDENCE_REQUIRED',
    STATEMENT_REVIEW_PENDING:
        'business.apply.business.reason.STATEMENT_REVIEW_PENDING',
} as const;

/** The month after the server's `YYYY-MM` month, as `YYYY-MM`. */
function nextMonth(month: string): string {
    const [year, number] = month.split('-').map(Number);

    return number === 12
        ? `${year + 1}-01`
        : `${year}-${String(number + 1).padStart(2, '0')}`;
}

/**
 * Why this business cannot raise yet (crosswalk MVP-BUSINESS-SCR-02-ST-02). A gap the business can
 * close is named with what to supply: verified months missing from the window, a window whose
 * newest month went stale (and the month to have verified next), or existing loans' schedules.
 * When more verified statements would clear it, the notice also says how far the verified history
 * has come, whether uploaded statements are still waiting for an Audit Partner, and that
 * obligations are checked in that same verification.
 */
function IneligibleNotice({
    eligibility,
    requirement,
    period,
    statements,
}: {
    eligibility: Extract<
        ApplicationEvidence['eligibility'],
        { status: 'ineligible' }
    >;
    requirement: ApplicationEvidence['requirement'];
    period: EvidencePeriod | null;
    statements?: BusinessStatements;
}) {
    const { t, locale } = useTranslation();
    const code = eligibility.code;
    const history = HISTORY_CODES.has(code);
    const stale = code === 'STATEMENTS_OUT_OF_DATE';
    const reason = REASON_KEYS[code as keyof typeof REASON_KEYS];

    return (
        <div className="mt-[13px] rounded-2xl border border-[#fdeaea] bg-[rgba(229,72,77,.08)] p-4 dark:border-[rgba(255,107,111,.25)]">
            <p className="flex items-center gap-2 text-[13.5px] font-semibold text-rz-danger-text">
                <Icon name="warning" tone="red" />
                {t('business.apply.business.ineligible')}
            </p>
            <p className="mt-1.5 text-[12.5px] leading-[1.55] text-rz-ink">
                {reason === undefined
                    ? eligibility.message
                    : t(reason, {
                          month:
                              period === null
                                  ? ''
                                  : monthLabel(
                                        nextMonth(period.through_month),
                                        locale,
                                    ),
                          through:
                              period === null
                                  ? ''
                                  : monthLabel(period.through_month, locale),
                      })}
            </p>
            {/* Rozine's own check is next: say who acts and that nothing is owed meanwhile (#511). */}
            {code === 'POLICY_INPUT_REQUIRED' && (
                <p className="mt-2 text-[12.5px] leading-[1.55] text-rz-body">
                    {t('business.apply.business.policy_check_next')}
                </p>
            )}
            {(history || stale) && (
                <ul className="mt-2.5 space-y-1.5 text-[12.5px] leading-[1.55] text-rz-ink">
                    {history && requirement !== undefined && (
                        <li className="font-semibold tabular-nums">
                            {t('business.apply.business.requirement', {
                                verified: requirement.months_verified,
                                required: requirement.months_required,
                            })}
                        </li>
                    )}
                    {statements !== undefined && (
                        <li>
                            {statements.documents.length === 0
                                ? t('business.apply.business.no_statements')
                                : t(
                                      'business.apply.business.uploaded_statements',
                                      { count: statements.documents.length },
                                  )}
                        </li>
                    )}
                    {history && (
                        <li className="text-rz-body">
                            {t('business.apply.business.obligations')}
                        </li>
                    )}
                </ul>
            )}
        </div>
    );
}

/**
 * Step 1 — "Business & finances" (design L365–446): eligibility, the verified identity, the
 * financial record the engine rated, existing debt, and the approved capacity. The figures are
 * read-only: evidence is corrected through its own review route, never edited in an application.
 * Statements are uploaded here, and count only once an Audit Partner has verified them.
 */
export function StepBusiness({
    evidence,
    statements,
    identityContextRevision,
    canUpload,
}: {
    evidence: ApplicationEvidence;
    /** The web page's statements; the bearer read has none to show. */
    statements?: BusinessStatements;
    identityContextRevision: number;
    canUpload: boolean;
}) {
    const { t } = useTranslation();
    const figure = useFigure();
    const officerRole = useOfficerRole();
    const { business, eligibility } = evidence;
    const degrees =
        evidence.rating === null
            ? 0
            : (Number(evidence.rating.score) / 5) * 360;

    return (
        <>
            <StepHeading
                step={1}
                title={t('business.apply.business.title')}
                subtitle={t('business.apply.business.subtitle')}
            />
            <div className="mt-4 animate-[rz-fade_.3s_ease]">
                <div className="flex flex-wrap gap-2">
                    {evidence.verified.registry && (
                        <VerifiedChip>
                            {t('business.apply.business.rdb_verified')}
                        </VerifiedChip>
                    )}
                    {evidence.verified.statements && (
                        <VerifiedChip>
                            {t('business.apply.business.statements_verified')}
                        </VerifiedChip>
                    )}
                </div>

                {eligibility.status === 'ineligible' && (
                    <IneligibleNotice
                        eligibility={eligibility}
                        requirement={evidence.requirement}
                        period={evidence.period}
                        statements={statements}
                    />
                )}

                {statements !== undefined && (
                    <StatementUpload
                        statements={statements}
                        identityContextRevision={identityContextRevision}
                        canUpload={canUpload}
                        verifiedDocuments={evidence.verified.documents}
                    />
                )}

                <div className="mt-[13px] rounded-2xl border border-rz-border bg-rz-surface p-4">
                    <div className="flex items-center gap-3">
                        <div className="flex size-[46px] shrink-0 items-center justify-center rounded-xl bg-rz-accent-fill text-xl font-bold text-white">
                            {business.name.trim().charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-base font-bold text-rz-ink">
                                {business.name}
                            </p>
                            {business.company_code !== null && (
                                <p className="mt-1 inline-flex items-center gap-[5px] rounded-[10px] border border-rz-border bg-rz-surface px-2 py-0.5 text-[11px] font-bold tracking-[.02em] text-rz-accent-app-text">
                                    {t('business.home.company_code', {
                                        code: bareCompanyCode(
                                            business.company_code,
                                        ),
                                    })}
                                </p>
                            )}
                            <p className="mt-[5px] text-xs text-rz-secondary">
                                {business.industry} · {business.district}
                            </p>
                        </div>
                    </div>
                    <div className="mt-[13px] flex flex-wrap gap-[7px]">
                        <span className="inline-flex items-center gap-[5px] rounded-[10px] border border-rz-border bg-[#f3f6fc] px-2.5 py-[5px] text-[11.5px] font-semibold text-rz-accent-app-text dark:bg-rz-surface-muted">
                            {t('business.apply.business.active')}
                        </span>
                        {business.established_year !== null && (
                            <span className="inline-flex items-center rounded-[10px] border border-rz-border bg-[#f3f6fc] px-2.5 py-[5px] text-[11.5px] font-semibold text-rz-slate dark:bg-rz-surface-muted">
                                {t('business.apply.business.established', {
                                    year: business.established_year,
                                })}
                            </span>
                        )}
                    </div>
                    {business.officers.length > 0 && (
                        <div className="mt-[13px] flex gap-6 border-t border-[#eef2f9] pt-[13px] dark:border-rz-divider">
                            {business.officers.map((officer) => (
                                <div key={`${officer.role}-${officer.name}`}>
                                    <p className="text-[10px] font-bold tracking-[.02em] text-rz-slate uppercase">
                                        {officerRole(officer.role)}
                                    </p>
                                    <p className="mt-0.5 text-[13px] font-semibold text-rz-ink">
                                        {officer.name}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="mt-3 rounded-2xl border border-rz-border bg-rz-surface p-4">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold tracking-[.04em] text-rz-slate uppercase">
                            {t('business.apply.business.standing')}
                        </span>
                        {evidence.verified.statements && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rz-accent-app-text uppercase">
                                <span className="size-1.5 rounded-full bg-rz-accent-app-text shadow-[0_0_0_3px_rgba(29,158,117,.10)]" />
                                {t('business.apply.business.statements_badge')}
                            </span>
                        )}
                    </div>

                    <div className="mt-[11px] rounded-2xl bg-rz-accent-fill p-4 text-white">
                        {evidence.period !== null && (
                            <PeriodLabel period={evidence.period} />
                        )}
                        <div className="mt-2.5 flex items-center gap-[11px] first:mt-0">
                            <div
                                className="flex size-11 shrink-0 items-center justify-center rounded-full"
                                style={{
                                    background: `conic-gradient(#8fe3b0 ${degrees}deg, rgba(255,255,255,.22) 0deg)`,
                                }}
                            >
                                <div className="flex size-[34px] items-center justify-center rounded-full bg-rz-accent-fill text-[13px] font-extrabold">
                                    {evidence.rating?.score ?? '—'}
                                </div>
                            </div>
                            <div className="leading-[1.15]">
                                <p className="text-[10.5px] font-bold tracking-[.04em] uppercase">
                                    {t('business.home.rozine_rating')}
                                </p>
                                <p className="mt-0.5 text-[13px] font-extrabold">
                                    {evidence.rating === null
                                        ? t('business.rating.pending')
                                        : `${t(`business.rating.band.${evidence.rating.band}`)} · ${evidence.rating.score}`}
                                </p>
                            </div>
                        </div>
                        <div className="mt-[15px] flex gap-2">
                            {(
                                [
                                    [
                                        'revenue',
                                        evidence.totals.revenue,
                                        'text-white',
                                    ],
                                    [
                                        'costs',
                                        evidence.totals.costs,
                                        'text-white/90',
                                    ],
                                    [
                                        'net_profit',
                                        evidence.totals.net_profit,
                                        'text-white',
                                    ],
                                ] as const
                            ).map(([key, value, tone]) => (
                                <div key={key} className="min-w-0 flex-1">
                                    <p className="text-[10.5px] font-bold tracking-[.02em] uppercase">
                                        {t(`business.apply.business.${key}`)}
                                    </p>
                                    <p
                                        className={`mt-[3px] text-[13px] font-bold whitespace-nowrap ${value === null ? 'text-white/90' : tone}`}
                                    >
                                        {figure(value)}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="mt-[9px] flex items-center justify-between gap-2.5 rounded-xl border border-[#eef2f9] bg-[#f6f9fd] px-3.5 py-3 dark:border-rz-divider dark:bg-rz-surface-sunken">
                        <div className="min-w-0">
                            <p className="text-[10px] font-semibold tracking-[.03em] text-rz-secondary uppercase">
                                {t('business.apply.business.existing_debt')}
                            </p>
                            <p
                                className={`mt-[3px] text-base font-bold ${evidence.existing_debt === null ? 'text-rz-secondary' : 'text-rz-ink'}`}
                            >
                                {figure(evidence.existing_debt)}
                            </p>
                        </div>
                        {evidence.debt_verified && (
                            <span className="inline-flex shrink-0 items-center gap-[5px] rounded-[10px] border border-[#cdeddb] bg-rz-accent-soft px-2.5 py-[5px] text-[11px] font-bold text-rz-accent-app-text dark:border-transparent">
                                {t('business.apply.business.crb_verified')}
                            </span>
                        )}
                    </div>

                    <p className="mt-[15px] text-[10px] font-bold tracking-[.04em] text-rz-slate uppercase">
                        {t('business.apply.business.year_by_year')}
                    </p>
                    <div className="mt-2 flex flex-col gap-2">
                        {evidence.years.map((year) => (
                            <div
                                key={year.year}
                                className="overflow-hidden rounded-xl border border-rz-border bg-rz-surface"
                            >
                                <div className="border-b border-rz-border bg-[#f2f6ff] px-3.5 py-2 dark:bg-rz-surface-sunken">
                                    <span className="text-[13px] font-extrabold tracking-[.02em] text-rz-accent-app-text">
                                        {year.months < FULL_YEAR
                                            ? t(
                                                  'business.apply.business.partial_year',
                                                  {
                                                      year: year.year,
                                                      count: year.months,
                                                  },
                                              )
                                            : year.year}
                                    </span>
                                </div>
                                <div className="flex gap-2 px-3.5 py-[11px]">
                                    <Figure
                                        label={t(
                                            'business.apply.business.revenue',
                                        )}
                                        value={year.revenue}
                                        tone="ink"
                                    />
                                    <Figure
                                        label={t(
                                            'business.apply.business.costs',
                                        )}
                                        value={year.costs}
                                        tone="muted"
                                    />
                                    <Figure
                                        label={t(
                                            'business.apply.business.net_profit',
                                        )}
                                        value={year.net_profit}
                                        tone="accent"
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mt-3 rounded-2xl border border-[#cdeddb] bg-rz-surface p-4 dark:border-rz-border">
                    <p className="text-[11px] font-bold tracking-[.02em] text-[#3d7a68] uppercase dark:text-rz-accent-app-text">
                        {t('business.apply.business.capacity')}{' '}
                        <span className="text-[10.5px]">
                            {t('business.apply.business.capacity_basis')}
                        </span>
                    </p>
                    <p className="mt-[5px] text-[23px] font-bold tracking-[-.3px] text-rz-accent-app-text">
                        {evidence.capacity === null
                            ? t('business.apply.business.capacity_pending')
                            : formatRwf(evidence.capacity)}
                    </p>
                    <p className="mt-1.5 text-[11.5px] leading-normal text-rz-accent-app-text">
                        {t('business.apply.business.capacity_body')}
                    </p>
                </div>
            </div>
        </>
    );
}
