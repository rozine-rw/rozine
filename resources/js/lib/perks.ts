import type { PerkBasis, PerkJudgement, PerkTerms } from '@/types/perks';

const whole = (value: string | number | null): number => {
    const parsed = Number(value);

    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
};

/** The value of one use (PRK-R02): the fixed amount, or the percentage of the highest-priced item up to the cap. */
export function valueOfOneUse(terms: PerkTerms): number {
    if (terms.kind === 'fixed') {
        return whole(terms.fixed_amount);
    }

    const highest = Math.max(
        0,
        ...terms.items.map((item) => whole(item.price)),
    );

    return Math.min(
        Math.floor((highest * whole(terms.percent)) / 100),
        whole(terms.max_per_use),
    );
}

/**
 * The live affordability check the perk step shows (PRK-R02), the same sums the server runs before
 * it saves: 20% of expected holders, times uses a month, times one use, against 10% of the verified
 * monthly cash left after the instalment.
 */
export function judgePerk(
    terms: PerkTerms,
    basis: PerkBasis,
    defaultMedian: string,
): PerkJudgement {
    const median = whole(basis.median_commitment) || whole(defaultMedian);
    const holders = Math.floor(whole(basis.target) / median);
    const value = valueOfOneUse(terms);
    // Exact (in hundredths) until the final comparison, as on the server: worst / 100 <= left / 10.
    const worstHundredths = holders * 20 * terms.uses_per_month * value;
    const worst = Math.ceil(worstHundredths / 100);
    const left = Number(basis.monthly_cash) - Number(basis.instalment);
    const cash = left > 0 ? left : 0;
    const limit = Math.floor(cash / 10);

    return {
        value_of_one_use: String(value),
        expected_holders: holders,
        worst_case: String(worst),
        cash_after_instalment: String(left),
        limit: String(limit),
        passes: value > 0 && worstHundredths <= cash * 10,
    };
}
