<?php

declare(strict_types=1);

namespace App\Application\Operations;

use App\Domain\Auditor\AuditorDispatch;
use App\Domain\Disbursement\PlatformFee;
use App\Domain\Identity\InvestorVerificationCase;
use App\Domain\Operations\PolicyChange;
use App\Domain\Primary\EarningsFeeBand;
use App\Domain\Primary\RiskStatements;
use App\Domain\Primary\UnitRights;
use App\Domain\Underwriting\FlatReturnPricing;
use App\Domain\Underwriting\LoanCapacity;
use App\Domain\Underwriting\UnderwritingObservationWindow;
use App\Domain\Wallet\WithdrawalTerms;
use Brick\Math\BigRational;

/**
 * The rules the console's policy strips and Policies section show, read from the constants the
 * domain enforces so no screen can drift from what the engine does. Each strip is the handful of
 * rules its queue is decided under; `rules()` is every one of them under the design's Policies tab,
 * naming the policy version it comes from where the rule carries one. A rule the engine does not
 * hold as a constant yet shows the value BRS v4.2 fixes for it (its rule ID is noted beside it); a
 * rule the BRS leaves open shows `not_set`, and nothing is invented. Rozine Plus bands stay out
 * while deferred.
 *
 * A worded value travels as a `term` the console translates, with `value` empty: `every_deal`,
 * `required`, `not_set`, `none`, `late_from_due`, `day_31`, `late_schedule`, `pro_rata`, `resident_rwanda`,
 * `rwanda` and `not_collected`.
 *
 * Every number the engine enforces is a setting in `PolicyChange` (Erastus, 26 Nov and 14 Dec 2026):
 * its value in force is passed in, and it changes once both founders approve. The rest are worded
 * rules, counts of what the platform asks for, and values the engine does not read from settings
 * (the note unit, the rate table and its terms, the statement windows), which change through a
 * release under ADM-R05.
 *
 * @phpstan-type PolicyItem array{key: string, value: string, term?: string}
 * @phpstan-type PolicyRule array{tab: string, key: string, value: string, term?: string, version: string|null}
 */
final class PlatformPolicies
{
    /** The BRS release the rule IDs below are cited from. */
    public const string BRS_VERSION = 'brs-4.2';

    /**
     * A setting's value in force, its default when left out.
     *
     * @param  array<string, int>  $values
     */
    private static function setting(array $values, string $key): int
    {
        return $values[$key] ?? PolicyChange::SETTINGS[$key]['default'];
    }

    /**
     * UW-R05's rate table as the founders keep it in force.
     *
     * @param  array<string, int>  $values
     */
    public static function rateTable(array $values = []): FlatReturnPricing
    {
        return new FlatReturnPricing(...array_map(fn (string $key): int => self::setting($values, $key), PolicyChange::RATE_TABLE));
    }

    /**
     * The terms a new note may run under the table in force, in months.
     *
     * @param  array<string, int>  $values
     * @return non-empty-list<int>
     */
    public static function terms(array $values = []): array
    {
        return self::rateTable($values)->terms();
    }

    /** NOTE-R03: how long a raise stays open under the BRS; the founders may change it (`raise_days`). */
    public const int RAISE_DAYS = 30;

    /** FEE-R02: the Audit Partner's share of the earnings fee. */
    public const int CPA_EARNINGS_SHARE_PERCENT = 25;

    /**
     * A worded rule the console translates.
     *
     * @return array{key: string, value: string, term: string}
     */
    private static function term(string $key, string $term): array
    {
        return ['key' => $key, 'value' => '', 'term' => $term];
    }

    /**
     * The underwriting rules the applications queue is decided under: the coverage offers are sized
     * to (a request below it is counter-offered there, UW-R03), the sealed baseline every listing
     * needs (AUD-R03), and the flat return band.
     *
     * @param  array<string, int>  $values  the changeable settings in force, their defaults when left out
     * @return list<PolicyItem>
     */
    public static function underwriting(array $values = []): array
    {
        $coverage = fn (int $hundredths): string => BigRational::of(LoanCapacity::coverage($hundredths))->toScale(2).'×';
        $rates = self::rateTable($values);

        return [['key' => 'target_dscr', 'value' => $coverage(self::setting($values, 'target_dscr'))], self::term('listing_audit', 'every_deal'),
            ['key' => 'rate_band', 'value' => $rates->minimumPercent().'–'.$rates->maximumPercent().'%']];
    }

    /**
     * The fees the Payment Center collects: the platform fee, the Audit Partner's share of it (one
     * rate in Kigali and upcountry, FEE-R02), the listing fee the BRS leaves at zero and the founders
     * may set, the per-repayment fee the BRS leaves at zero, and the seller's resale fee, each the
     * rate the founders keep in force.
     *
     * @param  array<string, int>  $values
     * @return list<PolicyItem>
     */
    public static function fees(array $values = []): array
    {
        $percent = fn (int $basisPoints): string => rtrim(rtrim(number_format($basisPoints / 100, 2, '.', ''), '0'), '.').'%';

        return [['key' => 'platform_fee', 'value' => $percent(self::setting($values, 'platform_fee'))],
            ['key' => 'cpa_share', 'value' => $percent(self::setting($values, 'cpa_share'))],
            ['key' => 'cpa_share_upcountry', 'value' => $percent(self::setting($values, 'cpa_share'))],
            ['key' => 'listing_fee', 'value' => $percent(self::setting($values, 'listing_fee'))], ['key' => 'repayment_fee', 'value' => $percent(self::setting($values, 'repayment_fee'))],
            ['key' => 'resale_fee', 'value' => $percent(self::setting($values, 'resale_fee'))]];
    }

