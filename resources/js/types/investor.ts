import type { NearbyAlertSettings } from '@/types/nearby';
import type { ProspectusInputs, ReadinessRequirementCode } from './business';
import type { LegalDocumentText } from './legal';
import type { Money } from './money';
import type { DealPerk } from './perks';
import type { RouteAction, RouteLink } from './routing';
import type {
    Bps,
    C3PreviewOutcome,
    CampaignLifecycle,
    RaisingLifecycle,
    CampaignRestriction,
    Clock,
    CoarseInFlight,
    EarningsFee,
    InstalmentStatus,
    KigaliDate,
    LateFeeStatus,
    LateFeeStep,
    Ordinals,
    Pagination,
    PlusTier,
    ProviderOutcomeState,
    Receipt,
    ServicingState,
    UnitRights,
    Units,
} from './settlement';
import type { SupportCenter } from './support';

/**
 * Investor app page contracts (Phase 1B, MVP-INVESTOR-SCR-01..05, 08, 10, 11 and the Investor
 * auth/verification flow). Every figure is a server fact — quantities, totals, fees, yields, payout
 * schedules, portfolio values and wallet balances all arrive already computed; the client formats
 * and arranges them and never does arithmetic that decides anything. The purchase unit is exactly
 * RWF 5,000 of principal per note unit (engineering contract §11.2), but even that arrives as
 * `unit_price` rather than being assumed.
 *
 * Secondary trading, "sell back to Rozine", Rozine Plus Auto-Deploy and a tier-ladder screen, the
 * watchlist, Investor Academy and referral screens are outside the MVP and have no contract here.
 * The Plus fee on earnings itself is carried by the C3 quote and terms (`EarningsFee`).
 */

/* ------------------------------------------------------------------------------------------ */
/* Shared shapes                                                                               */
/* ------------------------------------------------------------------------------------------ */

/** The published rating bands; the word leads, the five-point score supports. */
export type InvestorRatingBand = 'strong' | 'stable' | 'weak' | 'distressed';

export type InvestorRating = {
    band: InvestorRatingBand;
    /** The published score on the five-point scale, formatted by the engine: "4.2". */
    score: string;
};

/**
 * The business's brand accent, from the design's industry palette. An enum rather than a hex so
 * the client can give each one a dark-mode pair.
 */
export type BusinessAccent =
    | 'green'
    | 'blue'
    | 'amber'
    | 'purple'
    | 'teal'
    | 'magenta'
    | 'ink';

/** A photo the business or its Audit Partner filed. `url` is null until the file is available. */
export type EvidencePhoto = {
    url: string | null;
    caption: string;
};

/** Where the Investor shell's tabs and launcher go. Market is secondary trading and is not built. */
export type InvestorAppLinks = {
    deals: RouteLink;
    portfolio: RouteLink;
    market: RouteLink;
    cart: RouteLink;
    profile: RouteLink;
    wallet: RouteLink;
    notifications: RouteLink;
    launcher: RouteLink;
};

export type WalletSummary = {
    available: Money;
    /** The next scheduled payout to this investor, or null when nothing is scheduled. */
    next_payout: { amount: Money; due_on: string } | null;
};

/* ------------------------------------------------------------------------------------------ */
/* Deals (MVP-INVESTOR-SCR-01) and deal detail (SCR-02)                                        */
/* ------------------------------------------------------------------------------------------ */

/**
 * Where a listing stands. Only `open` may be bought; the others explain themselves (crosswalk
 * SCR-01-ST-02 sold out, SCR-02-ST-01..03 sold out mid-read / frozen / withdrawn).
 */
export type DealStatus = 'open' | 'sold_out' | 'frozen' | 'withdrawn';

export type DealCard = {
    id: string;
    name: string;
    accent: BusinessAccent;
    industry: string;
    district: string;
    rating: InvestorRating;
    /** A sealed Field Flash report is on file. */
    audited: boolean;
    just_listed: boolean;
    photos: EvidencePhoto[];
    raised: Money;
    target: Money;
    /** Share of the target funded, engine-rounded to one decimal: "78.1". */
    funded_pct: string;
    avg_monthly_revenue: Money;
    left_to_fill: Money;
    units_sold: number;
    units_total: number;
    units_left: number;
    investors: number;
    /** Campaign close, RFC 3339. The countdown renders against `server_time`. */
    closes_at: string;
    story: string;
    /** Flat total return over the whole term, one decimal: "13.5". Never annualised. */
    rate_pct: string;
    term_months: number;
    status: DealStatus;
    links: {
        /** Full deal page (phone) / the deal focused in the Deals panel (wide screen). */
        detail: RouteLink;
    };
};

/** The Deals sorts. There is no In cart sort: BRS v4.2 INV-R02 removed the cart. */
export type DealSortKey = 'all' | 'top_interest' | 'top_rated' | 'top_picks';

export type DealSort = {
    key: DealSortKey;
    active: boolean;
    link: RouteLink;
};

export type IndustryFilter = {
    /** Null for "All". */
    industry: string | null;
    count: number;
    active: boolean;
    link: RouteLink;
};

/** What the investor may do right now, and why not (crosswalk SCR-01-ST-03 gated). */
export type InvestGate =
    | { status: 'eligible' }
    | { status: 'verification_required'; link: RouteLink }
    | { status: 'verification_pending' }
    | { status: 'restricted' };

export type UseOfFunds =
    | 'inventory'
    | 'equipment'
    | 'expansion'
    | 'hiring'
    | 'working_capital'
    | 'other';

export type DealFinancials = {
    avg_monthly_revenue: Money;
    ebitda: Money;
    existing_debt: Money;
    /** Rozine's appraised repayment capacity for the business. */
    capacity: Money;
};

export type TrackRecord = {
    raises: number;
    /** Share of scheduled repayments made on time, or null before the first fell due. */
    on_time_pct: number | null;
    repaid: Money;
};

export type AboutBusiness = {
    /** RDB company code — never a tax identifier (BRS AC-9). */
    company_code: string;
    registered_year: number;
    years_operating: number;
    team_size: number;
    address: string;
};

/** The sealed Field Flash report (audit evidence), as the Audit Partner filed it. */
export type AuditEvidence = {
    standard: string;
    partner: string;
    licence: string;
    verified_on: string;
    cash_observed: Money;
    inventory_sample: number;
    /** Signed variance against telemetry, one decimal: "-2.0". */
    variance_pct: string;
    /** The engine's own tolerance verdict; the client never compares the number. */
    variance_within_tolerance: boolean;
    /** SHA-256 of the sealed report. */
    digest: string;
    photos: { label: string; geo: string; url: string | null }[];
    /** The signed report PDF. */
    report: RouteLink;
};

export type ProofPhoto = EvidencePhoto & {
    /** A required shot of the procedure, rather than one the auditor added. */
    required: boolean;
    gps: string;
    captured_at: string;
};

export type MonthlyUpdateStatus = 'healthy' | 'watch';

/** One verified monthly report (published after audit and co-signature). */
export type MonthlyUpdateSummaryCode =
    | 'verified'
    | 'difference'
    | 'suspended'
    | 'restricted';

export type MonthlyUpdate = {
    id: string;
    /** First day of the reported month, RFC 3339. */
    month: string;
    status: MonthlyUpdateStatus;
    summary: string;
    /** Which verdict `summary` states, so the page words it in the investor's language (QA #1147). */
    summary_code?: MonthlyUpdateSummaryCode | null;
    /** Signed net for the month. */
    net: Money;
    inflow: Money;
    outflow: Money;
    business_note: string;
    auditor: { name: string; licence: string; verified_on: string };
    auditor_note: string;
    photos: ProofPhoto[];
};

export type DealDetail = DealCard & {
    use_of_funds: UseOfFunds[];
    financials: DealFinancials;
    /** Rozine's published rating basis, as the engine explains it. */
    rationale: string;
    track_record: TrackRecord | null;
    about: AboutBusiness;
    audit: AuditEvidence | null;
    updates: MonthlyUpdate[];
    /** A monthly report that missed the 7th, if one did. */
    overdue_report: { month: string } | null;
};

/** The server's quote for `units` notes of the focused deal. */
export type InvestQuote = {
    deal_id: string;
    units: number;
    unit_price: Money;
    amount: Money;
    rate_pct: string;
    expected_return: Money;
    /** The 1% investor payout fee over the whole schedule (CFG-04). */
    payout_fee: Money;
    /** What the investor gets back at maturity, after the investor payout fee. */
    get_back: Money;
    /** The most units this investor may take now (exposure caps and what is left). */
    max_units: number;
};

export type InvestorDealsProps = {
    server_time: string;
    wallet: WalletSummary;
    unread_notifications: number;
    gate: InvestGate;
    sorts: DealSort[];
    industries: IndustryFilter[];
    deals: DealCard[];
    /** The deal in front of the deck, in full — the wide-screen detail panel. Null when empty. */
    focus: DealDetail | null;
    quote: InvestQuote | null;
    links: InvestorAppLinks & {
        deposit: RouteLink;
        withdraw: RouteLink;
        /** Checkout for the focused deal; the client adds `units`. Null while it cannot be bought. */
        checkout: RouteLink | null;
    };
};

/**
 * The phone deal page. The quote reloads in place (`only: ['quote']`, with `units`). On a wide
 * screen the same deal shows in the Deals detail panel instead, so `home` is drawn there.
 */
export type InvestorDealProps = {
    server_time: string;
    deal: DealDetail;
    gate: InvestGate;
    quote: InvestQuote | null;
    home: InvestorDealsProps;
    links: {
        back: RouteLink;
        checkout: RouteLink | null;
    };
};

/* ------------------------------------------------------------------------------------------ */
/* Checkout (MVP-INVESTOR-SCR-03)                                                              */
/* ------------------------------------------------------------------------------------------ */

/** Stable refusal codes (engineering contract §4); the client maps each to localized text. */
export type CheckoutRefusalCode =
    | 'TRADE_BELOW_MINIMUM'
    | 'INSUFFICIENT_AVAILABLE_FUNDS'
    | 'EXPOSURE_LIMIT'
    | 'NOTE_INELIGIBLE'
    | 'RESERVATION_EXPIRED'
    | 'RESTRICTION_ACTIVE'
    | 'VERSION_CONFLICT';

export type CheckoutQuote = {
    units: number;
    unit_price: Money;
    amount: Money;
    rate_pct: string;
    term_months: number;
    expected_return: Money;
    /** The 1% investor payout fee over the whole schedule (CFG-04), exact. */
    payout_fee: Money;
    maturity_value: Money;
    maturity_date: string;
    /** The quote the confirmation commits to (idempotency and revision check). */
    revision: number;
};

