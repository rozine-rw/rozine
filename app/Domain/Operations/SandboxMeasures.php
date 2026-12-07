<?php

declare(strict_types=1);

namespace App\Domain\Operations;

/**
 * The measures promised to the CMA (BRS v4.1 ADM-R12), with the application's own targets. A
 * measure the platform cannot work out yet has no value and says why, rather than showing zero.
 *
 * @phpstan-type Target array{compare: '<='|'>='|'<'|'>'|'=', target: float, unit: 'hours'|'percent'|'points'|'count'}
 */
final class SandboxMeasures
{
    /** @var array<string, Target> in the BRS order */
    public const array CATALOGUE = [
        'listing_to_disbursement' => ['compare' => '<=', 'target' => 24.0, 'unit' => 'hours'],
        'repeat_after_on_time' => ['compare' => '>=', 'target' => 50.0, 'unit' => 'percent'],
        'small_first_investment' => ['compare' => '>=', 'target' => 50.0, 'unit' => 'percent'],
        'automatic_money_share' => ['compare' => '>=', 'target' => 60.0, 'unit' => 'percent'],
        'automatic_kept_on' => ['compare' => '>=', 'target' => 70.0, 'unit' => 'percent'],
        'par30' => ['compare' => '<', 'target' => 5.0, 'unit' => 'percent'],
        'return_vs_table' => ['compare' => '<=', 'target' => 1.0, 'unit' => 'points'],
        'withdrawal_complaints_upheld' => ['compare' => '=', 'target' => 0.0, 'unit' => 'count'],
        'resale_fill' => ['compare' => '<', 'target' => 48.0, 'unit' => 'hours'],
        'prospectus_corrections' => ['compare' => '<', 'target' => 5.0, 'unit' => 'percent'],
        'retail_concentration' => ['compare' => '>=', 'target' => 80.0, 'unit' => 'percent'],
        'label_kept' => ['compare' => '>=', 'target' => 80.0, 'unit' => 'percent'],
        'above_capacity' => ['compare' => '=', 'target' => 0.0, 'unit' => 'count'],
        'cpa_on_time' => ['compare' => '>', 'target' => 95.0, 'unit' => 'percent'],
        'reconciliation_variance' => ['compare' => '=', 'target' => 0.0, 'unit' => 'count'],
        'complaints_48h' => ['compare' => '>', 'target' => 90.0, 'unit' => 'percent'],
    ];

    /** Measures with no source in the platform yet, and the reason shown instead of a value. */
    public const array NOT_MEASURED = [
        'return_vs_table' => 'no_completed_payouts',
        'withdrawal_complaints_upheld' => 'complaints_have_no_topic',
        'label_kept' => 'no_label_history',
        'above_capacity' => 'checked_at_signing',
        'cpa_on_time' => 'no_monthly_due_dates',
    ];

    /**
     * Why a measure that has a source shows no value this week (QA #1011): nobody or nothing has
     * reached the point where it counts yet.
     *
     * @var array<string, string>
     */
    public const array EMPTY = [
        'listing_to_disbursement' => 'no_disbursement',
        'repeat_after_on_time' => 'no_on_time_note',
        'small_first_investment' => 'no_investment',
        'automatic_money_share' => 'no_commitment',
        'automatic_kept_on' => 'no_investor_3_months',
        'par30' => 'no_loan_book',
        'resale_fill' => 'no_resale',
        'prospectus_corrections' => 'no_signed_prospectus',
        'retail_concentration' => 'no_investor_6_months',
        'reconciliation_variance' => 'no_reconciled_day',
        'complaints_48h' => 'no_complaint_due',
    ];

    /**
     * The span each measure is worked out over, shown beside it so a figure is never read as this
     * week's alone (QA #1011): flows over the last 12 weeks, shares over all time, PAR30 as it is now,
     * reconciliation over the last 30 days.
     *
     * @var array<string, 'weeks_12'|'all_time'|'now'|'days_30'>
     */
    public const array WINDOWS = [
        'listing_to_disbursement' => 'weeks_12',
        'repeat_after_on_time' => 'all_time',
        'small_first_investment' => 'all_time',
        'automatic_money_share' => 'weeks_12',
        'automatic_kept_on' => 'all_time',
        'par30' => 'now',
        'return_vs_table' => 'all_time',
        'withdrawal_complaints_upheld' => 'weeks_12',
        'resale_fill' => 'weeks_12',
        'prospectus_corrections' => 'all_time',
        'retail_concentration' => 'all_time',
        'label_kept' => 'all_time',
        'above_capacity' => 'all_time',
        'cpa_on_time' => 'weeks_12',
        'reconciliation_variance' => 'days_30',
        'complaints_48h' => 'weeks_12',
    ];

    /** The reason shown instead of a value: no source yet, or nothing counted yet. */
    public static function gap(string $key, ?float $value): ?string
    {
        if (isset(self::NOT_MEASURED[$key])) {
            return self::NOT_MEASURED[$key];
        }

        return $value === null ? (self::EMPTY[$key] ?? null) : null;
    }

    /** @return 'green'|'red'|'none' */
    public static function status(string $key, ?float $value): string
    {
        if ($value === null) {
            return 'none';
        }
        ['compare' => $compare, 'target' => $target] = self::CATALOGUE[$key];
        $met = match ($compare) {
            '<=' => $value <= $target,
            '>=' => $value >= $target,
            '<' => $value < $target,
            '>' => $value > $target,
            '=' => $value === $target,
        };

        return $met ? 'green' : 'red';
    }
}
