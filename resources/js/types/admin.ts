import type { FlashVisit } from './auditor';
import type { BusinessRating, NoteStatus, ProspectusGate } from './business';
import type { InvestorNotice } from './investor';
import type { Money } from './money';
import type {
    RoleApplicationCompany,
    RoleApplicationDocument,
    RoleApplicationInstitution,
    RoleApplicationPerson,
    RoleApplicationReview,
} from './role-application';
import type { RouteAction, RouteLink } from './routing';
import type {
    AllocationKind,
    C3PreviewOutcome,
    ComponentAmounts,
    KigaliDate,
    Pagination,
    ProviderOutcome,
    ProviderOutcomeState,
    Receipt,
    ServicingState,
} from './settlement';

/**
 * Admin console page contracts (Phase 1B, crosswalk MVP-ADMIN-SCR-01..09). Every figure, count,
 * percentage, state and permission is a server fact; the console formats and arranges it and never
 * decides anything. `actions` carry only what the server allows this staff member to do right now
 * (contract §4 `allowed_actions`); the server rechecks every command.
 */

/** The console screens built for the MVP. Reconciliation, Book, Exceptions, Partners and Reports follow. */
export type AdminSection =
    | 'today'
    | 'applications'
    | 'disbursements'
    | 'repayments'
    | 'businesses'
    | 'investors'
    | 'auditors'
    | 'staff'
    | 'ledger'
    | 'events';

export type StaffRole =
    | 'founder'
    | 'analyst'
    | 'supervisor'
    | 'approver'
    | 'compliance'
    | 'treasury'
    | 'superadmin';

/** The signed-in operator. Privileged staff accounts are separate from Party logins (CFG-01). */
export type StaffViewer = {
    id: string;
    name: string;
    email: string;
    initials: string;
    role: StaffRole;
};

/**
 * Phase 2 screens a server may add to the frame (MVP-ADMIN-SCR-04/05/06/07/10). They are optional
 * nav entries rather than `AdminSection` members, so no existing page has to send them: the sidebar
 * shows one only when its link is sent.
 */
export type AdminOptionalSection =
    | 'tasks'
    | 'audits'
    | 'arrears'
    | 'book'
    | 'exceptions'
    | 'reconciliation'
    | 'coverage'
    | 'complaints'
    | 'market_balance'
    | 'reports'
    | 'mail_testers'
    | 'map_perks'
    | 'raise_flow'
    | 'sandbox_measures'
    | 'personal_data'
    | 'access_requests'
    | 'users'
    | 'institutions'
    | AdminPendingSection;

/**
 * Design sections the console shows before their screens are wired: each opens the console frame
 * with its title and an empty state, so the sidebar matches the design while the work lands.
 */
export type AdminPendingSection =
    | 'notes'
    | 'primary_market'
    | 'secondary_market'
    | 'reports'
    | 'risk'
    | 'compliance'
    | 'payments'
    | 'ratings'
    | 'deferrals'
    | 'plus'
    | 'finance'
    | 'messaging'
    | 'academies'
    | 'app_control'
    | 'engines'
    | 'policies'
    | 'system_health';

export type AdminPendingSectionProps = AdminFrameShellProps & {
    /** A pending design section, or a designed screen whose live data is still being wired. */
    section:
        | AdminPendingSection
        | 'today'
        | 'businesses'
        | 'auditors'
        | 'staff'
        | 'events';
    /** Policies only: each rule the platform enforces, under its design tab. */
    rules?: PolicyRule[];
    /** Policies only: the settings the founders approve changes to, and recent decisions. */
    policy_changes?: PolicyChangeBoard;
    /** A KPI tile's figure by its design key, where the server reads one (Finance). */
    figures?: Partial<Record<string, Money>>;
    /** Finance only, for whoever may read the ledger: each fee stream and who pays it. */
    streams?: FinanceStream[];
    /** Finance only: every raise paid out, by the fee it paid, the ones that paid none last. */
    raises?: RaisedAt[];
    /** Finance only: the window of Kigali dates `Y-m-d` every figure covers; null ends are open. */
    period?: { from: string | null; to: string | null };
    /** Finance only: what Rozine earned each month, oldest first, the latest twelve at most. */
    months?: (EarnedSplit & { month: string })[];
    /** Finance only: what Rozine earned from each Business; a null id is what Investors paid directly. */
    businesses?: (EarnedSplit & {
        business_id: string | null;
        name: string | null;
    })[];
    /** Finance only: one page of every charge behind the figures, newest first. */
    charges?: {
        rows: FeeCharge[];
        total: number;
        next: string | null;
        before: string | null;
    };
    /** Finance only: each fee stream Rozine earned, swept and still awaiting the sweep, all time. */
    sweep?: FeeSweepRow[];
    /** Finance only: what Rozine owes each Audit Partner, and Treasury's hold on it. */
    partner_pay?: PartnerPayRow[];
    /** Engines and Ratings, for underwriters: the engine's settings and the rating scorecard. */
    engine?: EngineRow[];
    /** A KPI tile's count by its design key, where the server reads one (Ratings). */
    counts?: Partial<Record<string, number>>;
    /** Ratings only, for whoever may view Businesses: every Business with a published rating. */
    book?: RatingBookRow[];
    /** App Control only: how much of each sandbox hard limit is used now (SBX-R01). */
    sandbox?: SandboxUsage[];
    /** App Control only: each app, online, with whether each of its features is built. */
    apps?: AppStatus[];
    /** App Control only, for whoever may view Businesses: the Businesses that raised most. */
    content?: AppContentRow[];
    /** Secondary Market only, for Compliance: halts in force and open listings (SEC-R08, SEC-R09). */
    market_oversight?: MarketOversight;
    /** App Control only, for whoever holds `platform.pause`: the finer halts (BRS v4.2 OD-30). */
    platform_pauses?: PlatformPauses;
    /** App Control only, for whoever holds `platform.pause`: the CMA sandbox's feature switches (13 Dec 2026). */
    platform_features?: PlatformFeatures;
    /** App Control only, for whoever holds `consent.documents.record`: the legal texts to publish (16 Dec 2026). */
    legal_texts?: LegalTexts;
};

/** A set of legal texts published together from App Control. */
export type LegalTextKey = 'consent' | 'auditor_terms';

/** One document's version within a set. */
export type LegalTextVersion = {
    kind: 'terms' | 'privacy' | 'disclosures' | 'engagement_terms';
    version: string;
};

/** Each set's versions in this release of the code and live now, and whether publishing would change anything. */
/** One saved version of a legal text, newest first in its history (16 Dec 2026). */
export type LegalTextEntry = {
    id: string;
    version: string;
    body: string;
    note: string;
    saved_by: string;
    saved_at: string;
    published_at: string | null;
};

/** A legal text a Super-admin reads and edits on App Control: its newest wording and its versions. */
export type LegalTextDocument = {
    key:
        | 'terms'
        | 'privacy'
        | 'disclaimers'
        | 'master_services'
        | 'agreed_procedures';
    title: string;
    version: string;
    /** The Markdown wording, the text an edit starts from. */
    body: string;
    /** The wording rendered for reading, raw HTML stripped on the server. */
    html: string;
    /** False while this newest version waits for its set to be published. */
    live: boolean;
    history: LegalTextEntry[];
    /** Where a Super-admin saves an edit; null for everyone else. */
    edit: RouteAction | null;
};

export type LegalTexts = {
    texts: {
        key: LegalTextKey;
        pending: boolean;
        repository: LegalTextVersion[];
        live: LegalTextVersion[];
        documents: LegalTextDocument[];
    }[];
    action: RouteAction;
};

/** A feature the CMA held back from the first sandbox test, switched on or off on App Control. */
export type PlatformFeatureKey =
    | 'platform_fee'
    | 'resale_market'
    | 'automatic_investing'
    | 'concurrent_raises'
    | 'final_month_raise';

/** One change of a feature switch, with its reason and who made it. */
export type PlatformFeatureChange = {
    feature: PlatformFeatureKey;
    enabled: boolean;
    reason: string;
    changed_by: string;
    changed_at: string;
};

/** Every feature switch with whether it is on, the latest changes, and the route a change posts to. */
export type PlatformFeatures = {
    features: {
        feature: PlatformFeatureKey;
        enabled: boolean;
        change: PlatformFeatureChange | null;
    }[];
    history: PlatformFeatureChange[];
    action: RouteAction;
};

/** A switch staff can pause across Rozine, or one business (BRS v4.2 OD-30). */
export type PlatformSwitchKey =
    | 'new_raises'
    | 'sign_ups'
    | 'withdrawals'
    | 'business';

/** One pause, in force while `resumed_at` is null. */
export type PlatformPause = {
    pause_id: string;
    switch: PlatformSwitchKey;
    business_id: string | null;
    business_name: string | null;
    reason: string;
    paused_by: string;
    paused_at: string;
    resume_reason: string | null;
    resumed_by: string | null;
    resumed_at: string | null;
};

/** App Control's finer halts with the route each command posts to. */
export type PlatformPauses = {
    switches: {
        key: Exclude<PlatformSwitchKey, 'business'>;
        pause: (PlatformPause & { resume: RouteAction }) | null;
        pause_action: RouteAction | null;
    }[];
    businesses: (PlatformPause & { resume: RouteAction })[];
    pausable: { business_id: string; name: string }[];
    pause_business: RouteAction;
    history: PlatformPause[];
};

/** A halt in force: the whole market when `note_id` is null, else one note. */
export type MarketHalt = {
    halt_id: string;
    note_id: string | null;
    deal_name: string | null;
    reason: string;
    halted_at: string;
    lift: RouteAction;
};

/** An open resale listing a staff cancel could end, with the note's halt unless it is halted. */
export type MarketListing = {
    listing_id: string;
    note_id: string;
    deal_name: string;
    remaining_units: string;
    price: Money;
    listed_at: string;
    expires_at: string;
    halt_note: RouteAction | null;
    cancel: RouteAction | null;
};

/** An issued note a halt can name, with its halt unless it is halted. */
export type MarketNote = {
    note_id: string;
    deal_name: string;
    halt: RouteAction | null;
};

/** One settled resale trade, with the fee the seller paid on it. */
export type MarketTrade = {
    transfer_id: string;
    note_id: string;
    deal_name: string;
    units: string;
    price: Money;
    gross: Money;
    seller_fee: Money;
    settled_at: string;
};

/** One Kigali day's settled resale trades and their value (QA #867). */
export type MarketTradeDay = { day: string; trades: number; gross: Money };

/**
 * Compliance's controls on the secondary market. `halt` is null while the market is halted.
 * `mode` is how resale runs: switched on, served by UAT's money simulation, or off.
 */
export type MarketOversight = {
    trading: boolean;
    mode: 'live' | 'simulated' | 'off';
    market_halted: boolean;
    halt: RouteAction | null;
    halts: MarketHalt[];
    listings: MarketListing[];
    notes: MarketNote[];
    trades: MarketTrade[];
    trade_count: number;
    fees_collected: Money;
    /** Each day with a trade over the last 30 Kigali days, oldest first. */
    activity: MarketTradeDay[];
};

/** One rated Business in the rating book. */
export type RatingBookRow = {
    key: string;
    business: string;
    sector: string;
    rating: Rating;
};

/** One engine setting under its design tab, with the rule set version it comes from. */
export type EngineRow = {
    tab: string;
    key:
        | 'target_dscr'
        | 'minimum_dscr'
        | 'repeat_monthly_dscr'
        | 'min_principal'
        | 'max_principal'
        | 'issuance_unit'
        | 'first_issue_months'
        | 'repeat_issue_months'
        | 'tenors'
        | 'rate_band'
        | 'platform_fee'
        | 'cpa_share'
        | 'coverage'
        | 'cfads_margin'
        | 'nocf_stability'
        | 'positive_months'
        | 'history_depth'
        | 'conduct'
        | 'new_issuer_conduct'
        | 'instalment_conduct'
        | 'report_conduct'
        | 'adverse_conduct_cap'
        | 'default_cap'
        | 'strong'
        | 'stable'
        | 'weak'
        | 'distressed';
    value: string;
    source: string;
};

export type AppContentRow = {
    key: string;
    type: 'business';
    name: string;
    sector: string;
    rating: Rating | null;
    state: 'active' | 'pending';
};

/** A market balance figure's colour (BRS v4.1 ADM-R10); `none` when there is nothing to measure. */
export type BalanceStatus = 'red' | 'amber' | 'green' | 'none';

/** Usable investor money against approved raises, in whole RWF, for all raises or one label or term. */
export type BalanceFigure = {
    usable: number;
    approved: number;
    balance: string | null;
    status: BalanceStatus;
    means:
        | 'not_enough'
        | 'tight'
        | 'healthy'
        | 'waiting'
        | 'too_much'
        | 'nothing';
};

/** One day's market balance figures, as calculated at 06:00 Kigali. */
export type MarketBalanceDay = {
    day: string;
    calculated_at: string;
    balance: BalanceFigure;
    ready: number;
    investors: number;
    /** Everyone with automatic investing on and why any are left out; absent on snapshots before QA #1011. */
    switched_on?: {
        on: number;
        frozen: number;
        unacknowledged: number;
        wallet_inactive: number;
    };
    raises: { released: number; scheduled: number };
    queue_wait: { days: number | null; status: BalanceStatus };
    idle: { average: string | null; p90: string | null; status: BalanceStatus };
    distressed: { room: number; scheduled: number; status: BalanceStatus };
    by_label: Record<'strong' | 'stable' | 'distressed', BalanceFigure>;
    by_term: (BalanceFigure & { months: number })[];
};

/** One week of the 12-week trend: the last day calculated in it, or nulls. */
export type MarketBalanceWeek = {
    week_start: string;
    balance: string | null;
    queue_wait: number | null;
    idle: string | null;
    distressed_room: number | null;
};

/** Admin › Market balance (BRS v4.1 ADM-R10). */
export type AdminMarketBalanceProps = AdminFrameShellProps & {
    latest: MarketBalanceDay | null;
    trend: MarketBalanceWeek[];
};

export type AppStatus = {
    key: 'investor' | 'business' | 'auditor';
    features: {
        key:
            | 'sign_ups'
            | 'secondary_market'
            | 'academy'
            | 'note_creation'
            | 'monthly_reports'
            | 'auditor_sign_ups'
            | 'auto_dispatch'
            | 'flash_audits';
        state: 'live' | 'not_built';
    }[];
};

/** Whole numbers as strings: a count, or RWF for `principal`. */
export type SandboxUsage = {
    key: 'businesses' | 'investors' | 'principal';
    used: string;
    cap: string;
    used_pct: number;
};

/** One stream on Finance's fee sweep (BRS LED-R06): earned since the ledger began, moved, waiting. */
export type FeeSweepRow = {
    key:
        | 'platform_fee'
        | 'spread'
        | 'deposit_fees'
        | 'earnings_fee'
        | 'resale_fee'
        | 'withdrawal_fee'
        | 'repayment_fee';
    earned: Money;
    swept: Money;
    awaiting: Money;
};

/**
 * An Audit Partner Rozine owes (BRS FEE-R02): their credited shares, what was paid out, Treasury's
 * hold if one is in force, and the hold or release command for a viewer who may use it.
 */
export type PartnerPayRow = {
    party_id: string;
    name: string;
    credits: number;
    owed: Money;
    paid: Money;
    hold: { actor: string; at: string; reason: string } | null;
    actions: Partial<Record<'hold' | 'release', RouteAction>>;
};

