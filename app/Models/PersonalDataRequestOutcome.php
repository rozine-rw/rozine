<?php

declare(strict_types=1);

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;

/**
 * How Compliance answered a personal-data request, never changed or removed: the copy is ready,
 * the data was deleted (with what was erased and what the law keeps, and until when), or the
 * request was refused with a reason.
 *
 * @property string $id
 * @property string $personal_data_request_id
 * @property 'ready'|'erased'|'refused' $outcome
 * @property string|null $reason
 * @property array<string, mixed> $facts
 * @property int $actor_user_id
 * @property string $request_id
 * @property CarbonImmutable $created_at
 */
class PersonalDataRequestOutcome extends Model
{
    use HasUlids;

    public const UPDATED_AT = null;

    /** @var list<string> */
    protected $guarded = ['*'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['facts' => 'array', 'actor_user_id' => 'integer', 'created_at' => 'immutable_datetime'];
    }
}
