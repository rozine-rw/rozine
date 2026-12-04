<?php

declare(strict_types=1);

namespace App\Models;

use Carbon\CarbonImmutable;
use Database\Factories\AuditorIndependenceRulingFactory;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Compliance's ruling on an Audit Partner at a Business: a block, its lift, or a false-declaration flag.
 *
 * @property string $id
 * @property string $business_id
 * @property string $party_id
 * @property 'block'|'unblock'|'false_declaration' $kind
 * @property string $reason
 * @property int $actor_user_id
 * @property CarbonImmutable $created_at
 */
class AuditorIndependenceRuling extends Model
{
    /** @use HasFactory<AuditorIndependenceRulingFactory> */
    use HasFactory, HasUlids;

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