export type CheckoutReceipt = {
    transaction_id: string;
    reference: string;
    amount: Money;
    units: number;
    expected_return: Money;
    maturity_value: Money;
    maturity_date: string;
    confirmed_at: string;
    link: RouteLink;
};

export type InvestorCheckoutProps = {
    server_time: string;
    deal: Pick<
        DealCard,
        | 'id'
        | 'name'
        | 'accent'
        | 'rate_pct'
        | 'term_months'
        | 'closes_at'
        | 'status'
    >;
    quote: CheckoutQuote;
    limits: { min_units: number; max_units: number };
    /** Quick picks with their server amounts (the design's 5K / 10K / 25K / 50K). */
    quick_picks: { units: number; amount: Money }[];
    /** Primary checkout is paid from the wallet only (CFG-03). */
    wallet: { available: Money; sufficient: boolean };
    /** The cost and risk disclosure the investor must acknowledge, at its version. */
    disclosure: { version: string; points: string[] };
    refusal: { code: CheckoutRefusalCode } | null;
    receipt: CheckoutReceipt | null;
    /** Deals, drawn beneath the sheet. */
    home: InvestorDealsProps;
    /**
     * Another quantity reloads `quote`, `wallet` and `refusal` in place (`units`). A confirmation
     * posts `deal`, `units`, the quote `revision` and the acknowledged disclosure version; the
     * server answers with `receipt` set, or a `refusal` code and a fresh quote.
     */
    links: {
        close: RouteLink;
        portfolio: RouteLink;
        deals: RouteLink;
        deposit: RouteLink;
    };
    actions: { confirm: RouteAction };
};

/* ------------------------------------------------------------------------------------------ */
/* Portfolio (MVP-INVESTOR-SCR-04) and holding detail (SCR-05)                                 */
/* ------------------------------------------------------------------------------------------ */

/** The wallet history's range chips (design "activityRanges"). */
export type WalletPeriod = 'today' | '7d' | '30d' | 'all';

/** Crosswalk SCR-04-ST-02 / SCR-05-ST-01..03: arrears, matured, frozen and defaulted show at once. */
export type HoldingHealth =
    | 'healthy'
    | 'watch'
    | 'arrears'
    | 'frozen'
    | 'defaulted'
    | 'matured';

export type HoldingSummary = {
    id: string;
    name: string;
    accent: BusinessAccent;
    industry: string;
    district: string;
    health: HoldingHealth;
    /**
     * Cumulative performance figure: what was invested plus the gross return received so far. It
     * is not the current outstanding asset value or a spendable balance. Principal repaid is not
     * earnings and is not counted as a gain; this figure makes no promise against actual credit
     * losses. `gain` is `value − invested`.
     */
    value: Money;
    invested: Money;
    /**
     * Signed: `value − invested`, the gross return received so far, before the fee on earnings.
     * The net earnings figure is C4 `PortfolioEarnings.realised.net_return`.
     */
    gain: Money;
    /** Signed, one decimal: "13.3". */
    gain_pct: string;
    /** Share of scheduled payments made, 0–100. */
    repaid_pct: number;
    matures_on: string;
    payments_made: number;
    payments_total: number;
    link: RouteLink;
};

/** Legacy: C4 `PortfolioEarnings` replaces these totals once the server sends credited payouts. */
export type PortfolioTotals = {
    businesses: number;
    value: Money;
    invested: Money;
    gain: Money;
    /** The gross return received so far in server_time's calendar month (Kigali), as `gain` is. */
    this_month: Money;
    /** Scheduled, not yet paid: labelled as a projection. The first three `payouts` months. */
    projected_3m: Money;
    /** The first `payouts` month and its amount. */
    next_payout: { amount: Money; month: string } | null;
    /** `projected_3m` over its three months, half-up: the projection's monthly average. */
    avg_monthly: Money;
};

/**
 * One calendar month of the scheduled payouts of the notes still paying (healthy or watch), each
 * unpaid instalment in the month it falls due, or where a declared on-track plan moves it.
 */
export type PayoutMonth = {
    /** The first of the month, Kigali midnight. */
    month: string;
    amount: Money;
    /** Bar height as a share of the tallest month, 0–100, from the server. */
    bar_pct: number;
    payers: { name: string; accent: BusinessAccent; amount: Money }[];
};

export type Concentration =
    | { status: 'concentrated'; business: string; share_pct: number }
    | { status: 'balanced' };

/** The design's Portfolio tabs; Secondary and Saved have no read yet and open empty. */
export type PortfolioTab = 'active' | 'matured' | 'secondary' | 'saved';

export type InvestorPortfolioProps = {
    tab: PortfolioTab;
    tabs: { key: PortfolioTab; active: boolean; link: RouteLink }[];
    totals: PortfolioTotals;
    holdings: HoldingSummary[];
    payouts: PayoutMonth[];
    industries: {
        name: string;
        accent: BusinessAccent;
        amount: Money;
        share_pct: number;
    }[];
    risk: { band: InvestorRatingBand; share_pct: number }[];
    concentration: Concentration | null;
    /** Uninvested wallet cash, or null when there is none. */
    idle: Money | null;
    /** Units bought on the market and still held, listed on the Secondary tab. */
    bought?: BoughtLot[];
    links: InvestorAppLinks;
};

/** Units bought on the market and still held, at the price paid. */
export type BoughtLot = {
    lot_id: string;
    note_id: string;
    name: string;
    accent: BusinessAccent;
    industry: string;
    units: string;
    price: Money;
    paid: Money;
    bought_at: string;
    link: RouteLink;
};

export type RecoveryStepState = 'done' | 'current' | 'pending';

export type HoldingDetail = HoldingSummary & {
    rating: InvestorRating;
    rate_pct: string;
    expected_profit: Money;
    maturity_value: Money;
    received: Money;
    next_payment: { amount: Money; due_on: string } | null;
    /** Payments made so far and how many of them arrived on time. */
    on_time: { made: number; on_time: number; late: number };
    months_left: number;
    investors: number;
    rating_change: {
        from: InvestorRating;
        to: InvestorRating;
        reasons: { label: string; delta: string }[];
    } | null;
    /**
     * A declared, approved deferral. Penalties are platform revenue rather than an investor
     * entitlement (CFG-04), so the design's "Extra paid to you" row has no field here.
     */
    recovery_plan: {
        state: 'on_track' | 'off_track';
        reason: string;
        money_arrives: string;
        deferred: Money;
    } | null;
    arrears: {
        days_overdue: number;
        steps: {
            key: 'missed' | 'contacted' | 'plan' | 'resume';
            state: RecoveryStepState;
        }[];
    } | null;
    photos: EvidencePhoto[];
    updates: MonthlyUpdate[];
};

export type InvestorHoldingProps = {
    holding: HoldingDetail;
    links: InvestorAppLinks & { back: RouteLink };
};

/* ------------------------------------------------------------------------------------------ */
/* Wallet (MVP-INVESTOR-SCR-08) and receipts                                                   */
/* ------------------------------------------------------------------------------------------ */

export type FundingKind = 'deposit' | 'withdraw';

export type PayoutAccountKind = 'mtn' | 'airtel' | 'bank';

export type FundingMethod = {
    id: string;
    kind: PayoutAccountKind;
    /** "MTN MoMo", "Bank of Kigali". */
    label: string;
    /** Masked by the server: "+250 788 ···· 456". */
    masked: string;
};

/** The server's reading of an entered amount: its fee and what lands. */
export type FundingQuote = {
    kind: FundingKind;
    amount: Money;
    fee: Money;
    /** Deposit: the new available balance. Withdrawal: what reaches the account. */
    result: Money;
    refusal:
        | 'TRADE_BELOW_MINIMUM'
        | 'INSUFFICIENT_AVAILABLE_FUNDS'
        | 'DAILY_LIMIT'
        | 'RESTRICTION_ACTIVE'
        | null;
};

export type TransactionKind =
    | 'deposit'
    | 'withdrawal'
    | 'investment'
    | 'payout'
    | 'refund'
    | 'fee';

export type TransactionStatus = 'completed' | 'pending' | 'failed';

export type TransactionItem = {
    id: string;
    kind: TransactionKind;
    /** The counterparty: a business, a mobile-money account or a bank. */
    counterparty: string;
    occurred_at: string;
    /** Signed. */
    amount: Money;
    status: TransactionStatus;
    link: RouteLink;
};

export type TransactionReceipt = TransactionItem & {
    transaction_id: string;
    reference: string;
    balance_before: Money;
    balance_after: Money;
    /** Withdrawals only: gross, fee and what reached the account. */
    breakdown: { gross: Money; fee: Money; net: Money } | null;
    /** Payouts only: principal and return in this payout, and the investor fee. */
    payout: {
        principal: Money;
        return: Money;
        fee: Money;
    } | null;
};

export type EarningsRange = '3m' | '6m' | '12m' | 'ytd';

export type EarningsHistory = {
    from: string;
    to: string;
    ranges: { key: EarningsRange; active: boolean; link: RouteLink }[];
    totals: {
        interest: Money;
        received: Money;
        payouts: number;
        avg_monthly: Money;
    };
    months: {
        month: string;
        payouts: number;
        interest: Money;
        total: Money;
    }[];
};

export type TransactionRange = 'today' | '7d' | '30d' | 'all';

export type InvestorWalletProps = {
    wallet: {
        available: Money;
        status: 'active' | 'restricted';
        pending_withdrawal: Money | null;
    };
    funding: {
        /**
         * The open panel. Null on a phone means it is closed; a wide screen always shows one, with
         * deposit as the resting state (design L5417).
         */
        kind: FundingKind | null;
        methods: FundingMethod[];
        /** Quick amounts (50K / 100K / 500K / 1M). */
        picks: Money[];
        quote: FundingQuote | null;
    };
    earnings: EarningsHistory;
    transactions: {
        range: TransactionRange;
        ranges: { key: TransactionRange; active: boolean; link: RouteLink }[];
        items: TransactionItem[];
        exports: { pdf: RouteLink; csv: RouteLink };
    };
    /** The opened receipt, when the route names one. */
    receipt: TransactionReceipt | null;
    /**
     * An entered amount reloads `funding` in place (`kind`, `amount`); an earnings date range reloads
     * `earnings` (`from`, `to`). Deposit and withdrawal post `amount` and `method`.
     */
    links: InvestorAppLinks & {
        /** The wallet with no panel or receipt open. */
        close: RouteLink;
        deposit: RouteLink;
        withdraw: RouteLink;
        link_account: RouteLink;
    };
    actions: { deposit: RouteAction; withdraw: RouteAction };
};

