<?php

declare(strict_types=1);

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;

/**
 * A perk paused by claims from three investors in one month (BRS v4.1 PRK-R06), until the Audit
 * Partner confirms at a visit that staff are briefed and the code is displayed.
 *
 * @property string $id
 * @property string $perk_id
 * @property string $month
 * @property CarbonImmutable $paused_at
 * @property CarbonImmutable|null $resumed_at
 * @property int|null $resumed_by_user_id
 * @property string|null $resumed_assignment_id
 */
class PerkPause extends Model
{
    use HasUlids;

    public $timestamps = false;

    /** @var list<string> */
    protected $guarded = ['*'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['resumed_by_user_id' => 'integer', 'paused_at' => 'immutable_datetime', 'resumed_at' => 'immutable_datetime'];
    }
}