/** The rate a transaction recorded when it happened, with the listing and application fees taken beside it. */
export type FeeRate = {
    unit: 'percent' | 'points' | 'flat';
    value: string;
    /** A percentage, such as "1%"; null when none was charged. */
    listing_fee: string | null;
    /** Whole francs; null when none was charged. */
    application_fee: string | null;
};

/** What Rozine kept in one Kigali month `Y-m`, or from one Business, by stream. */
export type EarnedSplit = Record<
    | 'platform_fee'
    | 'spread'
    | 'earnings_fee'
    | 'resale_fee'
    | 'other'
    | 'total',
    Money
>;

/** One fee as it was charged: on what, at which rate, and how it was split. */
export type FeeCharge = {
    id: string;
    at: string;
    stream: FeeSweepRow['key'];
    payer: string | null;
    /** The Business whose commercial paper it was earned on; null for an Investor's own withdrawal. */
    business: string | null;
    /** Null when the transaction records no amount for it, as a spread's does not. */
    charged_on: Money | null;
    rate: FeeRate | null;
    /** The Audit Partner's share of the fee, such as "40%"; null when they have none in it. */
    partner_rate: string | null;
    fee: Money;
    rozine: Money;
    partner: Money;
    /** The ledger entry that holds its lines. */
    url: string;
};

/** The raises paid out at one recorded fee, or with none. */
export type RaisedAt = {
    /** Null when they paid no fee. */
    rate: FeeRate | null;
    /** Why they paid none: the fee was switched off, or not charged yet. */
    no_fee: 'switched_off' | 'before_fees' | null;
    /** The Audit Partner's share of the platform fee, such as "40%". */
    partner_rate: string | null;
    count: number;
    raised: Money;
    fee: Money;
    rozine: Money;
    partner: Money;
};

export type FinanceStream = {
    key:
        | 'platform_fee'
        | 'audit_partner_share'
        | 'spread'
        | 'audit_partner_spread_share'
        | 'deposit_fees'
        | 'earnings_fee'
        | 'resale_fee'
        | 'withdrawal_fee'
        | 'repayment_fee';
    /** The rule in force now, as Policies shows it; null when no rate applies to new transactions. */
    rate: PolicyItem | null;
    /**
     * Each rate past transactions were charged at when they happened, what came in at it and the
     * amount it was charged on; null when the transactions record none, as a spread's do not.
     */
    charged: (FeeRate & { collected: Money; charged_on: Money | null })[];
    /** What came in with a recorded amount but no recorded rate; null when nothing did. */
    unrated: { collected: Money; charged_on: Money } | null;
    /** App Control has it switched off, so nothing new is charged. */
    off: boolean;
    /** Null when nobody pays it: the fee or reserve does not exist. */
    paid_by: 'business' | 'investor' | 'seller' | null;
    /** Null when no ledger account takes it yet. */
    collected: Money | null;
};

/** One founder's decision on a proposed policy change. */
export type PolicyChangeDecision = {
    by: string;
    decision: 'approve' | 'reject';
    reason: string;
    at: string;
};

/** The policies the founders approve changes to. */
export type PolicySettingKey =
    | 'investor_cap_percent'
    | 'institution_cap_percent'
    | 'institution_min_commitment'
    | 'institution_reminder_day'
    | 'raise_open_percent'
    | 'cooling_off_hours'
    | 'min_revenue'
    | 'min_rating'
    | 'max_notes'
    | 'withdrawal_daily_cap'
    | 'withdrawal_fee'
    | 'repayment_fee'
    | 'unit_price'
    | 'listing_fee'
    | 'application_fee'
    | 'sandbox_businesses'
    | 'sandbox_investors'
    | 'sandbox_principal'
    | 'target_dscr'
    | 'min_principal'
    | 'max_principal'
    | 'revenue_cap'
    | 'minimum_age'
    | 'complaint_acknowledge'
    | 'complaint_resolve'
    | 'withdrawal_min'
    | 'withdrawal_max'
    | 'resale_listing_days'
    | 'resale_reservation_minutes'
    | 'cpa_weekly_limit'
    | 'platform_fee'
    | 'cpa_share'
    | 'resale_fee'
    | 'raise_days'
    | 'first_issue_months'
    | 'repeat_issue_months'
    | 'rate_strong'
    | 'rate_stable'
    | 'rate_distressed'
    | 'rate_month_step'
    | 'min_term'
    | 'max_term';

/** A proposed new value for a changeable policy, and where the founders' decision stands. */
export type PolicyChange = {
    id: string;
    key: PolicySettingKey;
    from_value: number;
    to_value: number;
    status: 'pending' | 'applied' | 'rejected';
    reason: string;
    proposed_by: string;
    proposed_at: string;
    decided_at: string | null;
    decisions: PolicyChangeDecision[];
    viewer_decided: boolean;
    /** Present while pending: set only for a founder who has not decided it yet. */
    approve?: RouteAction | null;
    reject?: RouteAction | null;
};

/**
 * A policy the console can change once both founders approve (26 Nov 2026; every number the engine
 * enforces since 14 Dec 2026). A `ratio` is kept in hundredths: 150 is 1.50×. A `bps` rate is kept
 * in basis points: 250 is 2.5%.
 */
export type PolicySetting = {
    key: PolicySettingKey;
    /** The Policies group it is listed under. */
    tab: string;
    unit:
        | 'percent'
        | 'bps'
        | 'rwf'
        | 'day'
        | 'count'
        | 'ratio'
        | 'years'
        | 'hours'
        | 'days'
        | 'minutes'
        | 'months'
        | 'choice';
    value: number;
    min: number;
    max: number;
    /** A new value must be a whole multiple of this. */
    step: number;
    /** A `choice` setting's options: its value is the index of one. */
    options: string[] | null;
    /** The word a value of 0 reads as (`none`), when 0 means the rule is off. */
    zero: PolicyTerm | null;
    /** How many records already made keep their value, where the setting's records carry it. */
    impact: number | null;
    revision: number;
    updated_at: string;
    pending: PolicyChange | null;
};

export type PolicyChangeBoard = {
    settings: PolicySetting[];
    history: PolicyChange[];
    approvals_needed: number;
    /** Null unless the viewer may propose a change. */
    propose: RouteAction | null;
    can_approve: boolean;
};

/** One rule in effect, with the policy version it comes from when the rule carries one. */
export type PolicyRule = PolicyItem & {
    tab: string;
    version: string | null;
};

/** Every section the frame can mark as current. */
export type AdminFrameSection = AdminSection | AdminOptionalSection;

/** What every console page receives for its frame. */
export type AdminShellProps = {
    viewer: StaffViewer;
    nav: Record<AdminSection, RouteLink> &
        Partial<Record<AdminOptionalSection, RouteLink | null>> & {
            launcher: RouteLink;
        };
    /** Live queue sizes for the sidebar badges; zero shows no badge. */
    badges: { applications: number; disbursements: number };
    /** The page-scoped top-bar search, as the server applied it. */
    search: string;
    /** Server clock, RFC3339; relative times count from here, never from the browser. */
    server_time: string;
};

/**
 * The frame as a live staff Resource may send it (#96): only the destinations the server serves
 * and only the queue sizes it knows. A null section hides that sidebar item and a null badge shows
 * none; the launcher is always sent. Every full `AdminShellProps` is also one of these.
 */
export type AdminFrameShellProps = Omit<AdminShellProps, 'nav' | 'badges'> & {
    nav: Record<AdminSection, RouteLink | null> &
        Partial<Record<AdminOptionalSection, RouteLink | null>> & {
            launcher: RouteLink;
        };
    badges: {
        applications: number | null;
        disbursements: number | null;
        /** What is waiting on the viewer, where the page knows it. */
        tasks?: number | null;
    };
};

/** What a task asks for; each opens the page that handles it. */
export type StaffTaskKind =
    | 'policy_change'
    | 'staff_access'
    | 'application'
    | 'identity'
    | 'business_application'
    | 'institution_application'
    | 'auditor_application'
    | 'auditor_licence'
    | 'complaint_acknowledge'
    | 'complaint_resolve'
    | 'personal_data_export'
    | 'personal_data_erasure'
    | 'audit_partner'
    | 'audit_overdue'
    | 'audit_dispute'
    | 'exception_variance'
    | 'exception_halt'
    | 'exception_cart_release'
    | 'exception_disbursement'
    | 'exception_screening'
    | 'legal_consent'
    | 'legal_auditor_terms';

export type StaffTask = {
    id: string;
    kind: StaffTaskKind;
    subject: string | null;
    /** The setting a policy change is for, with its value now and the one proposed. */
    policy:
        | (Pick<PolicySetting, 'key' | 'unit' | 'options' | 'zero'> & {
              from: number;
              to: number;
          })
        | null;
    /** How many items it stands for: the rest of a long queue where the id ends in `:more`, else one. */
    count: number;
    opened_at: string | null;
    due_at: string | null;
    overdue: boolean;
    /** Who it is assigned to on Exceptions. */
    owner: string | null;
    /** Everyone who can do it now; empty when nobody can yet. */
    people: string[];
    roles: StaffRole[];
    mine: boolean;
    link: RouteLink | null;
};

type TaskFilter<Key extends string> = {
    key: Key;
    count: number;
    link: RouteLink;
    active: boolean;
};

/** Tasks (`staff-tasks-v1`): what is needed from the viewer, each role and each staff member. */
export type AdminTasksProps = AdminFrameShellProps & {
    scopes: TaskFilter<'me' | 'all'>[];
    by_role: TaskFilter<StaffRole>[];
    by_person: (TaskFilter<string> & { name: string })[];
    tasks: StaffTask[];
    pagination: { next: RouteLink | null };
};

export type Rating = BusinessRating;

/** A figure as the server states it; the console only formats it. */
export type StatValue =
    | { kind: 'money'; value: Money }
    | { kind: 'count'; value: number }
    | { kind: 'percent'; value: string }
    | { kind: 'rating'; value: Rating | null }
    | { kind: 'date'; value: string }
    | { kind: 'text'; value: string };

/** Who did a privileged thing, when, and why (MVP-ADMIN-AC-01/AC-08). */
export type Attribution = {
    actor: string;
    at: string;
    reason: string | null;
};

export type Tone = 'blue' | 'green' | 'amber' | 'red' | 'purple' | 'grey';

/** A read-out from the policy registry, shown beside the queue it governs. */
export type PolicyItem = {
    key:
        | 'target_dscr'
        | 'listing_audit'
        | 'audit_routing'
        | 'rate_band'
        | 'min_revenue'
        | 'min_statement_years'
        | 'rdb_certificate'
        | 'max_notes'
        | 'dual_control_threshold'
        | 'platform_fee'
        | 'cpa_share'
        | 'listing_fee'
        | 'repayment_fee'
        | 'minimum_age'
        | 'identity_evidence'
        | 'complaint_acknowledge'
        | 'complaint_resolve'
        | 'min_principal'
        | 'max_principal'
        | 'first_issue_months'
        | 'repeat_issue_months'
        | 'withdrawal_min'
        | 'withdrawal_max'
        | 'cpa_share_upcountry'
        | 'resale_fee'
        | 'earnings_fee'
        | 'cpa_earnings_share'
        | 'application_fee'
        | 'withdrawal_fee'
        | 'min_rating'
        | 'revenue_cap'
        | 'kyc_reverify'
        | 'late_charge'
        | 'miss_grace'
        | 'default_at'
        | 'auto_freeze'
        | 'min_investment'
        | 'investor_cap_percent'
        | 'institution_cap_percent'
        | 'institution_min_commitment'
        | 'institution_reminder_day'
        | 'raise_open_percent'
        | 'cooling_off_hours'
        | 'raise_days'
        | 'resale_listing_days'
        | 'resale_reservation_minutes'
        | 'cpa_dispatch'
        | 'cpa_weekly_limit'
        | 'sandbox_businesses'
        | 'sandbox_investors'
        | 'sandbox_principal'
        | 'residency'
        | 'risk_statements'
        | 'min_rate'
        | 'max_rate'
        | 'unit_price'
        | 'min_term'
        | 'max_term'
        | 'registration_countries'
        | 'kyc_investor_id'
        | 'kyc_investor_selfie'
        | 'kyc_investor_dob'
        | 'kyc_investor_address'
        | 'kyc_business_rdb'
        | 'bank_signatories'
        | 'recovery_rate'
        | 'withdrawal_daily_cap';
    /** Empty when the rule is worded: `term` then names the wording. */
    value: string;
    term?: PolicyTerm;
};

/** A worded policy value, translated by the console. */
export type PolicyTerm =
    | 'every_deal'
    | 'required'
    | 'not_set'
    | 'none'
    | 'late_from_due'
    | 'day_31'
    | 'late_schedule'
    | 'pro_rata'
    | 'district_match'
    | 'resident_rwanda'
    | 'rwanda'
    | 'not_collected'
    | 'distressed'
    | 'stable'
    | 'strong';

/** A `choice` policy's options, as `admin.policy.option.<key>.<option>` names them. */
export type PolicyOption =
    | 'min_rating.none'
    | 'min_rating.distressed'
    | 'min_rating.stable'
    | 'min_rating.strong';

/** One entry in a record's trail: an action taken on it, by whom and when. */
export type TrailEntry = {
    id: string;
    at: string;
    actor: string;
    action: { code: string; label: string; tone: Tone };
    reason: string | null;
};

/* ------------------------------------------------------------------------------------------ */
/* Today (MVP-ADMIN-SCR-01)                                                                    */
/* ------------------------------------------------------------------------------------------ */

export type TodayKpiKey =
    | 'capital_raised'
    | 'active_businesses'
    | 'verified_investors'
    | 'outstanding_notes'
    | 'treasury_position'
    | 'default_rate'
    | 'secondary_volume';

export type TodayKpi =
    /** A figure the platform does not record yet; the console shows it as not tracked. */
    | { key: TodayKpiKey; value: null }
    | {
          key: Exclude<TodayKpiKey, 'treasury_position' | 'default_rate'>;
          value: StatValue;
      }
    | {
          key: 'treasury_position';
          value: StatValue;
          /** The platform has paid out more than it collected. */
          negative: boolean;
      }
    | {
          key: 'default_rate';
          value: StatValue;
          failed: number;
          total: number;
          /** Above the policy's tolerated rate. */
          breach: boolean;
      };

export type AttentionKey =
    | 'applications_pending'
    | 'kyc_awaiting'
    | 'notes_late'
    | 'notes_default_risk'
    | 'frozen_accounts'
    | 'complaints_late'
    /** Founders only: waiting policy changes the viewer has still to decide. */
    | 'policy_decisions';

export type AttentionTile = {
    key: AttentionKey;
    /** Null while the platform does not record this queue. */
    count: number | null;
    /** Null while the screen that works this queue is not built yet. */
    link: RouteLink | null;
};

/** An unexplained reconciliation difference. Breaks are aged and assigned, never hidden (AC-05). */
export type ReconciliationBreak = {
    id: string;
    reference: string;
    description: string;
    gap: Money;
    opened_at: string;
    age_days: number;
    owner: Attribution | null;
    actions: { assign?: RouteAction; escalate?: RouteAction };
};

export type LedgerKind =
    | 'investment'
    | 'disbursement'
    | 'repayment'
    | 'platform_fee'
    | 'repayment_fee'
    | 'auditor_share'
    | 'distribution'
    | 'recovery'
    | 'deposit'
    | 'withdrawal'
    | 'secondary'
    | 'secondary_fee'
    | 'contra';

