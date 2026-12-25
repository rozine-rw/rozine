import type { ReactNode } from 'react';
import type { AdminFrameSection } from '@/types/admin';

/**
 * The design's 16px sidebar glyphs (S5233–5257), drawn in `currentColor` at stroke 1.8. The Phase 2
 * sections have no design glyph; theirs follow the same grid and stroke.
 */
export const GLYPHS: Record<AdminFrameSection, ReactNode> = {
    notes: (
        <>
            <rect x="5" y="3" width="14" height="18" rx="2.5" />
            <path d="M9 8h6M9 12h6M9 16h6" strokeLinecap="round" />
        </>
    ),
    primary_market: (
        <path
            d="M3 17l5-5 4 3 8-8"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    ),
    secondary_market: (
        <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
    ),
    market_balance: (
        <>
            <path d="M12 4v16M5 20h14" strokeLinecap="round" />
            <path
                d="M4 8h16M6 8l-3 6a3 3 0 0 0 6 0Zm12 0-3 6a3 3 0 0 0 6 0Z"
                strokeLinejoin="round"
            />
        </>
    ),
    risk: (
        <>
            <path
                d="M12 3 20 6v5c0 5-4 8-8 10-4-2-8-5-8-10V6Z"
                strokeLinejoin="round"
            />
            <path d="M12 8.5v4M12 15.5v.5" strokeLinecap="round" />
        </>
    ),
    compliance: (
        <>
            <path
                d="M12 3 20 6v5c0 5-4 8-8 10-4-2-8-5-8-10V6Z"
                strokeLinejoin="round"
            />
            <path
                d="M9 12l2 2 4-4"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </>
    ),
    payments: (
        <>
            <rect x="3" y="6" width="18" height="12" rx="2.5" />
            <path d="M3 10h18" />
        </>
    ),
    ratings: (
        <path
            d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9Z"
            strokeLinejoin="round"
        />
    ),
    deferrals: (
        <>
            <path d="M4 12a8 8 0 1 0 2.3-5.6" strokeLinecap="round" />
            <path d="M4 4v4h4" strokeLinecap="round" strokeLinejoin="round" />
        </>
    ),
    plus: (
        <path
            d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9Z"
            strokeLinejoin="round"
        />
    ),
    finance: (
        <path
            d="M12 3v18M8 7h6a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h7"
            strokeLinecap="round"
        />
    ),
    messaging: (
        <>
            <path d="M4 5h16v11H9l-5 4Z" strokeLinejoin="round" />
            <path d="M8 9h8M8 12h5" strokeLinecap="round" />
        </>
    ),
    academies: (
        <>
            <path d="M2 9l10-5 10 5-10 5Z" strokeLinejoin="round" />
            <path d="M6 11v5c3 2 9 2 12 0v-5" strokeLinecap="round" />
        </>
    ),
    app_control: (
        <>
            <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
            <circle cx="9" cy="7" r="1.8" />
            <circle cx="15" cy="12" r="1.8" />
            <circle cx="8" cy="17" r="1.8" />
        </>
    ),
    engines: (
        <>
            <circle cx="12" cy="12" r="3.2" />
            <path
                d="M12 4.5V7M12 17v2.5M4.5 12H7M17 12h2.5M6.7 6.7l1.8 1.8M15.5 15.5l1.8 1.8M17.3 6.7l-1.8 1.8M8.5 15.5l-1.8 1.8"
                strokeLinecap="round"
            />
        </>
    ),
    policies: (
        <>
            <circle cx="12" cy="12" r="3.5" />
            <path
                d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"
                strokeLinecap="round"
            />
        </>
    ),
    raise_flow: (
        <path
            d="M3 17l5-5 4 4 8-8M15 8h5v5"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    ),
    personal_data: (
        <>
            <rect x="5" y="10" width="14" height="10" rx="2.2" />
            <path d="M8.5 10V7.5a3.5 3.5 0 0 1 7 0V10" strokeLinecap="round" />
            <path d="M12 14v2.5" strokeLinecap="round" />
        </>
    ),
    sandbox_measures: (
        <>
            <path d="M4 20h16" strokeLinecap="round" />
            <path d="M7 16v-5M12 16V6M17 16v-8" strokeLinecap="round" />
        </>
    ),
    map_perks: (
        <>
            <path
                d="M12 21s-6-5.4-6-10a6 6 0 1 1 12 0c0 4.6-6 10-6 10Z"
                strokeLinejoin="round"
            />
            <circle cx="12" cy="11" r="2.2" />
        </>
    ),
    system_health: (
        <path
            d="M3 12h4l2-5 4 10 2-5h6"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    ),
    tasks: (
        <>
            <path
                d="M4 6.5l1.5 1.5L8 5M4 12.5 5.5 14 8 11M4 18.5 5.5 20 8 17"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path d="M12 7h8M12 13h8M12 19h8" strokeLinecap="round" />
        </>
    ),
    today: (
        <>
            <rect x="3" y="3" width="8" height="8" rx="2" />
            <rect x="13" y="3" width="8" height="5" rx="2" />
            <rect x="13" y="10" width="8" height="11" rx="2" />
            <rect x="3" y="13" width="8" height="8" rx="2" />
        </>
    ),
    businesses: (
        <>
            <rect x="4" y="4" width="9" height="16" rx="1.5" />
            <path d="M13 9h7v11h-7" />
        </>
    ),
    investors: (
        <>
            <circle cx="9" cy="8" r="3.2" />
            <path d="M3 19c0-3 3-4.5 6-4.5s6 1.5 6 4.5" />
            <path d="M16 6a3 3 0 0 1 0 6M18 19c0-2-1-3.3-2.5-4" />
        </>
    ),
    auditors: (
        <>
            <path
                d="M12 3 20 6v5c0 5-4 8-8 10-4-2-8-5-8-10V6Z"
                strokeLinejoin="round"
            />
            <path
                d="M9.5 11.5l2 2 3.5-3.6"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </>
    ),
    applications: (
        <>
            <path d="M9 7h6M9 11h6M9 15h3" strokeLinecap="round" />
            <rect x="5" y="3" width="14" height="18" rx="2.5" />
        </>
    ),
    disbursements: (
        <>
            <rect x="3" y="6" width="18" height="12" rx="2.5" />
            <path d="M3 10h18" />
        </>
    ),
    repayments: (
        <>
            <rect x="3" y="6" width="18" height="12" rx="2.5" />
            <path
                d="M8 12h8M13 9l3 3-3 3"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </>
    ),
    arrears: (
        <>
            <circle cx="12" cy="12" r="8" />
            <path
                d="M12 8v4.5l3 2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </>
    ),
    book: (
        <>
            <rect x="4" y="4" width="16" height="16" rx="2.5" />
            <path d="M8 15v-3M12 15V9M16 15v-5" strokeLinecap="round" />
        </>
    ),
    exceptions: (
        <>
            <path d="M12 4 21 19H3Z" strokeLinejoin="round" />
            <path d="M12 10v4M12 16.5v.5" strokeLinecap="round" />
        </>
    ),
    reconciliation: (
        <>
            <path d="M12 4v16M5 20h14" strokeLinecap="round" />
            <path
                d="M4 8h16M6.5 8 4 14h5ZM17.5 8 15 14h5Z"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </>
    ),
    coverage: (
        <>
            <path
                d="M12 21s6-5.6 6-10.5a6 6 0 0 0-12 0C6 15.4 12 21 12 21Z"
                strokeLinejoin="round"
            />
            <circle cx="12" cy="10.5" r="2.2" />
        </>
    ),
    users: (
        <>
            <circle cx="12" cy="8" r="3.4" />
            <path
                d="M5 20c.6-3.4 3.4-5.2 7-5.2s6.4 1.8 7 5.2"
                strokeLinecap="round"
            />
        </>
    ),
    institutions: (
        <>
            <path d="M3 10 12 4l9 6" strokeLinejoin="round" />
            <path
                d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"
                strokeLinecap="round"
            />
        </>
    ),
    access_requests: (
        <>
            <circle cx="10" cy="8" r="3.2" />
            <path
                d="M4 19c.8-3 3.2-4.6 6-4.6 1.2 0 2.3.3 3.2.8M18 13v6M15 16h6"
                strokeLinecap="round"
            />
        </>
    ),
    complaints: (
        <path
            d="M21 11.5a8.5 8.5 0 0 1-12.4 7.55L3.5 20.5l1.45-5.05A8.5 8.5 0 1 1 21 11.5Z"
            strokeLinejoin="round"
        />
    ),
    mail_testers: (
        <>
            <rect x="3" y="5" width="18" height="14" rx="2.5" />
            <path
                d="m4 7 8 6 8-6"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </>
    ),
    audits: (
        <>
            <circle cx="12" cy="13" r="7.5" />
            <path d="M12 9.5V13l2.5 1.5M10 3h4" strokeLinecap="round" />
        </>
    ),
    reports: (
        <>
            <path d="M6 3h8l4 4v14H6Z" strokeLinejoin="round" />
            <path
                d="M14 3v4h4M9 17v-3M12 17v-5M15 17v-2"
                strokeLinecap="round"
            />
        </>
    ),
    ledger: (
        <path
            d="M12 3v18M8 7h6a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h7"
            strokeLinecap="round"
        />
    ),
    staff: (
        <>
            <rect x="3" y="4" width="18" height="16" rx="2.5" />
            <circle cx="9" cy="10" r="2.2" />
            <path
                d="M5.5 16c.6-1.7 2-2.4 3.5-2.4s2.9.7 3.5 2.4M15 9h4M15 13h3"
                strokeLinecap="round"
            />
        </>
    ),
    events: (
        <>
            <rect x="5" y="3" width="14" height="18" rx="2" />
            <path d="M9 8h6M9 12h6M9 16h4" strokeLinecap="round" />
        </>
    ),
};

