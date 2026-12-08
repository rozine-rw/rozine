<?php

declare(strict_types=1);

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;

/**
 * One staff pause of a platform switch or of one business (BRS v4.2 OD-30), in force until it is
 * resumed. It is never deleted, and only its resume is ever written after it is made.
 *
 * @property string $id
 * @property string $switch
 * @property string|null $business_id
 * @property string $reason
 * @property int $paused_by_user_id
 * @property string $pause_operation_id
 * @property CarbonImmutable $paused_at
 * @property string|null $resume_reason
 * @property int|null $resumed_by_user_id
 * @property string|null $resume_operation_id
 * @property CarbonImmutable|null $resumed_at
 */
class PlatformPause extends Model
{
    use HasUlids;

    public $timestamps = false;

    protected $dateFormat = 'Y-m-d H:i:s.uP';

    /** @var list<string> */
    protected $guarded = ['*'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['paused_at' => 'immutable_datetime', 'resumed_at' => 'immutable_datetime', 'paused_by_user_id' => 'integer',
            'resumed_by_user_id' => 'integer'];
    }
}