    /**
     * The rules Compliance works under: no grace before a payment is late (COL-R02), default at day
     * 31 (COL-R06), the re-verification interval and automatic freeze the BRS leaves unset (KYC-R04
     * screens "periodically"; no freeze on default exists), and the minimum Investor age.
     *
     * @param  array<string, int>  $values  the changeable settings in force, their defaults when left out
     * @return list<PolicyItem>
     */
    public static function compliance(array $values = []): array
    {
        return [self::term('miss_grace', 'late_from_due'), self::term('default_at', 'day_31'), self::term('kyc_reverify', 'not_set'),
            self::term('auto_freeze', 'not_set'), ['key' => 'minimum_age', 'value' => (string) self::setting($values, 'minimum_age')]];
    }

    /**
     * Who may apply: the revenue floor (UW-R01), the audited history a first-time issuer needs in
     * years, the RDB registration KYB requires (KYC-R03), and one note with principal outstanding at a
     * time (REP-R03: a business never has two loans running at once).
     *
     * @param  array<string, int>  $values  the changeable settings in force, their defaults when left out
     * @return list<PolicyItem>
     */
    public static function businesses(array $values = []): array
    {
        $years = rtrim(rtrim(number_format(self::setting($values, 'first_issue_months') / 12, 1, '.', ''), '0'), '.');

        $revenue = self::setting($values, 'min_revenue');

        return [$revenue === 0 ? self::term('min_revenue', 'none') : ['key' => 'min_revenue', 'value' => self::rwf($revenue)],
            ['key' => 'min_statement_years', 'value' => $years],
            self::term('rdb_certificate', 'required'), ['key' => 'max_notes', 'value' => (string) self::setting($values, 'max_notes')]];
    }

    private static function rwf(int|string $amount): string
    {
        return 'RWF '.number_format((int) $amount);
    }