export type ActivityItem = {
    id: string;
    kind: LedgerKind;
    summary: string;
    amount: Money;
    at: string;
    link: RouteLink;
};

export type FunnelStage =
    | 'submitted'
    | 'live'
    | 'funded'
    | 'repaying'
    | 'matured'
    | 'failed';

/**
 * The live Operations Center sends only the destinations the viewer may open, and null for every
 * panel or figure the platform does not record yet; the console shows those as not tracked.
 */
export type AdminTodayProps = AdminFrameShellProps & {
    /**
     * The internal arrears alert (BRS v4.1 ADM-R08): set while PAR30 is at or above 3%, null below
     * it or when PAR30 cannot be measured. The link is null for a viewer who may not view payments.
     */
    par30_alert: {
        percent: string;
        threshold_percent: string;
        sandbox_target_percent: string;
        link: RouteLink | null;
    } | null;
    /** How many tasks are waiting on the viewer, for the sidebar; it arrives after the page. */
    tasks_waiting?: number | null;
    kpis: TodayKpi[];
    attention: AttentionTile[];
    /** Null for a viewer who may not view reconciliation; empty when no break is open. */
    breaks: ReconciliationBreak[] | null;
    capital_raised: {
        from: string | null;
        to: string | null;
        grain: 'year' | 'month' | 'day' | 'hour';
        bars: { label: string; amount: Money; height_pct: number }[];
    };
    /** Issued notes by their newest monthly report; distress is null until servicing records it. */
    portfolio_health: {
        total: number;
        healthy: { count: number; pct: number };
        watch: { count: number; pct: number };
        distressed: { count: number; pct: number } | null;
    } | null;
    /** Omitted while loading; null when this viewer cannot see the ledger. */
    activity?: ActivityItem[] | null;
    /** A stage the platform does not record yet has a null count. A stage with notes in it links to the list behind its count, for whoever may open it. */
    funnel: {
        stage: FunnelStage;
        count: number | null;
        width_pct: number;
        link: RouteLink | null;
    }[];
    pending_applications: {
        id: string;
        business: string;
        requested: Money;
        rating: Rating | null;
        /** Null for a viewer who may not review applications. */
        link: RouteLink | null;
    }[];
    sector_exposure:
        | {
              sector: string;
              outstanding: Money;
              notes: number;
              at_risk: boolean;
          }[]
        | null;
    treasury: {
        invested: Money | null;
        disbursed: Money | null;
        platform_net: Money | null;
        paid_to_investors: Money | null;
    };
    collections: {
        in_repayment: number;
        outstanding: Money;
        next_due: Money;
        on_track: number;
        late: number;
        default_risk: number;
    } | null;
};

/* ------------------------------------------------------------------------------------------ */
/* Applications (MVP-ADMIN-SCR-02)                                                             */
/* ------------------------------------------------------------------------------------------ */

export type ApplicationState =
    | 'submitted'
    | 'under_review'
    | 'info_requested'
    | 'escalated'
    | 'approved'
    | 'rejected'
    | 'closed';

export type ApplicationTab =
    | 'pending'
    | 'under_review'
    | 'escalated'
    | 'approved'
    | 'rejected'
    | 'closed';

/** The underwriting engine's recommendation. Staff never score or rate (AC-04). */
export type EngineDecision = {
    code: 'approve' | 'reject' | 'audit' | 'review';
    reason: string;
    /**
     * A stable code for the reason, localized in place of `reason` when present, e.g.
     * `CURRENT_RELEASE_REVIEW_REQUIRED`: a retained quote is never shown as current approval.
     */
    reason_code?: string | null;
};

export type ApplicationRow = {
    id: string;
    business: string;
    note_title: string;
    sector: string;
    requested: Money;
    term_months: number;
    /** Flat total return over the term, one decimal: "12.1". Not an APR. Null when the engine refused it. */
    rate_pct: string | null;
    /** Null while the server does not project capacity usage; shown as unavailable, never 0. */
    capacity_used_pct: number | null;
    rating: Rating | null;
    submitted_at: string;
    state: ApplicationState;
    decision: EngineDecision;
    /** Null for an engine refusal: the draft opens no staff review. */
    link: RouteLink | null;
    /** Opens the review with the approval stage ready, when the server allows approving. */
    approve_link: RouteLink | null;
};

export type ReviewAction = 'take' | 'approve' | 'reject' | 'info' | 'escalate';

export type EvidenceFactorKey =
    | 'repayment_history'
    | 'revenue_consistency'
    | 'statement_record'
    | 'capacity_headroom'
    | 'sector_risk';

export type ApplicationReview = {
    id: string;
    business: string;
    note_title: string;
    sector: string;
    state: ApplicationState;
    decision: EngineDecision;
    requested: Money;
    rating: Rating | null;
    term_months: number;
    /** The business rate: the flat return the Business pays over the term. */
    rate_pct: string;
    /**
     * How the business rate splits, as the Business sees it on its offer (BRS v4.1 UW-R05, FEE-R01):
     * investors earn the rate less Rozine's spread, and 2% comes off the payout. Null before v4.1.
     */
    split?: {
        interest: Money;
        investor_rate_pct: string;
        investor_return: Money;
        spread: Money;
        spread_pct: string | null;
        platform_fee: Money;
        payout: Money;
    } | null;
    /** Only `approved` is always sourced; the others are null until the server projects them. */
    capacity: {
        used_pct: number | null;
        approved: Money;
        active_notes: number | null;
        /** The notes' outstanding principal. */
        outstanding: Money | null;
        /** What the Business owes beyond its notes: other loans its verified evidence lists. */
        other_debts: Money | null;
    };
    /** The engine's evidence, each on 0–100. Read-only. */
    factors: { key: EvidenceFactorKey; value: number }[];
    /** Listing audit evidence; anything but sealed blocks approval (SCR-02-ST-02). */
    audit: {
        /** Null when the release gates are the authority; no audit banner is inferred then. */
        state: 'sealed' | 'pending' | 'missing' | null;
        sealed_at: string | null;
    };
    use_of_funds: string;
    submitted_at: string;
    reviewer: string | null;
    trail: TrailEntry[];
    /** `business` is null until a live staff Business page exists. */
    links: { close: RouteLink; business: RouteLink | null };
    actions: Partial<Record<ReviewAction, RouteAction>>;
};

export type AdminApplicationsProps = AdminFrameShellProps & {
    policy: PolicyItem[];
    /** A null count is one the server does not state; the tab shows its label alone. */
    tabs: { key: ApplicationTab; count: number | null; link: RouteLink }[];
    active_tab: ApplicationTab;
    applications: ApplicationRow[];
    review: ApplicationReview | null;
    /** The stage to open the review on, e.g. the row's Approve button. */
    stage: ReviewAction | null;
};

/* ------------------------------------------------------------------------------------------ */
/* Disbursements with maker-checker (MVP-ADMIN-SCR-03, AC-03)                                  */
/* ------------------------------------------------------------------------------------------ */

export type DisbursementState =
    | 'ready'
    | 'awaiting_second_approver'
    | 'on_hold'
    | 'dispatched'
    | 'paid'
    | 'failed';

export type DisbursementRow = {
    id: string;
    reference: string;
    business: string;
    note_title: string;
    /** Masked by the server; raw bank identifiers never reach the console. */
    destination: string;
    amount: Money;
    due_on: string;
    state: DisbursementState;
    link: RouteLink;
};

export type DisbursementDetail = DisbursementRow & {
    /** Releases at or above this need two distinct staff. */
    threshold: Money;
    requires_second_approver: boolean;
    maker: Attribution | null;
    checker: Attribution | null;
    /** True when the viewer is the maker: the server will not let them check their own release. */
    viewer_is_maker: boolean;
    failure: {
        code: string;
        message: string;
        provider_reference: string;
        failed_at: string;
        attempts: number;
    } | null;
    trail: TrailEntry[];
    links: { close: RouteLink };
    actions: {
        authorize?: RouteAction;
        approve?: RouteAction;
        reject?: RouteAction;
        hold?: RouteAction;
        retry?: RouteAction;
    };
};

export type AdminDisbursementsProps = AdminShellProps & {
    policy: PolicyItem[];
    disbursements: DisbursementRow[];
    /** Releases waiting on a second, different approver. */
    awaiting_second_approver: number;
    disbursement: DisbursementDetail | null;
};

/* ------------------------------------------------------------------------------------------ */
/* Parties (MVP-ADMIN-SCR-08)                                                                  */
/* ------------------------------------------------------------------------------------------ */

export type PartyKind = 'business' | 'investor' | 'auditor' | 'staff';

export type KycState = 'verified' | 'pending' | 'overdue' | 'rejected';

/** How far a Business has come towards its first listing: KYB, its application, the CPA baseline audit, then a note on the market. */
export type BusinessStage =
    | 'kyb_pending'
    | 'not_applied'
    | 'applying'
    | 'applied'
    | 'auditing'
    | 'listed';

export type BusinessPartyRow = {
    id: string;
    name: string;
    sector: string;
    rating: Rating | null;
    active_notes: number;
    investors: number;
    raised: Money;
    /** Null until the platform reads a Business's capacity; the cell shows a dash. */
    capacity_used_pct: number | null;
    /** Until the platform reads arrears, a Business's onboarding stage (BusinessStage). */
    health: 'healthy' | 'watch' | 'distressed' | 'not_tracked' | BusinessStage;
    /** Null while no freeze read exists. */
    frozen: boolean | null;
    kyc: KycState;
    link: RouteLink;
};

export type InvestorPartyRow = {
    id: string;
    name: string;
    country: string;
    kyc: KycState;
    portfolio: Money;
    wallet: Money;
    holdings: number;
    businesses: number;
    frozen: boolean;
    restricted: boolean;
    link: RouteLink;
};

export type AuditorPartyRow = {
    id: string;
    name: string;
    /** Null where the platform records no firm, licence or district for the partner. */
    firm: string | null;
    licence: string | null;
    district: string | null;
    active_engagements: number;
    on_time_pct: number | null;
    /** Null until audit fees are paid out and read. */
    share_mtd: Money | null;
    standing: 'active' | 'pending' | 'licence_expired' | 'suspended';
    frozen: boolean;
    link: RouteLink;
};

export type StaffPartyRow = {
    id: string;
    name: string;
    email: string;
    initials: string;
    /** The operator's most privileged role; null when they hold none. */
    role: StaffRole | null;
    /** Every role the operator holds, most privileged first. */
    roles: StaffRole[];
    frozen: boolean;
    you: boolean;
    link: RouteLink;
};

/** A capability a staff role can grant (`StaffPermission`); every operator may open the console. */
export type StaffPermissionKey =
    | 'admin.open'
    | 'businesses.view'
    | 'businesses.verify'
    | 'investors.verify'
    | 'applications.review'
    | 'audit.partners.verify'
    | 'audit.assignments.manage'
    | 'audit.reports.view'
    | 'consent.documents.record'
    | 'ledger.view'
    | 'disbursements.view'
    | 'disbursements.hold'
    | 'disbursements.requery'
    | 'staging.mail.testers.manage'
    | 'reconciliation.view'
    | 'exceptions.view'
    | 'messaging.view'
    | 'primary.view'
    | 'payments.view'
    | 'complaints.answer'
    | 'health.view'
    | 'cart.releases.resolve'
    | 'secondary.halt'
    | 'secondary.listings.cancel'
    | 'staff.manage'
    | 'accounts.freeze'
    | 'platform.pause'
    | 'legal.texts.edit'
    | 'accounts.recover'
    | 'activity.view'
    | 'messaging.broadcast'
    | 'capacity.adjust'
    | 'records.edit'
    | 'ledger.correct'
    | 'partners.pay.hold'
    | 'policies.change'
    | 'policies.approve'
    | 'records.delete';

/**
 * One row of the Staff & Roles permission matrix: a capability and the roles that grant it. A design
 * capability no role holds says why: not built yet, or barred for every role by rule.
 */
export type PermissionMatrixRow = {
    key: StaffPermissionKey;
    roles: StaffRole[];
    withheld?: 'not_built' | 'by_rule';
};

export type PartyDirectory =
    | { kind: 'business'; rows: BusinessPartyRow[] }
    | { kind: 'investor'; rows: InvestorPartyRow[] }
    | { kind: 'auditor'; rows: AuditorPartyRow[] }
    | { kind: 'staff'; rows: StaffPartyRow[] };

export type PartyStatKey =
    | 'active_notes'
    | 'investors'
    | 'raised'
    | 'rating'
    | 'capacity'
    | 'capacity_used'
    | 'portfolio'
    | 'wallet'
    | 'holdings'
    | 'businesses'
    | 'kyc_due'
    | 'engagements'
    | 'on_time'
    | 'share_mtd'
    | 'role'
    | 'last_sign_in';

export type PartyListRow = {
    id: string;
    title: string;
    tone: Tone;
    detail:
        | { kind: 'note_status'; value: NoteStatus }
        | { kind: 'money'; value: Money }
        | { kind: 'text'; value: string }
        | { kind: 'holding'; value: Money; notes: number };
};

/** Why audit dispatch would pass an Audit Partner over for a Business right now. */
export type AuditPartnerBlocker =
    | 'AUDITOR_ROLE_INACTIVE'
    | 'ACCREDITATION_SUSPENDED'
    | 'ACCREDITATION_REQUIRED'
    | 'ACCREDITATION_EXPIRED'
    | 'STANDING_CHECK_REQUIRED'
    | 'AUDITOR_FACTS_INVALID'
    | 'AUDITOR_UNAVAILABLE'
    | 'AUDIT_ENGAGEMENT_ACCEPTANCE_REQUIRED'
    | 'AUDITOR_CAPACITY_REACHED'
    | 'AUDITOR_WEEKLY_LIMIT_REACHED'
    | 'AUDITOR_ROTATION_REQUIRED'
    | 'AUDITOR_CONFLICT'
    | 'AUDITOR_BLOCKED'
    | 'AUDITOR_ALREADY_OFFERED'
    | 'AUDITOR_OUTSIDE_COVERAGE';

/** The four questions an Audit Partner answers about a Business before their first job there. */
export type IndependenceAnswers = {
    financial_interest: boolean;
    role_tie: boolean;
    family_or_business: boolean;
    other: boolean;
};

/** One version of a partner's declaration at a Business; every one is kept. */
export type IndependenceVersion = {
    revision: number;
    /** declared: answered the questions; confirmed: ticked nothing has changed; conflict: declared on an offer. */
    kind: 'declared' | 'confirmed' | 'conflict' | 'reviewed';
    source: 'partner' | 'staff';
    answers: IndependenceAnswers;
    note: string;
    at: string;
    by: string;
};

/** Compliance's ruling on a partner at a Business, with the reason kept. */
export type IndependenceRuling = {
    kind: 'block' | 'unblock' | 'false_declaration';
    reason: string;
    at: string;
    by: string;
};

/** A partner's declaration at one Business, with its versions and compliance's rulings. */
export type IndependenceDeclaration = {
    business_id: string;
    business: string;
    revision: number;
    /** Declared for the Business's current directors and owners. */
    current: boolean;
    answers: IndependenceAnswers;
    conflict: boolean;
    blocked: boolean;
    flagged: boolean;
    versions: IndependenceVersion[];
    rulings: IndependenceRuling[];
    /** Block, lift or flag; staff who verify partners only. */
    rule?: RouteAction;
};