/* ------------------------------------------------------------------------------------------ */
/* Profile (MVP-INVESTOR-SCR-11) and statements (SCR-10)                                       */
/* ------------------------------------------------------------------------------------------ */

export type InvestorType = 'individual' | 'institution';

export type KycState = 'verified' | 'pending' | 'unverified' | 'expired';

/**
 * The design's profile sub-pages (Investor.dc.html L9933–9941), plus the Disclaimers. `plan` has
 * no approved content yet and shows an empty state; `terms`, `privacy` and `disclaimers` show the
 * current document in place. `automation`
 * (MVP-INVESTOR-SCR-09) is a gated explainer only: Auto-Deploy cannot run in the MVP (D-61, C-29),
 * so it carries no mandate, tier or outcome data.
 */
export type ProfileSection =
    | 'overview'
    | 'personal'
    | 'plan'
    | 'security'
    | 'linked'
    | 'statements'
    | 'help'
    | 'terms'
    | 'privacy'
    | 'disclaimers'
    | 'automation'
    | 'alerts';

export type LinkedAccount = FundingMethod & {
    verified: boolean;
    /** Null until unlinking has a live command; the account is then listed without it. */
    unlink: RouteAction | null;
};

export type StatementFile = {
    /** First day of the month, or the financial year start for the annual summary. */
    period: string;
    kind: 'monthly' | 'annual';
    /** Still accruing: the period is not closed yet (crosswalk SCR-10-ST-02). */
    complete: boolean;
    link: RouteLink;
};

export type InvestorProfileProps = {
    section: ProfileSection;
    /** On the Terms, Privacy Notice or Disclaimers section, that document read in place; otherwise null. */
    legal_document: LegalDocumentText | null;
    identity: {
        name: string;
        email: string;
        investor_type: InvestorType;
        kyc: KycState;
        member_since: string;
    };
    /** Read-only. Phone, country and street address are not collected, so they are null. */
    personal: {
        name: string;
        email: string;
        phone: string | null;
        id_type: IdDocument | null;
        /** The approved document's number with all but its last four characters hidden. */
        id_number: string | null;
        /** Not collected yet; the page shows it as unknown. */
        country: string | null;
        address: null;
    };
    security: {
        two_factor: boolean;
        /** Whether a new device's sign-in is also e-mailed (the design's Login alerts). */
        login_alerts: boolean;
        update_login_alerts: { url: string; method: 'put' };
    };
    linked: {
        accounts: LinkedAccount[];
        banks: { code: string; name: string }[];
    } | null;
    statements: {
        annual: StatementFile | null;
        monthly: StatementFile[];
    } | null;
    /**
     * The Help center's support chat (BRS v2.0 CMP-R03): the Investor's complaints, newest first,
     * and where a first message opens a new one.
     */
    support: SupportCenter;
    /**
     * Automatic investing (BRS v4.1 INV-R04), Auto-Deploy for an institution: on its own section only,
     * null elsewhere.
     */
    automation: AutomaticInvesting | null;
    /** Nearby alerts (BRS v4.1 MAP-R04), on Profile › Notifications only; null elsewhere. */
    nearby: NearbyAlertSettings | null;
    /** A destination with no live route yet is null and its row hidden (C3InvestorShellLinks). */
    links: C3InvestorShellLinks & {
        deals: RouteLink;
        overview: RouteLink;
        personal: RouteLink;
        plan: RouteLink;
        security: RouteLink;
        linked: RouteLink;
        statements: RouteLink;
        help: RouteLink;
        terms: RouteLink;
        privacy: RouteLink;
        disclaimers: RouteLink;
        /** The Automatic investing screen (Auto-Deploy for an institution). */
        automation: RouteLink;
        /** Profile › Notifications: the nearby alerts switch. */
        alerts: RouteLink;
        verification: RouteLink | null;
        /** The account's security settings, where the password and two-factor sign-in are managed. */
        security_settings: RouteLink;
    };
    /** `link_account` is null until linking has a live command; no form is offered then. */
    actions: {
        link_account: RouteAction | null;
        logout: RouteAction;
        save_automation: RouteAction;
    };
};

export type InvestingStyle = 'steady' | 'balanced' | 'ambitious';

/** The Automatic investing screen's facts (BRS v4.1 INV-R04); amounts are whole RWF. */
export type AutomaticInvesting = {
    /** False for an account with no investor identity yet: nothing can be saved. */
    available: boolean;
    /** False until the investor first saves settings; the form then shows the defaults, switched off. */
    configured: boolean;
    /** An approved institution's KYB commitment and the least its budget may be while switched on. */
    institution: { monthly_commitment: number; min_budget: number } | null;
    settings: {
        revision: number;
        enabled: boolean;
        monthly_budget: number;
        style: InvestingStyle;
        reinvest: boolean;
        excluded_sectors: string[];
        saved_at: string;
    };
    /** Every sector a listed raise is in, with those already excluded. */
    sectors: string[];
    /** The day of the month budget reminders start. */
    reminder_day: number;
    /** "Get my money back": what returns, and by when, if switched off now. */
    money_back: {
        committed: number;
        notes: number;
        notes_count: number;
        last_payout_on: string | null;
    } | null;
    recent: {
        id: string;
        campaign_id: string;
        commitment_id: string | null;
        business: string | null;
        units: number;
        amount: number;
        share: 'automatic' | 'open' | 'standby';
        state: string;
        created_at: string;
    }[];
    /** BRS v4.1 INV-R11: places held for the investor on full raises, used if someone withdraws. */
    standby: {
        id: string;
        campaign_id: string;
        business: string | null;
        units: number;
        amount: number;
        placed_at: string;
        cancel: RouteAction;
    }[];
};

/* ------------------------------------------------------------------------------------------ */
/* Auth, sign-up and verification (the Investor app's own design)                              */
/* ------------------------------------------------------------------------------------------ */

/** Headline figures quoted by the auth copy, from policy rather than the design's literals. */
export type InvestorPitch = {
    rate_min_pct: string;
    rate_max_pct: string;
    term_min_months: number;
    term_max_months: number;
    unit_price: Money;
};

export type InvestorIntroProps = {
    pitch: InvestorPitch;
    links: { start: RouteLink; login: RouteLink };
};

export type InvestorAuthProps = {
    mode: 'login' | 'register';
    pitch: InvestorPitch;
    investor_type: InvestorType;
    status?: string;
    links: {
        login: RouteLink;
        register: RouteLink;
        /** Phone role cards go straight to sign-up with the chosen type. */
        individual: RouteLink;
        institution: RouteLink;
        /** Wide-screen type toggles keep the panel and switch its type. */
        pick_individual: RouteLink;
        pick_institution: RouteLink;
    };
    actions: { login: RouteAction; start: RouteAction };
};

export type SignUpStep =
    | 'identity'
    | 'address'
    | 'contact'
    | 'security'
    | 'payment'
    | 'agree';

export type IdDocument = 'national_id' | 'passport' | 'drivers_license';

export type SignUpDraft = {
    investor_type: InvestorType;
    first_name: string;
    last_name: string;
    address: string;
    id_type: IdDocument;
    id_number: string;
    /** Institutions: the RDB company code (never a tax identifier). */
    company_code: string;
    country: string;
    province: string;
    district: string;
    sector: string;
    cell: string;
    email: string;
    phone_country: string;
    phone: string;
    secret: 'pin' | 'password';
    payment_method: PayoutAccountKind | null;
    otp_sent: boolean;
    payment_verified: boolean;
};

export type InvestorSignUpProps = {
    step: SignUpStep;
    draft: SignUpDraft;
    /** Countries eligible under `eligibility.investor.allowedCountries`. */
    countries: string[];
    documents: { terms: RouteLink; privacy: RouteLink };
    links: { back: RouteLink };
    actions: { save: RouteAction; send_otp: RouteAction; finish: RouteAction };
};

export type KycStep = 'personal' | 'document' | 'liveness';

export type KycInstitutionStep = 'entity' | 'representative' | 'declarations';

export type UploadState = {
    status: 'missing' | 'uploaded' | 'verified';
    /** The person's own current file, shown back to them; only on an individual's ID and selfie. */
    filename?: string;
    media_type?: string;
    link?: RouteLink;
};

export type EntityType =
    | 'fund'
    | 'sacco'
    | 'treasury'
    | 'insurer'
    | 'pension'
    | 'other';

export type FundsSource =
    | 'operations'
    | 'member_savings'
    | 'investment_returns'
    | 'premiums'
    | 'contributions'
    | 'other';

/**
 * The live submission's command envelope (MVP-INVESTOR-SCR-03). Absent on preview fixtures, which
 * send no `request_id`. `submitted` waits for Compliance; `rejected` carries the reason and reopens.
 */
export type KycSubmission = {
    identity_context_revision: number;
    revision: number;
    status: 'draft' | 'submitted' | 'approved' | 'rejected';
    decision_reason: string | null;
    /** What Compliance asked to change, kept while the person edits the check (24 Nov 2026). */
    requested_changes?: {
        reason: string;
        requested_at: string;
        items: { key: string; label: string; note: string }[];
    } | null;
};

export type InvestorVerificationProps =
    | ({
          investor_type: 'individual';
          step: KycStep;
          /** The app this identity check is for: only an Investor check grants Investor access. */
          purpose?: 'investor' | 'business' | 'auditor';
          country: string;
          date_of_birth: string;
          id_type: IdDocument;
          id_number: string;
          /** An Auditor check also carries the ICPAR licence, verified with the identity in one review. */
          licence_number?: string;
          /** YYYY-MM-DD. */
          licence_expires_on?: string;
          uploads: {
              front: UploadState;
              back: UploadState;
              selfie: UploadState;
              /** The ICPAR licence certificate, for an Auditor check only. */
              certificate?: UploadState;
          };
          links: { back: RouteLink };
          actions: {
              save: RouteAction;
              upload: RouteAction;
              submit: RouteAction;
          };
      } & Partial<KycSubmission>)
    | {
          investor_type: 'institution';
          step: KycInstitutionStep;
          entity_type: EntityType | null;
          company_code: string;
          incorporated: string;
          representative: { name: string; role: string; id_number: string };
          funds_source: FundsSource | null;
          annual_commitment: string;
          uploads: {
              certificate: UploadState;
              resolution: UploadState;
              selfie: UploadState;
          };
          links: { back: RouteLink };
          actions: {
              save: RouteAction;
              upload: RouteAction;
              submit: RouteAction;
          };
      };

export type InvestorVerifiedProps = {
    wallet: { available: Money };
    open_deals: number;
    links: { deals: RouteLink };
};

