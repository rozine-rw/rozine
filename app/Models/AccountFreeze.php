<?php

declare(strict_types=1);

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;

/**
 * One staff freeze or release of a Party's account, never changed or removed (#812).
 *
 * @property string $id
 * @property string $party_id
 * @property 'freeze'|'release' $action
 * @property string $reason
 * @property int $actor_user_id
 * @property string $operation_id
 * @property CarbonImmutable $created_at
 */
class AccountFreeze extends Model
{
    use HasUlids;

    public const UPDATED_AT = null;

    /** @var list<string> */
    protected $guarded = ['*'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['created_at' => 'immutable_datetime', 'actor_user_id' => 'integer'];
    }
}