/**
 * The audit open on a Business, as staff who manage audit assignments see it (BR-48, #446), with
 * where they request a Flash audit when none is open and redispatch one that waits on Audit
 * Operations; each action is null when it is not available.
 */
export type BusinessAudit = {
    engagement: {
        id: string;
        /** A statement review (#396) runs as a routine audit but is named for what it checks. */
        kind: 'flash' | 'routine' | 'statement_review';
        status: 'operations' | 'offered' | 'accepted';
        revision: number;
        /** Dispatch attempts used, while the audit waits on Audit Operations. */
        attempt: number | null;
        /** Why no partner can take it now, while it waits on Audit Operations. */
        operations_reason:
            | 'AUDIT_PARTNER_AVAILABLE'
            | 'AUDIT_DISTRICT_MISSING'
            | 'AUDIT_NO_PARTNER_IN_DISTRICT'
            | 'AUDIT_NO_ELIGIBLE_PARTNER'
            | 'AUDIT_ALL_ELIGIBLE_OFFERED'
            | 'AUDIT_DISPATCH_EXHAUSTED'
            | null;
        /** A Flash audit's 24-hour deadline (ISO); null for a monthly audit. */
        due_at: string | null;
        /** The Flash deadline passed with the audit still open (FR-303). */
        overdue: boolean;
        /** When staff or the scheduler requested it (ISO); the Flash clock starts here. */
        requested_at: string;
        /** The partner it is offered to or accepted by, if any. */
        partner: string | null;
        offered_at: string | null;
        /** When the offered partner must accept by before it moves on (ISO). */
        accept_by: string | null;
        accepted_at: string | null;
        /** How many partners it has been offered to so far. */
        tried: number;
    } | null;
    /** Audit Operations closed the Business's last audit, so no new one can be requested here. */
    closed: boolean;
    request_flash: RouteAction | null;
    redispatch: RouteAction | null;
    /** Ends this audit only (#489), unlike close: a new one can be requested afterwards. */
    withdraw: RouteAction | null;
    close: RouteAction | null;
    /** Where to fix a district no partner accepts. */
    remedy: RouteLink | null;
    /**
     * Audit Partners who accept the Business's district, as counts and grouped reasons (Erastus, 4 Dec
     * 2026): never everyone. Items are those who can take it, or the ones a search or reason picks.
     */
    partners: {
        total: number;
        can_take: number;
        cannot_take: number;
        reasons: { code: AuditPartnerBlocker; count: number }[];
        items: {
            party_id: string;
            name: string;
            /** They have declared their independence at this Business before. */
            declared: boolean;
            /** Why dispatch would pass this partner over now; empty when they can take the audit. */
            blockers: AuditPartnerBlocker[];
        }[];
        /** How many partners the search or reason matched; items holds the first 20. */
        matched: number;
        search: string;
        reason: AuditPartnerBlocker | null;
    };
    /** The offered or accepting partner's declaration at this Business, with every version. */
    declaration: IndependenceDeclaration | null;
    /** Whether the Business's uploaded statements are ready for a factual review, and why not (#396). */
    statement_review: StatementReview;
    /** The latest on-site Flash audit visit, its photos opening through the staff route. */
    visit?: FlashVisit | null;
    /** The Business's earlier on-site visits, newest first, each with its photos (#924). */
    past_visits?: FlashVisit[];
    /** Whether any sealed visit on record, however old, failed or could not get in. */
    red_flag?: boolean;
};

export type StatementReviewBlocker =
    | 'BUSINESS_VERIFICATION_REQUIRED'
    | 'STATEMENT_ORIGINAL_REQUIRED'
    | 'STATEMENT_RECONCILIATION_REQUIRED'
    | 'STATEMENT_TRANSCRIPTION_STALE'
    | 'STATEMENT_ALREADY_VERIFIED'
    | 'AUDIT_STATEMENT_REVIEW_OPEN'
    | 'AUDIT_ENGAGEMENT_OPEN'
    | 'AUDIT_ENGAGEMENT_OVERDUE'
    | 'AUDIT_ENGAGEMENT_CLOSED';

export type StatementReview = {
    verified: boolean;
    coverage: {
        declared_month_count: number;
        first_month: string | null;
        last_month: string | null;
    };
    reasons: StatementReviewBlocker[];
    /** The request, bound to the readiness shown, while one can be made. */
    request:
        | (RouteAction & {
              binding: {
                  expected_business_revision: number;
                  expected_mandate_version: number;
                  expected_evidence_revision: number;
                  transcription_id: string;
                  transcription_sha256: string;
                  readiness_sha256: string;
              };
          })
        | null;
};

/** One readiness requirement a Business has triggered (RDY-R03). */
export type ReadinessRequirementRow = {
    code: 'C1' | 'F1' | 'F2' | 'F3' | 'F4' | 'P1' | 'P2' | 'G1' | 'G2';
    status: 'due' | 'overdue' | 'met' | 'lapsed';
    triggered_on: string;
    due_on: string | null;
    met_on: string | null;
};

/**
 * The read-only APP-D01 monitors on a Business (#821): its prospectus gates (PRO-R03), its open
 * raises with their 30-day clock and any pause (OD-30), and the automatic wait before its next
 * raise (REP-R03, REP-R06). Staff read them; nothing here changes anything.
 */
export type BusinessMonitors = {
    /** The latest submitted application's prospectus; null when none is submitted. */
    prospectus: {
        application_id: string;
        title: string;
        version: number;
        signed: boolean;
        /** Why the gates cannot be judged now; null when `gates` is set. */
        unavailable: string | null;
        gates: ProspectusGate[] | null;
    } | null;
    raise: {
        open: { campaign_id: string; title: string; closes_at: string }[];
        /** A pause of this business stops investing in its open raise; the clock keeps running. */
        business_paused: boolean;
        /** Why a new raise may not open now. */
        new_raise_refusal: 'RAISES_PAUSED' | 'BUSINESS_PAUSED' | null;
    };
    /** The wait before the next raise; null when one may start today. */
    repeat: {
        reason:
            | 'REPEAT_NOTE_OUTSTANDING'
            | 'REPEAT_WAIT_LATE_REPAYMENT'
            | 'REPEAT_WAIT_FAILED_RAISE';
        until: string | null;
        /** Whether an instalment of a note still being repaid was late (QA #1164). */
        late: boolean;
    } | null;
};

export type PartyDetail = {
    id: string;
    kind: PartyKind;
    name: string;
    subtitle: string;
    health:
        | 'active'
        | 'healthy'
        | 'watch'
        | 'distressed'
        | 'kyc_pending'
        | 'licence_pending'
        | 'frozen'
        | 'not_tracked'
        | BusinessStage;
    stats: { key: PartyStatKey; value: StatValue }[];
    list: {
        key: 'active_notes' | 'holdings' | 'engagements';
        rows: PartyListRow[];
    } | null;
    history: TrailEntry[];
    kyc: { state: KycState; due_on: string | null } | null;
    licence: {
        /** Null where the platform records no ICPAR member ID or district; the field shows a dash. */
        member_id: string | null;
        licence: string;
        expires_on: string;
        district: string | null;
        state: 'verified' | 'pending' | 'expired';
        /** The accreditation revision and waiting submission a licence decision answers. */
        review?: { revision: number; submission_id: string } | null;
    } | null;
    /** The current restriction, attributed; null when the account is open. */
    freeze: Attribution | null;
    /** Why a release cannot happen here (e.g. a legal hold), or null. */
    release_blocked: 'LEGAL_HOLD' | null;
    /** Every freeze and release on this account, newest first. */
    restrictions: (TrailEntry & { kind: 'freeze' | 'release' })[];
    /** An Investor's identity submission, reviewed in the 360; absent for other parties. */
    verification?: InvestorVerificationReview | null;
    /** An Investor's cash committed to raises whose notes are not issued yet; absent for other parties. */
    committed?: Money | null;
    /**
     * An Audit Partner's dispatch coverage: the districts they accept, their weekly limit and their
     * registered address; sent only to viewers who verify partners, absent for other parties.
     */
    coverage?: {
        accepting: boolean;
        districts: string[];
        max_jobs_per_week: number;
        address: {
            province: string;
            district: string;
            sector: string;
            cell: string;
            street: string;
        } | null;
        address_line: string | null;
    } | null;
    /**
     * An Audit Partner's independence declarations at Businesses, every version, with block, lift and
     * flag; sent only to viewers who verify partners, absent for other parties.
     */
    independence?: IndependenceDeclaration[] | null;
    /** A Business's open audit; sent only to viewers who manage audit assignments. */
    audit?: BusinessAudit | null;
    /** A Business's readiness requirements triggered so far (RDY-R03); absent for other parties. */
    readiness?: ReadinessRequirementRow[];
    /** A Business's read-only monitors (APP-D01, #821); absent for other parties. */
    monitors?: BusinessMonitors | null;
    links: {
        close: RouteLink;
        /** A party managed on its own full page (a Business): the drawer becomes a quick look that opens it. */
        workspace?: RouteLink;
    };
    actions: {
        freeze?: RouteAction;
        release?: RouteAction;
        verify_kyc?: RouteAction;
        reject_kyc?: RouteAction;
        verify_licence?: RouteAction;
        reject_licence?: RouteAction;
    };
    /** The licence decision the review queue opened this 360 on, if any. */
    stage?: 'verify_licence' | 'reject_licence' | null;
};

export type DirectoryChipKey =
    | 'all'
    | 'healthy'
    | 'watch'
    | 'distressed'
    | 'frozen'
    | 'verified'
    | 'pending'
    | 'kyc_overdue'
    | 'restricted'
    | 'active'
    | 'licence_expired'
    | 'suspended';

export type DirectoryStatKey =
    | 'total_businesses'
    | 'avg_rating'
    | 'active_notes'
    | 'capital_raised'
    | 'total_investors'
    | 'kyc_verified'
    | 'awaiting_kyc'
    | 'total_aum'
    | 'active_partners'
    | 'pending_partners'
    | 'active_audits'
    | 'licences_expiring'
    | 'operators'
    | 'approvers'
    | 'frozen_accounts';

export type DirectoryChip = {
    key: DirectoryChipKey;
    count: number;
    link: RouteLink;
    active: boolean;
};

export type DirectoryFilter = {
    key: 'sector' | 'country' | 'sort';
    value: string;
    options: { value: string; label: string }[];
};

/**
 * "+ Onboard a business" (#375): when the server offered the form, the sectors a business is recorded
 * under, Rwanda's districts by province, and the latest year a business can have been established.
 */
export type OnboardBusinessAction = RouteAction & {
    effective_at: string;
    sectors: string[];
    districts: Record<string, string[]>;
    latest_year: number;
    /** True when the link named an access request that is handled or no longer exists. */
    request_closed: boolean;
    /** Filled from an access request when staff open the form from one (#627). */
    prefill: {
        name: string;
        rdb_code: string;
        representative_email: string;
    } | null;
};

export type AdminPartiesProps = AdminFrameShellProps & {
    kind: PartyKind;
    policy: PolicyItem[];
    stats: { key: DirectoryStatKey; value: StatValue }[];
    chips: DirectoryChip[];
    filters: DirectoryFilter[];
    /** Rows shown and rows matching, e.g. "Showing first 60 of 524". */
    shown: number;
    total: number;
    directory: PartyDirectory;
    party: PartyDetail | null;
    /** Staff & Roles only: what each role may do. */
    permission_matrix?: PermissionMatrixRow[];
    /** Staff & Roles only: the latest staff access changes, newest first. */
    action_log?: StaffActionLogEntry[];
    /** Staff only, for a viewer who may manage staff: adds an operator by email with one role. */
    grant?: RouteAction | null;
    pending_approvals?: StaffApproval[];
    /** Staff only: how many of the capabilities a role can hold the viewer holds. */
    access?: { granted: number; total: number };
    /** Businesses only, for a viewer who verifies Businesses: onboards one for its owner. */
    onboard?: OnboardBusinessAction | null;
    /** Businesses only: the business just onboarded, and whether its representative can open the Business app yet. */
    onboarded?: BusinessOnboarded | null;
};

/** One party's full-page workspace: its 360 and every control on it, side by side (Erastus, 3 Dec 2026). */
export type AdminPartyWorkspaceProps = AdminFrameShellProps & {
    party: PartyDetail;
    links: { directory: RouteLink };
};

export type BusinessOnboarded = {
    business_id: string;
    representative: string;
    business_access: boolean;
};

export type StaffApproval = {
    id: string;
    recipient: string;
    email: string;
    requester: string;
    operation: 'grant' | 'reactivate';
    reason: string;
    approve: RouteAction | null;
};

export type StaffActionLogEntry = {
    id: string;
    at: string;
    actor: string;
    target: string;
    action: 'staff_suspended' | 'staff_enabled' | 'staff_granted';
    /** The role an invite gave; null for a freeze or a reactivation. */
    role: StaffRole | null;
    reason: string;
};

/* ------------------------------------------------------------------------------------------ */
/* Ledger (MVP-ADMIN ledger drill-down) and Event log (MVP-ADMIN-SCR-09)                       */
/* ------------------------------------------------------------------------------------------ */

export type LedgerRow = {
    id: string;
    at: string;
    kind: LedgerKind;
    from: string;
    to: string;
    reference: string;
    amount: Money;
    link: RouteLink;
};

export type Posting = {
    account: string;
    account_code: string;
    debit: Money | null;
    credit: Money | null;
};

export type LedgerEntryDetail = LedgerRow & {
    operation_id: string;
    posted_by: Attribution;
    /**
     * Who started this entry's money flow and when, by reference. A later movement in the same
     * flow keeps it, so it is not who posted the entry; null when no operation is recorded.
     */
    origin: { actor: string; at: string } | null;
    postings: Posting[];
    totals: { debit: Money; credit: Money };
    /** Debits equal credits, as the core verified on posting. */
    balanced: boolean;
    /** A correction is a contra entry, never an edit (AC-02). */
    contra_of: { id: string; link: RouteLink } | null;
    contra_by: { id: string; link: RouteLink } | null;
    /** Correct this entry with a new linked entry (#814); null without `ledger.correct` or once corrected. */
    actions: { correct: RouteAction | null };
    links: { close: RouteLink; events: RouteLink };
};

export type AdminLedgerProps = AdminShellProps & {
    entries: LedgerRow[];
    total: number;
    more: RouteLink | null;
    /** The next older page, after the last row shown; null on the last page. */
    older: RouteLink | null;
    /** One page toward the newest (#623); null on the newest page. */
    newer: RouteLink | null;
    /** Back to the newest page, when that is more than one page away; null otherwise. */
    newest: RouteLink | null;
    entry: LedgerEntryDetail | null;
};

export type EventRow = {
    id: string;
    cursor_key?: string;
    at: string;
    actor: string;
    action: { code: string; label: string; tone: Tone };
    target: string;
    source: string;
    reason: string | null;
    changes: { field: string; before: string | null; after: string | null }[];
};

export type EventExport =
    | { state: 'idle' }
    | { state: 'running'; requested: Attribution }
    | { state: 'ready'; requested: Attribution; download: RouteLink };

export type AdminEventsProps = AdminFrameShellProps & {
    cursor_pagination?: boolean;
    events: EventRow[];
    total: number;
    filters: {
        q: string;
        preset: 'today' | '7d' | '30d' | null;
        from: string | null;
        to: string | null;
    };
    more: RouteLink | null;
    export: EventExport;
    actions: { export?: RouteAction };
};