/**
 * The console's navigation, grouped by the work it serves (Erastus, 3 Dec 2026): Operations for the
 * queues and decisions, People for every account, Money & markets, then the Platform itself. Sections whose screens are not wired
 * yet still appear: their link opens the frame with an empty state. Pages the design's sidebar does
 * not name light the entry they sit under (see LIT_BY): Payments for disbursements, repayments and
 * the ledger; Notes for the book; Risk Center for exceptions; Finance for reconciliation; Auditors
 * for partner coverage; Compliance for complaints. Staging mail testers is a staging-only tool the server sends to whoever may
 * manage it.
 */
export const GROUPS: {
    group: 'operations' | 'people' | 'money' | 'platform' | null;
    items: AdminFrameSection[];
}[] = [
    { group: null, items: ['today', 'tasks'] },
    {
        group: 'operations',
        items: [
            'applications',
            'audits',
            'reports',
            'risk',
            'compliance',
            'personal_data',
        ],
    },
    {
        group: 'people',
        items: [
            'users',
            'businesses',
            'investors',
            'institutions',
            'auditors',
            'access_requests',
        ],
    },
    {
        group: 'money',
        items: [
            'notes',
            'primary_market',
            'market_balance',
            'secondary_market',
            'map_perks',
            'raise_flow',
            'sandbox_measures',
            'payments',
            'ratings',
            'deferrals',
            'plus',
            'finance',
        ],
    },
    {
        group: 'platform',
        items: [
            'messaging',
            'academies',
            'app_control',
            'engines',
            'policies',
            'staff',
            'events',
            'system_health',
            'mail_testers',
        ],
    },
];

/** Pages that sit under a sidebar entry with another name. */
export const LIT_BY: Partial<Record<AdminFrameSection, AdminFrameSection>> = {
    disbursements: 'payments',
    repayments: 'payments',
    ledger: 'payments',
    book: 'notes',
    exceptions: 'risk',
    arrears: 'risk',
    reconciliation: 'finance',
    coverage: 'auditors',
    complaints: 'compliance',
};

/**
 * Pages a sidebar entry holds beyond its own, offered as a row of links at the top of each of them,
 * so a queue the design's sidebar does not name is still one click away (staging audit, 27 Nov
 * 2026): the disbursement queue, repayments and the ledger under Payments, reconciliation under Finance and
 * complaints under Users. Only the links the server sends appear.
 */
export const SUB_PAGES: Partial<
    Record<AdminFrameSection, AdminFrameSection[]>
> = {
    payments: ['disbursements', 'repayments', 'ledger'],
    risk: ['arrears'],
    finance: ['reconciliation'],
    users: ['complaints'],
};
