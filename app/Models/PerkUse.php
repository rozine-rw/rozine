<?php

declare(strict_types=1);

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;

/**
 * One use of an investor perk (BRS v4.1 PRK-R05, PRK-R06): the scan at the counter, where it was
 * checked, and when the cashier tapped "Discount applied".
 *
 * @property string $id
 * @property string $perk_id
 * @property int $user_id
 * @property string $business_id
 * @property string $site_id
 * @property string $code_id
 * @property string $month
 * @property CarbonImmutable $scanned_at
 * @property int $distance_m
 * @property int $accuracy_m
 * @property CarbonImmutable|null $applied_at
 * @property 'open'|'applied' $status
 * @property string $request_id
 */
class PerkUse extends Model
{
    use HasUlids;

    public $timestamps = false;

    /** @var list<string> */
    protected $guarded = ['*'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['user_id' => 'integer', 'distance_m' => 'integer', 'accuracy_m' => 'integer',
            'scanned_at' => 'immutable_datetime', 'applied_at' => 'immutable_datetime'];
    }
}