/* ------------------------------------------------------------------------------------------ */
/* Checkpoint 3: staff-disbursement-v2 and automatic disbursement (BRS v2.0 SVC-R01, ADM-R02)  */
/* ------------------------------------------------------------------------------------------ */

/*
 * Additive and non-activatable. The Phase 1B disbursement and application shapes above stay
 * untouched; the console pages read these, reviewed only through synthetic fixtures. Staff pages
 * sit under the separately versioned staff-access contract: no `identity_context_revision`, no
 * Party key, and permission only ever from the staff permission map, never a role label.
 */

/** New `StaffPermission` entries, to be added and tested in the C3 server slice (H11). */
export type DisbursementPermission =
    | 'disbursements.view'
    | 'disbursements.hold'
    | 'disbursements.requery';

/**
 * From current permissions only. A funded disbursement pays automatically, so there is nothing to
 * approve: one authorised staff member may `hold` it while it waits and `release_hold` it, the
 * hold's placer included (ADM-R02); `requery` asks about the same operation and never resends.
 * There is no `retry` or `reauthorize` (H12).
 */
export type DisbursementAllowedAction =
    | 'disbursement.hold'
    | 'disbursement.release_hold'
    | 'disbursement.requery';

export type DisbursementCommandKey = 'hold' | 'release_hold' | 'requery';

export type StaffDisbursementPageContract = {
    contract_version: 'staff-disbursement-v2';
    staff_access_version: 'staff-access-v1';
    server_time: string;
    allowed_actions: DisbursementAllowedAction[];
};

/**
 * `ready`: funded, waiting for automatic payment because something blocks it (no verified payout
 * destination yet, or the next run has not reached it). `awaiting_second_approver` only appears
 * on a disbursement recorded under the retired two-person release; automatic payment pays it too.
 * `queued`: the intent is recorded (DISBURSEMENT_INTENT_RECORDED) and the worker has not sent it.
 * `dispatched`: the worker sent it after its own recheck; the outcome is in `provider`, and a
 * verified failure stays here until it is reconciled. `succeeded` is verified and reconciled, with
 * issue committed. `failed_closing` is a failed recheck or a verified, reconciled final failure,
 * refunded (§11.3).
 */
export type C3DisbursementState =
    | 'ready'
    | 'awaiting_second_approver'
    | 'on_hold'
    | 'queued'
    | 'dispatched'
    | 'succeeded'
    | 'failed_closing';

export type C3DisbursementRow = {
    id: string;
    reference: string;
    business: string;
    note_title: string;
    /** Masked by the server. */
    destination: string;
    amount: Money;
    /**
     * The BRS v2.0 platform fee taken from the raise (SVC-R01): 3% of the amount, 40% of it the
     * Audit Partner's. The payout is what the Business receives. Null for a disbursement opened
     * before the fee rule.
     */
    platform_fee: {
        fee: Money;
        audit_partner_share: Money;
        rozine_share: Money;
        payout: Money;
        version: string;
    } | null;
    state: C3DisbursementState;
    provider_state: ProviderOutcomeState | null;
    link: RouteLink;
};

export type C3DisbursementDetail = C3DisbursementRow & {
    campaign_id: string;
    revision: number;
    /** No sourced deadline after full funding exists; rendered as unavailable (H12). */
    due_on: null;
    precheck: {
        state: 'not_run' | 'passed' | 'failed';
        checked_at: string | null;
        policy_version: string | null;
        causes: string[];
    };
    /**
     * Automatic payment (SVC-R01): the rule it runs under, what the Business receives, and what a
     * `ready` disbursement waits for. `waiting_for` is null once it is held or in flight.
     */
    automation: {
        rule_version: string;
        payout: Money;
        waiting_for: 'verified_payout_destination' | 'next_run' | null;
    };
    intent: {
        operation_id: string;
        recorded_at: string;
        receipt: Receipt;
    } | null;
    dispatch: {
        sent_at: string;
        recheck: {
            state: 'passed' | 'failed';
            checked_at: string;
            causes: string[];
        };
    } | null;
    /** Staff audience: references and error codes are allowed here. */
    provider: ProviderOutcome | null;
    /** Any authorised staff member may release it, including the one who placed it. */
    hold: { placed_by: Attribution; reason: string } | null;
    issue: {
        holdings: number;
        issued_at: string;
        effective_date: string;
    } | null;
    refund: { commitments: number; total: Money; receipt: Receipt } | null;
    trail: TrailEntry[];
    allowed_actions: DisbursementAllowedAction[];
    actions: Partial<Record<DisbursementCommandKey, RouteAction>>;
    links: {
        close: RouteLink;
        ledger: RouteLink | null;
        operation: RouteLink;
    };
};

/**
 * The live staff Resource sends the frame as `AdminFrameShellProps` (#96): only the sections the
 * server serves, and a null badge where it knows no count. Every full fixture shell is one too.
 */
export type C3AdminDisbursementsProps = AdminFrameShellProps &
    StaffDisbursementPageContract & {
        disbursements: C3DisbursementRow[];
        pagination: Pagination;
        /** Waiting for payment or on hold: the ones staff may need to look at. */
        needs_attention: number;
        disbursement: C3DisbursementDetail | null;
        /**
         * Null with a scoped refusal when the viewer may no longer read the opened disbursement:
         * a lookup's `current: null` still needs lookup authorization.
         */
        refusal: { code: string; status: number } | null;
        preview_outcome?: C3PreviewOutcome<DisbursementAllowedAction>;
    };

/**
 * The minimal staff release of a reviewed application into a campaign (AC-02/AC-03, H1). It uses
 * the existing `applications.review` permission, offered only through `allowed_actions`, and can
 * never override a failed gate: a failed gate shows as blocking.
 */
export type StaffReleaseGate = {
    key: 'engine' | 'authority' | 'report';
    state: 'passed' | 'failed';
    /** A stable cause code when the gate failed. */
    cause: string | null;
};

export type StaffRelease = {
    revision: number;
    state: 'awaiting_staff_review' | 'released' | 'refused';
    gates: StaffReleaseGate[];
    allowed_actions: 'application.release'[];
    actions: { release: RouteAction | null };
    /** Set once released: the release receipt. */
    receipt: Receipt | null;
};

export type C3ApplicationReview = ApplicationReview & {
    release: StaffRelease | null;
};

export type C3AdminApplicationsProps = Omit<
    AdminApplicationsProps,
    'review'
> & {
    review: C3ApplicationReview | null;
    links: {
        operation: RouteLink;
        /** The change beacon (S4-E), with its render-time cursor; null in previews. */
        changes?: RouteLink | null;
    };
    /** The live index pages by cursor (`staff-applications-v1`); previews may omit it. */
    pagination?: Pagination;
    preview_outcome?: C3PreviewOutcome<'application.release'>;
};

/* ------------------------------------------------------------------------------------------ */
/* Checkpoint 4: staff-servicing-v1 repayments (C4 contract proposal v1 §4b, AC-13)            */
/* ------------------------------------------------------------------------------------------ */

/*
 * Additive and non-activatable, under `staff-access-v1` like the C3 staff pages. This scaffold is
 * the read side of AC-13 plus requery: the queue, one repayment's reconciliation at the policy
 * tolerance and its allocation. Attributing inbound receipts (maker/checker) waits on Q3, so no
 * attribute, approve or reject command exists here yet. There is no balance editing and no amount
 * field anywhere.
 */

/** New `StaffPermission` entries for the read and requery slice. */
export type RepaymentPermission = 'repayments.view' | 'repayments.requery';

/** Asks the provider about the same operation again; never a resend (H13). */
export type RepaymentAllowedAction = 'repayment.requery';

export type StaffServicingPageContract = {
    contract_version: 'staff-servicing-v1';
    staff_access_version: 'staff-access-v1';
    server_time: string;
    allowed_actions: RepaymentAllowedAction[];
};

/** `exception` is blocked and is never shown as reconciled; resolving it is Phase 2. */
export type RepaymentState = 'received' | 'allocated' | 'exception';

export type ReconciliationCheck = {
    state: 'unreconciled' | 'matched' | 'exception';
    /** "0" (#99 N7): a policy value from the server, never a UI constant. */
    tolerance: Money;
    expected: Money;
    observed: Money;
    difference: Money;
    /** Stable codes, e.g. AMOUNT_MISMATCH, IDENTITY_MISMATCH, DUPLICATE, CONFLICTING_FINAL. */
    causes: string[];
    checked_at: string | null;
    policy_version: string;
};

export type AllocationLine = {
    kind: AllocationKind;
    instalment_index: number | null;
    amount: Money;
    /** The ledger account; the drill-down is through `Allocation.ledger`. */
    account_code: string;
    /** Entitlement rows affected, on Investor lines only. */
    holders: number | null;
};

/**
 * Where a receipt went. `balanced` is the core's own check that what was paid, the receipt and
 * what was distributed agree; the console never adds the lines up itself.
 */
export type Allocation = {
    receipt_amount: Money;
    /** Principal, then return, then late fees (§11.4), and anything unapplied. */
    paid: AllocationLine[];
    /** Steward share, Investor lines and the PSP fee. */
    distributed: AllocationLine[];
    balanced: boolean;
    entitlements: {
        holdings: number;
        record_date: KigaliDate;
        rule: 'largest_remainder_by_ordinal';
    };
    posted_at: string | null;
    ledger: RouteLink | null;
};

export type RepaymentRow = {
    id: string;
    reference: string;
    business: string;
    note_title: string;
    source: 'wallet' | 'inbound_receipt';
    amount: Money;
    state: RepaymentState;
    dpd_at_receipt: number | null;
    received_at: string;
    link: RouteLink;
};

export type ServicingSnapshot = {
    state: ServicingState;
    dpd: number | null;
    outstanding: ComponentAmounts;
};

export type RepaymentDetail = RepaymentRow & {
    revision: number;
    note_id: string;
    servicing_before: ServicingSnapshot;
    /** Null until the allocation posts. */
    servicing_after: ServicingSnapshot | null;
    source_detail:
        | { kind: 'wallet'; wallet_entry_id: string }
        | {
              kind: 'inbound_receipt';
              receipt_id: string;
              /** Staff audience: references and error codes are allowed here. */
              provider: ProviderOutcome;
          };
    reconciliation: ReconciliationCheck;
    /** Null while `received`. */
    allocation: Allocation | null;
    /** REPAYMENT_RECEIVED, REPAYMENT_ALLOCATED, …, each immutable. */
    receipts: Receipt[];
    trail: TrailEntry[];
    allowed_actions: RepaymentAllowedAction[];
    actions: Partial<Record<'requery', RouteAction>>;
    links: {
        close: RouteLink;
        ledger: RouteLink | null;
        operation: RouteLink;
        business: RouteLink | null;
    };
};

export type AdminRepaymentsProps = AdminShellProps &
    StaffServicingPageContract & {
        counts: { due_today: number; overdue: number; exceptions: number };
        repayments: RepaymentRow[];
        pagination: Pagination;
        repayment: RepaymentDetail | null;
        preview_outcome?: C3PreviewOutcome<RepaymentAllowedAction>;
    };

/* ------------------------------------------------------------------------------------------ */
/* Phase 2: Book (MVP-ADMIN-SCR-05) and Exceptions (MVP-ADMIN-SCR-06), read-only proposal      */
/* ------------------------------------------------------------------------------------------ */

/*
 * Additive and non-activatable, under `staff-access-v1` like the C3/C4 staff pages. Nothing returns
 * these shapes yet: both pages are reviewed through synthetic `preview/{fixture}` fixtures only.
 * Both screens are read-only with links: assigning, escalating, halting or remedying waits on the
 * unsigned D-25/28/54 escalation policy and its approvals, so no command and no allowed action
 * exists here. There is no book-level exposure or concentration policy either (the #99 50%
 * single-investor per-raise cap is enforced at purchase), so no breach or window state is sent.
 */

/** No command exists on either screen yet; `allowed_actions` is always empty. */
export type StaffBookPageContract = {
    contract_version: 'staff-book-v1';
    staff_access_version: 'staff-access-v1';
    server_time: string;
    allowed_actions: never[];
};

export type StaffExceptionsPageContract = {
    contract_version: 'staff-exceptions-v1';
    staff_access_version: 'staff-access-v1';
    server_time: string;
    allowed_actions: never[];
};

export type BookStatKey =
    | 'live_notes'
    | 'principal_outstanding'
    | 'due_today'
    | 'overdue';

/** A server-counted filter over the book; `all` is every live note. */
export type BookChip = {
    key: 'all' | ServicingState;
    count: number;
    link: RouteLink;
    active: boolean;
};

/**
 * One live note and its health: its servicing state and DPD as the core records them (MC-03).
 * `next_due` is the oldest unpaid instalment, null when nothing is scheduled.
 */
export type BookNoteRow = {
    id: string;
    note_id: string;
    business: string;
    note_title: string;
    principal_outstanding: Money;
    next_due: { on: KigaliDate; amount: Money } | null;
    servicing: ServicingState;
    /**
     * Days past due, counted by the server against Kigali contractual dates: null while no
     * instalment is due or overdue (so `next_due` can be set with a null DPD), 0 on its due
     * date, positive when overdue.
     */
    dpd: number | null;
    link: RouteLink;
};

export type AdminBookProps = AdminFrameShellProps &
    StaffBookPageContract & {
        stats: { key: BookStatKey; value: StatValue }[];
        chips: BookChip[];
        notes: BookNoteRow[];
        pagination: Pagination;
    };

/** `audit` is a Flash Audit unfinished after its 24-hour clock (BRS AUD-R07). */
export type ExceptionKind =
    | 'arrears'
    | 'halt'
    | 'variance'
    | 'audit'
    | 'complaint'
    | 'cart_release'
    | 'disbursement'
    | 'screening';

/** A server-counted filter over the open exceptions; `all` is every open one. */
export type ExceptionChip = {
    key: 'all' | ExceptionKind;
    count: number;
    link: RouteLink;
    active: boolean;
};

/**
 * An open exception, shaped like a reconciliation break: aged and owned, never hidden (AC-05).
 * `amount` is the arrears overdue or the variance gap, null for a halt; `dpd` is arrears only.
 */
export type ExceptionItem = {
    id: string;
    kind: ExceptionKind;
    reference: string;
    /**
     * What the exception is about; an account subject (a statement variance), an Investor
     * subject (a halt on their account) and a Business subject of an overdue audit have no note.
     */
    subject: { kind: 'business' | 'account' | 'investor'; label: string };
    note_title: string | null;
    description: string;
    amount: Money | null;
    dpd: number | null;
    opened_at: string;
    age_days: number;
    /** When it should be dealt with (BRS ADM-R04); null for a halt with no expiry. */
    deadline: string | null;
    owner: Attribution | null;
    /** Its latest escalation, with the reason. */
    escalation: Attribution | null;
    /**
     * Assign, Escalate and, for a variance, halt or overdue audit, Resolve (#813). Null over the
     * API, which reads the handling but offers no command.
     */
    actions: {
        assign: RouteAction & {
            owners: { id: number; name: string }[];
            current: number | null;
        };
        escalate: RouteAction;
        resolve: RouteAction | null;
        /**
         * Confirms a sanctions or PEP match as a true match, which freezes the account (#817 QA);
         * null for every other kind. Resolve then clears it as a false positive.
         */
        confirm: RouteAction | null;
    } | null;
    /** The record it sits on, null when the viewer may not open it. */
    link: RouteLink | null;
    /**
     * Retries a stuck cart release, every line of the cart together (`cart.releases.resolve`);
     * null for every other kind and for a viewer who may not.
     */
    retry: RouteAction | null;
};

