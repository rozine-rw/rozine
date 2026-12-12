<?php

declare(strict_types=1);

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;

/**
 * Staff's one decline of a launcher access request (#620): the reason the person is sent, who
 * declined it and when. Never changed or removed once written.
 *
 * @property string $id
 * @property string $role_access_request_id
 * @property string $reason
 * @property int $actor_user_id
 * @property string $operation_id
 * @property CarbonImmutable $created_at
 */
class RoleAccessRequestDecline extends Model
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
