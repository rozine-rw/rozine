<?php

declare(strict_types=1);

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;

/**
 * A business site's verified location (BRS v4.1 MAP-R01), pinned by its Audit Partner on site.
 * The place never changes; a move or a closure only ends it.
 *
 * @property string $id
 * @property string $business_id
 * @property string $label
 * @property string $latitude
 * @property string $longitude
 * @property int $accuracy_m
 * @property string $street
 * @property string $district
 * @property bool $sells_direct
 * @property string $assignment_id
 * @property int $pinned_by_user_id
 * @property CarbonImmutable $pinned_at
 * @property string|null $replaces_id
 * @property string $request_id
 * @property CarbonImmutable|null $ended_at
 * @property string|null $end_reason
 */
class BusinessSite extends Model
{
    use HasUlids;

    public $timestamps = false;

    /** @var list<string> */
    protected $guarded = ['*'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['accuracy_m' => 'integer', 'sells_direct' => 'boolean', 'pinned_by_user_id' => 'integer',
            'pinned_at' => 'immutable_datetime', 'ended_at' => 'immutable_datetime'];
    }
}
