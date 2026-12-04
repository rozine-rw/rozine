<?php

declare(strict_types=1);

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;

/**
 * A message from Rozine to every account, one audience or one account (#823), with who sent it and why. Never
 * changed or removed.
 *
 * @property string $id
 * @property string $audience
 * @property string $subject
 * @property string $body
 * @property string $reason
 * @property int $recipients
 * @property int $actor_user_id
 * @property string $operation_id
 * @property string|null $recipient_party_id
 * @property CarbonImmutable $created_at
 */
class Broadcast extends Model
{
    use HasUlids;

    public const UPDATED_AT = null;

    /** @var list<string> */
    protected $guarded = ['*'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['actor_user_id' => 'integer', 'recipients' => 'integer', 'created_at' => 'immutable_datetime'];
    }
}
