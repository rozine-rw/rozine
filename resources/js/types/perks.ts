/** One named product or service a perk applies to, with the regular price the CPA recorded (PRK-R02). */
export type PerkItem = { name: string; price: string };

/** A perk's terms (BRS v4.1 PRK-R02): a percentage off with a cap, or a fixed amount off. */
export type PerkTerms = {
    kind: 'percent' | 'fixed';
    percent: number | null;
    max_per_use: string | null;
    fixed_amount: string | null;
    uses_per_month: 1 | 2 | 4;
    items: PerkItem[];
};

/** What the affordability check judged a perk on and found (PRK-R02). */
export type PerkBasis = {
    target: string;
    median_commitment: string;
    monthly_cash: string;
    instalment: string;
};

export type PerkJudgement = {
    value_of_one_use: string;
    expected_holders: number;
    worst_case: string;
    cash_after_instalment: string;
    limit: string;
    passes: boolean;
};

export type InvestorPerk = PerkTerms & {
    id: string;
    affordability: PerkJudgement;
    status: 'draft' | 'confirmed' | 'ended';
    drafted_at: string;
    confirmed_at: string | null;
    ended_at: string | null;
    end_reason: string | null;
};

/** The Listing Builder's perk step (PRK-R01, PRK-R02). */
export type ListingPerk = {
    application_id: string;
    eligible: boolean;
    reason: 'no_direct_site' | 'barred' | null;
    perk: InvestorPerk | null;
    basis: PerkBasis | null;
    locked: boolean;
    can_edit: boolean;
    default_median: string;
    save: { url: string; method: 'put' };
    remove: { url: string; method: 'delete' };
};

/** A perk as the partner sees it on the job page, with its confirm route while it is a draft. */
export type AuditorPerk = InvestorPerk & {
    confirm: { url: string; method: 'post' } | null;
};

/** A perk as investors see it (PRK-R08): its terms only, never its affordability. */
export type DealPerk = {
    kind: 'percent' | 'fixed';
    percent: number | null;
    max_per_use: string | null;
    fixed_amount: string | null;
    uses_per_month: 1 | 2 | 4;
    items: string[];
    ended: boolean;
};

type Link = { url: string; method: 'get' };

/** One perk location and its counter code (PRK-R04); the QR is drawn on the server. */
export type PerkLocation = {
    site_id: string;
    label: string;
    street: string;
    district: string;
    code: { issued_at: string; svg: string } | null;
    replace: { url: string; method: 'post' };
};

/** The owner's perk counter and the printable counter guide (PRK-R04). */
export type PerkCounterProps = {
    server_time: string;
    shell_links: {
        home: Link;
        launcher: Link;
        reports: Link | null;
        readiness: Link | null;
        market: Link | null;
        profile: Link | null;
    };
    business_name: string;
    phone: string | null;
    perks: DealPerk[];
    notice: string;
    locations: PerkLocation[];
    /** The month's redemption log and claims; only on the counter page. */
    log?: OwnerPerkLog;
    links: { counter: Link; guide: Link };
};

/** A perk the Investor holds now, with the uses left this month (PRK-R05, PRK-R07). */
export type HeldPerk = {
    business_id: string;
    business_name: string;
    uses_left: number;
    /** Paused after claims from three investors in a month (PRK-R06): no use can start. */
    paused: boolean;
    perk: DealPerk & { id: string };
};

export type PerkScanProps = {
    notice: string;
    /** A counter code the phone's own camera opened, ready to check in. */
    code: string | null;
    held: HeldPerk[];
    /** The Investor's own redemption log, newest first (PRK-R06). */
    log: PerkUseView[];
    links: { scan: { url: string; method: 'post' }; back: Link };
};

/** A use's status in the redemption log (PRK-R06); `open` while it can still be closed or claimed. */
export type PerkUseStatus =
    | 'open'
    | 'applied'
    | 'not_closed'
    | 'claimed'
    | 'restored'
    | 'upheld'
    | 'not_upheld';

/** One scanned use (PRK-R05, PRK-R06). */
export type PerkUseView = {
    id: string;
    url: string;
    business_name: string;
    site_label: string;
    perk: DealPerk;
    use_number: number;
    scanned_at: string;
    applied_at: string | null;
    status: PerkUseStatus;
    claimable: boolean;
    claim_until: string;
    /** "Perk not honoured", while the use is unclosed and within 2 hours of the scan. */
    claim: { url: string; method: 'post' } | null;
};

/** The green screen (PRK-R05). */
export type PerkUseProps = {
    server_time: string;
    use: PerkUseView;
    links: { apply: { url: string; method: 'post' } | null; done: Link };
};

/** A claim as the owner sees it: time and place, never the investor (PRK-R06). */
export type OwnerPerkClaim = {
    id: string;
    claimed_at: string;
    site_label: string;
    answer: string | null;
    answered_at: string | null;
    answer_until: string;
    can_answer: boolean;
    decision: 'upheld' | 'not_upheld' | null;
    answer_link: { url: string; method: 'post' } | null;
};

/** The owner's monthly redemption log (PRK-R06). */
export type OwnerPerkLog = {
    month: string;
    months: string[];
    uses: number;
    applied: number;
    by_day: { day: string; uses: number }[];
    by_hour: { hour: number; uses: number }[];
    claims: OwnerPerkClaim[];
    paused: boolean;
};

/** The perk check at a visit (PRK-R06, VIS-R01 step 15). */
export type AuditorPerkCheck = {
    claims: {
        id: string;
        claimed_at: string;
        site_label: string;
        note: string | null;
        owner_answer: string | null;
        outcome: 'restored' | 'logged' | 'review';
        decision: 'upheld' | 'not_upheld' | null;
        decide: { url: string; method: 'post' };
    }[];
    decided: number;
    pauses: {
        id: string;
        perk_id: string;
        month: string;
        paused_at: string;
        ended: boolean;
        resume: { url: string; method: 'post' } | null;
    }[];
};