export type AdminExceptionsProps = AdminFrameShellProps &
    StaffExceptionsPageContract & {
        counts: { open: number; unassigned: number };
        /** Needs attention: every open exception, the viewer's own, or those nobody owns; the kind chips count within it. */
        owners?: {
            key: 'all' | 'mine' | 'unassigned';
            count: number;
            link: RouteLink;
            active: boolean;
        }[];
        chips: ExceptionChip[];
        exceptions: ExceptionItem[];
        pagination: Pagination;
    };

/** The Primary Market Monitor offers no moderation command; `allowed_actions` is always empty. */
export type StaffPrimaryMarketPageContract = {
    contract_version: 'staff-primary-market-v1';
    staff_access_version: 'staff-access-v1';
    server_time: string;
    allowed_actions: never[];
};

export type PrimaryMarketStatKey =
    | 'active'
    | 'in_flight'
    | 'fill'
    | 'completion';

/** Where a raise that is still filling stands, as the Investor projection names it. */
export type RaiseLifecycle =
    | 'live'
    | 'fully_reserved'
    | 'inventory_unavailable'
    | 'sold_out_pending_settlement'
    | 'closing_pending_settlement';

/** One raise still filling: its fill, investors and Kigali days left on its own clock. */
export type PrimaryMarketRaise = {
    id: string;
    reference: string;
    business: string;
    sector: string;
    district: string;
    rating: Rating;
    rate_pct: string;
    term_months: number;
    funded_pct: string;
    raised: Money;
    target: Money;
    investors: number;
    lifecycle: RaiseLifecycle;
    opened_at: string;
    closes_at: string;
    days_left: number;
};

/** The Notes register offers no command; `allowed_actions` is always empty. */
export type StaffNotesPageContract = {
    contract_version: 'staff-notes-v1';
    staff_access_version: 'staff-access-v1';
    server_time: string;
    allowed_actions: never[];
};

export type NotesStatKey = 'total' | 'live' | 'repaying' | 'raised';

/** Newest first, or largest first by one of the design's sorts. */
export type NotesSort =
    | 'newest'
    | 'raised'
    | 'yield'
    | 'funded'
    | 'investors'
    | 'term';

/**
 * Where a note sits now, as the dashboard counts it: `live` while it raises, `funded` once full and
 * before its payout closes, `repaying` once its notes issued, `failed` when it closed unfunded or
 * its payout failed. `matured` is a tab only: servicing records no final repayment yet.
 */
export type NoteState = 'live' | 'funded' | 'repaying' | 'matured' | 'failed';

export type NotesTabKey = 'all' | 'live' | 'repaying' | 'matured' | 'failed';

export type NoteRegisterRow = {
    id: string;
    reference: string;
    business: string;
    sector: string;
    state: NoteState;
    rate_pct: string;
    term_months: number;
    funded_pct: string;
    raised: Money;
    target: Money;
    investors: number;
    listed_at: string;
    /** Opens this note's holders drawer. */
    link?: RouteLink;
};

/** Who holds a note's units now: issued Holdings and lots bought on the market. */
export type NoteHoldersDrawer = {
    id: string;
    reference: string;
    business: string;
    state: NoteState;
    investors: number;
    holders: { name: string; units: string; bought: boolean }[];
    close: RouteLink;
};

export type AdminNotesProps = AdminFrameShellProps &
    StaffNotesPageContract & {
        stats: { key: NotesStatKey; value: StatValue }[];
        tabs: {
            key: NotesTabKey;
            count: number;
            link: RouteLink;
            active: boolean;
        }[];
        notes: NoteRegisterRow[];
        pagination: Pagination;
        sort: NotesSort;
        drawer?: NoteHoldersDrawer | null;
    };

export type AdminPrimaryMarketProps = AdminFrameShellProps &
    StaffPrimaryMarketPageContract & {
        stats: { key: PrimaryMarketStatKey; value: StatValue }[];
        /**
         * Cash committed per Kigali day over the last fourteen days, or over the chosen window of
         * dates (`to` set, both ends included; by month over a long window). Buckets with none are
         * left out.
         */
        trend: TrendWindow & {
            bars: { label: string; amount: Money; height_pct: number }[];
        };
        raises: PrimaryMarketRaise[];
        pagination: Pagination;
        adoption: AutomaticAdoption;
    };

/** One share of a group, as a whole percent. */
export type AdoptionShare<K extends string = string> = { key: K; pct: string };

export type AdoptionStatus = 'on' | 'switched_off' | 'opted_out';
export type AdoptionStyle = 'steady' | 'balanced' | 'ambitious';
export type AdoptionBudget =
    | 'under_50k'
    | '50k_200k'
    | '200k_1m'
    | '1m_30m'
    | '30m_up';

/**
 * One group of investors (everyone, retail or institutions). A group of fewer than `min_group`
 * investors is hidden (`group` null); its settings are hidden the same way while fewer than
 * `min_group` have automatic investing on, and last month's budget figure while fewer than
 * `min_group` had it on then.
 */
export type AdoptionSegment = {
    key: 'all' | 'retail' | 'institution';
    group: {
        investors: number;
        enabled: number;
        status: AdoptionShare<AdoptionStatus>[];
        settings: {
            styles: AdoptionShare<AdoptionStyle>[];
            budgets: AdoptionShare<AdoptionBudget>[];
            reinvest_pct: string;
            /** Sector names as investors excluded them, most excluded first. */
            excluded: AdoptionShare[];
        } | null;
        budget_reached_pct: string | null;
    } | null;
};

/** The share of investors with automatic investing on at a moment; null while the group was too small. */
export type AdoptionPoint = { at: string; on_pct: string | null };

/** Automatic investing adoption (BRS v4.1 ADM-R09): aggregates only, never one investor. */
export type AutomaticAdoption = {
    as_of: string;
    min_group: number;
    budget_month: string;
    segments: AdoptionSegment[];
    weekly: AdoptionPoint[];
    monthly: AdoptionPoint[];
};

/** The Payment Center offers no release, hold or reverse command; `allowed_actions` is always empty. */
export type StaffPaymentsPageContract = {
    contract_version: 'staff-payments-v1';
    staff_access_version: 'staff-access-v1';
    server_time: string;
    allowed_actions: never[];
};

export type PaymentsStatKey = 'deposits' | 'withdrawals' | 'disbursed';

/** A withdrawal whose cash is held while its payout waits on the provider's verified outcome. */
export type PayoutInFlight = {
    id: string;
    reference: string;
    owner: 'investor' | 'business';
    /** Null when the account has no name on record. */
    name: string | null;
    amount: Money;
    received: Money;
    account: string;
    state: 'pending' | 'unknown';
    requested_at: string;
};

/** A chart's window as the server read it: no `to` means the last fourteen days. */
export type TrendWindow = {
    from: string;
    to: string | null;
    grain: 'day' | 'month';
    /** Whether the viewer chose either end; otherwise it is the last fourteen days. */
    custom: boolean;
};

export type AdminPaymentsProps = AdminFrameShellProps &
    StaffPaymentsPageContract & {
        /** The first Kigali day of the fourteen the figures cover. */
        from: string;
        /** The bars' window: the last fourteen days, or the chosen dates (per month over a long one). */
        trend: TrendWindow;
        stats: { key: PaymentsStatKey; value: Money; count: number }[];
        in_flight: number;
        /** The fee schedule money moves under. */
        policy: PolicyItem[];
        /** Credited deposits plus paid-out withdrawals per Kigali bucket; buckets with none are left out. */
        bars: { label: string; amount: Money; height_pct: number }[];
        payouts: PayoutInFlight[];
        pagination: Pagination;
    };

/* ------------------------------------------------------------------------------------------ */
/* Phase 2: Reconciliation (MVP-ADMIN-SCR-04), Partner coverage (MVP-ADMIN-SCR-07) and Reports */
/* (MVP-ADMIN-SCR-10), read-only proposal                                                      */
/* ------------------------------------------------------------------------------------------ */

/*
 * Additive and non-activatable, under `staff-access-v1` like the Book and Exceptions proposals.
 * Nothing returns these shapes yet: the pages are reviewed through synthetic `preview/{fixture}`
 * fixtures only, and none offers a command.
 *
 * The account topology is undecided (plan D-21), so Reconciliation knows no account kinds, no
 * reserve bucket and no float: the server names every account it reconciles. Partner coverage
 * carries no radius or eligibility rule: the server decides whether a district is covered. Reports
 * lists packs and their readiness only; no pack's contents are defined here.
 */

/** No command exists on these screens yet; `allowed_actions` is always empty. */
export type StaffReconciliationPageContract = {
    contract_version: 'staff-reconciliation-v1';
    staff_access_version: 'staff-access-v1';
    server_time: string;
    allowed_actions: never[];
};

export type StaffCoveragePageContract = {
    contract_version: 'staff-coverage-v1';
    staff_access_version: 'staff-access-v1';
    server_time: string;
    allowed_actions: never[];
};

export type StaffReportsPageContract = {
    contract_version: 'staff-reports-v1';
    staff_access_version: 'staff-access-v1';
    server_time: string;
    allowed_actions: never[];
};

/** Whether the provider or bank statement feed for an account is reaching the core. */
export type StatementFeed =
    | { state: 'available' }
    | { state: 'unavailable'; since: string };

/**
 * One account the core reconciles, as the server names it. The three balances sit side by side as
 * of `as_of`: the ledger's, the provider or bank statement's, and their difference (ledger minus
 * statement), each stated by the server. While the feed is unavailable no statement balance is
 * known, so `statement` and `difference` are null.
 */
export type ReconciliationAccount = {
    id: string;
    label: string;
    as_of: string;
    ledger: Money;
    statement: Money | null;
    difference: Money | null;
    feed: StatementFeed;
};

/**
 * The close of the last business day (MVP-ADMIN-AC-05: yesterday reconciles before today opens).
 * A day with an unexplained break cannot close, so `open_break` stays until every break is
 * explained; `not_reconciled` is a day the core has not been able to reconcile yet.
 */
export type ReconciliationDayClose = { business_date: KigaliDate } & (
    | { state: 'reconciled'; reconciled_at: string }
    | { state: 'open_break' }
    | { state: 'not_reconciled' }
);

/**
 * An open break, in the Today shape without its commands, tied to the account it sits on and
 * linking to its record, or null when the viewer may not open that record. Assigning and
 * escalating wait on the unsigned D-25/28/54 policy.
 */
export type ReconciliationBreakRecord = Omit<ReconciliationBreak, 'actions'> & {
    account_id: string;
    link: RouteLink | null;
    /** Due within a day of opening, as reconciliation runs daily (BRS ADM-R04). */
    deadline: string;
    /** Its latest escalation, with the reason. */
    escalation: Attribution | null;
    /**
     * Assign, Escalate and Resolve with a written resolution, the same commands Exceptions offers
     * for a variance (#813; BRS LED-R05). Null for a viewer who does not work exceptions and over
     * the API.
     */
    actions: ExceptionItem['actions'];
};

export type AdminReconciliationProps = AdminFrameShellProps &
    StaffReconciliationPageContract & {
        day_close: ReconciliationDayClose;
        accounts: ReconciliationAccount[];
        breaks: ReconciliationBreakRecord[];
    };

export type CoverageStatKey = 'districts' | 'uncovered' | 'audits_open';

/**
 * One district and the server's counts: Audit Partners active there and audits open there
 * (including any still waiting for a partner). `capacity` is the server's verdict; the console
 * applies no radius, capacity or eligibility rule of its own. `link` opens the district's Audit
 * Partners, null when none is active.
 */
export type CoverageDistrict = {
    id: string;
    district: string;
    province: string;
    /** Partners who can take an audit here now. */
    active_partners: number;
    /** Partners who list this district, ready or not. */
    accepting_partners: number;
    audits_open: number;
    capacity: 'covered' | 'uncovered';
    /** Opens this district's partners; null when nobody lists it. */
    link: RouteLink | null;
};

/** Why audit dispatch would pass a partner over in a district, or `ready`. */
export type CoveragePartnerStatus =
    | 'ready'
    | 'paused'
    | 'terms'
    | 'full'
    | 'weekly'
    | 'standing';

export type CoveragePartner = {
    id: string;
    name: string;
    status: CoveragePartnerStatus;
    link: RouteLink;
};

/** One district's partners, opened from its row. */
export type CoverageDetail = {
    district: string;
    province: string;
    close: RouteLink;
    partners: CoveragePartner[];
};

export type AdminCoverageProps = AdminFrameShellProps &
    StaffCoveragePageContract & {
        stats: { key: CoverageStatKey; value: StatValue }[];
        districts: CoverageDistrict[];
        detail?: CoverageDetail | null;
    };

/* ------------------------------------------------------------------------------------------ */
/* Phase 2: Complaints (BRS v4.1 CMP-R03), `staff-complaints-v1`                                */
/* ------------------------------------------------------------------------------------------ */

export type ComplaintStatusKey = 'awaiting' | 'answered' | 'resolved';

/** Which clock a complaint is past: its 4-hour acknowledgement or its 48-hour resolution. */
export type ComplaintLate = 'acknowledge' | 'resolve' | null;

export type ComplaintStatKey = 'unresolved' | 'awaiting' | 'late';

/** Who a complaint is escalated to, in order (BRS v4.1): the Compliance Officer, then the board. */
export type ComplaintEscalationLevel = 'compliance_officer' | 'board';

/** One complaint as the list shows it; `link` opens it in the drawer. */
export type ComplaintRow = {
    id: string;
    reference: string;
    customer: string;
    role: 'investor' | 'business';
    status: ComplaintStatusKey;
    late: ComplaintLate;
    opened_at: string;
    acknowledge_by: string;
    resolve_by: string;
    /** When staff acknowledged it, by the Acknowledge step or their first answer; null until then. */
    acknowledged_at: string | null;
    messages: number;
    /** The highest level it is escalated to, or null. */
    escalated_to: ComplaintEscalationLevel | null;
    link: RouteLink;
};

/**
 * The complaint open in the drawer, with its whole conversation and escalations. Every action is
 * null once it is resolved; `acknowledge` once it is acknowledged; `escalate` offers only the levels
 * it has not reached yet.
 */
export type ComplaintDetail = Omit<
    ComplaintRow,
    'messages' | 'link' | 'escalated_to'
> & {
    escalations: {
        level: ComplaintEscalationLevel;
        reason: string;
        actor: string;
        at: string;
    }[];
    acknowledge: { url: string; method: 'post' } | null;
    escalate: {
        url: string;
        method: 'post';
        levels: ComplaintEscalationLevel[];
    } | null;
    messages: {
        id: string;
        author: 'customer' | 'staff';
        body: string;
        resolves: boolean;
        at: string;
    }[];
    close: RouteLink;
    answer: { url: string; method: 'post' } | null;
};

export type AdminComplaintsProps = AdminFrameShellProps & {
    contract_version: 'staff-complaints-v1';
    staff_access_version: 'staff-access-v1';
    server_time: string;
    allowed_actions: never[];
    stats: { key: ComplaintStatKey; value: StatValue }[];
    complaints: ComplaintRow[];
    complaint: ComplaintDetail | null;
};

export type ReportPackKind = 'regulator' | 'board' | 'export';