/* ------------------------------------------------------------------------------------------ */
/* Checkpoint 3: investor-primary-v1 (C3 contract proposal v2 §2a–2d)                         */
/* ------------------------------------------------------------------------------------------ */

/*
 * Additive and non-activatable. The Phase 1B shapes above stay untouched; the Investor pages read
 * these instead, and are reviewed only through synthetic `preview/{fixture}` fixtures until the
 * server Resources exist. Names that would collide with a Phase 1B shape carry a `C3` prefix.
 */

/** What every C3 Investor page carries (v2 §2). `server_time` is fresh on every response. */
export type InvestorPageContract = {
    contract_version: 'investor-primary-v1';
    identity_context_revision: number;
    server_time: string;
    allowed_actions: InvestorAllowedAction[];
};

export type InvestorAllowedAction =
    | 'wallet.deposit'
    | 'primary.reserve'
    | 'primary.confirm'
    | 'primary.release'
    | 'primary.cancel'
    | 'wallet.move_sale_proceeds';

/* Wallet (v2 §2a) ------------------------------------------------------------------------- */

export type WalletBucket = 'available' | 'held' | 'committed';

/**
 * Ledger-derived balances. `total` is available + held + unissued committed, each counted once
 * (H5); only `available` is spendable. Pending deposits sit outside `total`: they are not credited.
 */
export type WalletBalances = {
    revision: number;
    status: 'active' | 'restricted';
    restriction: { code: 'RESTRICTION_ACTIVE'; since: string } | null;
    total: Money;
    breakdown: { available: Money; held: Money; committed: Money };
    pending_deposits: Money;
    /** Cash held for withdrawals the provider has not yet paid or returned; outside `total`. */
    pending_withdrawals: Money;
    /**
     * The Sale proceeds wallet (BRS v4.1 LED-R07): resale money kept apart from the main wallet,
     * never reinvested automatically; it moves to the main wallet or is withdrawn. Inside `total`.
     */
    sale_proceeds?: Money;
};

/** Explicitly synthetic and versioned in fixtures; never frozen as live policy (H6). */
export type DepositPolicy = {
    version: string;
    synthetic: boolean;
    fee: Money;
    minimum: Money | null;
    maximum: Money | null;
};

export type DepositRefusal =
    | 'VALIDATION_FAILED'
    | 'DEPOSIT_METHOD_UNVERIFIED'
    | 'POLICY_INPUT_REQUIRED';

/** What a deposit panel offers: the policy, the verified methods and the server's quote. */
export type DepositFunding = {
    kind: 'deposit' | null;
    policy: DepositPolicy | null;
    methods: FundingMethod[];
    picks: Money[];
    quote: DepositQuote | null;
};

export type DepositQuote = {
    amount: Money;
    fee: Money;
    credited: Money;
    refusal: DepositRefusal | null;
};

/**
 * A recorded deposit intent. The Investor sees no provider reference: `pending` and `unknown` both
 * read "not yet confirmed", and nothing is credited until a verified success adds `credit_receipt`.
 */
export type DepositIntent = {
    id: string;
    request_id: string;
    amount: Money;
    method: FundingMethod;
    created_at: string;
    state: ProviderOutcomeState;
    /** DEPOSIT_INTENT_RECORDED, immutable. */
    intent_receipt: Receipt;
    /** DEPOSIT_CREDITED, only after a verified success. */
    credit_receipt: Receipt | null;
    link: RouteLink;
};

/** The withdrawal rule (BRS LED-R04): RWF 1,000 to 2,000,000, no Rozine fee, the provider's charge shown first. */
export type WithdrawalTerms = {
    version: string;
    minimum: Money;
    maximum: Money;
    charge: Money;
    /** Rozine's withdrawal fee in force (zero while LED-R04 says no fee); older payloads omit it. */
    fee?: Money;
    /** Which wallet the quote reads: the main wallet, or Sale proceeds (LED-R07). */
    source?: 'main' | 'sale_proceeds';
    /** The server's reading of an entered amount; null until one is entered. */
    quote: WithdrawalQuote | null;
};

export type WithdrawalRefusal =
    | 'VALIDATION_FAILED'
    | 'INSUFFICIENT_AVAILABLE_FUNDS'
    | 'WITHDRAWAL_METHOD_UNVERIFIED'
    | 'WITHDRAWALS_PAUSED';

export type WithdrawalQuote = {
    amount: Money;
    charge: Money;
    /** Rozine's withdrawal fee, when one is in force. */
    fee?: Money;
    /** What reaches the account: the amount less the provider's charge and any Rozine fee. */
    received: Money;
    refusal: WithdrawalRefusal | null;
};

/**
 * A recorded withdrawal. Its amount left the available balance when it was recorded; a verified
 * success pays it out and a verified failure returns it, adding `settled_receipt` either way.
 */
export type WalletWithdrawal = {
    id: string;
    request_id: string;
    amount: Money;
    charge: Money;
    received: Money;
    method: FundingMethod;
    created_at: string;
    state: ProviderOutcomeState;
    /** WITHDRAWAL_RECORDED, immutable. */
    request_receipt: Receipt;
    /** WITHDRAWAL_PAID or WITHDRAWAL_RETURNED, once a verified outcome ended it. */
    settled_receipt: Receipt | null;
    link: RouteLink;
};

/** A live checkout reservation holding wallet cash. */
export type CheckoutHold = {
    reservation_id: string;
    deal_name: string;
    amount: Money;
    units: Units;
    clock: Clock;
    link: RouteLink;
};

/**
 * The shared `checkout_holds` prop: the signed-in Investor's live checkout holds, soonest to lapse
 * first, and the server time their countdown runs against. Null off the Investor app and on the
 * checkout page itself.
 */
export type SharedCheckoutHolds = {
    server_time: string;
    holds: {
        reservation_id: string;
        deal_name: string;
        amount: Money;
        units: Units;
        expires_at: string;
        link: RouteLink;
    }[];
};

/** Holds and internal transfers are kept apart from external cash movements (H5). */
export type WalletEntry =
    | {
          id: string;
          movement: 'external';
          kind: 'deposit' | 'withdrawal';
          direction: 'in' | 'out';
          amount: Money;
          counterparty: string;
          occurred_at: string;
          link: RouteLink;
      }
    | {
          id: string;
          movement: 'external';
          /** A business's note repayment paid on to the Investor, net of the fee on earnings. */
          kind: 'repayment';
          direction: 'in';
          amount: Money;
          counterparty: string;
          occurred_at: string;
          link: RouteLink;
      }
    | {
          id: string;
          movement: 'external';
          /** A resale trade: paid for units bought on the market, or received (net of the fee) for units sold. */
          kind: 'resale';
          direction: 'in' | 'out';
          amount: Money;
          counterparty: string;
          units: string;
          occurred_at: string;
          link: RouteLink;
      }
    | {
          id: string;
          movement: 'internal';
          kind: 'hold' | 'hold_release' | 'commitment' | 'commitment_refund';
          from: WalletBucket;
          to: WalletBucket;
          amount: Money;
          deal_name: string;
          occurred_at: string;
          link: RouteLink;
      };

export type WalletMovement = WalletEntry['movement'];

/**
 * The shell links a live C3 page may narrow (S3-B, #96 5868306136): a destination with no live
 * route yet is null and hidden, never pointed at an unrelated page. Wallet and the launcher always
 * exist. The Phase 1B `InvestorAppLinks` shape still fits, so populated links keep working.
 */
export type C3InvestorShellLinks = {
    deals: RouteLink | null;
    portfolio: RouteLink | null;
    /** Web only: the Market and Cart pages have no bearer-transport read. */
    market: RouteLink | null;
    cart: RouteLink | null;
    profile: RouteLink | null;
    /** Null before the identity is verified: there is no wallet yet. */
    wallet: RouteLink | null;
    notifications: RouteLink | null;
    launcher: RouteLink;
};

/** A web Investor page with no facts of its own yet (Market, Cart): the app frame's links only. */
export type InvestorShellPageProps = {
    identity_context_revision: number;
    links: C3InvestorShellLinks;
};

/** A live resale listing on the Market board (BRS v3.0 §12), with what this Investor may do with it. */
export type MarketListing = {
    listing_id: string;
    note_id: string;
    deal_name: string;
    remaining_units: string;
    /** Per unit, whole francs. */
    price: Money;
    listed_at: string;
    expires_at: string;
    /** The Investor's own listing. */
    mine: boolean;
    /** Held by another buyer's live reservation. */
    /** Other buyers' reservations hold every unit still listed, so there is nothing to buy right now. */
    reserved: boolean;
    /** Units other buyers hold in live reservations ('0' when none); the rest stays buyable. */
    reserved_units?: string;
    /** The Investor's own live reservation of it, if any. */
    reservation: {
        reservation_id: string;
        units: string;
        price: Money;
        buyer_pays: Money;
        expires_at: string;
    } | null;
    actions: {
        reserve: RouteAction | null;
        settle: RouteAction | null;
        withdraw: RouteAction | null;
    };
};

/** A lot the Investor holds, with the units not already listed and the price cap per unit. */
export type MarketSellableLot = {
    lot_id: string;
    note_id: string;
    deal_name: string;
    units: string;
    free_units: string;
    cap: Money;
    /** Whether the note's trading window is open now. */
    tradable: boolean;
};

export type MarketTrade = {
    transfer_id: string;
    side: 'buy' | 'sell';
    deal_name: string;
    units: string;
    price: Money;
    /** What the buyer paid, or what the seller received. */
    amount: Money;
    fee: Money;
    settled_at: string;
};

/** One of the Investor's own listings that ended unsold: withdrawn, cancelled by staff or a halt, or expired. */
export type MarketClosedListing = {
    listing_id: string;
    deal_name: string;
    listed_units: string;
    remaining_units: string;
    price: Money;
    listed_at: string;
    state: 'cancelled' | 'expired';
    cancelled_by: 'seller' | 'staff' | 'halt' | null;
    /** The reason Compliance recorded when staff or a halt cancelled it; null otherwise. */
    reason: string | null;
    ended_at: string;
};

/** `investor-market-v1`: the Market page with the resale board. */
export type InvestorMarketProps = InvestorShellPageProps & {
    contract_version: 'investor-market-v1';
    server_time: string;
    market: {
        open: boolean;
        listings: MarketListing[];
        sellable: MarketSellableLot[];
        trades: MarketTrade[];
        /** Newest first; absent from older payloads. */
        closed?: MarketClosedListing[];
    };
    actions: { list: RouteAction | null };
};

