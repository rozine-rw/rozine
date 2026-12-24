<?php

declare(strict_types=1);

namespace App\Domain\Operations;

use App\Domain\Underwriting\FlatReturnPricing;
use App\Domain\Underwriting\UnderwritingViolation;
use Brick\Math\BigInteger;

/**
 * The policies the console may change, and how a change takes effect (Erastus, 26 Nov 2026). Each
 * setting has the range a value must fall in; a change is proposed by staff holding `policies.change`
 * and applies only once FOUNDER_APPROVALS different founders (`policies.approve`) have approved it.
 * One founder refusing it closes it. Nothing here reads or writes storage.
 *
 * - `investor_cap_percent`: the most of one raise an individual Investor may hold (replaces INV-R01's 50%).
 * - `institution_cap_percent`: the same for an institutional investor. Caps are per investor only, so
 *   any mix of investors may fill a raise.
 * - `institution_min_commitment`: the least an institution commits to distribute each month, in RWF.
 * - `institution_reminder_day`: the day of the month top-up reminders for next month start.
 * - `sandbox_businesses`, `sandbox_investors`, `sandbox_principal`: SBX-R01's limits on active Businesses,
 *   verified Investors and principal outstanding (RWF), enforced by `SandboxLimits`.
 *
 * Every other number the Policies page lists that the engine enforces is changeable the same way
 * (Erastus, 14 Dec 2026: "all the constants ... should be configurable"). Each default is the value the
 * BRS sets, so nothing changes until both founders approve a new one:
 * - `target_dscr` (hundredths: 150 is 1.50×), `min_principal`, `max_principal`: UW-R03 sizing (`LoanCapacity`).
 * - `revenue_cap`: UW-R03's share of verified annual revenue all a Business's notes may reach (`CashFlowEvidence`).
 * - `minimum_age`: the youngest an Investor may verify at (`InvestorVerificationCase`).
 * - `complaint_acknowledge`, `complaint_resolve`: the hours a complaint is answered and resolved within (`Complaint`).
 * - `withdrawal_min`, `withdrawal_max`: LED-R04's bounds on one withdrawal (`WithdrawalTerms`).
 * - `repayment_fee`: Rozine's rate on each Business repayment, zero while FEE-R01 lists no such fee; each
 *   repayment keeps the fee charged on it, and its debit posts the fee to `repayment_fee_revenue`.
 * - `withdrawal_fee`: Rozine's flat fee on a withdrawal, zero while LED-R04 says no fee (`WithdrawalTerms`); each
 *   withdrawal keeps the fee it was asked under, and a paid one posts it to `withdrawal_fee_revenue`.
 * - `resale_listing_days`, `resale_reservation_minutes`: how long a resale listing stays up and a buyer's
 *   reservation holds (`SecondaryListing`).
 * - `cpa_weekly_limit`: the weekly job limit a new Audit Partner starts with (`AccreditationProfile`), within
 *   the 1 to 20 a partner may set for themselves.
 * - `platform_fee`, `cpa_share` (basis points: 200 is 2%): FEE-R01/FEE-R02's platform fee and the Audit
 *   Partner's share of it. A disbursement records both in its fee version (`PlatformFee`), so one already
 *   opened keeps its rates.
 * - `raise_days`: NOTE-R03's raise length; each raise keeps the deadline it opened with.
 * - `first_issue_months`, `repeat_issue_months`: UW-R01's statement windows (`CashFlowEvidence`,
 *   `UnderwritingObservationWindow`), never under the twelve months annual revenue is read from. A quote
 *   keeps the window it was sized under.
 * - `resale_fee` (basis points): SEC-R06's seller fee. A listing records it in its terms version
 *   (`SecondaryTerms`), so every sale from it settles at the fee it opened under.
 * - `rate_strong`, `rate_stable`, `rate_distressed`, `rate_month_step` (basis points): UW-R05's rate table
 *   (`FlatReturnPricing`). Each label's rate on the shortest note, and what each month longer adds; the
 *   BRS table is 11.0%, 11.5% and 12.5% plus 0.5% a month. A quote keeps the rates it was priced at, and
 *   every note issued keeps its rate for life.
 * - `min_term`, `max_term`: the shortest and longest term a new note may run (UW-R05's 3 to 6 months),
 *   within 1 to 12. A quote keeps the terms it was offered under, and a note its term. Every rate the
 *   table gives on those terms must stay from 5% to 30% (`FlatReturnPricing`).
 *
 * - `min_revenue`, `min_rating`: UW-R01's revenue floor and UW-R04's lowest label that may raise
 *   (`ApplicationUnderwriting`). A quote keeps both.
 * - `max_notes`: REP-R03's notes running at once; a raise keeps the value in force when it opened.
 * - `withdrawal_daily_cap`: LED-R04's daily cap per account; each withdrawal keeps the cap it was made under.
 * - `unit_price`: INV-R01's RWF 5,000 unit, and so the smallest investment. A quote keeps the unit price it was
 *   sized under and its raise keeps it, with every reservation, holding and disbursement of that raise; the
 *   smallest and largest note must be whole units, and a raise holds at most `MOST_UNITS` of them.
 *
 * `tab` is the Policies tab the setting is listed under. `step`, when set, is what a value must be a
 * whole multiple of. A `choice` setting keeps the index of one of its `options`. `zero`, when set,
 * is the word a value of 0 reads as (`none`). `PAIRS` names settings that must stay below others.
 */
