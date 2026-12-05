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