export type C3InvestorWalletProps = InvestorPageContract & {
    wallet: WalletBalances;
    holds: CheckoutHold[];
    /**
     * A null `policy` means deposit is not offered; a post would be refused `POLICY_INPUT_REQUIRED`.
     * A null `withdrawal` means no payout provider is available here, so withdrawal is not offered.
     */
    funding: Omit<DepositFunding, 'kind'> & {
        kind: 'deposit' | 'withdraw' | null;
        withdrawal: WithdrawalTerms | null;
    };
    /** Pending and unknown first. */
    deposits: DepositIntent[];
    /** Unsettled first. */
    withdrawals: WalletWithdrawal[];
    history: {
        movement: WalletMovement;
        /** The history's range, from a Kigali midnight; `all` is the default. */
        period: WalletPeriod;
        filters: { key: WalletMovement; active: boolean; link: RouteLink }[];
        periods: { key: WalletPeriod; active: boolean; link: RouteLink }[];
        items: WalletEntry[];
        pagination: Pagination;
    };
    /** The opened receipt: a history entry with its receipt, a deposit intent or a withdrawal. */
    receipt:
        | (WalletEntry & { receipt: Receipt })
        | DepositIntent
        | WalletWithdrawal
        | null;
    /** C4 and Phase 2. */
    earnings: null;
    /** The statement downloads; null where no statement is served (previews). */
    exports: { csv: RouteLink; pdf: RouteLink } | null;
    links: C3InvestorShellLinks & {
        close: RouteLink;
        deposit: RouteLink;
        withdraw: RouteLink;
        /** Null until linking an account has a live route; the prompt then names no destination. */
        link_account: RouteLink | null;
        /** The operation lookup; its url holds the literal `{request_id}` token. */
        operation: RouteLink;
        /** The withdrawal operation lookup, with the same token. */
        withdraw_operation: RouteLink;
        /** The withdraw panel reading the Sale proceeds wallet (LED-R07). */
        withdraw_sale_proceeds?: RouteLink;
        /** The Sale proceeds move lookup, with the same token. */
        move_operation?: RouteLink;
        /** The change beacon (S4-E), with its render-time cursor; null in previews. */
        changes?: RouteLink | null;
    };
    actions: {
        deposit: RouteAction;
        withdraw: RouteAction;
        /** Moves Sale proceeds to the main wallet (LED-R07). */
        move_sale_proceeds?: RouteAction;
    };
    preview_outcome?: C3PreviewOutcome<'wallet.deposit' | 'wallet.withdraw'>;
};

/* Deals and deal detail (v2 §2b) ---------------------------------------------------------- */

export type CampaignUnits = {
    total: Units;
    available: Units;
    reserved: Units;
    committed: Units;
};

/**
 * A captioned image the business published. Optional: a listing may have none, and `url` stays
 * null while the file is unavailable. No coordinates, location text or assigned-Auditor originals.
 */
export type PublishedPhoto = { url: string | null; caption: string };

/**
 * A deal's lifecycle. An open raise keeps the server's raising state: a full or elapsed raise with
 * no recorded funding lock or refunds is pending settlement, never `funded` or `expired`.
 */
export type DealLifecycle = CampaignLifecycle | RaisingLifecycle;

export type C3DealCard = {
    campaign_id: string;
    revision: number;
    name: string;
    accent: BusinessAccent;
    industry: string;
    district: string;
    rating: InvestorRating;
    audited: boolean;
    just_listed: boolean;
    photos: PublishedPhoto[];
    raised: Money;
    target: Money;
    /** Share of the target committed, engine-rounded to one decimal: "78.1". */
    funded_pct: string;
    left_to_fill: Money;
    avg_monthly_revenue: Money;
    units: CampaignUnits;
    unit_price: Money;
    investors: number;
    lifecycle: DealLifecycle;
    restriction: CampaignRestriction;
    /** `[live_at, live_at + 30 days)` (MC-02), rendered against `server_time`. */
    clock: Clock;
    /** "0": the MVP listing-fee waiver (§11.1). */
    listing_fee: Money;
    story: string;
    rate_pct: string;
    term_months: number;
    /** `prospectus` is set on the focused deal when its business signed a prospectus. */
    links: { detail: RouteLink; prospectus?: RouteLink | null };
};

/** The signed prospectus's identity as the deal shows it (BRS v3.0 PRO-R04). */
export type ProspectusSummary = {
    version: number;
    fingerprint: string;
    signed_at: string;
    /** The official representative's name, as their profile gives it. */
    signed_by: string;
};

/** Allowlisted aggregates only (H9). EBITDA is unavailable unless it was sourced as EBITDA. */
export type C3DealFinancials = {
    avg_monthly_revenue: Money;
    ebitda:
        | { value: Money }
        | { value: null; unavailable: 'NOT_SOURCED_AS_EBITDA' };
};

/** The coarse approved description (H9): no address, team size or company code. */
export type C3AboutBusiness = {
    description: string;
    industry: string;
    district: string;
};

/**
 * The sealed report as a factual summary (H9): no report export, photo location, cash observed
 * or tolerance verdict. The reconciliation statement may cite the governed tolerance.
 */
export type AuditSummary = {
    /** The engagement standard, when the sealed report records one; null otherwise. */
    standard: string | null;
    partner: string;
    licence: string;
    verified_on: string;
    /** The sealed report's digest, as a reference. */
    digest: string;
    /** The Audit Partner's reconciliation statement, when the sealed report carries one. */
    reconciliation_statement: string | null;
    tolerance: Money | null;
};

export type MonthlyUpdateSummary = Omit<MonthlyUpdate, 'photos'> & {
    photos: PublishedPhoto[];
};

export type C3DealDetail = C3DealCard & {
    /** Null until the business signs its prospectus. */
    prospectus?: ProspectusSummary | null;
    /**
     * The verified Investor's own limit in this live raise (QA #832): the most notes they may still
     * take and what binds it. Null before verification or once the raise is not live.
     */
    limit?: DealLimit | null;
    use_of_funds: UseOfFunds[];
    financials: C3DealFinancials;
    /** The engine's published rating basis; null until the engine publishes one. */
    rationale: string | null;
    track_record: TrackRecord | null;
    about: C3AboutBusiness;
    audit: AuditSummary | null;
    updates: MonthlyUpdateSummary[];
    overdue_report: { month: string } | null;
};

/** Which cap binds `max_units`, so a cap-hit state can name it. */
/**
 * What stops the investor taking more notes. Robert's #99 C3 answer replaced the per-transaction,
 * per-note, per-business and aggregate caps with one single-investor cap per raise (confirmed on
 * #96), so `raise_cap` is the only investor limit left.
 */
export type CapacityBinding =
    | 'raise_cap'
    | 'availability'
    | 'restriction'
    | 'connected_party';

export type DealLimit = {
    max_units: Units;
    /** What binds `max_units`, as `InvestorCapacity.binding`. */
    bound_by: CapacityBinding;
    /** The share of one raise this Investor may hold: 10 for a person, 25 for an institution. */
    cap_percent: number;
};

export type InvestorCapacity = {
    max_units: Units;
    binding: CapacityBinding;
    /** What the Party may still commit to this raise under the single-investor cap. */
    remaining: { raise: Money };
};

/**
 * The server's quote. Indicative before a reservation; exact once ordinals are reserved, with the
 * reserved units' component rights (H3). There is no maturity date before issue (H4).
 */
export type PrimaryQuote = {
    basis: 'indicative' | 'reserved';
    units: Units;
    unit_price: Money;
    amount: Money;
    rate_pct: string;
    term_months: number;
    expected_return: Money;
    /** The server's total fee on earnings over the quoted return; never computed client-side. */
    payout_fee: Money;
    /** The Plus tier and rate this quote applies; provisional (see `EarningsFee`). */
    earnings_fee: EarningsFee;
    maturity_value: Money;
    maturity_date: null;
    /** Set only when `basis` is `reserved`. */
    rights: UnitRights | null;
    revision: number;
    capacity: InvestorCapacity;
};

export type C3InvestorDealsProps = InvestorPageContract & {
    /**
     * While the identity is being verified the deck is readable behind the gate, with no wallet,
     * no wallet links and nothing to invest with (this supersedes H8's gate-only deck).
     */
    gate: InvestGate;
    wallet: WalletSummary | null;
    unread_notifications: number;
    sorts: DealSort[];
    industries: IndustryFilter[];
    deals: C3DealCard[];
    focus: C3DealDetail | null;
    quote: PrimaryQuote | null;
    /** The Investor's cart; null before verification, while restricted and in previews without one. */
    cart: InvestorDealsCart | null;
    /** A destination with no live route yet is null (C3InvestorShellLinks). */
    links: C3InvestorShellLinks & {
        deposit: RouteLink | null;
        /** Absent in previews drawn before the wide bar offered it. */
        withdraw?: RouteLink | null;
        checkout: RouteLink | null;
    };
};

/**
 * The cart as Deals sees it (BRS v2.0 INV-R02): which deals are in it, and the focused deal's
 * command. `add` takes `units` and is null on a deal that is fully funded, closed or already in
 * the cart; `remove` is set only while the focused deal is in the cart.
 */
export type InvestorDealsCart = {
    campaign_ids: string[];
    add: RouteAction | null;
    remove: RouteAction | null;
};

/**
 * One cart line: its deal's card, the units chosen, the most this Investor may take there now and
 * one unit's flat return, so the page computes invest + interest = get back for any quantity
 * without a fee. A `filled` deal (fully funded, closed or no longer listed) stays visible and is
 * left out of the total. `checkout` opens the deal's own checkout (the client adds `units`).
 */
export type InvestorCartLine = {
    campaign_id: string;
    deal: C3DealCard;
    units: Units;
    max_units: Units;
    binding: CapacityBinding;
    filled: boolean;
    unit_return: Money;
    checkout: RouteLink | null;
    actions: { units: RouteAction | null; remove: RouteAction };
};

/** The Cart page (web only). `cart` is null until the identity is verified. */
export type C3InvestorCartProps = InvestorPageContract & {
    links: C3InvestorShellLinks;
    cart: {
        id: string | null;
        revision: number;
        sha256: string;
        deals: number;
        units: string;
        lines: InvestorCartLine[];
    } | null;
    /** The Party's live whole-cart checkout (#383), held or waiting for its expiry to settle. */
    checkout: CartCheckout | null;
    /** The whole-cart commands; null while a checkout is live or before the wallet is active. */
    actions: { quote: RouteAction | null; reserve: RouteAction | null };
    /** The cart operation lookup; its url holds the literal `{request_id}` token. */
    operation: RouteLink;
};

/** One INV-R04 band as the cart quote names it; `rate_pct` is the server's display string. */
export type CartFeeBand = {
    tier: PlusTier;
    rate_bps: number;
    rate_pct: string;
    held_note_principal: Money;
    checkout_total: Money;
    active_capital_after_checkout: Money;
    next_band_at: Money | null;
    next_band_distance: Money | null;
};