final class PolicyChange
{
    /** Founders who must each approve a change before it takes effect. */
    public const int FOUNDER_APPROVALS = 2;

    /** The most numbered units one raise holds, which its database checks enforce. */
    public const int MOST_UNITS = 20000;

    /** @var array<string, array{tab: string, unit: 'percent'|'bps'|'rwf'|'day'|'count'|'ratio'|'years'|'hours'|'days'|'minutes'|'months'|'choice', min: int, max: int, default: int, step?: int, options?: list<string>, zero?: string}> */
    public const array SETTINGS = [
        'investor_cap_percent' => ['tab' => 'investor', 'unit' => 'percent', 'min' => 1, 'max' => 100, 'default' => 10],
        'institution_cap_percent' => ['tab' => 'investor', 'unit' => 'percent', 'min' => 1, 'max' => 100, 'default' => 25],
        'institution_min_commitment' => ['tab' => 'investor', 'unit' => 'rwf', 'min' => 1000000, 'max' => 5000000000, 'default' => 30000000],
        'institution_reminder_day' => ['tab' => 'investor', 'unit' => 'day', 'min' => 1, 'max' => 28, 'default' => 25],
        // BRS v4.1 NOTE-R03: the share of a raise that automatic-investing money must be ready for before it opens. 0 opens every raise at once.
        'raise_open_percent' => ['tab' => 'investor', 'unit' => 'percent', 'min' => 0, 'max' => 100, 'default' => 0],
        // BRS v4.2 SBX-R01 and ADM-R05: the sandbox's hard limits. Each may be set lower (with the CMA's agreement), never above the BRS limit.
        'sandbox_businesses' => ['tab' => 'limits', 'unit' => 'count', 'min' => 1, 'max' => 100, 'default' => 100],
        'sandbox_investors' => ['tab' => 'limits', 'unit' => 'count', 'min' => 1, 'max' => 10000, 'default' => 10000],
        'sandbox_principal' => ['tab' => 'limits', 'unit' => 'rwf', 'min' => 1000000, 'max' => 5000000000, 'default' => 5000000000],
        'target_dscr' => ['tab' => 'underwriting', 'unit' => 'ratio', 'min' => 100, 'max' => 300, 'default' => 150],
        'min_principal' => ['tab' => 'underwriting', 'unit' => 'rwf', 'min' => 1000000, 'max' => 1000000000, 'default' => 3000000, 'step' => 1000],
        // A raise is sold in at most 20,000 numbered units (the ledger and its database checks are built on that), so the largest
        // note may be lowered from the BRS's RWF 100,000,000 but not raised above it, nor above 20,000 units at the unit price.
        'max_principal' => ['tab' => 'underwriting', 'unit' => 'rwf', 'min' => 1000000, 'max' => 100000000, 'default' => 100000000, 'step' => 1000],
        // INV-R01: the price of one unit of a note, and so the smallest investment (Erastus, 24 Dec 2026: "Make it editable as well").
        // Each raise keeps the unit price its quote was sized under; the smallest and largest note must be whole units.
        'unit_price' => ['tab' => 'underwriting', 'unit' => 'rwf', 'min' => 1000, 'max' => 100000, 'default' => 5000, 'step' => 1000],
        'revenue_cap' => ['tab' => 'underwriting', 'unit' => 'percent', 'min' => 1, 'max' => 100, 'default' => 35],
        'minimum_age' => ['tab' => 'investor', 'unit' => 'years', 'min' => 18, 'max' => 30, 'default' => 18],
        'complaint_acknowledge' => ['tab' => 'penalties', 'unit' => 'hours', 'min' => 1, 'max' => 168, 'default' => 4],
        'complaint_resolve' => ['tab' => 'penalties', 'unit' => 'hours', 'min' => 1, 'max' => 720, 'default' => 48],
        'withdrawal_min' => ['tab' => 'limits', 'unit' => 'rwf', 'min' => 100, 'max' => 10000000, 'default' => 1000],
        'withdrawal_max' => ['tab' => 'limits', 'unit' => 'rwf', 'min' => 1000, 'max' => 1000000000, 'default' => 2000000],
        'resale_listing_days' => ['tab' => 'limits', 'unit' => 'days', 'min' => 1, 'max' => 90, 'default' => 7],
        'resale_reservation_minutes' => ['tab' => 'limits', 'unit' => 'minutes', 'min' => 1, 'max' => 120, 'default' => 5],
        'cpa_weekly_limit' => ['tab' => 'limits', 'unit' => 'count', 'min' => 1, 'max' => 20, 'default' => 4],
        'platform_fee' => ['tab' => 'fees', 'unit' => 'bps', 'min' => 10, 'max' => 1000, 'default' => 200],
        'cpa_share' => ['tab' => 'fees', 'unit' => 'bps', 'min' => 100, 'max' => 9000, 'default' => 4000],
        'resale_fee' => ['tab' => 'fees', 'unit' => 'bps', 'min' => 0, 'max' => 1000, 'default' => 200],
        'listing_fee' => ['tab' => 'fees', 'unit' => 'bps', 'min' => 0, 'max' => 1000, 'default' => 0],
        'application_fee' => ['tab' => 'fees', 'unit' => 'rwf', 'min' => 0, 'max' => 500000, 'default' => 0, 'zero' => 'none'],
        'withdrawal_fee' => ['tab' => 'fees', 'unit' => 'rwf', 'min' => 0, 'max' => 50000, 'default' => 0, 'zero' => 'none'],
        'repayment_fee' => ['tab' => 'fees', 'unit' => 'bps', 'min' => 0, 'max' => 500, 'default' => 0],
        'raise_days' => ['tab' => 'limits', 'unit' => 'days', 'min' => 7, 'max' => 90, 'default' => 30],
        'first_issue_months' => ['tab' => 'business', 'unit' => 'months', 'min' => 12, 'max' => 60, 'default' => 36],
        'repeat_issue_months' => ['tab' => 'business', 'unit' => 'months', 'min' => 12, 'max' => 36, 'default' => 12],
        'rate_strong' => ['tab' => 'underwriting', 'unit' => 'bps', 'min' => 500, 'max' => 2500, 'default' => 1100, 'step' => 10],
        'rate_stable' => ['tab' => 'underwriting', 'unit' => 'bps', 'min' => 500, 'max' => 2500, 'default' => 1150, 'step' => 10],
        'rate_distressed' => ['tab' => 'underwriting', 'unit' => 'bps', 'min' => 500, 'max' => 2500, 'default' => 1250, 'step' => 10],
        'rate_month_step' => ['tab' => 'underwriting', 'unit' => 'bps', 'min' => 0, 'max' => 100, 'default' => 50, 'step' => 10],
        'min_term' => ['tab' => 'underwriting', 'unit' => 'months', 'min' => 1, 'max' => 12, 'default' => 3],
        'max_term' => ['tab' => 'underwriting', 'unit' => 'months', 'min' => 1, 'max' => 12, 'default' => 6],
        // BRS v4.1 INV-R08: how long an Investor may withdraw a commitment for a full refund. The CMA asked for a longer window
        // (16 Dec 2026), so it may be lengthened up to a week, never shortened below the BRS's 12 hours.
        'cooling_off_hours' => ['tab' => 'investor', 'unit' => 'hours', 'min' => 12, 'max' => 168, 'default' => 12],
        // The rows the Policies page listed in words until 16 Dec 2026 (Erastus: "all policies should be editable by admin").
        // UW-R01: the verified trailing twelve-month revenue a Business needs for an offer. 0 sets no floor.
        'min_revenue' => ['tab' => 'business', 'unit' => 'rwf', 'min' => 0, 'max' => 1000000000, 'default' => 30000000, 'zero' => 'none'],
        // UW-R04: the lowest rating label that may raise, as an index into `options`; `none` lets every label raise.
        'min_rating' => ['tab' => 'underwriting', 'unit' => 'choice', 'min' => 0, 'max' => 3, 'default' => 0, 'options' => ['none', 'distressed', 'stable', 'strong']],
        // REP-R03: how many notes a Business may have raising or repaying at once (`RepeatRaiseWait`).
        'max_notes' => ['tab' => 'business', 'unit' => 'count', 'min' => 1, 'max' => 5, 'default' => 1],
        // LED-R04: the most one account may withdraw in a Kigali day, across its withdrawals (`WithdrawalTerms`). 0 sets no cap.
        'withdrawal_daily_cap' => ['tab' => 'limits', 'unit' => 'rwf', 'min' => 0, 'max' => 1000000000, 'default' => 0, 'zero' => 'none'],
    ];