/**
 * A pack for one period, as the server names it. `complete` is final as of `as_of`; `incomplete`
 * is a period that has not closed, so nothing can be downloaded yet; `moving` is a snapshot as of
 * `as_of` whose figures can still change, with the server's note on what is pending. `link`
 * retrieves exactly the pack or snapshot stated at `as_of` (never a fresh recomputation), and is
 * always null while the period is incomplete; a complete or moving pack may also have none.
 */
export type ReportPack = {
    id: string;
    kind: ReportPackKind;
    label: string;
    period: { start: KigaliDate; end: KigaliDate };
} & (
    | { status: 'complete'; as_of: string; link: RouteLink | null }
    | { status: 'incomplete'; as_of: null; link: null }
    | {
          status: 'moving';
          as_of: string;
          pending: string;
          link: RouteLink | null;
      }
);

export type AdminReportsProps = AdminFrameShellProps &
    StaffReportsPageContract & {
        packs: ReportPack[];
    };

/* ------------------------------------------------------------------------------------------ */
/* Investor identity review (Compliance, `investors.verify`)                                   */
/* ------------------------------------------------------------------------------------------ */

export type KycIdType = 'national_id' | 'passport' | 'drivers_license';

export type KycCaseStatus = 'draft' | 'submitted' | 'approved' | 'rejected';

/** The app a person verified their identity for: only an Investor check grants Investor access. */
export type KycPurpose = 'investor' | 'business' | 'auditor';

export type InvestorVerificationEntry = {
    id: string;
    revision: number;
    status: KycCaseStatus;
    submitted_at: string;
    decided_at: string | null;
    name: string;
    email: string;
    id_type: KycIdType;
    purpose: KycPurpose;
    /** The automated checks the case passed before it could be submitted. */
    checks: KycCheck[];
    /** Set when approval would be refused (QA #794), so the row doesn't say every check passed. */
    blocked?: 'IDENTITY_VERIFIED_FOR_ANOTHER_PERSON' | 'SCREENING_MATCH' | null;
    selected: boolean;
    link: RouteLink;
};

export type KycCheck = 'age' | 'id_number' | 'documents' | 'selfie';

/** A private upload: read only through its link, never inlined in the props. */
export type InvestorVerificationDocument = {
    id: string;
    slot: 'front' | 'back' | 'selfie' | 'certificate';
    filename: string;
    media_type: string;
    size_bytes: number;
    sha256: string;
    uploaded_at: string;
    /** Whether the submission still points at this upload rather than a replaced one. */
    current: boolean;
    /** The private file as a download. */
    link: RouteLink;
    /** The same private file, served for display in place. */
    view: RouteLink;
};

export type InvestorVerificationReview = {
    id: string;
    revision: number;
    status: KycCaseStatus;
    purpose: KycPurpose;
    /** The ICPAR licence an Auditor check carries, reviewed with the identity; null otherwise. */
    licence?: { number: string; expires_on: string } | null;
    submitted_at: string | null;
    account: { name: string; email: string };
    date_of_birth: string;
    id_type: KycIdType;
    id_number: string;
    /** The person's age today, from the date of birth; null before one is given. */
    age?: number | null;
    /** What the automated checks establish, each passed or flagged for Compliance. */
    checks?: {
        key: 'age' | 'id_birth_year' | 'passport_format';
        outcome: 'passed' | 'flagged';
    }[];
    /** Where this submission is decided, when it is shown read-only here. */
    decide?: RouteLink;
    decision: {
        outcome: 'approved' | 'rejected';
        reason: string;
        decided_at: string;
    } | null;
    documents: InvestorVerificationDocument[];
    history: {
        revision: number;
        status: KycCaseStatus;
        command:
            | 'verification.save'
            | 'verification.upload'
            | 'verification.submit'
            | 'verification.approve'
            | 'verification.reject';
        reason: string | null;
        at: string;
    }[];
    links: { close: RouteLink };
    /** The answers and documents Compliance may ask the person to change, key to label. */
    revisable?: Record<string, string>;
    /** Why approval would be refused, read before anyone tries (QA #765); approve is then not offered. */
    blocked?: 'IDENTITY_VERIFIED_FOR_ANOTHER_PERSON' | 'SCREENING_MATCH' | null;
    /**
     * The person's sanctions or PEP matches still open on Exceptions or confirmed as true (#817 QA);
     * a match cleared as a false positive is not listed.
     */
    screening?: {
        reference: string;
        list: 'UN' | 'OFAC' | 'EU' | 'PEP';
        entry: string;
        status: 'open' | 'confirmed';
    }[];
    /** Present only while the case waits for review. */
    actions: { approve?: RouteAction; reject?: RouteAction };
};

export type AdminInvestorVerificationsProps = AdminFrameShellProps & {
    contract_version: 'staff-investor-verifications-v1';
    active_tab: 'submitted' | 'decided';
    /** The compliance rules the queue is decided under. */
    policy: PolicyItem[];
    tabs: {
        key: 'submitted' | 'decided';
        count: number;
        link: RouteLink;
    }[];
    entries: InvestorVerificationEntry[];
    /** Every case: verified of all started; the last 30 days' decisions and their mean time from submission. */
    stats: {
        completion_pct: string | null;
        verified: number;
        total: number;
        turnaround_hours: string | null;
        approved_30d: number;
        rejected_30d: number;
        /** Null until AML and sanctions screening (KYC-R04) is connected. */
        aml_alerts: number | null;
        sanctions_hits: number | null;
    };
    pagination: { next: RouteLink | null };
    review: InvestorVerificationReview | null;
};

/** A named tester a superadmin lets staging email; the server's own recipients are separate. */
export type StagingMailTester = {
    id: string;
    email: string;
    added_by: string;
    added_at: string;
    remove: RouteAction;
};

/** Superadmin's staging mail testers (`staging.mail.testers.manage`), on staging only. */
export type AdminStagingMailTestersProps = AdminFrameShellProps & {
    contract_version: 'staff-staging-mail-testers-v1';
    server_recipients: string[];
    testers: StagingMailTester[];
    add: RouteAction;
};

/* ------------------------------------------------------------------------------------------ */
/* Phase 2: Messaging History (staff-messaging-v1, BRS v2.0 NTF-R01)                           */
/* ------------------------------------------------------------------------------------------ */

/** The category a notice is filed under, after the design's message categories. */
export type MessageCategory =
    | 'onboarding'
    | 'wallet'
    | 'fundraising'
    | 'portfolio'
    | 'reporting'
    | 'security'
    | 'underwriting'
    | 'payments'
    | 'audits'
    | 'support'
    | 'general';

/**
 * One notice receipt: who it reached, the notice's kind (worded from the participant's catalog),
 * the automation that sent it, the channel and whether it arrived. A mail can fail; an in-app
 * notice is delivered when it is recorded.
 */
export type MessageHistoryRow = {
    id: string;
    recipient: string;
    recipient_kind: 'person' | 'business';
    kind: InvestorNotice['kind'];
    category: MessageCategory;
    source: 'automation';
    channel: 'in_app' | 'mail';
    status: 'delivered' | 'sent' | 'failed';
    at: string;
};

/** Who an automation or email template reaches. */
export type MessageAudience =
    | 'investor'
    | 'business'
    | 'auditor'
    | 'everyone'
    | 'staff';

/** One notice the platform sends as its event happens, on these channels. */
export type MessageAutomation = {
    kind:
        | InvestorNotice['kind']
        | 'security.payout_account_linked'
        | 'security.payout_account_unlinked'
        | 'support.complaint_resolved';
    category: MessageCategory;
    audience: MessageAudience;
    channels: ('in_app' | 'mail')[];
};

/** One broadcast from Rozine (#823): who it went to, what it said, who sent it and why, and how far it has gone out. */
export type MessageBroadcast = {
    id: string;
    audience: 'everyone' | 'investor' | 'business' | 'auditor' | 'account';
    /** For a broadcast to one account, that account's name; otherwise null. */
    recipient: string | null;
    subject: string;
    body: string;
    reason: string;
    actor: string;
    sent_at: string;
    recipients: number;
    delivered: number;
};

/** One transactional email template, by folder and name. */
export type MessageTemplate = {
    key:
        | 'account.account_recovered'
        | 'account.new_device_sign_in'
        | 'account.platform_announcement'
        | 'account.one_time_code'
        | 'account.reset_password'
        | 'account.verify_email'
        | 'auditor.accreditation_decided'
        | 'auditor.job_offered'
        | 'business.application_decided'
        | 'business.disbursement_sent'
        | 'business.raise_expired'
        | 'business.repayment_reminder'
        | 'business.reporting_window_open'
        | 'investor.investment_confirmed'
        | 'investor.payment_delayed'
        | 'investor.payout_received'
        | 'investor.purchase_confirmed'
        | 'investor.raise_expired'
        | 'investor.report_published'
        | 'investor.verification_decided'
        | 'investor.wallet_transfer_completed';
    audience: MessageAudience;
};

export type AdminMessagingProps = AdminFrameShellProps & {
    contract_version: 'staff-messaging-v1';
    server_time: string;
    history: MessageHistoryRow[];
    automations: MessageAutomation[];
    templates: MessageTemplate[];
    /** The tab the page opens on. */
    tab: 'automations' | 'templates' | 'campaigns' | 'history';
    /** Rozine's broadcasts, newest first (#823). */
    campaigns: MessageBroadcast[];
    /** Send a broadcast; null unless the viewer holds `messaging.broadcast`. */
    broadcast: RouteAction | null;
    /** How many accounts each audience reaches now, shown before a broadcast is sent. */
    audience_sizes: Record<
        'everyone' | 'investor' | 'business' | 'auditor',
        number
    >;
    /** The next page of older receipts, or null when this page holds the oldest. */
    older: RouteLink | null;
    /** Back to the newest receipts, sent only on an older page. */
    newest: RouteLink | null;
};

/* ------------------------------------------------------------------------------------------ */
/* Phase 2: System Health, `staff-system-health-v1`                                             */
/* ------------------------------------------------------------------------------------------ */

export type StaffSystemHealthPageContract = {
    contract_version: 'staff-system-health-v1';
    staff_access_version: 'staff-access-v1';
    server_time: string;
    allowed_actions: never[];
};

export type HealthStatus = 'critical' | 'watch' | 'healthy' | 'untracked';

/** Each signal's readings, as the server records them; untracked signals carry none. Only a signal that needs a look links to the page that resolves it. */
export type HealthSignal =
    | {
          key: 'ledger';
          status: 'critical' | 'watch' | 'healthy';
          facts: { accounts: number; unmatched: number; breaks: number };
          action: RouteLink | null;
      }
    | {
          key: 'capital';
          status: 'healthy';
          facts: { amount: string; raises: number };
          action: null;
      }
    | {
          key: 'queue';
          status: 'watch' | 'healthy';
          facts: { pending: number };
          action: RouteLink | null;
      }
    | {
          key: 'events';
          status: 'watch' | 'healthy';
          facts: { last_hour: number; total: number };
          action: null;
      }
    | {
          key: 'frozen';
          status: 'watch' | 'healthy';
          facts: { accounts: number };
          action: RouteLink | null;
      }
    | {
          key: 'default_rate' | 'arrears' | 'outstanding' | 'treasury';
          status: 'untracked';
          facts: never[];
          action: null;
      };

export type AdminSystemHealthProps = AdminFrameShellProps &
    StaffSystemHealthPageContract & {
        /** How many tracked signals are critical or on watch. */
        overall: { critical: number; watch: number };
        /** Worst first: critical, watch, healthy, then the untracked signals. */
        signals: HealthSignal[];
    };

/* ------------------------------------------------------------------------------------------ */
/* Business and Auditor access requests from the launcher (#616)                               */
/* ------------------------------------------------------------------------------------------ */

export type AccessRequestRole = 'business' | 'auditor';

/** One request as a person sent it from the launcher, with who sent it. */
export type AccessRequestRow = {
    id: string;
    role: AccessRequestRole;
    name: string;
    email: string;
    /** The business name; an Auditor may leave the firm blank. */
    organization: string;
    /** The RDB code a Business may give, or the ICPAR licence an Auditor must. */
    reference: string | null;
    phone: string | null;
    note: string | null;
    sent_at: string;
    /**
     * Null while the request is open. Once staff create the membership it asked for, that
     * membership's status; once staff decline it (#620), `declined`. Either way the request is
     * handled and leaves the open queue.
     */
    outcome: 'pending' | 'active' | 'suspended' | 'revoked' | 'declined' | null;
    /**
     * When that membership last changed (not when it was first granted), or when the request was
     * declined; null while the request is open.
     */
    handled_at: string | null;
    /** Whether the requester's identity is verified, which granting the role needs. */
    identity_verified: boolean;
    /** The reason the person was sent and who declined it (#620); null unless declined. */
    declined: { reason: string; by: string } | null;
    /** Where staff grant this request: Onboard a business filled from it, or Auditor access granted in place. */
    grant: RouteLink | RouteAction;
    /** Where staff decline this request with a reason (#620). */
    decline: RouteAction;
};

export type AdminAccessRequestsProps = AdminFrameShellProps & {
    /** The kinds of request this viewer may act on. */
    roles: AccessRequestRole[];
    requests: AccessRequestRow[];
    /** Where staff grant each kind: Onboard business, or the Auditor Network. */
    links: Record<AccessRequestRole, RouteLink>;
};

/** An account's identity (KYC) state on the Users page. */
export type UserKyc =
    | 'verified'
    | 'in_review'
    | 'in_progress'
    | 'rejected'
    | 'not_started';

export type UserMembership = {
    role: 'investor' | 'business' | 'auditor';
    status: 'pending' | 'active' | 'suspended' | 'revoked';
    since: string;
};

/** One sign-in account on the Users page, with every role it holds. */
export type UserRow = {
    id: string;
    name: string;
    email: string;
    email_verified: boolean;
    signed_up_at: string;
    last_seen_at: string | null;
    memberships: UserMembership[];
    staff: { roles: string[]; enabled: boolean } | null;
    /** Roles asked for from the launcher and not held yet. */
    requested: ('business' | 'auditor' | 'institution')[];
    /** The institution the account invests for, once approved. */
    institution: string | null;
    kyc: UserKyc;
    restricted: boolean;
    /** When the holder closed the account (soft delete); null while it is open. */
    closed_at: string | null;
    /** The holder's own words on closing, when they gave any. */
    closure_reason: string | null;
    link: RouteLink;
};

/** The Users drawer: the row, sign-in security, access requests and identity history. */
export type UserDetail = Omit<UserRow, 'link'> & {
    email_verified_at: string | null;
    two_factor: boolean;
    passkeys: number;
    submitted_at: string | null;
    requests: {
        role: 'business' | 'auditor';
        organization: string;
        reference: string | null;
        sent_at: string;
    }[];
    history: {
        id: string;
        at: string;
        actor: string;
        action: string;
        reason: string;
    }[];
    links: {
        close: RouteLink;
        investor: RouteLink | null;
        business: RouteLink | null;
        auditor: RouteLink | null;
        staff: RouteLink | null;
        access_requests: RouteLink | null;
    };
    /** Account recovery (#822): offered to a Super-admin on open, non-staff accounts other than their own. */
    actions: {
        reset_two_factor: RouteAction | null;
        change_email: RouteAction | null;
    };
};

export type UserRoleChip =
    | 'all'
    | 'investor'
    | 'institution'
    | 'business'
    | 'auditor'
    | 'staff'
    | 'no_role';