/** One priced line of a whole-cart quote; its return and fee are indicative until reserved. */
export type CartQuoteLine = {
    cart_line_id: string;
    campaign_id: string;
    units: Units;
    principal: Money;
    contractual_return: Money;
    earnings_fee: Money;
    net_return: Money;
    terms: { rate_pct: string; term_months: number };
};

/** The whole-cart quote (contract cart-checkout-1): one band for every line. */
export type CartQuote = {
    id: string;
    revision: number;
    cart_id: string;
    cart_revision: number;
    disclosure_sha256: string;
    principal: Money;
    earnings_fee: Money;
    net_return: Money;
    fee_band: CartFeeBand;
    /** The band the next threshold brings; null from the top band. Only a fresh quote names it. */
    next_fee_band?: {
        tier: PlusTier;
        rate_bps: number;
        rate_pct: string;
    } | null;
    lines: CartQuoteLine[];
    expires_at: string;
};

/** One line a whole-cart command refused, as its `line_refusals` names it. */
export type CartLineRefusal = {
    cart_line_id: string;
    campaign_id: string;
    code: string;
};

/** The whole-cart checkout: every line held under one deadline, confirmed or released together. */
export type CartCheckout = {
    id: string;
    cart_id: string;
    revision: number;
    state: 'held' | 'release_pending' | 'confirmed' | 'released' | 'expired';
    quote: CartQuote;
    expires_at: string;
    /** Each held line as its reservation fixed it: the exact figures Confirm all acknowledges. */
    lines: {
        cart_line_id: string;
        campaign_id: string;
        reservation_id: string;
        principal: Money;
        contractual_return: Money;
        earnings_fee: Money;
        net_return: Money;
        disclosure_sha256: string;
    }[];
    total_held: Money;
    /** The held lines' reserved figures summed; the fee is rounded per scheduled payout. */
    reserved: {
        contractual_return: Money;
        earnings_fee: Money;
        net_return: Money;
    };
    actions: { confirm: RouteAction | null; release: RouteAction | null };
};

/** The phone deal page; a wide screen shows the same deal in the Deals panel over `home`. */
export type C3InvestorDealProps = InvestorPageContract & {
    deal: C3DealDetail;
    gate: InvestGate;
    quote: PrimaryQuote | null;
    home: C3InvestorDealsProps;
    links: { back: RouteLink; checkout: RouteLink | null };
    /** The raise's investor perk (BRS v4.1 PRK-R08); null when it has none, absent in older previews. */
    perk?: DealPerk | null;
};

/* Reserve, confirm and commitment (v2 §2c) ------------------------------------------------ */

/** Five minutes, or the campaign's expiry if sooner (§11.3). */
export type Reservation = {
    id: string;
    revision: number;
    campaign_id: string;
    units: Units;
    ordinals: Ordinals;
    amount: Money;
    /** The exact component rights of these ordinals. */
    rights: UnitRights;
    state: 'held' | 'confirmed' | 'released' | 'expired';
    clock: Clock;
};

/** `confirmed` is raising and cancellable; `funded` has locked cancellation. Neither is a Holding (H2). */
export type CommitmentState =
    | 'confirmed'
    | 'funded'
    | 'issued'
    | 'cancelled'
    | 'expired'
    | 'failed_closing';

/** The coarse closing view of a funded commitment (H15): no provider or evidence reference. */
export type CommitmentClosing =
    | { stage: 'awaiting_disbursement' }
    | { stage: 'in_flight'; provider: CoarseInFlight };

export type Commitment = {
    id: string;
    revision: number;
    campaign_id: string;
    deal_name: string;
    units: Units;
    ordinals: Ordinals;
    principal: Money;
    /** Bound at confirmation; issue attaches dates and never recomputes them. */
    rights: UnitRights;
    state: CommitmentState;
    cancelled_by: 'investor' | 'business' | null;
    /** Funded only. */
    closing: CommitmentClosing | null;
    terms: {
        rate_pct: string;
        term_months: number;
        /** The server's total fee on earnings over these units' return. */
        payout_fee: Money;
        /** Locked at confirmation for the note's life; provisional (see `EarningsFee`). */
        earnings_fee: EarningsFee;
        policy_version: string;
        disclosure_version: string;
    };
    /** PRIMARY_COMMITTED, immutable. */
    confirmation: Receipt;
    refund: Receipt | null;
    /** `maturity_on` is the issued Holding's last due date (QA #1089). */
    holding: { id: string; maturity_on: string | null; link: RouteLink } | null;
    /** The end of its 12-hour cooling-off (BRS v4.1 INV-R08); withdrawable until then at any fill. */
    cooling_off_until?: string | null;
    allowed_actions: 'primary.cancel'[];
    actions: { cancel: RouteAction | null };
    link: RouteLink;
};

/**
 * The six risk statements an Investor ticks before a first investment (BRS v4.1 KYC-R05). The
 * server's exact wording is shown, because the acknowledgement binds its version and digest.
 * `action` is null once they are acknowledged.
 */
/** The shared `risk_acknowledgement` prop: statements still to acknowledge at app open (KYC-R05). */
export type InvestorRiskAcknowledgementDue = {
    version: string;
    statements_sha256: string;
    statements: { key: string; text: string }[];
    identity_context_revision: number;
    action: RouteAction;
};

export type InvestorRiskStatements = {
    version: string;
    statements_sha256: string;
    statements: { key: string; text: string }[];
    acknowledged: boolean;
    action: RouteAction | null;
};

/**
 * One in-app notice (BRS v2.0 NTF-R01), recorded from one event. The client words it from its
 * catalogs by `kind`; `link` opens the screen that already holds the record, and `read_action`
 * marks it read (null once read).
 */
export type InvestorNotice = {
    id: string;
    created_at: string;
    read: boolean;
    /** Null where this transport has no screen for the kind. */
    link: RouteLink | null;
    read_action: RouteAction | null;
} & (
    | { kind: 'wallet.deposit_received'; facts: Money }
    | { kind: 'wallet.deposit_failed'; facts: Money }
    | {
          kind: 'wallet.payout_received';
          facts: Money & {
              gross: string;
              fee: string;
              title: string;
              instalments: string;
          };
      }
    | {
          kind: 'market.units_bought';
          facts: Money & { units: string; title: string };
      }
    | {
          kind: 'market.units_sold';
          facts: Money & { units: string; fee: string; title: string };
      }
    | {
          kind: 'market.listing_cancelled';
          facts: {
              title: string;
              units: string;
              reason: string;
              by: 'staff' | 'halt';
              /** Which halt cancelled it; absent on notices recorded before halts carried it. */
              scope?: 'market' | 'note';
          };
      }
    | {
          kind: 'market.reservation_released';
          facts: {
              title: string;
              units: string;
              reason: string;
              scope?: 'market' | 'note';
          };
      }
    | {
          kind: 'market.resale_reopened';
          /** `title` is empty when the whole market reopened. */
          facts: { title: string; reason: string };
      }
    | {
          kind: 'wallet.withdrawal_sent';
          facts: Money & { account: string; received: string };
      }
    | { kind: 'wallet.withdrawal_returned'; facts: Money & { account: string } }
    | { kind: 'primary.refunded'; facts: Money & { business: string } }
    | {
          kind: 'primary.raise_funded';
          facts: Money & { business: string; title: string; units: string };
      }
    | {
          kind: 'primary.commitment_confirmed';
          facts: Money & {
              business: string;
              units: string;
              fee_tier: string;
              fee_rate_bps: string;
              reference: string;
          };
      }
    | {
          kind: 'primary.automatic_commitment';
          facts: Money & {
              business: string;
              label: string;
              term_months: string;
              rate_pct: string;
              units: string;
          };
      }
    | {
          kind: 'primary.automatic_standby';
          facts: Money & {
              business: string;
              units: string;
              campaign_id: string;
          };
      }
    | {
          kind: 'wallet.budget_reminder';
          facts: Money & {
              budget: string;
              received: string;
              due: string;
              gap: string;
              month: string;
          };
      }
    | {
          kind: 'primary.holding_issued';
          facts: Money & {
              business: string;
              units: string;
              expected_return: string;
              maturity_value: string;
              maturity_date: string;
          };
      }
    | {
          kind: 'primary.report_published';
          facts: { business: string; period: string; partner: string };
      }
    | {
          kind: 'primary.flash_audit_red_flag';
          facts: { business: string; outcome: 'fail' | 'no_access' };
      }
    | { kind: 'verification.approved'; facts: never[] }
    | { kind: 'security.password_changed'; facts: never[] }
    | { kind: 'security.new_device'; facts: { device: string } }
    | {
          kind:
              | 'security.payout_account_linked'
              | 'security.payout_account_unlinked';
          facts: { account: string };
      }
    | {
          kind: 'verification.rejected';
          facts: {
              reason: string;
              items?: { label: string; note: string }[];
          };
      }
    | { kind: 'verification.submitted'; facts: never[] }
    | {
          kind: 'role.application_submitted' | 'role.application_approved';
          facts: {
              role: 'business' | 'auditor' | 'institution';
              company: string | null;
          };
      }
    | {
          kind: 'role.application_returned';
          facts: {
              role: 'business' | 'auditor' | 'institution';
              company: string | null;
              note: string;
              items: { label: string; note: string }[];
          };
      }
    | {
          kind: 'role.application_rejected';
          facts: {
              role: 'business' | 'auditor' | 'institution';
              company: string | null;
              note: string;
          };
      }
    | { kind: 'business.deposit_received'; facts: Money }
    | {
          kind: 'business.application_approved';
          facts: Money & { title: string; term_months: string };
      }
    | {
          kind: 'business.application_closed';
          facts: Money & { title: string; term_months: string; reason: string };
      }
    | {
          kind: 'business.repayment_received';
          facts: Money & {
              repayment_id: string;
              title: string;
              instalments: string;
          };
      }
    | {
          kind: 'business.withdrawal_sent';
          facts: Money & { account: string; received: string };
      }
    | {
          kind: 'business.withdrawal_returned';
          facts: Money & { account: string };
      }
    | {
          kind: 'auditor.accreditation_approved';
          facts: { licence: string; expires_on: string };
      }
    | { kind: 'auditor.accreditation_rejected'; facts: { reason: string } }
    | {
          kind: 'auditor.accreditation_renewal_due';
          facts: { licence: string; expires_on: string };
      }
    | {
          kind: 'auditor.report_reminder';
          facts: {
              business: string;
              kind: 'flash' | 'monthly';
              /** The audited month as YYYY-MM; empty for a Flash Audit. */
              period: string;
              due_at: string;
              assignment_id: string;
          };
      }
    | {
          kind:
              | 'support.complaint_acknowledged'
              | 'support.complaint_answered'
              | 'support.complaint_resolved';
          facts: { reference: string };
      }
    | {
          /** A broadcast from Rozine (#823): the subject and message staff wrote. */
          kind: 'platform.announcement';
          facts: { subject: string; body: string };
      }
    | {
          kind: 'auditor.job_offered';
          facts: {
              /** The job's real type; a statement review is named as one (#587). */
              type: 'flash' | 'routine' | 'statement_review';
              business: string;
              location: string;
              accept_by: string;
              /** How the offer turned out, read when the Auditor bell lists it; absent elsewhere. */
              outcome?:
                  | 'open'
                  | 'accepted'
                  | 'declined'
                  | 'expired'
                  | 'withdrawn';
          };
      }
    | {
          kind: 'business.report_sealed';
          facts: {
              auditor: string;
              period: string | null;
              due_at: string | null;
          };
      }
    | {
          kind: 'business.report_review_closing';
          facts: { due_at: string };
      }
    | {
          kind: 'business.reporting_window_open';
          facts: { period: string; closes_at: string };
      }
    | {
          kind: 'business.visit_ready_open';
          facts: { due_on: string; items: string };
      }
    | {
          kind: 'business.visit_ready_reminder';
          facts: { due_on: string; open: string; items: string };
      }
    | {
          kind: 'business.readiness_stage_changed';
          /** Stages as '0'–'4'; `period` is the report month (YYYY-MM) that moved it. */
          facts: { stage: string; previous: string; period: string };
      }
    | {
          kind:
              | 'business.readiness_requirement_due'
              | 'business.readiness_requirement_closing'
              | 'business.readiness_requirement_overdue';
          facts: { code: ReadinessRequirementCode; due_on: string };
      }
    | {
          kind: 'business.raise_opened';
          facts: { title: string; business_id: string; campaign_id: string };
      }
    | {
          kind: 'business.raise_refresh_due';
          facts: { title: string; business_id: string; application_id: string };
      }
    | {
          kind: 'business.raise_funded';
          facts: {
              currency: 'RWF';
              title: string;
              principal: string;
              investors: string;
          };
      }
    | {
          kind: 'business.disbursement_sent';
          facts: Money & {
              title: string;
              account: string;
              principal?: string;
              platform_fee?: string;
          };
      }
    | {
          kind: 'business.raise_expired';
          facts: {
              currency: 'RWF';
              title: string;
              target: string;
              committed: string;
          };
      }
    | {
          kind:
              | 'business.waitlist_joined'
              | 'business.waitlist_rescheduled'
              | 'business.waitlist_released';
          facts: { business_id: string; expected_start_on: string };
      }
    | {
          kind: 'business.raise_cancelled_missed_final';
          facts: {
              currency: 'RWF';
              title: string;
              committed: string;
              business_id: string;
              campaign_id: string;
          };
      }
);