    /** The settings the rate table is built from, in the order `FlatReturnPricing` takes them. */
    public const array RATE_TABLE = ['rate_strong', 'rate_stable', 'rate_distressed', 'rate_month_step', 'min_term', 'max_term'];

    /**
     * Settings that must stay below another: each lower setting's value must be less than the upper's,
     * whichever of the two is changed.
     *
     * @var list<array{lower: string, upper: string, message: string}>
     */
    public const array PAIRS = [
        ['lower' => 'min_principal', 'upper' => 'max_principal', 'message' => 'The smallest note must stay below the largest note.'],
        ['lower' => 'withdrawal_min', 'upper' => 'withdrawal_max', 'message' => 'The smallest withdrawal must stay below the largest withdrawal.'],
        ['lower' => 'complaint_acknowledge', 'upper' => 'complaint_resolve', 'message' => 'A complaint must be acknowledged before it is due to be resolved.'],
        ['lower' => 'rate_strong', 'upper' => 'rate_stable', 'message' => 'A Strong business must pay less than a Stable one.'],
        ['lower' => 'rate_stable', 'upper' => 'rate_distressed', 'message' => 'A Stable business must pay less than a Distressed one.'],
        ['lower' => 'min_term', 'upper' => 'max_term', 'message' => 'The shortest term must stay below the longest term.'],
    ];

