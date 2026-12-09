import { router, useHttp, usePage } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { useModalDialog } from '@/hooks/use-modal-dialog';
import { useTranslation } from '@/hooks/use-translation';
import type { MessageCode } from '@/lib/i18n/types';
import {
    formatDate,
    formatDateTime,
    formatMonthYearLong,
    formatRwf,
} from '@/lib/rozine/format';
import { cn } from '@/lib/utils';
import type { InvestorNotice, InvestorNotices } from '@/types/investor';
import type { RouteAction, RouteLink } from '@/types/routing';

type Tone = { bar: string; tile: string; icon: ReactNode };

const stroke = {
    stroke: 'currentColor',
    strokeWidth: 1.9,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
} as const;

/** The design's tile per kind (Investor notifications panel): a coloured bar, tile and glyph. */
const TONES: Record<InvestorNotice['kind'], Tone> = {
    'wallet.deposit_received': {
        bar: 'bg-[#17795a]',
        tile: 'bg-[rgba(29,158,117,.10)] text-[#157357] dark:text-rz-positive',
        icon: <path d="M12 5v14M5 12l7 7 7-7" {...stroke} />,
    },
    'wallet.payout_received': {
        bar: 'bg-[#17795a]',
        tile: 'bg-[rgba(29,158,117,.10)] text-[#157357] dark:text-rz-positive',
        icon: <path d="M4 17l5-5 4 4 7-7M14 9h6v6" {...stroke} />,
    },
    'market.units_bought': {
        bar: 'bg-rz-accent-fill',
        tile: 'bg-[rgba(36,99,235,.10)] text-rz-accent',
        icon: <path d="M7 7h10v10M7 17L17 7" {...stroke} />,
    },
    'market.units_sold': {
        bar: 'bg-[#17795a]',
        tile: 'bg-[rgba(29,158,117,.10)] text-[#157357] dark:text-rz-positive',
        icon: <path d="M17 17H7V7M17 7L7 17" {...stroke} />,
    },
    'market.listing_cancelled': {
        bar: 'bg-[#b07a12]',
        tile: 'bg-[rgba(194,102,31,.10)] text-[#a55418] dark:text-rz-warning-text',
        icon: <path d="M6 6l12 12M18 6L6 18" {...stroke} />,
    },
    'market.reservation_released': {
        bar: 'bg-[#b07a12]',
        tile: 'bg-[rgba(194,102,31,.10)] text-[#a55418] dark:text-rz-warning-text',
        icon: (
            <path
                d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11"
                {...stroke}
            />
        ),
    },
    'market.resale_reopened': {
        bar: 'bg-[#17795a]',
        tile: 'bg-[rgba(29,158,117,.10)] text-[#157357] dark:text-rz-positive',
        icon: <path d="M5 12l5 5L20 7" {...stroke} />,
    },
    'wallet.withdrawal_sent': {
        bar: 'bg-[#0c1830] dark:bg-rz-slate',
        tile: 'bg-[rgba(12,24,48,.08)] text-[#0c1830] dark:text-rz-ink',
        icon: <path d="M12 19V5M5 12l7-7 7 7" {...stroke} />,
    },
    'wallet.deposit_failed': {
        bar: 'bg-[#b07a12]',
        tile: 'bg-[rgba(194,102,31,.10)] text-[#a55418] dark:text-rz-warning-text',
        icon: <path d="M12 8v5M12 16.5v.01M12 3l9.5 17h-19z" {...stroke} />,
    },
    'wallet.withdrawal_returned': {
        bar: 'bg-[#b07a12]',
        tile: 'bg-[rgba(194,102,31,.10)] text-[#a55418] dark:text-rz-warning-text',
        icon: (
            <path
                d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11"
                {...stroke}
            />
        ),
    },
    'primary.refunded': {
        bar: 'bg-[#17795a]',
        tile: 'bg-[rgba(29,158,117,.10)] text-[#157357] dark:text-rz-positive',
        icon: (
            <path
                d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11"
                {...stroke}
            />
        ),
    },
    'primary.flash_audit_red_flag': {
        bar: 'bg-rz-danger-text',
        tile: 'bg-[rgba(192,57,43,.10)] text-rz-danger-text',
        icon: <path d="M12 3l9 16H3zM12 10v4M12 17v.01" {...stroke} />,
    },
    'primary.report_published': {
        bar: 'bg-[#17795a]',
        tile: 'bg-[rgba(29,158,117,.10)] text-[#157357] dark:text-rz-positive',
        icon: (
            <path
                d="M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6zM9 12l2 2 4-4.5"
                {...stroke}
            />
        ),
    },
    'primary.raise_funded': {
        bar: 'bg-[#17795a]',
        tile: 'bg-[rgba(29,158,117,.10)] text-[#157357] dark:text-rz-positive',
        icon: <path d="m5 12.5 4.5 4.5L19 7.5" {...stroke} />,
    },
    'primary.commitment_confirmed': {
        bar: 'bg-[#1e3aff]',
        tile: 'bg-[rgba(30,58,255,.1)] text-[#1e3aff] dark:text-rz-investor-text',
        icon: (
            <>
                <rect x="4" y="6" width="16" height="12" rx="2" {...stroke} />
                <path d="M8 10h8M8 14h5" {...stroke} />
            </>
        ),
    },
    'primary.automatic_commitment': {
        bar: 'bg-[#1e3aff]',
        tile: 'bg-[rgba(30,58,255,.1)] text-[#1e3aff] dark:text-rz-investor-text',
        icon: (
            <path
                d="M17 2l4 4-4 4M3 11V9a4 4 0 014-4h14M7 22l-4-4 4-4M21 13v2a4 4 0 01-4 4H3"
                {...stroke}
            />
        ),
    },
    'primary.automatic_standby': {
        bar: 'bg-[#1e3aff]',
        tile: 'bg-[rgba(30,58,255,.1)] text-[#1e3aff] dark:text-rz-investor-text',
        icon: (
            <>
                <circle cx="12" cy="12" r="9" {...stroke} />
                <path d="M12 7v5l3 2" {...stroke} />
            </>
        ),
    },
    'wallet.budget_reminder': {
        bar: 'bg-[#b07a12]',
        tile: 'bg-[rgba(194,102,31,.10)] text-[#a55418] dark:text-rz-warning-text',
        icon: (
            <path
                d="M12 8v4l3 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                {...stroke}
            />
        ),
    },
    'primary.holding_issued': {
        bar: 'bg-[#1e3aff]',
        tile: 'bg-[rgba(30,58,255,.1)] text-[#1e3aff] dark:text-rz-investor-text',
        icon: (
            <>
                <rect x="4" y="6" width="16" height="12" rx="2" {...stroke} />
                <path d="M8 10h8M8 14h5" {...stroke} />
            </>
        ),
    },
    'verification.approved': {
        bar: 'bg-[#1e3aff]',
        tile: 'bg-[rgba(30,58,255,.1)] text-[#1e3aff] dark:text-rz-investor-text',
        icon: <path d="m5 12.5 4.5 4.5L19 7.5" {...stroke} />,
    },
    'security.password_changed': {
        bar: 'bg-[#b07a12]',
        tile: 'bg-[rgba(176,122,18,.12)] text-[#b07a12]',
        icon: (
            <>
                <rect x="5" y="11" width="14" height="9" rx="2" {...stroke} />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" {...stroke} />
            </>
        ),
    },
    'security.new_device': {
        bar: 'bg-[#b07a12]',
        tile: 'bg-[rgba(176,122,18,.12)] text-[#b07a12]',
        icon: (
            <>
                <rect x="4" y="5" width="16" height="11" rx="2" {...stroke} />
                <path d="M9 20h6M12 16v4" {...stroke} />
            </>
        ),
    },
    'security.payout_account_linked': {
        bar: 'bg-[#b07a12]',
        tile: 'bg-[rgba(176,122,18,.12)] text-[#b07a12]',
        icon: <path d="M4 9h16M4 15h16M7 5v14M17 5v14" {...stroke} />,
    },
    'security.payout_account_unlinked': {
        bar: 'bg-[#b07a12]',
        tile: 'bg-[rgba(176,122,18,.12)] text-[#b07a12]',
        icon: <path d="M5 12h14" {...stroke} />,
    },
    'verification.submitted': {
        bar: 'bg-[#1e3aff]',
        tile: 'bg-[rgba(30,58,255,.1)] text-[#1e3aff] dark:text-rz-investor-text',
        icon: <path d="M5 12h14M13 6l6 6-6 6" {...stroke} />,
    },
    'role.application_submitted': {
        bar: 'bg-[#1e3aff]',
        tile: 'bg-[rgba(30,58,255,.1)] text-[#1e3aff] dark:text-rz-investor-text',
        icon: <path d="M5 12h14M13 6l6 6-6 6" {...stroke} />,
    },
    'role.application_approved': {
        bar: 'bg-[#17795a]',
        tile: 'bg-[rgba(29,158,117,.10)] text-[#157357] dark:text-rz-positive',
        icon: <path d="m5 12.5 4.5 4.5L19 7.5" {...stroke} />,
    },
    'role.application_returned': {
        bar: 'bg-[#c2661f]',
        tile: 'bg-[rgba(194,102,31,.13)] text-[#a55418] dark:text-rz-warning-text',
        icon: <path d="M12 7v6M12 16.5v.5" {...stroke} />,
    },
    'role.application_rejected': {
        bar: 'bg-[#b3383c]',
        tile: 'bg-[rgba(179,56,60,.1)] text-[#b3383c] dark:text-rz-danger-text',
        icon: <path d="M12 7v6M12 16.5v.5" {...stroke} />,
    },
    'verification.rejected': {
        bar: 'bg-[#b3383c]',
        tile: 'bg-[rgba(179,56,60,.1)] text-[#b3383c] dark:text-rz-danger-text',
        icon: <path d="M12 7v6M12 16.5v.5" {...stroke} />,
    },
    'business.raise_opened': {
        bar: 'bg-[#17795a]',
        tile: 'bg-[rgba(29,158,117,.10)] text-[#157357] dark:text-rz-positive',
        icon: <path d="M5 12h14M13 6l6 6-6 6" {...stroke} />,
    },
    'business.raise_refresh_due': {
        bar: 'bg-[#b07a12]',
        tile: 'bg-[rgba(194,102,31,.10)] text-[#a55418] dark:text-rz-warning-text',
        icon: <path d="M12 4v10M8 10l4 4 4-4M5 19h14" {...stroke} />,
    },
    'business.raise_funded': {
        bar: 'bg-[#17795a]',
        tile: 'bg-[rgba(29,158,117,.10)] text-[#157357] dark:text-rz-positive',
        icon: <path d="m5 12.5 4.5 4.5L19 7.5" {...stroke} />,
    },
    'business.disbursement_sent': {
        bar: 'bg-[#17795a]',
        tile: 'bg-[rgba(29,158,117,.10)] text-[#157357] dark:text-rz-positive',
        icon: <path d="M5 12h14M13 6l6 6-6 6" {...stroke} />,
    },
    'business.deposit_received': {
        bar: 'bg-[#17795a]',
        tile: 'bg-[rgba(29,158,117,.10)] text-[#157357] dark:text-rz-positive',
        icon: <path d="M12 5v14M5 12l7 7 7-7" {...stroke} />,
    },
    'business.application_approved': {
        bar: 'bg-[#17795a]',
        tile: 'bg-[rgba(29,158,117,.10)] text-[#157357] dark:text-rz-positive',
        icon: <path d="M5 12.5l4.5 4.5L19 7.5" {...stroke} />,
    },
    'business.application_closed': {
        bar: 'bg-[#0c1830] dark:bg-rz-slate',
        tile: 'bg-[rgba(12,24,48,.08)] text-[#0c1830] dark:text-rz-ink',
        icon: <path d="M6 6l12 12M18 6L6 18" {...stroke} />,
    },
    'business.withdrawal_sent': {
        bar: 'bg-[#0c1830] dark:bg-rz-slate',
        tile: 'bg-[rgba(12,24,48,.08)] text-[#0c1830] dark:text-rz-ink',
        icon: <path d="M12 19V5M5 12l7-7 7 7" {...stroke} />,
    },
    'business.repayment_received': {
        bar: 'bg-[#17795a]',
        tile: 'bg-[rgba(29,158,117,.10)] text-[#157357] dark:text-rz-positive',
        icon: <path d="m5 12.5 4.5 4.5L19 7.5" {...stroke} />,
    },
    'business.withdrawal_returned': {
        bar: 'bg-[#b07a12]',
        tile: 'bg-[rgba(194,102,31,.10)] text-[#a55418] dark:text-rz-warning-text',
        icon: (
            <path
                d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11"
                {...stroke}
            />
        ),
    },
    'business.report_sealed': {
        bar: 'bg-[#1e3aff]',
        tile: 'bg-[rgba(30,58,255,.1)] text-[#1e3aff] dark:text-rz-investor-text',
        icon: (
            <>
                <rect
                    x="5"
                    y="3.5"
                    width="14"
                    height="17"
                    rx="2.4"
                    {...stroke}
                />
                <path d="M8.6 9h6.8M8.6 13h6.8M8.6 17h4" {...stroke} />
            </>
        ),
    },
    'business.report_review_closing': {
        bar: 'bg-[#b07a12]',
        tile: 'bg-[rgba(176,122,18,.12)] text-[#b07a12]',
        icon: (
            <>
                <circle cx="12" cy="12" r="8" {...stroke} />
                <path d="M12 8v4l2.5 2.5" {...stroke} />
            </>
        ),
    },
    'business.reporting_window_open': {
        bar: 'bg-[#1e3aff]',
        tile: 'bg-[rgba(30,58,255,.10)] text-[#1e3aff] dark:text-rz-investor-text',
        icon: (
            <>
                <rect
                    x="4.5"
                    y="5.5"
                    width="15"
                    height="14"
                    rx="2.4"
                    {...stroke}
                />
                <path d="M4.5 10h15M9 3.5v4M15 3.5v4" {...stroke} />
            </>
        ),
    },
    'business.readiness_stage_changed': {
        bar: 'bg-[#1e3aff]',
        tile: 'bg-[rgba(30,58,255,.10)] text-[#1e3aff] dark:text-rz-investor-text',
        icon: <path d="M4 20h4v-5h4v-5h4V5h4" {...stroke} />,
    },
    'business.readiness_requirement_due': {
        bar: 'bg-[#1e3aff]',
        tile: 'bg-[rgba(30,58,255,.10)] text-[#1e3aff] dark:text-rz-investor-text',
        icon: (
            <>
                <rect
                    x="5"
                    y="3.5"
                    width="14"
                    height="17"
                    rx="2.4"
                    {...stroke}
                />
                <path d="m8.5 12 2.5 2.5 4.5-5" {...stroke} />
            </>
        ),
    },
    'business.readiness_requirement_closing': {
        bar: 'bg-[#b07a12]',
        tile: 'bg-[rgba(176,122,18,.12)] text-[#b07a12]',
        icon: (
            <>
                <circle cx="12" cy="12" r="8" {...stroke} />
                <path d="M12 8v4l2.5 2.5" {...stroke} />
            </>
        ),
    },
    'business.readiness_requirement_overdue': {
        bar: 'bg-[#c2410c]',
        tile: 'bg-[rgba(194,65,12,.12)] text-[#c2410c] dark:text-rz-warning-text',
        icon: (
            <>
                <circle cx="12" cy="12" r="8" {...stroke} />
                <path d="M12 7.5v5.5M12 16.2v.3" {...stroke} />
            </>
        ),
    },
    'business.visit_ready_open': {
        bar: 'bg-[#1e3aff]',
        tile: 'bg-[rgba(30,58,255,.10)] text-[#1e3aff] dark:text-rz-investor-text',
        icon: (
            <>
                <rect
                    x="5.5"
                    y="4.5"
                    width="13"
                    height="15"
                    rx="2.4"
                    {...stroke}
                />
                <path d="m8.5 12 2 2 4.5-4.5" {...stroke} />
            </>
        ),
    },
    'business.visit_ready_reminder': {
        bar: 'bg-[#b07a12]',
        tile: 'bg-[rgba(176,122,18,.12)] text-[#b07a12]',
        icon: (
            <>
                <rect
                    x="5.5"
                    y="4.5"
                    width="13"
                    height="15"
                    rx="2.4"
                    {...stroke}
                />
                <path d="M9 10h6M9 14h4" {...stroke} />
            </>
        ),
    },
    'auditor.accreditation_approved': {
        bar: 'bg-[#1e3aff]',
        tile: 'bg-[rgba(30,58,255,.1)] text-[#1e3aff] dark:text-rz-investor-text',
        icon: <path d="m5 12.5 4.5 4.5L19 7.5" {...stroke} />,
    },
    'auditor.accreditation_rejected': {
        bar: 'bg-[#b3383c]',
        tile: 'bg-[rgba(179,56,60,.1)] text-[#b3383c] dark:text-rz-danger-text',
        icon: <path d="M12 7v6M12 16.5v.5" {...stroke} />,
    },
    'support.complaint_acknowledged': {
        bar: 'bg-[#1e3aff]',
        tile: 'bg-[rgba(30,58,255,.1)] text-[#1e3aff] dark:text-rz-investor-text',
        icon: <path d="m5 12.5 4.5 4.5L19 7.5" {...stroke} />,
    },
    'support.complaint_answered': {
        bar: 'bg-[#1e3aff]',
        tile: 'bg-[rgba(30,58,255,.1)] text-[#1e3aff] dark:text-rz-investor-text',
        icon: (
            <path
                d="M21 11.5a8.5 8.5 0 0 1-12.4 7.55L3.5 20.5l1.45-5.05A8.5 8.5 0 1 1 21 11.5Z"
                {...stroke}
            />
        ),
    },
    'platform.announcement': {
        bar: 'bg-[#0c1830] dark:bg-rz-slate',
        tile: 'bg-[rgba(30,58,255,.1)] text-[#1e3aff] dark:text-rz-investor-text',
        icon: (
            <path
                d="M4 10v4h3l6 4V6L7 10H4ZM16.5 9a4 4 0 0 1 0 6"
                {...stroke}
            />
        ),
    },
    'support.complaint_resolved': {
        bar: 'bg-[#17795a]',
        tile: 'bg-[rgba(23,121,90,.1)] text-[#157357] dark:text-rz-positive',
        icon: <path d="m5 12.5 4.5 4.5L19 7.5" {...stroke} />,
    },
    'auditor.accreditation_renewal_due': {
        bar: 'bg-[#0c1830] dark:bg-rz-slate',
        tile: 'bg-[rgba(194,102,31,.10)] text-[#a55418] dark:text-rz-warning-text',
        icon: (
            <>
                <path d="M3 9.5 12 5l9 4.5-9 4.5Z" {...stroke} />
                <path d="M7 11.5V16c3 2 7 2 10 0v-4.5" {...stroke} />
            </>
        ),
    },
    'auditor.report_reminder': {
        bar: 'bg-[#0c1830] dark:bg-rz-slate',
        tile: 'bg-[rgba(194,102,31,.10)] text-[#a55418] dark:text-rz-warning-text',
        icon: (
            <>
                <path d="M3 9.5 12 5l9 4.5-9 4.5Z" {...stroke} />
                <path d="M7 11.5V16c3 2 7 2 10 0v-4.5" {...stroke} />
            </>
        ),
    },
    'auditor.job_offered': {
        bar: 'bg-[#0c1830] dark:bg-rz-slate',
        tile: 'bg-[rgba(194,102,31,.10)] text-[#a55418] dark:text-rz-warning-text',
        icon: (
            <>
                <path
                    d="M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10Z"
                    {...stroke}
                />
                <circle cx="12" cy="11" r="2.2" {...stroke} />
            </>
        ),
    },
    'business.waitlist_joined': {
        bar: 'bg-[#b07a12]',
        tile: 'bg-[rgba(194,102,31,.10)] text-[#a55418] dark:text-rz-warning-text',
        icon: (
            <path
                d="M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z"
                {...stroke}
            />
        ),
    },
    'business.waitlist_rescheduled': {
        bar: 'bg-[#b07a12]',
        tile: 'bg-[rgba(194,102,31,.10)] text-[#a55418] dark:text-rz-warning-text',
        icon: (
            <path
                d="M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z"
                {...stroke}
            />
        ),
    },
    'business.waitlist_released': {
        bar: 'bg-[#17795a]',
        tile: 'bg-[rgba(29,158,117,.10)] text-[#157357] dark:text-rz-positive',
        icon: <path d="M5 12h14M13 6l6 6-6 6" {...stroke} />,
    },
    'business.raise_cancelled_missed_final': {
        bar: 'bg-[#b3383c]',
        tile: 'bg-[rgba(179,56,60,.1)] text-[#b3383c] dark:text-rz-danger-text',
        icon: <path d="M8 8l8 8M16 8l-8 8" {...stroke} />,
    },
    'business.raise_expired': {
        bar: 'bg-[#b07a12]',
        tile: 'bg-[rgba(176,122,18,.12)] text-[#b07a12]',
        icon: (
            <>
                <circle cx="12" cy="12" r="8" {...stroke} />
                <path d="M12 8v4l2.5 2.5" {...stroke} />
            </>
        ),
    },
};

