<?php

declare(strict_types=1);

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;

/**
 * One handling step on a complaint: staff acknowledged it, escalated it to a level with a reason,
 * or the platform recorded a clock it passed. The reason may name the customer, so it is held
 * encrypted. It is never edited or removed.
 *
 * @property string $id
 * @property string $complaint_id
 * @property 'acknowledge'|'escalate'|'breach' $kind
 * @property 'compliance_officer'|'board'|null $level
 * @property 'acknowledge'|'resolve'|null $stage
 * @property string|null $reason
 * @property int|null $actor_user_id
 * @property string|null $operation_id
 * @property CarbonImmutable $created_at
 */
class ComplaintEvent extends Model
{
    use HasUlids;

    public const UPDATED_AT = null;

    /** @var list<string> */
    protected $guarded = ['*'];

    /** @var list<string> */
    protected $hidden = ['reason'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['actor_user_id' => 'integer', 'reason' => 'encrypted', 'created_at' => 'immutable_datetime'];
    }
}