/** Users (Accounts): every account on the platform, filtered and searched on the server. */
export type AdminUsersProps = AdminFrameShellProps & {
    /** Open accounts, and the accounts their holders closed. */
    tabs: {
        key: 'active' | 'deleted';
        count: number;
        link: RouteLink;
        active: boolean;
    }[];
    stats: {
        key: 'total_users' | 'new_this_week' | 'kyc_verified' | 'awaiting_kyc';
        value: StatValue;
    }[];
    chips: {
        key: UserRoleChip;
        count: number;
        link: RouteLink;
        active: boolean;
    }[];
    filters: (
        | { key: 'kyc'; value: 'any' | UserKyc; options: ('any' | UserKyc)[] }
        | {
              key: 'sort';
              value: 'newest' | 'oldest' | 'name';
              options: ('newest' | 'oldest' | 'name')[];
          }
    )[];
    shown: number;
    total: number;
    rows: UserRow[];
    user: UserDetail | null;
    /** The open account's own KYC, for a viewer who approves identity checks. */
    kyc_review?: InvestorVerificationReview | null;
};

/* ------------------------------------------------------------------------------------------ */
/* Institutions (Accounts; Erastus, 27 Nov 2026)                                               */
/* ------------------------------------------------------------------------------------------ */

export type InstitutionStatus =
    | 'draft'
    | 'submitted'
    | 'changes_requested'
    | 'approved'
    | 'rejected';

export type InstitutionRow = {
    /** The institution's application, which also keys its 360. */
    id: string;
    party_id: string;
    status: InstitutionStatus;
    /** Empty until the applicant names the company. */
    name: string;
    rdb_code: string;
    type: string;
    monthly_commitment: Money;
    representative: string;
    email: string;
    wallet: Money;
    invested: Money;
    holdings: number;
    submitted_at: string | null;
    approved_at: string | null;
    link: RouteLink;
};

/** One raise the institution holds or has committed to, against its cap of the raise. */
export type InstitutionRaise = {
    campaign_id: string;
    business: string;
    units: string;
    amount: Money;
    raise_amount: Money;
    /** Its share of the raise in basis points (2500 = 25%). */
    share_bps: number;
    cap_percent: number;
};

export type InstitutionDetail = Omit<InstitutionRow, 'link' | 'holdings'> & {
    approved_by: string | null;
    decided_at: string | null;
    cap_percent: number;
    committed: Money;
    company: RoleApplicationCompany | null;
    representative_role: {
        title: string;
        phone: string;
        authorised: boolean;
    } | null;
    account_details: RoleApplicationInstitution | null;
    directors: RoleApplicationPerson[];
    owners: RoleApplicationPerson[];
    no_major_owner: boolean;
    account: {
        user_id: number | null;
        name: string;
        email: string;
        two_factor: boolean;
        kyc: string;
    };
    documents: (RoleApplicationDocument & { link: RouteLink })[];
    holdings: {
        business_id: string;
        name: string;
        principal: Money;
        notes: number;
    }[];
    raises: InstitutionRaise[];
    /** The institution's automatic investing settings in force (BRS v4.1 INV-R04). */
    auto_deploy: {
        enabled: boolean;
        configured: boolean;
        monthly_budget: Money | null;
        style: 'steady' | 'balanced' | 'ambitious' | null;
        reinvest: boolean | null;
        excluded_sectors: string[];
        revision: number;
        saved_at: string | null;
    };
    history: {
        revision: number;
        status: string;
        command: string;
        reason: string | null;
        at: string;
    }[];
    links: {
        close: RouteLink;
        review: RouteLink;
        user: RouteLink | null;
        investor: RouteLink | null;
    };
};

export type InstitutionChip = 'all' | InstitutionStatus;

export type AdminInstitutionsProps = AdminFrameShellProps & {
    server_time: string;
    stats: {
        key:
            | 'institutions'
            | 'awaiting_review'
            | 'committed_monthly'
            | 'invested';
        value: StatValue;
    }[];
    chips: {
        key: InstitutionChip;
        count: number;
        link: RouteLink;
        active: boolean;
    }[];
    shown: number;
    total: number;
    rows: InstitutionRow[];
    institution: InstitutionDetail | null;
    application: RoleApplicationReview | null;
    applications_close: string;
};

/* ------------------------------------------------------------------------------------------ */
/* Repayments board (#815) from `staff-servicing-read-v1` (#841)                               */
/* ------------------------------------------------------------------------------------------ */

export type ServicingPolicyStage =
    | 'late'
    | 'escalation'
    | 'legal_demand'
    | 'default';

/** One repaying note. An unavailable note carries no servicing figures at all. */
export type ServicingNoteRow = {
    id: string;
    title: string | null;
    business_id: string;
    /** The Business's registered name; null when its profile has none. */
    business: string | null;
    availability: 'simulation' | 'recorded' | 'unavailable';
    reason: 'outside_simulation_coverage' | 'servicing_unavailable' | null;
    state: 'current' | 'due_today' | 'overdue' | 'repaid' | null;
    dpd: number | null;
    next_due_on: string | null;
    next_amount: Money | null;
    principal_outstanding: Money | null;
    repaid_pct: string | null;
    payments_made: number | null;
    payments_total: number | null;
    policy_stage_due: ServicingPolicyStage | null;
    link: RouteLink;
};

export type AdminServicingProps = AdminFrameShellProps & {
    contract_version: 'staff-servicing-read-v1';
    staff_access_version: 'staff-access-v1';
    allowed_actions: never[];
    /** Repayments under Payments, or the Risk Center's arrears board (late or unreadable notes only). */
    board: 'repayments' | 'arrears';
    /** How many listed notes are past due. */
    in_arrears: number;
    mode: 'simulation' | 'unavailable';
    as_of: string;
    coverage: {
        issued_notes: number;
        available_notes: number;
        complete: boolean;
    };
    par30: {
        state: 'unavailable' | 'no_outstanding_principal' | 'simulation';
        percent: string | null;
        principal_outstanding: Money | null;
        principal_at_risk: Money | null;
        /** The internal alert (ADM-R08): reached at or above this percent. */
        threshold_percent: string;
        /** The sandbox target PAR30 stays below. */
        sandbox_target_percent: string;
        threshold_exceeded: boolean | null;
        basis: string;
    };
    pd: { state: 'not_calibrated'; value: null };
    unavailable_capabilities: string[];
    notes: ServicingNoteRow[];
};

/** One Kigali week of the map and nearby alerts (BRS v4.1 ADM-R13), aggregates only. */
export type MapPerksWeek = {
    week_start: string;
    map_users: number;
    raising_users: number;
    map_investments: number;
    alerts_sent: number;
    alerts_opened: number;
    perk_uses_after_alert: number;
};

/** One month of perk uses and claims. */
export type MapPerksMonth = {
    month: string;
    uses: number;
    claims: number;
    decided: number;
    upheld: number;
};

/** A live perk's cost this month, at most, against its affordability limit (PRK-R02). */
export type MapPerksCost = {
    business_id: string;
    name: string;
    uses: number;
    cost_at_most: string;
    limit: string;
    over: boolean;
};

/** One raise behind the raise flow figures (BRS v4.1 ADM-R11). Percentages are of the raise's units. */
export type RaiseFlowRow = {
    id: string;
    business: string;
    principal: number;
    listed_at: string;
    scheduled: boolean;
    delay_hours: number | null;
    hours_to_disbursement: number | null;
    automatic_pct: number | null;
    manual_pct: number | null;
    manual_taken_pct: number | null;
    standby_used: number;
    cancelled: number;
    commitments: number;
    past_day_limit: boolean;
};

/** Admin › Raise flow (BRS v4.1 ADM-R11): raises listed in the last `weeks` weeks. */
export type AdminRaiseFlowProps = AdminFrameShellProps & {
    weeks: number;
    raises: number;
    disbursement: {
        median_hours: number | null;
        p90_hours: number | null;
        target_hours: number;
        on_target: boolean | null;
        measured: number;
    };
    opening: {
        at_once_pct: number | null;
        scheduled_pct: number | null;
        average_delay_hours: number | null;
    };
    fill: {
        automatic_pct: number | null;
        manual_pct: number | null;
        manual_taken_pct: number | null;
    };
    standby: {
        raises: number;
        used_pct: number | null;
        refill_rounds: number | null;
        held_hours: number | null;
    };
    cancellations: {
        automatic_pct: number | null;
        manual_pct: number | null;
        automatic: number;
        manual: number;
    };
    queue: { oldest_days: number | null };
    unfilled: { count: number; target: number };
    /** BRS v4.1 UW-R07: businesses waiting now, the longest wait in days and the next expected release dates (YYYY-MM-DD). */
    waitlist: {
        waiting: number;
        longest_days: number | null;
        releases: string[];
    };
    rows: RaiseFlowRow[];
};

/** One CMA sandbox measure (BRS v4.1 ADM-R12) with its target and 12-week trend. */
export type SandboxMeasureKey =
    | 'listing_to_disbursement'
    | 'repeat_after_on_time'
    | 'small_first_investment'
    | 'automatic_money_share'
    | 'automatic_kept_on'
    | 'par30'
    | 'return_vs_table'
    | 'withdrawal_complaints_upheld'
    | 'resale_fill'
    | 'prospectus_corrections'
    | 'retail_concentration'
    | 'label_kept'
    | 'above_capacity'
    | 'cpa_on_time'
    | 'reconciliation_variance'
    | 'complaints_48h';

/** Why a sandbox measure has no value yet. */
export type SandboxMeasureGap =
    | 'no_completed_payouts'
    | 'complaints_have_no_topic'
    | 'no_label_history'
    | 'checked_at_signing'
    | 'no_monthly_due_dates'
    | 'no_disbursement'
    | 'no_on_time_note'
    | 'no_investment'
    | 'no_commitment'
    | 'no_investor_3_months'
    | 'no_loan_book'
    | 'no_resale'
    | 'no_signed_prospectus'
    | 'no_investor_6_months'
    | 'no_reconciled_day'
    | 'no_complaint_due';

export type SandboxMeasure = {
    key: SandboxMeasureKey;
    compare: '<=' | '>=' | '<' | '>' | '=';
    target: number;
    unit: 'hours' | 'percent' | 'points' | 'count';
    value: number | null;
    status: 'green' | 'red' | 'none';
    not_measured: SandboxMeasureGap | null;
    /** The span the value covers, shown under the measure's name. */
    window: 'weeks_12' | 'all_time' | 'now' | 'days_30';
    trend: { week_start: string; value: number | null }[];
};

/** What a personal-data request asks for (BRS v4.2 OD-33): a copy, or deletion. */
export type PersonalDataKind = 'export' | 'erasure';

/** Where a personal-data request stands: waiting, copy released, data deleted, or refused. */
export type PersonalDataStatus = 'received' | 'ready' | 'erased' | 'refused';

/** The categories of the personal-data inventory, as the server names them. */
export type PersonalDataCategoryKey =
    | 'account'
    | 'security'
    | 'preferences'
    | 'waitlist'
    | 'identity'
    | 'money'
    | 'investments'
    | 'roles'
    | 'consents'
    | 'messages'
    | 'activity';

/** One inventory category: where it is kept, and whether a deletion erases it or the law keeps it. */
export type PersonalDataCategory = {
    key: PersonalDataCategoryKey;
    where: string[];
    on_erase: 'erase' | 'keep';
    retention: 'until_erased' | 'after_closure';
};

export type PersonalDataRow = {
    id: string;
    reference: string;
    kind: PersonalDataKind;
    status: PersonalDataStatus;
    person: string;
    received_at: string;
    due_at: string;
    overdue: boolean;
    link: RouteLink;
};

export type PersonalDataDetail = {
    id: string;
    reference: string;
    kind: PersonalDataKind;
    channel: 'in_app' | 'staff';
    status: PersonalDataStatus;
    person: { user_id: number; name: string; email: string; closed: boolean };
    note: string | null;
    logged_by: string | null;
    received_at: string;
    due_at: string;
    overdue: boolean;
    answered_at: string | null;
    answered_by: string | null;
    reason: string | null;
    kept_until: string | null;
    erased: PersonalDataCategoryKey[];
    kept: PersonalDataCategoryKey[];
    /** What still keeps a deletion from running, in the account-closure codes. */
    blockers: { code: string; role: string }[];
    close: RouteLink;
    copy: RouteLink;
    complete: RouteAction | null;
    refuse: RouteAction | null;
};

/** Admin › Personal data (BRS v4.2 OD-33): requests for a copy or deletion, and the data inventory. */
export type AdminPersonalDataProps = AdminFrameShellProps & {
    contract_version: 'staff-personal-data-v1';
    staff_access_version: 'staff-access-v1';
    server_time: string;
    allowed_actions: never[];
    search: string;
    stats: { key: 'open' | 'overdue' | 'answered'; value: StatValue }[];
    requests: PersonalDataRow[];
    request: PersonalDataDetail | null;
    inventory: PersonalDataCategory[];
    retention_years: number;
    answer_days: number;
    log: RouteAction;
};

/** Admin › Sandbox measures (BRS v4.1 ADM-R12); the CMA supervisor seat sees it read-only. */
export type AdminSandboxMeasuresProps = AdminFrameShellProps & {
    measured_at: string | null;
    measures: SandboxMeasure[];
    /** The CMA alert outbox, newest first (BRS v4.2 ADM-R07). */
    cma_alerts: CmaAlert[];
};

/**
 * One alert to the CMA (BRS v4.2 ADM-R07), raised once for its trigger and subject. It waits in
 * the outbox (`delivered_at` null) until the CMA names a delivery route.
 */
export type CmaAlert = {
    id: string;
    trigger: 'cpa_deadline_missed' | 'reconciliation_break' | 'market_halted';
    subject_id: string;
    summary: string;
    raised_at: string;
    delivered_at: string | null;
};

/** Admin › Map, alerts and perks (BRS v4.1 ADM-R13). No investor location appears anywhere. */
export type AdminMapPerksProps = AdminFrameShellProps & {
    weeks: MapPerksWeek[];
    alerts: { on: number; investors: number };
    perks: {
        offering: number;
        paused: number;
        ended: number;
        months: MapPerksMonth[];
        costs: MapPerksCost[];
    };
};

/** A kind of record the console search finds (`staff-search-v1`). */
export type ConsoleRecordKind =
    | 'user'
    | 'business'
    | 'institution'
    | 'auditor'
    | 'staff'
    | 'note'
    | 'application'
    | 'withdrawal'
    | 'disbursement'
    | 'complaint'
    | 'data_request'
    | 'audit'
    | 'exception'
    | 'ledger';

export type ConsoleRecord = {
    kind: ConsoleRecordKind;
    id: string;
    title: string;
    reference: string | null;
    status: string | null;
    detail: string | null;
    amount: Money | null;
    link: RouteLink;
};

/** The records a console search found; `corrected` is the search with its mistyped names put right. */
export type ConsoleSearchResult = {
    contract_version: 'staff-search-v1';
    query: string;
    corrected: string | null;
    records: ConsoleRecord[];
};

/** What the console's settings are set to now, each part only for a viewer whose page shows it. */
export type ConsoleSearchSettings = {
    contract_version: 'staff-search-settings-v1';
    policies: PolicyRule[];
    engines: EngineRow[];
    ratings: EngineRow[];
    pauses: {
        key: Exclude<PlatformSwitchKey, 'business'>;
        paused: boolean;
    }[];
    features: { key: PlatformFeatureKey; enabled: boolean }[];
    legal: boolean;
    automations: MessageAutomation[];
    templates: MessageTemplate[];
};