/** The account's notices, loaded when the bell opens them and again after a retry or a read. */
export function useNotices(href: RouteLink) {
    const http = useHttp<Record<string, never>, { data: InvestorNotices }>();
    const [inbox, setInbox] = useState<InvestorNotices | null>(null);
    const [failed, setFailed] = useState(false);

    const load = async () => {
        setFailed(false);

        try {
            const answer = await http.submit(href, {});

            setInbox(answer.data);
        } catch {
            setFailed(true);
        }
    };

    const send = async (action: RouteAction) => {
        try {
            await http.submit(action, {});
        } catch {
            /* A read that did not land stays unread; the notice still opens. */
        }
    };

    return { inbox, failed, load, send };
}

/**
 * The bell's slide-in notices panel (design Investor notifications panel): newest first, an
 * unread bar and dot, and "Mark all read". Each notice opens the screen that already holds its
 * record, marking it read on the way. The notices are the server's; wording comes from the
 * catalogs by kind.
 */
/**
 * "5 days ago" (design notifications panel), counted from the inbox's own server clock, so every
 * role's bell reads alike (#595), or else the page's. Without either the notice keeps its exact
 * Kigali date and time.
 */
function useNoticeTime(inboxTime?: string): (at: string) => string {
    const { t, locale } = useTranslation();
    const pageTime: unknown = usePage().props.server_time;
    const serverTime = inboxTime ?? pageTime;

    return (at: string) => {
        if (typeof serverTime !== 'string') {
            return formatDateTime(at, locale);
        }

        const minutes = Math.floor(
            Math.max(0, Date.parse(serverTime) - Date.parse(at)) / 60000,
        );
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (minutes < 1) {
            return t('investor.notices.ago.now');
        }

        if (hours < 1) {
            return t('investor.notices.ago.minutes', { count: minutes });
        }

        if (days < 1) {
            return t(
                hours === 1
                    ? 'investor.notices.ago.hour'
                    : 'investor.notices.ago.hours',
                { count: hours },
            );
        }

        return t(
            days === 1
                ? 'investor.notices.ago.day'
                : 'investor.notices.ago.days',
            { count: days },
        );
    };
}

