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
