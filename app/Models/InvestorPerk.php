<?php

declare(strict_types=1);

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;

/**
 * An investor perk for one raise (BRS v4.1 PRK-R01 to PRK-R03): drafted in the Listing Builder,
 * confirmed by the Audit Partner, then fixed for the life of the note.
 *
 * @property string $id
 * @property string $business_id
 * @property string $business_application_id
 * @property 'percent'|'fixed' $kind
 * @property int|null $percent
 * @property string|null $max_per_use
 * @property string|null $fixed_amount
 * @property int $uses_per_month
 * @property list<array{name: string, price: string}> $items
 * @property array{value_of_one_use: string, expected_holders: int, worst_case: string, cash_after_instalment: string, limit: string, passes: bool, basis: array{target: string, median_commitment: string, monthly_cash: string, instalment: string}} $affordability
 * @property int $drafted_by_user_id
 * @property CarbonImmutable $drafted_at
 * @property string $request_id
 * @property CarbonImmutable|null $withdrawn_at
 * @property int|null $confirmed_by_user_id
 * @property string|null $confirmed_assignment_id
 * @property CarbonImmutable|null $confirmed_at
 * @property CarbonImmutable|null $ended_at
 * @property string|null $end_reason
 */
class InvestorPerk extends Model
{
    use HasUlids;

    public $timestamps = false;

    /** @var list<string> */
    protected $guarded = ['*'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['percent' => 'integer', 'uses_per_month' => 'integer', 'items' => 'array', 'affordability' => 'array',
            'drafted_by_user_id' => 'integer', 'confirmed_by_user_id' => 'integer', 'drafted_at' => 'immutable_datetime',
            'withdrawn_at' => 'immutable_datetime', 'confirmed_at' => 'immutable_datetime', 'ended_at' => 'immutable_datetime'];
    }
}