    /**
     * The field errors a proposed value has, none when it may be proposed.
     *
     * @param  array<string, int>  $inForce  every setting's value in force, for the pairs that must stay ordered
     * @return array<string, list<string>>
     */
    public static function problems(string $key, string $value, int $current, array $inForce = []): array
    {
        $setting = self::SETTINGS[$key] ?? null;
        if ($setting === null) {
            return ['key' => ['Choose a policy to change.']];
        }
        $value = (string) preg_replace('/[\s,]+/', '', $value);
        if (preg_match('/^[0-9]{1,13}$/D', $value) !== 1 || (int) $value < $setting['min'] || (int) $value > $setting['max']) {
            return ['value' => [sprintf('Enter a whole number from %s to %s.', number_format($setting['min']), number_format($setting['max']))]];
        }
        if ((int) $value === $current) {
            return ['value' => ['This is already the value in force.']];
        }
        if (isset($setting['step']) && (int) $value % $setting['step'] !== 0) {
            return ['value' => [sprintf('Enter a whole multiple of %s.', number_format($setting['step']))]];
        }
        foreach (self::PAIRS as $pair) {
            $lower = $key === $pair['lower'] ? (int) $value : ($inForce[$pair['lower']] ?? self::SETTINGS[$pair['lower']]['default']);
            $upper = $key === $pair['upper'] ? (int) $value : ($inForce[$pair['upper']] ?? self::SETTINGS[$pair['upper']]['default']);
            if (in_array($key, [$pair['lower'], $pair['upper']], true) && $lower >= $upper) {
                return ['value' => [$pair['message']]];
            }
        }
        if (in_array($key, ['unit_price', 'min_principal', 'max_principal'], true)) {
            $sizing = array_map(fn (string $setting): int => $setting === $key ? (int) $value : ($inForce[$setting] ?? self::SETTINGS[$setting]['default']),
                ['unit_price' => 'unit_price', 'min_principal' => 'min_principal', 'max_principal' => 'max_principal']);
            if ($sizing['min_principal'] % $sizing['unit_price'] !== 0 || $sizing['max_principal'] % $sizing['unit_price'] !== 0) {
                return ['value' => [sprintf('The smallest and largest note must be whole units: multiples of the unit price, RWF %s.', number_format($sizing['unit_price']))]];
            }
            if ($sizing['max_principal'] > self::MOST_UNITS * $sizing['unit_price']) {
                return ['value' => [sprintf('A note holds at most %s units, so at a unit price of RWF %s the largest note is RWF %s.',
                    number_format(self::MOST_UNITS), number_format($sizing['unit_price']), number_format(self::MOST_UNITS * $sizing['unit_price']))]];
            }
        }
        if (in_array($key, self::RATE_TABLE, true)) {
            $table = array_map(fn (string $setting): int => $setting === $key ? (int) $value : ($inForce[$setting] ?? self::SETTINGS[$setting]['default']), self::RATE_TABLE);
            try {
                new FlatReturnPricing(...$table);
            } catch (UnderwritingViolation) {
                return ['value' => ['Every rate on every term must stay from 5% to 30%: the shortest note at the lowest rate, the longest at the highest.']];
            }
        }

        return [];
    }

    /** The value a proposal carries, once `problems` found none. */
    public static function value(string $value): int
    {
        return (int) preg_replace('/[\s,]+/', '', $value);
    }

    /**
     * Where a change stands after a founder's decision: still `pending` until enough founders have
     * approved, `applied` once they have, `rejected` as soon as one refuses.
     *
     * @param  list<'approve'|'reject'>  $decisions  every founder decision, this one included
     */
    public static function outcome(array $decisions): string
    {
        return match (true) {
            in_array('reject', $decisions, true) => 'rejected',
            count($decisions) >= self::FOUNDER_APPROVALS => 'applied',
            default => 'pending',
        };
    }

    /**
     * The most units of a raise one investor may hold under a cap, rounded down.
     */
    public static function capUnits(string $raiseUnits, int $capPercent): string
    {
        return (string) BigInteger::of($raiseUnits)->multipliedBy($capPercent)->quotient(100);
    }
}