/** The account's newest notices behind the bell, with the unread count. */
export type InvestorNotices = {
    unread: number;
    /** The server's clock when the inbox was read, for "5 minutes ago". */
    server_time?: string;
    notices: InvestorNotice[];
    actions: { read_all: RouteAction | null };
};

export type C3InvestorCheckoutProps = InvestorPageContract & {
    deal: Pick<
        C3DealCard,
        | 'campaign_id'
        | 'revision'
        | 'name'
        | 'accent'
        | 'rate_pct'
        | 'term_months'
        | 'lifecycle'
        | 'restriction'
        | 'clock'
        | 'unit_price'
    >;
    quote: PrimaryQuote;
    quick_picks: { units: Units; amount: Money }[];
    /** Primary checkout is paid from the available bucket only. */
    wallet: { available: Money; sufficient: boolean; revision: number };
    disclosure: { version: string; sha256: string; points: string[] };
    reservation: Reservation | null;
    commitment: Commitment | null;
    refusal: { code: string; status: number } | null;
    /** Null before identity verification; absent from the preview fixtures. */
    risks?: InvestorRiskStatements | null;
    home: C3InvestorDealsProps | null;
    /**
     * The app links travel with the page, not only with `home`, so the shell keeps its navigation
     * when there is no Deals home to draw beneath the sheet.
     */
    links: InvestorAppLinks & {
        close: RouteLink;
        deposit: RouteLink;
        operation: RouteLink;
    };
    actions: {
        reserve: RouteAction;
        confirm: RouteAction | null;
        release: RouteAction | null;
    };
    preview_outcome?: C3PreviewOutcome<InvestorAllowedAction>;
};

/**
 * One commitment, opened from the portfolio's "Awaiting issue" section (`investor.commitments.show`).
 * `commitment` is null with a scoped `refusal` when the Investor may no longer read it.
 */
export type C3InvestorCommitmentProps = InvestorPageContract & {
    commitment: Commitment | null;
    refusal: { code: string; status: number } | null;
    /**
     * A destination with no live route yet is null and hidden. `operation` is null on a refusal,
     * which offers no command to look up.
     */
    links: C3InvestorShellLinks & {
        close: RouteLink;
        operation: RouteLink | null;
        /** The change beacon for the Investor's purchases, with its render-time cursor; null in previews. */
        changes?: RouteLink | null;
    };
    preview_outcome?: C3PreviewOutcome<'primary.cancel'>;
};

/* Settlement, issue and holdings (v2 §2d) ------------------------------------------------- */

/** One Holding per commitment, issued only on a verified and reconciled disbursement success. */
export type IssuedHolding = {
    id: string;
    revision: number;
    note_id: string;
    campaign_id: string;
    units: Units;
    ordinals: Ordinals;
    principal: Money;
    /** The same allocation as the commitment. */
    rights: UnitRights;
    /** The local recorded issue time (H17). */
    issued_at: string;
    /** The authenticated provider effective instant; never a callback's arrival or browser time. */
    disbursement_effective_at: string;
    /** Its Africa/Kigali date, which anchors the schedule (§11.4). */
    effective_date: string;
    terms: {
        rate_pct: string;
        term_months: number;
        total_return: Money;
        /** The rate locked at commitment, carried unchanged; provisional (see `EarningsFee`). */
        earnings_fee: EarningsFee;
        policy_version: string;
        disclosure_version: string;
    };
    schedule: {
        index: number;
        due_on: string;
        principal: Money;
        return: Money;
    }[];
    /** HOLDING_ISSUED. */
    issue_receipt: Receipt;
    source: { commitment_id: string; disbursement_operation_id: string };
};

export type CommitmentSummary = Pick<
    Commitment,
    'id' | 'deal_name' | 'units' | 'principal' | 'state' | 'closing' | 'link'
>;

/**
 * Commitments are `confirmed` or `funded` only, and never counted as holdings. A destination with
 * no live route yet is null (C3InvestorShellLinks); Deals always exists.
 */
/** A point on the Portfolio map, in WGS84 degrees. */
export type MapPoint = { latitude: number; longitude: number };

/** One verified site of a business shown Exact (MAP-R01), with the phone maps' directions link. */
export type PortfolioMapSite = MapPoint & {
    id: string;
    label: string;
    directions: string;
};

/** One business on the Portfolio map (BRS v4.1 MAP-R02, MAP-R03): held, raising, or both. */
export type PortfolioMapBusiness = {
    id: string;
    name: string;
    industry: string;
    district: string;
    rating: InvestorRatingBand;
    accent: BusinessAccent;
    /** Exact draws each site as a pin; District draws a soft circle over the district centre. */
    visibility: 'exact' | 'district';
    sites: PortfolioMapSite[];
    district_centre: MapPoint | null;
    /** What the Investor holds in a note not yet repaid; null when they hold nothing here. */
    held: {
        amount: Money;
        holdings: string[];
        next_payout: { due_on: string; amount: Money } | null;
        link: RouteLink | null;
    } | null;
    /** The raise open now; null when the business is not raising. */
    raising: {
        campaign_id: string;
        funded_pct: string;
        rate_pct: string;
        term_months: number;
        unit_price: Money;
        units_available: string;
        lifecycle: DealLifecycle;
        restriction: CampaignRestriction;
        /** When the raise listed; its manual window runs 12 hours from here (INV-R07). */
        starts_at: string;
        expires_at: string;
        link: RouteLink;
        prospectus: RouteLink;
        /** The single-note checkout Deals opens too (INV-R03). */
        checkout: RouteLink;
    } | null;
    campaign_id: string;
};

export type PortfolioMap = {
    /** Where the map opens when the Investor has not allowed location: Kigali. */
    centre: MapPoint;
    businesses: PortfolioMapBusiness[];
};

export type C3InvestorPortfolioProps = Omit<InvestorPortfolioProps, 'links'> &
    InvestorPageContract & {
        commitments: CommitmentSummary[];
        /** The Portfolio map, loaded only when the Map view asks for it (MAP-R02). */
        map?: PortfolioMap;
        links: C3InvestorShellLinks & {
            deals: RouteLink;
            /** The change beacon for purchases and the wallet, with its render-time cursor; null in previews. */
            changes?: RouteLink | null;
        };
    };

/** Servicing fields keep their C3 empty states; they are C4 facts. */
export type C3HoldingDetail = Omit<HoldingDetail, 'updates'> & {
    updates: MonthlyUpdateSummary[];
    /** The newest published monthly report, which sets the Holding's health; null before the first. */
    latest_report?: Pick<
        MonthlyUpdate,
        'month' | 'status' | 'summary' | 'summary_code'
    > | null;
    /** How many of the Holding's units were sold on the market. */
    resold_units?: string;
    /** The schedule as it stands now: paid rows with what was paid, the rest for the units still held. */
    schedule?: HoldingScheduleRow[];
    issue: IssuedHolding;
};

export type C3InvestorHoldingProps = InvestorPageContract & {
    holding: C3HoldingDetail;
    links: InvestorAppLinks & {
        back: RouteLink;
        /** The change beacon for the Investor's purchases, with its render-time cursor; null in previews. */
        changes?: RouteLink | null;
    };
};

/** One instalment of a bought lot: paid to it, paid to the seller before the purchase, or still to come. */
export type LotInstalment = {
    index: number;
    due_on: string;
    /** What the instalment pays on the units held, net of the earnings fee. */
    expected: Money;
    status: 'paid' | 'before_purchase' | 'upcoming';
    paid_on: string | null;
    net: Money | null;
};