export function NoticesPanel({
    notices: { inbox, failed, load, send },
    onClose,
    audience = 'investor',
}: {
    notices: ReturnType<typeof useNotices>;
    onClose: () => void;
    /** Whose bell this is, for the notices whose wording differs by role (#595). */
    audience?: NoticeAudience;
}) {
    const { t, locale } = useTranslation();
    const noticeTime = useNoticeTime(inbox?.server_time);

    const dialog = useModalDialog<HTMLElement>(onClose);

    const open = async (notice: InvestorNotice) => {
        if (notice.read_action !== null) {
            await send(notice.read_action);
        }

        if (notice.link !== null) {
            router.visit(notice.link);
        }
    };

    const readAll = async (action: RouteAction) => {
        await send(action);
        router.reload({ only: ['unread_notifications'] });
        await load();
    };

    return (
        <>
            <button
                type="button"
                aria-hidden
                tabIndex={-1}
                data-testid="notices-scrim"
                onClick={onClose}
                className="fixed inset-0 z-[70] animate-[rz-scrim_.22s_ease_both] bg-[rgba(10,15,28,.32)]"
            />
            <section
                ref={dialog}
                tabIndex={-1}
                role="dialog"
                aria-modal="true"
                aria-label={t('investor.notices.title')}
                className="fixed inset-y-0 right-0 z-[71] flex w-[88%] max-w-[352px] animate-[rz-slide_.28s_cubic-bezier(.22,.61,.36,1)_both] flex-col bg-[#f4f7fc] shadow-[-18px_0_44px_-10px_rgba(20,45,95,.34)] lg:w-[380px] lg:max-w-none dark:bg-rz-page"
            >
                <header className="flex shrink-0 items-center gap-[9px] border-b border-rz-border bg-rz-surface px-4 pt-[calc(env(safe-area-inset-top)+20px)] pb-3.5">
                    <div className="flex min-w-0 flex-1 items-center gap-2">
                        <h2 className="text-lg font-bold text-rz-ink">
                            {t('investor.notices.title')}
                        </h2>
                        {inbox !== null && inbox.unread > 0 && (
                            <span
                                aria-label={t('investor.notices.unread_count', {
                                    count: inbox.unread,
                                })}
                                className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[10px] bg-[#1e3aff] px-[5px] text-[10.5px] font-bold text-white"
                            >
                                {inbox.unread}
                            </span>
                        )}
                    </div>
                    {inbox?.actions.read_all && (
                        <button
                            type="button"
                            onClick={() =>
                                void readAll(
                                    inbox.actions.read_all as RouteAction,
                                )
                            }
                            className="text-xs font-semibold text-[#1e3aff] dark:text-rz-accent-app-text"
                        >
                            {t('investor.notices.mark_all')}
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label={t('investor.notices.close')}
                        className="size-8 shrink-0 rounded-[10px] bg-[#f1f4f9] text-[15px] text-rz-secondary dark:bg-rz-surface-muted"
                    >
                        ✕
                    </button>
                </header>
                <div className="rz-scroll flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto p-3.5">
                    {failed ? (
                        <div role="alert" className="py-8 text-center">
                            <p className="text-[13px] text-rz-secondary">
                                {t('investor.notices.failed')}
                            </p>
                            <button
                                type="button"
                                onClick={() => void load()}
                                className="mt-3 text-[13px] font-semibold text-rz-accent-app-text"
                            >
                                {t('investor.notices.retry')}
                            </button>
                        </div>
                    ) : inbox === null ? (
                        <div
                            aria-busy="true"
                            aria-label={t('investor.notices.loading')}
                            className="flex flex-col gap-2.5"
                        >
                            {[0, 1, 2].map((row) => (
                                <span
                                    key={row}
                                    className="h-[72px] animate-pulse rounded-2xl border border-rz-border bg-rz-surface"
                                />
                            ))}
                        </div>
                    ) : inbox.notices.length === 0 ? (
                        <p className="py-8 text-center text-[13px] text-rz-secondary">
                            {t('investor.notices.empty')}
                        </p>
                    ) : (
                        inbox.notices.map((notice) => {
                            const tone = TONES[notice.kind];

                            return (
                                <button
                                    key={notice.id}
                                    type="button"
                                    onClick={() => void open(notice)}
                                    className="relative flex w-full shrink-0 items-start gap-3 overflow-hidden rounded-2xl border border-rz-border bg-rz-surface py-[13px] pr-[13px] pl-3.5 text-left"
                                >
                                    <span
                                        aria-hidden
                                        className={cn(
                                            'absolute inset-y-0 left-0 w-[3px]',
                                            tone.bar,
                                            notice.read && 'opacity-0',
                                        )}
                                    />
                                    <span
                                        className={cn(
                                            'flex size-[38px] shrink-0 items-center justify-center rounded-[10px]',
                                            tone.tile,
                                        )}
                                    >
                                        <svg
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            aria-hidden
                                            className="size-[18px]"
                                        >
                                            {tone.icon}
                                        </svg>
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="flex items-center justify-end gap-1.5">
                                            <time
                                                dateTime={notice.created_at}
                                                title={formatDateTime(
                                                    notice.created_at,
                                                    locale,
                                                )}
                                                className="text-[10.5px] whitespace-nowrap text-rz-secondary"
                                            >
                                                {noticeTime(notice.created_at)}
                                            </time>
                                            {!notice.read && (
                                                <span
                                                    aria-label={t(
                                                        'investor.notices.unread',
                                                    )}
                                                    className={cn(
                                                        'size-[7px] shrink-0 rounded-full',
                                                        tone.bar,
                                                    )}
                                                />
                                            )}
                                        </span>
                                        <span className="mt-px block text-[13px] leading-[1.35] font-semibold text-rz-ink">
                                            {notice.kind ===
                                            'platform.announcement'
                                                ? notice.facts.subject
                                                : t(
                                                      `investor.notices.${notice.kind}.title`,
                                                  )}
                                        </span>
                                        <span className="mt-[3px] block text-xs leading-normal text-rz-secondary">
                                            {body(notice, t, locale, audience)}
                                        </span>
                                    </span>
                                </button>
                            );
                        })
                    )}
                </div>
            </section>
        </>
    );
}

type NoticeAudience = 'investor' | 'business' | 'auditor';

const VERIFIED_BODY = {
    investor: 'investor.notices.verification.approved.body',
    business: 'investor.notices.verification.approved.body_business',
    auditor: 'investor.notices.verification.approved.body_auditor',
} as const;

type JobOfferedFacts = Extract<
    InvestorNotice,
    { kind: 'auditor.job_offered' }
>['facts'];

/** An open offer's sentence, by the job's type. */
const JOB_OFFERED_BODY = {
    flash: 'investor.notices.auditor.job_offered.body_flash',
    routine: 'investor.notices.auditor.job_offered.body_routine',
    statement_review:
        'investor.notices.auditor.job_offered.body_statement_review',
} as const satisfies Record<JobOfferedFacts['type'], MessageCode>;

/** The job's type as a settled offer names it. */
const JOB_OFFERED_TYPE = {
    flash: 'investor.notices.auditor.job_offered.type.flash',
    routine: 'investor.notices.auditor.job_offered.type.routine',
    statement_review:
        'investor.notices.auditor.job_offered.type.statement_review',
} as const satisfies Record<JobOfferedFacts['type'], MessageCode>;

/** A settled offer's sentence, by how it turned out. */
const JOB_OFFERED_SETTLED = {
    accepted: 'investor.notices.auditor.job_offered.accepted',
    declined: 'investor.notices.auditor.job_offered.declined',
    expired: 'investor.notices.auditor.job_offered.expired',
    withdrawn: 'investor.notices.auditor.job_offered.withdrawn',
} as const satisfies Record<
    Exclude<NonNullable<JobOfferedFacts['outcome']>, 'open'>,
    MessageCode
>;

function body(
    notice: InvestorNotice,
    t: ReturnType<typeof useTranslation>['t'],
    locale: string,
    audience: NoticeAudience,
): string {
    switch (notice.kind) {
        case 'wallet.deposit_received':
            return t('investor.notices.wallet.deposit_received.body', {
                amount: formatRwf(notice.facts),
            });
        case 'wallet.payout_received':
            return t('investor.notices.wallet.payout_received.body', {
                net: formatRwf(notice.facts),
                gross: formatRwf({
                    currency: notice.facts.currency,
                    amount: notice.facts.gross,
                }),
                fee: formatRwf({
                    currency: notice.facts.currency,
                    amount: notice.facts.fee,
                }),
                title: notice.facts.title,
                instalments: notice.facts.instalments,
            });
        case 'market.units_bought':
            return t('investor.notices.market.units_bought.body', {
                count: Number(notice.facts.units),
                amount: formatRwf(notice.facts),
                title: notice.facts.title,
            });
        case 'market.units_sold':
            return t('investor.notices.market.units_sold.body', {
                count: Number(notice.facts.units),
                amount: formatRwf(notice.facts),
                fee: formatRwf({
                    currency: notice.facts.currency,
                    amount: notice.facts.fee,
                }),
                title: notice.facts.title,
            });
        case 'market.listing_cancelled':
            return t(
                notice.facts.by !== 'halt'
                    ? 'investor.notices.market.listing_cancelled.body'
                    : notice.facts.scope === 'market'
                      ? 'investor.notices.market.listing_cancelled.body_halt_market'
                      : 'investor.notices.market.listing_cancelled.body_halt',
                {
                    count: Number(notice.facts.units),
                    title: notice.facts.title,
                    reason: notice.facts.reason,
                },
            );
        case 'market.reservation_released':
            return t(
                notice.facts.scope === 'market'
                    ? 'investor.notices.market.reservation_released.body_market'
                    : 'investor.notices.market.reservation_released.body',
                {
                    count: Number(notice.facts.units),
                    title: notice.facts.title,
                    reason: notice.facts.reason,
                },
            );
        case 'market.resale_reopened':
            return notice.facts.title === ''
                ? t('investor.notices.market.resale_reopened.body_market', {
                      reason: notice.facts.reason,
                  })
                : t('investor.notices.market.resale_reopened.body', {
                      title: notice.facts.title,
                      reason: notice.facts.reason,
                  });
        case 'wallet.withdrawal_sent':
            return t('investor.notices.wallet.withdrawal_sent.body', {
                amount: formatRwf({
                    currency: notice.facts.currency,
                    amount: notice.facts.received,
                }),
                account: notice.facts.account,
            });
        case 'wallet.deposit_failed':
            return t('investor.notices.wallet.deposit_failed.body', {
                amount: formatRwf(notice.facts),
            });
        case 'wallet.withdrawal_returned':
            return t('investor.notices.wallet.withdrawal_returned.body', {
                amount: formatRwf(notice.facts),
                account: notice.facts.account,
            });
        case 'primary.refunded':
            return t('investor.notices.primary.refunded.body', {
                amount: formatRwf(notice.facts),
                business: notice.facts.business,
            });
        case 'primary.raise_funded':
            return t('investor.notices.primary.raise_funded.body', {
                business: notice.facts.business,
                amount: formatRwf(notice.facts),
                count: Number(notice.facts.units),
            });
        case 'primary.commitment_confirmed':
            return t('investor.notices.primary.commitment_confirmed.body', {
                business: notice.facts.business,
                count: Number(notice.facts.units),
                amount: formatRwf(notice.facts),
                rate: (Number(notice.facts.fee_rate_bps) / 100).toFixed(1),
                reference: notice.facts.reference,
            });
        case 'primary.automatic_commitment':
            return t('investor.notices.primary.automatic_commitment.body', {
                business: notice.facts.business,
                count: Number(notice.facts.units),
                amount: formatRwf(notice.facts),
                label: notice.facts.label,
                term: Number(notice.facts.term_months),
                rate: notice.facts.rate_pct,
            });
        case 'primary.automatic_standby':
            return t('investor.notices.primary.automatic_standby.body', {
                business: notice.facts.business,
                count: Number(notice.facts.units),
                amount: formatRwf(notice.facts),
            });
        case 'wallet.budget_reminder':
            return t('investor.notices.wallet.budget_reminder.body', {
                gap: formatRwf({ currency: 'RWF', amount: notice.facts.gap }),
                budget: formatRwf({
                    currency: 'RWF',
                    amount: notice.facts.budget,
                }),
            });
        case 'primary.holding_issued':
            return t('investor.notices.primary.holding_issued.body', {
                business: notice.facts.business,
                count: Number(notice.facts.units),
                amount: formatRwf(notice.facts),
                maturity: formatRwf({
                    currency: 'RWF',
                    amount: notice.facts.maturity_value,
                }),
                date: formatDate(
                    `${notice.facts.maturity_date}T00:00:00+02:00`,
                    locale,
                ),
            });
        case 'business.raise_opened':
            return t('investor.notices.business.raise_opened.body', {
                title: notice.facts.title,
            });
        case 'business.raise_refresh_due':
            return t('investor.notices.business.raise_refresh_due.body', {
                title: notice.facts.title,
            });
        case 'business.raise_funded':
            return t('investor.notices.business.raise_funded.body', {
                title: notice.facts.title,
                principal: formatRwf({
                    currency: 'RWF',
                    amount: notice.facts.principal,
                }),
            });
        case 'business.disbursement_sent':
            // A payout opened before the BRS v2.0 platform fee carries no fee facts.
            if (
                notice.facts.principal !== undefined &&
                notice.facts.platform_fee !== undefined &&
                notice.facts.platform_fee !== '0'
            ) {
                return t(
                    'investor.notices.business.disbursement_sent.body_fee',
                    {
                        amount: formatRwf(notice.facts),
                        title: notice.facts.title,
                        account: notice.facts.account,
                        principal: formatRwf({
                            currency: 'RWF',
                            amount: notice.facts.principal,
                        }),
                        fee: formatRwf({
                            currency: 'RWF',
                            amount: notice.facts.platform_fee,
                        }),
                    },
                );
            }

            return t('investor.notices.business.disbursement_sent.body', {
                amount: formatRwf(notice.facts),
                title: notice.facts.title,
                account: notice.facts.account,
            });
        case 'primary.flash_audit_red_flag':
            return t(
                notice.facts.outcome === 'no_access'
                    ? 'investor.notices.primary.flash_audit_red_flag.body_no_access'
                    : 'investor.notices.primary.flash_audit_red_flag.body',
                { business: notice.facts.business },
            );
        case 'primary.report_published':
            return t('investor.notices.primary.report_published.body', {
                business: notice.facts.business,
                month: formatMonthYearLong(
                    `${notice.facts.period}-01T00:00:00+02:00`,
                    locale,
                ),
                partner: notice.facts.partner,
            });
        case 'verification.rejected':
            return t('investor.notices.verification.rejected.body', {
                reason: notice.facts.reason,
            });
        case 'verification.approved':
            return t(VERIFIED_BODY[audience]);
        case 'verification.submitted':
            return t('investor.notices.verification.submitted.body');
        case 'role.application_submitted':
            if (notice.facts.role === 'institution') {
                return t(
                    'investor.notices.role.application_submitted.body_institution',
                    { company: notice.facts.company ?? '' },
                );
            }

            return notice.facts.role === 'business'
                ? t(
                      'investor.notices.role.application_submitted.body_business',
                      {
                          company: notice.facts.company ?? '',
                      },
                  )
                : t('investor.notices.role.application_submitted.body_auditor');
        case 'role.application_returned':
            return t('investor.notices.role.application_returned.body', {
                items: notice.facts.items.map((item) => item.label).join(', '),
            });
        case 'role.application_approved':
            if (notice.facts.role === 'institution') {
                return t(
                    'investor.notices.role.application_approved.body_institution',
                    { company: notice.facts.company ?? '' },
                );
            }

            return notice.facts.role === 'business'
                ? t(
                      'investor.notices.role.application_approved.body_business',
                      {
                          company: notice.facts.company ?? '',
                      },
                  )
                : t('investor.notices.role.application_approved.body_auditor');
        case 'role.application_rejected':
            return t('investor.notices.role.application_rejected.body', {
                note: notice.facts.note,
            });
        case 'security.password_changed':
            return t('investor.notices.security.password_changed.body');
        case 'security.new_device':
            return t('investor.notices.security.new_device.body', {
                device: notice.facts.device,
            });
        case 'security.payout_account_linked':
            return t('investor.notices.security.payout_account_linked.body', {
                account: notice.facts.account,
            });
        case 'security.payout_account_unlinked':
            return t('investor.notices.security.payout_account_unlinked.body', {
                account: notice.facts.account,
            });
        case 'business.deposit_received':
            return t('investor.notices.business.deposit_received.body', {
                amount: formatRwf(notice.facts),
            });
        case 'business.application_approved':
            return t('investor.notices.business.application_approved.body', {
                title: notice.facts.title,
                amount: formatRwf(notice.facts),
                months: notice.facts.term_months,
            });
        case 'business.application_closed':
            return t('investor.notices.business.application_closed.body', {
                title: notice.facts.title,
                amount: formatRwf(notice.facts),
            });
        case 'business.repayment_received':
            return t('investor.notices.business.repayment_received.body', {
                amount: formatRwf(notice.facts),
                title: notice.facts.title,
                instalments: notice.facts.instalments,
            });
        case 'business.withdrawal_sent':
            return t('investor.notices.business.withdrawal_sent.body', {
                amount: formatRwf({
                    currency: notice.facts.currency,
                    amount: notice.facts.received,
                }),
                account: notice.facts.account,
            });
        case 'business.withdrawal_returned':
            return t('investor.notices.business.withdrawal_returned.body', {
                amount: formatRwf(notice.facts),
                account: notice.facts.account,
            });
        case 'business.report_sealed':
            return notice.facts.due_at === null
                ? t('investor.notices.business.report_sealed.body', {
                      auditor: notice.facts.auditor,
                  })
                : t('investor.notices.business.report_sealed.body_due', {
                      auditor: notice.facts.auditor,
                      time: formatDateTime(notice.facts.due_at, locale),
                  });
        case 'business.report_review_closing':
            return t('investor.notices.business.report_review_closing.body', {
                time: formatDateTime(notice.facts.due_at, locale),
            });
        case 'business.reporting_window_open':
            return t('investor.notices.business.reporting_window_open.body', {
                month: formatMonthYearLong(
                    `${notice.facts.period}-01T00:00:00+02:00`,
                    locale,
                ),
                date: formatDate(notice.facts.closes_at, locale),
            });
        case 'business.readiness_stage_changed':
            return t('investor.notices.business.readiness_stage_changed.body', {
                stage: t(
                    `business.readiness.stage.${notice.facts.stage}` as 'business.readiness.stage.0',
                ),
                previous: t(
                    `business.readiness.stage.${notice.facts.previous}` as 'business.readiness.stage.0',
                ),
                month: formatMonthYearLong(
                    `${notice.facts.period}-01T00:00:00+02:00`,
                    locale,
                ),
            });
        case 'business.readiness_requirement_due':
        case 'business.readiness_requirement_closing':
        case 'business.readiness_requirement_overdue':
            return t(`investor.notices.${notice.kind}.body`, {
                requirement: t(
                    `business.readiness.requirement.${notice.facts.code}.title`,
                ),
                date: formatDate(
                    `${notice.facts.due_on}T00:00:00+02:00`,
                    locale,
                ),
            });
        case 'business.visit_ready_open':
            return t('investor.notices.business.visit_ready_open.body', {
                date: formatDate(notice.facts.due_on, locale),
                items: notice.facts.items,
            });
        case 'business.visit_ready_reminder':
            return t('investor.notices.business.visit_ready_reminder.body', {
                date: formatDate(notice.facts.due_on, locale),
                open: notice.facts.open,
                items: notice.facts.items,
            });
        case 'auditor.accreditation_approved':
            return t('investor.notices.auditor.accreditation_approved.body', {
                licence: notice.facts.licence,
                date: formatDate(notice.facts.expires_on, locale),
            });
        case 'auditor.accreditation_rejected':
            return t('investor.notices.auditor.accreditation_rejected.body', {
                reason: notice.facts.reason,
            });
        case 'platform.announcement':
            return notice.facts.body;
        case 'support.complaint_acknowledged':
        case 'support.complaint_answered':
        case 'support.complaint_resolved':
            return t(`investor.notices.${notice.kind}.body`, {
                reference: notice.facts.reference,
            });
        case 'auditor.accreditation_renewal_due':
            return t(
                'investor.notices.auditor.accreditation_renewal_due.body',
                {
                    licence: notice.facts.licence,
                    date: formatDate(notice.facts.expires_on, locale),
                },
            );
        case 'auditor.report_reminder':
            return t(
                notice.facts.kind === 'monthly'
                    ? 'investor.notices.auditor.report_reminder.body_monthly'
                    : 'investor.notices.auditor.report_reminder.body_flash',
                {
                    business: notice.facts.business,
                    month:
                        notice.facts.period === ''
                            ? ''
                            : formatMonthYearLong(
                                  `${notice.facts.period}-01`,
                                  locale,
                              ),
                    date: formatDate(notice.facts.due_at, locale),
                },
            );
        case 'auditor.job_offered': {
            const outcome = notice.facts.outcome ?? 'open';
            const facts = {
                business: notice.facts.business,
                location: notice.facts.location,
                time: formatDateTime(notice.facts.accept_by, locale),
            };

            /* Once the offer is settled the notice says how, not "accept by" a time gone by (#587). */
            return outcome === 'open'
                ? t(JOB_OFFERED_BODY[notice.facts.type], facts)
                : t(JOB_OFFERED_SETTLED[outcome], {
                      ...facts,
                      job: t(JOB_OFFERED_TYPE[notice.facts.type]),
                  });
        }
        case 'business.waitlist_joined':
        case 'business.waitlist_rescheduled':
        case 'business.waitlist_released':
            return t(`investor.notices.${notice.kind}.body`, {
                date: formatDate(
                    `${notice.facts.expected_start_on}T00:00:00+02:00`,
                    locale,
                ),
            });
        case 'business.raise_cancelled_missed_final':
            return t(
                'investor.notices.business.raise_cancelled_missed_final.body',
                {
                    title: notice.facts.title,
                    committed: formatRwf({
                        currency: 'RWF',
                        amount: notice.facts.committed,
                    }),
                },
            );
        case 'business.raise_expired':
            return t('investor.notices.business.raise_expired.body', {
                title: notice.facts.title,
                committed: formatRwf({
                    currency: 'RWF',
                    amount: notice.facts.committed,
                }),
                target: formatRwf({
                    currency: 'RWF',
                    amount: notice.facts.target,
                }),
            });
    }
}
