<?php

declare(strict_types=1);

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;

/**
 * One step on an exception: assigned to an owner, escalated with a reason, or resolved with a
 * written resolution. It is never edited or removed.
 *
 * @property string $id
 * @property 'variance'|'halt'|'audit'|'complaint'|'cart_release'|'disbursement'|'screening' $kind
 * @property string $subject_id
 * @property 'assign'|'escalate'|'resolve' $action
 * @property int|null $owner_user_id
 * @property string|null $note
 * @property int $actor_user_id
 * @property string $operation_id
 * @property CarbonImmutable $created_at
 */
class ExceptionAction extends Model
{
    use HasUlids;

    public const UPDATED_AT = null;

    /** @var list<string> */
    protected $guarded = ['*'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['owner_user_id' => 'integer', 'actor_user_id' => 'integer', 'created_at' => 'immutable_datetime'];
    }
}
