<?php

declare(strict_types=1);

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;

/**
 * Who corrected a ledger entry, why, which way and by how much (#814). Never changed or removed.
 *
 * @property string $entry_id
 * @property string $corrects_entry_id
 * @property string $direction
 * @property string $amount
 * @property string $reason
 * @property int $actor_user_id
 * @property string $operation_id
 * @property CarbonImmutable $created_at
 */
class LedgerCorrection extends Model
{
    use HasUlids;

    public const UPDATED_AT = null;

    /** @var list<string> */
    protected $guarded = ['*'];

    /** @return array<string, string> */
    protected function casts(): array
    {
        return ['amount' => 'string', 'actor_user_id' => 'integer', 'created_at' => 'immutable_datetime'];
    }
}
