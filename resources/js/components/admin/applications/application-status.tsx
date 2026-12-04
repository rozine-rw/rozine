import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type { ApplicationState, EngineDecision } from '@/types/admin';

/** Application state colours (design S5470): blue, amber, purple, deep orange, green, red; grey once closed (#820). */
const STATE_CHIP: Record<ApplicationState, string> = {
    submitted:
        'bg-[rgba(30,58,255,.12)] text-rz-accent-app-text dark:bg-[rgba(99,120,255,.18)]',
    under_review:
        'bg-[rgba(210,120,45,.14)] text-[#a4521a] dark:text-[#f0a060]',
    info_requested:
        'bg-[rgba(124,58,237,.12)] text-[#7c3aed] dark:text-[#b199fb]',
    escalated: 'bg-[rgba(194,65,12,.12)] text-[#c2410c] dark:text-[#f59a6b]',
    approved: 'bg-[rgba(29,158,117,.12)] text-[#157357] dark:text-[#3fcda0]',
    rejected: 'bg-[rgba(255,77,79,.12)] text-[#b3352a] dark:text-[#ff6b6f]',
    closed: 'bg-[rgba(12,24,48,.08)] text-rz-slate dark:bg-[rgba(255,255,255,.08)]',
};

export function ApplicationStateChip({
    state,
    className,
}: {
    state: ApplicationState;
    className?: string;
}) {
    const { t } = useTranslation();

    return (
        <span
            className={cn(
                'inline-flex shrink-0 rounded-lg px-[11px] py-[5px] text-[11.5px] font-semibold whitespace-nowrap',
                STATE_CHIP[state],
                className,
            )}
        >
            {t(`admin.applications.state.${state}`)}
        </span>
    );
}

/** Engine recommendation colours: green to approve, red to reject, amber for audit or review. */
export const DECISION_TONE: Record<
    EngineDecision['code'],
    { chip: string; box: string; text: string }
> = {
    approve: {
        chip: 'bg-[rgba(29,158,117,.15)] text-[#157357] dark:text-[#3fcda0]',
        box: 'bg-[rgba(29,158,117,.12)]',
        text: 'text-[#157357] dark:text-[#3fcda0]',
    },
    reject: {
        chip: 'bg-[rgba(255,77,79,.15)] text-[#b3352a] dark:text-[#ff6b6f]',
        box: 'bg-[rgba(255,77,79,.12)]',
        text: 'text-[#b3352a] dark:text-[#ff6b6f]',
    },
    audit: {
        chip: 'bg-[rgba(210,120,45,.15)] text-[#a4521a] dark:text-[#f0a060]',
        box: 'bg-[rgba(210,120,45,.14)]',
        text: 'text-[#a4521a] dark:text-[#f0a060]',
    },
    review: {
        chip: 'bg-[rgba(210,120,45,.15)] text-[#a4521a] dark:text-[#f0a060]',
        box: 'bg-[rgba(210,120,45,.14)]',
        text: 'text-[#a4521a] dark:text-[#f0a060]',
    },
};

/** Reason codes the console explains itself; any other code falls back to the server's text. */
const REASON_CODES = [
    'CURRENT_RELEASE_REVIEW_REQUIRED',
    'DSCR_BELOW_CUTOFF',
    'RESTRICTION_ACTIVE',
    'QUOTE_STALE',
    'AUTHORITY_CHANGED',
    'TERMS_CHANGED',
    'ENGINE_GATE_FAILED',
    'SIGNATURES_REQUIRED',
] as const;

type ReasonCode = (typeof REASON_CODES)[number];

const isReasonCode = (code: string): code is ReasonCode =>
    (REASON_CODES as readonly string[]).includes(code);

/** The decision's reason as staff read it: a known `reason_code` localized, else the text. */
export function useDecisionReason(): (decision: EngineDecision) => string {
    const { t } = useTranslation();

    return (decision) =>
        decision.reason_code !== undefined &&
        decision.reason_code !== null &&
        isReasonCode(decision.reason_code)
            ? t(`admin.decision.reason_code.${decision.reason_code}`)
            : decision.reason;
}