    /**
     * @param  array<string, int>  $values  the changeable settings in force, their defaults when left out
     * @return list<PolicyRule>
     */
    public static function rules(array $values = []): array
    {
        $setting = fn (string $key): int => self::setting($values, $key);
        [$platform, $share, $upcountry, $listing, $repayment, $resale] = self::fees($values);
        $business = self::businesses($values);
        $compliance = self::compliance($values);

        return [...self::tab('fees', PlatformFee::VERSION, [$platform, $share, $upcountry]),
            ...self::tab('fees', EarningsFeeBand::POLICY_VERSION, [self::term('earnings_fee', 'none')]),
            ...self::tab('fees', null, [self::brs(['key' => 'cpa_earnings_share', 'value' => self::CPA_EARNINGS_SHARE_PERCENT.'%'], 'FEE-R02'),
                self::brs($resale, 'FEE-R01'), self::brs($listing, 'FEE-R01'), self::brs($repayment, 'FEE-R01'),
                self::brs($setting('application_fee') === 0 ? self::term('application_fee', 'none')
                    : ['key' => 'application_fee', 'value' => self::rwf($setting('application_fee'))], 'FEE-R01'),
                self::brs($setting('withdrawal_fee') === 0 ? self::term('withdrawal_fee', 'none')
                    : ['key' => 'withdrawal_fee', 'value' => self::rwf($setting('withdrawal_fee'))], 'LED-R04')]),
            ...self::tab('underwriting', FlatReturnPricing::POLICY_VERSION, [...array_values(array_filter(self::underwriting($values), fn (array $item): bool => $item['key'] !== 'rate_band')),
                ['key' => 'min_rate', 'value' => self::rateTable($values)->minimumPercent().'%'], ['key' => 'max_rate', 'value' => self::rateTable($values)->maximumPercent().'%'],
                ['key' => 'note_unit_price', 'value' => self::rwf(UnitRights::UNIT_PRINCIPAL)],
                ['key' => 'min_term', 'value' => (string) $setting('min_term')], ['key' => 'max_term', 'value' => (string) $setting('max_term')],
                ['key' => 'min_principal', 'value' => self::rwf($setting('min_principal'))],
                ['key' => 'max_principal', 'value' => self::rwf($setting('max_principal'))],
                self::brs(self::term('min_rating', PolicyChange::SETTINGS['min_rating']['options'][$setting('min_rating')] ?? 'none'), 'UW-R04'),
                self::brs(['key' => 'revenue_cap', 'value' => $setting('revenue_cap').'%'], 'UW-R03')]),
            ...self::tab('business', UnderwritingObservationWindow::VERSION, [self::brs(self::term('registration_countries', 'rwanda'), 'KYC-R03'),
                ['key' => 'min_statement_years', 'value' => $business[1]['value']], self::brs($business[0], 'UW-R01'),
                ['key' => 'first_issue_months', 'value' => (string) $setting('first_issue_months')],
                ['key' => 'repeat_issue_months', 'value' => (string) $setting('repeat_issue_months')],
                self::brs($business[2], 'KYC-R03'), self::brs(['key' => 'bank_signatories', 'value' => '1'], 'KYC-R03'), self::brs($business[3], 'REP-R03')]),
            ...self::tab('investor', null, [self::brs(self::term('residency', 'resident_rwanda'), 'KYC-R02'),
                ['key' => 'minimum_age', 'value' => (string) $setting('minimum_age')],
                ['key' => 'min_investment', 'value' => self::rwf(UnitRights::UNIT_PRINCIPAL)],
                ['key' => 'investor_cap_percent', 'value' => $setting('investor_cap_percent').'%'],
                ['key' => 'institution_cap_percent', 'value' => $setting('institution_cap_percent').'%'],
                ['key' => 'institution_min_commitment', 'value' => self::rwf($setting('institution_min_commitment'))],
                ['key' => 'institution_reminder_day', 'value' => (string) $setting('institution_reminder_day')],
                ['key' => 'raise_open_percent', 'value' => $setting('raise_open_percent').'%'],
                ['key' => 'cooling_off_hours', 'value' => $setting('cooling_off_hours').' h'],
                ['key' => 'risk_statements', 'value' => (string) count(RiskStatements::STATEMENTS)]]),
            ...self::tab('kyc', null, [self::term('kyc_investor_id', 'required'), self::term('kyc_investor_selfie', 'required'),
                self::term('kyc_investor_dob', 'required'), self::term('kyc_investor_address', 'not_collected'), self::term('kyc_business_rdb', 'required'),
                ['key' => 'identity_evidence', 'value' => (string) count(InvestorVerificationCase::SLOTS)], self::brs($compliance[2], 'KYC-R04')]),
            ...self::tab('penalties', null, [self::brs(self::term('late_charge', 'late_schedule'), 'COL-R02'), self::brs($compliance[0], 'COL-R02'),
                self::brs($compliance[1], 'COL-R06'), self::brs(self::term('recovery_rate', 'pro_rata'), 'COL-R06'), self::brs($compliance[3], 'COL-R06'),
                ['key' => 'complaint_acknowledge', 'value' => $setting('complaint_acknowledge').' h'],
                ['key' => 'complaint_resolve', 'value' => $setting('complaint_resolve').' h']]),
            ...self::tab('limits', null, [self::brs(['key' => 'raise_days', 'value' => (string) $setting('raise_days')], 'NOTE-R03')]),
            ...self::tab('limits', WithdrawalTerms::VERSION, [['key' => 'withdrawal_min', 'value' => self::rwf($setting('withdrawal_min'))],
                ['key' => 'withdrawal_max', 'value' => self::rwf($setting('withdrawal_max'))]]),
            ...self::tab('limits', null, [self::brs($setting('withdrawal_daily_cap') === 0 ? self::term('withdrawal_daily_cap', 'none')
                : ['key' => 'withdrawal_daily_cap', 'value' => self::rwf($setting('withdrawal_daily_cap'))], 'LED-R04')]),
            ...self::tab('limits', null, [['key' => 'resale_listing_days', 'value' => (string) $setting('resale_listing_days')],
                ['key' => 'resale_reservation_minutes', 'value' => (string) $setting('resale_reservation_minutes')],
                self::brs(self::term('cpa_dispatch', 'district_match'), 'AUD-R02'),
                ['key' => 'cpa_weekly_limit', 'value' => $setting('cpa_weekly_limit').' (from '.AuditorDispatch::MIN_JOBS_PER_WEEK.' to '.AuditorDispatch::MAX_JOBS_PER_WEEK.')'],
                self::brs(['key' => 'sandbox_businesses', 'value' => number_format($setting('sandbox_businesses'))], 'SBX-R01'),
                self::brs(['key' => 'sandbox_investors', 'value' => number_format($setting('sandbox_investors'))], 'SBX-R01'),
                self::brs(['key' => 'sandbox_principal', 'value' => self::rwf($setting('sandbox_principal'))], 'SBX-R01')])];
    }

    /**
     * A rule whose value the current BRS (v4.2, 8 Dec 2026) fixes rather than an engine constant,
     * carrying its rule ID as its version (`brs-4.2-uw-r01`).
     *
     * @param  PolicyItem  $item
     * @return array{key: string, value: string, term?: string, version: string}
     */
    private static function brs(array $item, string $rule): array
    {
        return [...$item, 'version' => self::BRS_VERSION.'-'.strtolower($rule)];
    }

    /**
     * @param  list<array{key: string, value: string, term?: string, version?: string}>  $items
     * @return list<PolicyRule>
     */
    private static function tab(string $tab, ?string $version, array $items): array
    {
        return array_map(fn (array $item): array => ['tab' => $tab, ...$item, 'version' => $item['version'] ?? $version], $items);
    }
}
