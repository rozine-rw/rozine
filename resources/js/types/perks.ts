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
    links: { counter: Link; guide: Link };
};

/** A perk the Investor holds now, with the uses left this month (PRK-R05, PRK-R07). */
export type HeldPerk = {
    business_id: string;
    business_name: string;
    uses_left: number;
    perk: DealPerk & { id: string };
};

export type PerkScanProps = {
    notice: string;
    /** A counter code the phone's own camera opened, ready to check in. */
    code: string | null;
    held: HeldPerk[];
    links: { scan: { url: string; method: 'post' }; back: Link };
};

/** The green screen (PRK-R05). */
export type PerkUseProps = {
    server_time: string;
    use: {
        id: string;
        business_name: string;
        site_label: string;
        perk: DealPerk;
        use_number: number;
        scanned_at: string;
        applied_at: string | null;
        status: 'open' | 'applied';
    };
    links: { apply: { url: string; method: 'post' } | null; done: Link };
};