/** The bought-lot page (`investor-lot-v1`): one lot bought on the market, its cost, payouts and schedule. */
export type InvestorLotProps = {
    contract_version: 'investor-lot-v1';
    identity_context_revision: number;
    server_time: string;
    lot: BoughtLot & {
        received: Money;
        payments_made: number;
        payments_total: number;
        next_payment: { amount: Money; due_on: string } | null;
        matures_on: string;
        /** Every instalment of the note is paid: nothing left to receive or resell. */
        repaid: boolean;
        schedule: LotInstalment[];
    };
    links: InvestorAppLinks & { back: RouteLink; changes?: RouteLink | null };
};

/* ------------------------------------------------------------------------------------------ */
/* Checkpoint 4: investor-servicing-v1 (C4 contract proposal v1 §4c, §4f)                      */
/* ------------------------------------------------------------------------------------------ */

/*
 * Additive and non-activatable. `investor-servicing-v1` replaces `investor-primary-v1` on the
 * portfolio and holding pages only; deals, checkout and commitment keep the C3 contract. Nothing
 * returns these shapes yet: the pages are reviewed through synthetic fixtures. There is no
 * Investor servicing command, so `allowed_actions` stays empty on both pages.
 */

export type InvestorServicingPageContract = {
    contract_version: 'investor-servicing-v1';
    identity_context_revision: number;
    server_time: string;
    allowed_actions: InvestorAllowedAction[];
};

/** A vested entitlement credited, net, to the Investor's wallet (`PAYOUT_CREDITED`). */
export type Payout = {
    id: string;
    holding_id: string;
    note_title: string;
    instalment_index: number;
    /** The entitlement cutoff (§5 Entitlement). */
    record_date: KigaliDate;
    vested_at: string;
    gross: { principal: Money; return: Money; late_fees: Money; total: Money };
    /** Server-owned and never recomputed; `net` is the server's, never gross − fee. */
    fee: Money;
    /** Provisional pending #99 R5 (the Plus basis) and Q6: the server names the rule it applied. */
    fee_basis: {
        code: 'INVESTOR_REPAYMENT_FEE' | 'PLUS_EARNINGS_FEE';
        rate_bps: Bps;
        policy_version: string;
    };
    net: Money;
    credited_at: string;
    /** PAYOUT_CREDITED. */
    receipt: Receipt;
    link: RouteLink;
};

/**
 * One instalment of this holding. `processing` means the Business paid and the allocation has not
 * posted: it is never shown as paid until a payout is credited.
 */
export type HoldingInstalment = {
    index: number;
    due_on: KigaliDate;
    /** This holding's component rights (MC-04). */
    entitled: { principal: Money; return: Money };
    paid: { principal: Money; return: Money };
    status: InstalmentStatus;
    payout: { id: string; net: Money; link: RouteLink } | null;
};

/**
 * This holding's share of one late-fee assessment, line by line. Provisional pending the #99 C7
 * amendment (late-fee pass-through) and #99 R1/R2 (the ladder's base and mechanics). The two flags
 * are carried as data on every line, not only in copy: a late fee is payable only if the Business
 * pays it, and Rozine does not guarantee it.
 */
export type InvestorLateFeeLine = {
    id: string;
    instalment_index: number;
    step: LateFeeStep;
    applies_on: KigaliDate;
    rate_bps: Bps;
    your_share: { assessed: Money; collected: Money; outstanding: Money };
    status: LateFeeStatus;
    payable_only_on_collection: true;
    guaranteed_by_rozine: false;
    /** Set once a collected share is credited. */
    payout: { id: string; link: RouteLink } | null;
};

/** Provisional pending the #99 C7 amendment; see `InvestorLateFeeLine`. */
export type LateFeeBreakdown = {
    lines: InvestorLateFeeLine[];
    totals: { assessed: Money; collected: Money; outstanding: Money };
    /** The legal text renders from this version once R4 approves it. */
    disclosure: { version: string };
};

export type HoldingRestrictionCode =
    | 'ARREARS'
    | 'DEFAULT'
    | 'DISPUTED'
    | 'RESTRICTION_ACTIVE'
    | 'NOTE_INELIGIBLE';

export type HoldingServicing = {
    revision: number;
    state: ServicingState;
    dpd: number | null;
    /** Independent causes: clearing one never clears another (MC-05). */
    restrictions: { code: HoldingRestrictionCode; since: string }[];
    /** The server's display band; never derived from `state`. */
    health: HoldingHealth;
    /** Projected and gross. */
    next_payment: { due_on: KigaliDate; entitled: Money } | null;
    on_time: { made: number; on_time: number; late: number };
    received: {
        principal: Money;
        return: Money;
        late_fees: Money;
        fees: Money;
        net: Money;
    };
    outstanding_principal: Money;
    /** Scheduled, not guaranteed. */
    remaining_projected: Money;
};

/** The secondary-ready read shapes (`investor-secondary-ready-v1`): no trading in C4. */
export type HoldingLot = {
    id: string;
    holding_id: string;
    note_id: string;
    revision: number;
    allocation_revision: number;
    origin:
        | { kind: 'primary_issue'; operation_id: string; receipt: Receipt }
        | { kind: 'secondary_trade'; trade_id: string; receipt: Receipt };
    /** The C3 ordinals, preserved (H3). */
    ordinals: Ordinals;
    units: {
        acquired: Units;
        disposed: Units;
        available: Units;
        encumbered: Units;
    };
    /** Of these exact ordinals (MC-04), never a rounded average. */
    unpaid_principal: Money;
    /** Excludes vested entitlements (§6). */
    remaining_transferable_payout: Money;
    /** Stays with the record-date owner. */
    vested_unpaid: Money;
};

export type SecondaryIneligibility =
    | 'FEATURE_DISABLED'
    | 'MARKET_HALTED'
    | 'NOTE_HALTED'
    | 'ARREARS'
    | 'DEFAULT'
    | 'DISPUTED'
    | 'RESTRICTION_ACTIVE'
    | 'REPORT_STALE'
    | 'NO_AVAILABLE_UNITS'
    | 'NOTE_INELIGIBLE';

/**
 * The server's eligibility snapshot. In C4 it is never eligible and always lists
 * `FEATURE_DISABLED`; the UI renders the causes in order and never infers eligibility itself.
 */
export type SecondaryEligibility = {
    revision: number;
    evaluated_at: string;
    eligible: false;
    causes: SecondaryIneligibility[];
    next_record_date: KigaliDate | null;
    /** Null in C4; Phase 3 computes the §6 bounds. */
    price_band: { unit_floor: Money; unit_ceiling: Money } | null;
};

export type HoldingSecondaryReady = {
    lots: HoldingLot[];
    eligibility: SecondaryEligibility;
};

/**
 * A servicing holding. C4 emits only the `missed` arrears step, and no recovery plan: contact,
 * plans and resumption are Phase 2.
 *
 * TODO(#99 C7): whether an Investor shares in collected late fees, or they stay platform revenue
 * (§11.4, CFG-04), waits on the joint amendment. The preview carries `late_fees` to review the
 * line-by-line breakdown; neither rule is asserted here.
 */
export type C4HoldingDetail = Omit<
    C3HoldingDetail,
    'recovery_plan' | 'arrears'
> & {
    servicing: HoldingServicing;
    instalments: HoldingInstalment[];
    /** Null when nothing has ever been assessed. */
    late_fees: LateFeeBreakdown | null;
    /** Newest first. */
    payouts: Payout[];
    arrears: {
        dpd: number;
        since: KigaliDate;
        steps: { key: 'missed'; state: RecoveryStepState }[];
    } | null;
    recovery_plan: null;
    secondary: HoldingSecondaryReady;
};

export type C4InvestorHoldingProps = InvestorServicingPageContract & {
    holding: C4HoldingDetail;
    /** A figure without a basis renders without a drill-down, never a made-up link. */
    bases: Partial<
        Record<
            'received' | 'outstanding_principal' | 'remaining_projected',
            RouteLink
        >
    >;
    links: InvestorAppLinks & { back: RouteLink };
};

/** Realised (paid and credited) apart from projected (scheduled, not guaranteed). */
export type PortfolioEarnings = {
    invested: Money;
    outstanding_principal: Money;
    realised: {
        principal: Money;
        return: Money;
        late_fees: Money;
        fees: Money;
        net_return: Money;
    };
    projected: { remaining_return: Money; next_3m: Money };
    this_month_net: Money;
    avg_monthly_net: Money | null;
    next_payout: { due_on: KigaliDate; projected: Money } | null;
};

export type C4InvestorPortfolioProps = InvestorServicingPageContract &
    Omit<
        C3InvestorPortfolioProps,
        | 'contract_version'
        | 'identity_context_revision'
        | 'server_time'
        | 'allowed_actions'
        | 'totals'
    > & {
        /** Replaces the Phase 1B `totals` value and gain, which blurred realised and projected. */
        earnings: PortfolioEarnings;
        bases: Partial<
            Record<'invested' | 'realised' | 'outstanding_principal', RouteLink>
        >;
    };

/** The signed prospectus behind one deal, read in the app before paying (BRS v3.0 PRO-R04). */
/**
 * The signed prospectus as an Investor may read it: the Business's own inputs without the ids of
 * the private documents behind them (`quoted_lines` and `contracted_months` say which lines cite one).
 */
export type InvestorProspectusInputs = Omit<
    ProspectusInputs,
    'use_of_funds' | 'forecast'
> & {
    use_of_funds: { label: string; amount: string }[];
    forecast: { month: string; revenue: string; costs: string }[];
};

export type InvestorProspectusProps = {
    contract_version: 'investor-prospectus-v1';
    server_time: string;
    deal: { campaign_id: string; name: string };
    prospectus: ProspectusSummary;
    inputs: InvestorProspectusInputs;
    facts: {
        principal: string;
        term_months: number;
        instalment: string;
        verified_monthly_revenue: string;
        latest_sealed_report_at: string | null;
        platform_fee: string;
        net_of_fee: string;
        /** App Control has the platform fee off (CMA sandbox): the fee is 0 and says so. */
        platform_fee_waived: boolean;
    };
    /** Indexes of the use-of-funds lines that cite an uploaded quote or invoice. */
    quoted_lines: number[];
    /** The forecast months that cite an uploaded signed contract. */
    contracted_months: string[];
    /** Back to the deal, and the same signed version as a PDF download. */
    links: C3InvestorShellLinks & { back: RouteLink; pdf: RouteLink };
};

/** One instalment of a Holding's schedule as it stands now (QA #645). */
export type HoldingScheduleRow = {
    index: number;
    due_on: string;
    principal: Money;
    return: Money;
    /** The Kigali date it was paid, or null while it is still to come. */
    paid_on: string | null;
    /** What reached the wallet, on the first instalment a payout covered; null otherwise. */
    net: Money | null;
};
