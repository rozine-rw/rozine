<?php

declare(strict_types=1);

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

/**
 * A person's request for a copy of their personal data or for its deletion (BRS v4.2 OD-33),
 * never changed or removed. The note says what the person asked in their own words when
 * Compliance logged it for them; it is personal data, so it is kept encrypted.
 *
 * @property string $id
 * @property int $user_id
 * @property 'export'|'erasure' $kind
 * @property 'in_app'|'staff' $channel
 * @property int|null $logged_by_user_id
 * @property string|null $note
 * @property string $request_id
 * @property CarbonImmutable $due_at
 * @property CarbonImmutable $created_at
 * @property-read PersonalDataRequestOutcome|null $outcome
 * @property-read User $user
 */
class PersonalDataRequest extends Model
{
    use HasUlids;

    public const UPDATED_AT = null;

    /** @var list<string> */
    protected $guarded = ['*'];

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @return HasOne<PersonalDataRequestOutcome, $this> */
    public function outcome(): HasOne
    {
        return $this->hasOne(PersonalDataRequestOutcome::class);
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['user_id' => 'integer', 'logged_by_user_id' => 'integer', 'note' => 'encrypted', 'due_at' => 'immutable_datetime',
            'created_at' => 'immutable_datetime'];
    }
}
